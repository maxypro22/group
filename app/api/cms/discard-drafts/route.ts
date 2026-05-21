import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { supabase, newId, nowIso } from "@/lib/supabase";
import type { PageRow } from "@/lib/db-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({ slug: z.string().min(1).max(60) });

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }

    const raw = await req.text();
    if (!raw) {
      return NextResponse.json({ ok: false, error: "Empty request body." }, { status: 400 });
    }
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
    }

    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 });
    }
    const { slug } = parsed.data;

    const { data: page, error: findErr } = await supabase
      .from("Page")
      .select("id")
      .eq("slug", slug)
      .maybeSingle<Pick<PageRow, "id">>();
    if (findErr) {
      console.error("[cms] discard-drafts find error:", findErr);
      return NextResponse.json(
        { ok: false, error: "Server error while loading page." },
        { status: 500 },
      );
    }
    if (!page) {
      return NextResponse.json({ ok: false, error: "Page not found." }, { status: 404 });
    }

    const { error: updErr } = await supabase
      .from("Section")
      .update({ draftData: null, updatedAt: nowIso() })
      .eq("pageId", page.id)
      .not("draftData", "is", null);
    if (updErr) {
      console.error("[cms] discard-drafts update error:", updErr);
      return NextResponse.json(
        { ok: false, error: "Server error while discarding — try again." },
        { status: 500 },
      );
    }

    const { error: auditErr } = await supabase.from("AuditLog").insert({
      id: newId(),
      actorEmail: session.user.email,
      action: "page.drafts.discard",
      target: `page:${slug}`,
    });
    if (auditErr) console.error("[cms] discard-drafts audit error:", auditErr);

    console.log(`[cms] drafts discarded · ${session.user.email} · page ${slug}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[cms] discard-drafts fatal:", err);
    return NextResponse.json(
      { ok: false, error: "Server error while discarding — try again." },
      { status: 500 },
    );
  }
}
