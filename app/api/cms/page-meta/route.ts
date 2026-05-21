import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { supabase, newId, nowIso } from "@/lib/supabase";
import type { PageRow } from "@/lib/db-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  slug: z.string().min(1).max(60),
  title: z.string().min(1).max(120),
  seoTitle: z.string().min(1).max(120),
  metaDescription: z.string().min(1).max(300),
  canonicalUrl: z.string().min(1).max(500),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json(
        { ok: false, error: "Sign in required." },
        { status: 401 },
      );
    }

    const raw = await req.text();
    if (!raw) {
      return NextResponse.json(
        { ok: false, error: "Empty request body." },
        { status: 400 },
      );
    }
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        { ok: false, error: "Invalid JSON." },
        { status: 400 },
      );
    }
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return NextResponse.json(
        {
          ok: false,
          error: `${first?.path.join(".") ?? "field"}: ${first?.message ?? "invalid"}`,
        },
        { status: 400 },
      );
    }

    const { slug, ...rest } = parsed.data;

    const { data: existing, error: findErr } = await supabase
      .from("Page")
      .select("id")
      .eq("slug", slug)
      .maybeSingle<Pick<PageRow, "id">>();
    if (findErr) {
      console.error("[cms] page-meta find error:", findErr);
      return NextResponse.json(
        { ok: false, error: "Server error — try again." },
        { status: 500 },
      );
    }
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Page not found." },
        { status: 404 },
      );
    }

    const { error: updErr } = await supabase
      .from("Page")
      .update({ ...rest, updatedAt: nowIso() })
      .eq("slug", slug);
    if (updErr) {
      console.error("[cms] page-meta update error:", updErr);
      return NextResponse.json(
        { ok: false, error: "Server error — try again." },
        { status: 500 },
      );
    }

    const { error: auditErr } = await supabase.from("AuditLog").insert({
      id: newId(),
      actorEmail: session.user.email,
      action: "page.meta.update",
      target: `page:${slug}`,
    });
    if (auditErr) console.error("[cms] page-meta audit error:", auditErr);

    revalidateTag(`page:${slug}`);
    console.log(`[cms] page meta updated · ${session.user.email} · ${slug}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[cms] page-meta fatal:", err);
    return NextResponse.json(
      { ok: false, error: "Server error — try again." },
      { status: 500 },
    );
  }
}
