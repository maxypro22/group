import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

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

    const existing = await prisma.page.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Page not found." },
        { status: 404 },
      );
    }

    await prisma.page.update({ where: { slug }, data: rest });

    await prisma.auditLog.create({
      data: {
        actorEmail: session.user.email,
        action: "page.meta.update",
        target: `page:${slug}`,
      },
    });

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
