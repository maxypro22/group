import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  sectionId: z.string().min(1),
  data: z.unknown(),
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

    const rl = rateLimit(`cms:${session.user.email}`, 120, 60);
    if (!rl.ok) {
      return NextResponse.json(
        { ok: false, error: `Slow down — try again in ${rl.retryAfterSeconds}s.` },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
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
      return NextResponse.json(
        { ok: false, error: "Bad request." },
        { status: 400 },
      );
    }

    const section = await prisma.section.findUnique({
      where: { id: parsed.data.sectionId },
      select: { id: true },
    });
    if (!section) {
      return NextResponse.json(
        { ok: false, error: "Section not found." },
        { status: 404 },
      );
    }

    let serialized: string;
    try {
      serialized = JSON.stringify(parsed.data.data);
    } catch {
      return NextResponse.json(
        { ok: false, error: "Could not serialize content." },
        { status: 400 },
      );
    }

    await prisma.section.update({
      where: { id: section.id },
      data: { draftData: serialized },
    });

    console.log(
      `[cms] draft saved · ${session.user.email} · section ${section.id} · ip ${clientIp(req)}`,
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[cms] save-draft fatal:", err);
    return NextResponse.json(
      { ok: false, error: "Server error while saving — try again." },
      { status: 500 },
    );
  }
}
