"use server";

import { revalidateTag } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { supabase, newId, nowIso } from "@/lib/supabase";
import type { PageRow, SectionRow, UserRow } from "@/lib/db-types";
import { sectionSchemas, type SectionType } from "@/lib/validation/sections";
import { rateLimit } from "@/lib/rate-limit";

type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

async function requireAdmin(): Promise<
  { id: string; email: string; role: string } | { error: string }
> {
  const session = await auth();
  if (!session?.user) return { error: "UNAUTHORIZED" };
  const u = session.user as {
    id?: string;
    email?: string | null;
    role?: string;
  };
  if (u.id && u.email && u.role === "admin") {
    return { id: u.id, email: u.email, role: u.role };
  }
  // Fallback: JWT was issued before role/id were populated → look up by email.
  if (u.email) {
    const { data: db } = await supabase
      .from("User")
      .select("id, email, role")
      .eq("email", u.email)
      .maybeSingle<Pick<UserRow, "id" | "email" | "role">>();
    if (db && db.role === "admin") {
      return { id: db.id, email: db.email, role: db.role };
    }
  }
  return { error: "UNAUTHORIZED" };
}

function rateGuard(userId: string, limit = 60): ActionResult | null {
  const r = rateLimit(`cms:${userId}`, limit, 60);
  if (!r.ok) return { ok: false, error: `Slow down — try again in ${r.retryAfterSeconds}s.` };
  return null;
}

export async function saveDraftAction(
  sectionId: string,
  draftData: unknown,
): Promise<ActionResult> {
  const user = await requireAdmin();
  if ("error" in user) {
    console.warn("[cms] saveDraft: unauthorized");
    return { ok: false, error: "Sign in required." };
  }
  const limited = rateGuard(user.id);
  if (limited) return limited;

  const { data: section, error: findErr } = await supabase
    .from("Section")
    .select("id, type, pageId")
    .eq("id", sectionId)
    .maybeSingle<Pick<SectionRow, "id" | "type" | "pageId">>();
  if (findErr) {
    console.error("[cms] saveDraft find error:", findErr);
    return { ok: false, error: "Could not load section." };
  }
  if (!section) return { ok: false, error: "Section not found." };

  let serialized: string;
  try {
    serialized = JSON.stringify(draftData);
  } catch {
    return { ok: false, error: "Could not serialize content." };
  }

  // Drafts accept any data — validation happens at publish time so editors can
  // save partial / in-progress work without being blocked.
  const { error: updErr } = await supabase
    .from("Section")
    .update({
      draftData: serialized,
      updatedById: user.id,
      updatedAt: nowIso(),
    })
    .eq("id", sectionId);
  if (updErr) {
    console.error("[cms] saveDraft update error:", updErr);
    return { ok: false, error: "Could not save draft." };
  }
  return { ok: true };
}

const metaSchema = z.object({
  title: z.string().min(1).max(120),
  seoTitle: z.string().min(1).max(120),
  metaDescription: z.string().min(1).max(300),
  canonicalUrl: z.string().url().max(500),
});

export async function updatePageMetaAction(
  slug: string,
  meta: unknown,
): Promise<ActionResult> {
  const user = await requireAdmin();
  if ("error" in user) return { ok: false, error: "Sign in required." };
  const limited = rateGuard(user.id);
  if (limited) return limited;

  const parsed = metaSchema.safeParse(meta);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) {
      const p = i.path.join(".");
      if (p && !fieldErrors[p]) fieldErrors[p] = i.message;
    }
    return { ok: false, error: "Validation failed.", fieldErrors };
  }

  const { error: updErr } = await supabase
    .from("Page")
    .update({ ...parsed.data, updatedAt: nowIso() })
    .eq("slug", slug);
  if (updErr) {
    console.error("[cms] updateMeta update error:", updErr);
    return { ok: false, error: "Could not update page." };
  }

  const { error: auditErr } = await supabase.from("AuditLog").insert({
    id: newId(),
    actorId: user.id,
    actorEmail: user.email,
    action: "page.meta.update",
    target: `page:${slug}`,
  });
  if (auditErr) console.error("[cms] updateMeta audit error:", auditErr);

  revalidateTag(`page:${slug}`);
  return { ok: true };
}

export async function publishPageAction(slug: string): Promise<ActionResult> {
  const user = await requireAdmin();
  if ("error" in user) return { ok: false, error: "Sign in required." };
  const limited = rateGuard(user.id, 30);
  if (limited) return limited;

  type PageWithSections = Pick<
    PageRow,
    "id" | "slug" | "title" | "seoTitle" | "metaDescription" | "canonicalUrl"
  > & {
    sections: Pick<
      SectionRow,
      "id" | "type" | "sortOrder" | "hidden" | "data" | "draftData"
    >[];
  };

  const { data: page, error: pageErr } = await supabase
    .from("Page")
    .select(
      "id,slug,title,seoTitle,metaDescription,canonicalUrl,sections:Section(id,type,sortOrder,hidden,data,draftData)",
    )
    .eq("slug", slug)
    .order("sortOrder", { foreignTable: "Section", ascending: true })
    .maybeSingle<PageWithSections>();
  if (pageErr) {
    console.error("[cms] publish find error:", pageErr);
    return { ok: false, error: "Could not load page." };
  }
  if (!page) return { ok: false, error: "Page not found." };

  // Final validation pass — block publish if any draft section is invalid.
  for (const s of page.sections) {
    const source = s.draftData ?? s.data;
    const schema = sectionSchemas[s.type as SectionType];
    if (!schema) return { ok: false, error: `Unknown section type: ${s.type}.` };
    let parsed;
    try {
      parsed = schema.safeParse(JSON.parse(source));
    } catch {
      return { ok: false, error: `Section "${s.type}" has malformed content.` };
    }
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      const where = first?.path.length ? ` (${first.path.join(".")})` : "";
      console.warn(
        `[cms] publish blocked: ${s.type}${where} — ${first?.message ?? "invalid"}`,
      );
      return {
        ok: false,
        error: `“${s.type}” section is invalid${where}: ${first?.message ?? "unknown error"}`,
      };
    }
  }

  const snapshot = {
    slug: page.slug,
    title: page.title,
    seoTitle: page.seoTitle,
    metaDescription: page.metaDescription,
    canonicalUrl: page.canonicalUrl,
    sections: page.sections.map((s) => ({
      id: s.id,
      type: s.type,
      sortOrder: s.sortOrder,
      hidden: s.hidden,
      data: s.draftData ?? s.data,
    })),
  };

  // Single atomic call — updates drafts, inserts revision + audit log together.
  const { error: rpcErr } = await supabase.rpc("publish_page", {
    p_page_id: page.id,
    p_slug: page.slug,
    p_user_id: user.id,
    p_user_email: user.email,
    p_snapshot: JSON.stringify(snapshot),
    p_revision_id: newId(),
    p_audit_id: newId(),
  });
  if (rpcErr) {
    console.error("[cms] publish rpc error:", rpcErr);
    return { ok: false, error: "Could not publish — try again." };
  }

  revalidateTag(`page:${slug}`);
  return { ok: true };
}

export async function discardDraftsAction(slug: string): Promise<ActionResult> {
  const user = await requireAdmin();
  if ("error" in user) return { ok: false, error: "Sign in required." };
  const limited = rateGuard(user.id);
  if (limited) return limited;

  const { data: page, error: pageErr } = await supabase
    .from("Page")
    .select("id")
    .eq("slug", slug)
    .maybeSingle<Pick<PageRow, "id">>();
  if (pageErr) {
    console.error("[cms] discardDrafts find error:", pageErr);
    return { ok: false, error: "Could not load page." };
  }
  if (!page) return { ok: false, error: "Page not found." };

  const { error: updErr } = await supabase
    .from("Section")
    .update({ draftData: null, updatedAt: nowIso() })
    .eq("pageId", page.id)
    .not("draftData", "is", null);
  if (updErr) {
    console.error("[cms] discardDrafts update error:", updErr);
    return { ok: false, error: "Could not discard drafts." };
  }

  const { error: auditErr } = await supabase.from("AuditLog").insert({
    id: newId(),
    actorId: user.id,
    actorEmail: user.email,
    action: "page.drafts.discard",
    target: `page:${slug}`,
  });
  if (auditErr) console.error("[cms] discardDrafts audit error:", auditErr);

  return { ok: true };
}
