"use server";

import { revalidateTag } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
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
    const db = await prisma.user.findUnique({
      where: { email: u.email },
      select: { id: true, email: true, role: true },
    });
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

  const section = await prisma.section.findUnique({
    where: { id: sectionId },
    select: { id: true, type: true, pageId: true },
  });
  if (!section) return { ok: false, error: "Section not found." };

  let serialized: string;
  try {
    serialized = JSON.stringify(draftData);
  } catch {
    return { ok: false, error: "Could not serialize content." };
  }

  // Drafts accept any data — validation happens at publish time so editors can
  // save partial / in-progress work without being blocked.
  await prisma.section.update({
    where: { id: sectionId },
    data: { draftData: serialized, updatedById: user.id },
  });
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

  await prisma.page.update({
    where: { slug },
    data: parsed.data,
    select: { id: true },
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      actorEmail: user.email,
      action: "page.meta.update",
      target: `page:${slug}`,
    },
  });

  revalidateTag(`page:${slug}`);
  return { ok: true };
}

export async function publishPageAction(slug: string): Promise<ActionResult> {
  const user = await requireAdmin();
  if ("error" in user) return { ok: false, error: "Sign in required." };
  const limited = rateGuard(user.id, 30);
  if (limited) return limited;

  const page = await prisma.page.findUnique({
    where: { slug },
    include: { sections: { orderBy: { sortOrder: "asc" } } },
  });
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

  await prisma.$transaction(async (tx) => {
    for (const s of page.sections) {
      if (s.draftData) {
        await tx.section.update({
          where: { id: s.id },
          data: { data: s.draftData, draftData: null, updatedById: user.id },
        });
      }
    }
    await tx.pageRevision.create({
      data: {
        pageId: page.id,
        snapshot: JSON.stringify(snapshot),
        publishedById: user.id,
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: user.id,
        actorEmail: user.email,
        action: "page.publish",
        target: `page:${slug}`,
      },
    });
  });

  revalidateTag(`page:${slug}`);
  return { ok: true };
}

export async function discardDraftsAction(slug: string): Promise<ActionResult> {
  const user = await requireAdmin();
  if ("error" in user) return { ok: false, error: "Sign in required." };
  const limited = rateGuard(user.id);
  if (limited) return limited;

  const page = await prisma.page.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!page) return { ok: false, error: "Page not found." };

  await prisma.section.updateMany({
    where: { pageId: page.id, NOT: { draftData: null } },
    data: { draftData: null },
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      actorEmail: user.email,
      action: "page.drafts.discard",
      target: `page:${slug}`,
    },
  });

  return { ok: true };
}
