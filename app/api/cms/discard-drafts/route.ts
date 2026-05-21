import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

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

    const page = await prisma.page.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!page) {
      return NextResponse.json({ ok: false, error: "Page not found." }, { status: 404 });
    }

    await prisma.section.updateMany({
      where: { pageId: page.id, NOT: { draftData: null } },
      data: { draftData: null },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail: session.user.email,
        action: "page.drafts.discard",
        target: `page:${slug}`,
      },
    });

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
