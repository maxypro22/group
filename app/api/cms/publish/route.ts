import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sectionSchemas, type SectionType } from "@/lib/validation/sections";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({ slug: z.string().min(1).max(60) });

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
    return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 });
  }
  const { slug } = parsed.data;

  const page = await prisma.page.findUnique({
    where: { slug },
    include: { sections: { orderBy: { sortOrder: "asc" } } },
  });
  if (!page) {
    return NextResponse.json({ ok: false, error: "Page not found." }, { status: 404 });
  }

  for (const s of page.sections) {
    const schema = sectionSchemas[s.type as SectionType];
    if (!schema) {
      return NextResponse.json(
        { ok: false, error: `Unknown section type: ${s.type}.` },
        { status: 400 },
      );
    }
    const source = s.draftData ?? s.data;
    let parsedSection;
    try {
      parsedSection = schema.safeParse(JSON.parse(source));
    } catch {
      return NextResponse.json(
        { ok: false, error: `Section "${s.type}" has malformed content.` },
        { status: 400 },
      );
    }
    if (!parsedSection.success) {
      const first = parsedSection.error.issues[0];
      const where = first?.path.length ? ` (${first.path.join(".")})` : "";
      const msg = `"${s.type}" section is invalid${where}: ${first?.message ?? "unknown error"}`;
      console.warn("[cms] publish blocked:", msg);
      return NextResponse.json({ ok: false, error: msg }, { status: 400 });
    }
  }

  const userEmail = session.user.email;
  const dbUser = await prisma.user.findUnique({
    where: { email: userEmail },
    select: { id: true },
  });
  const userId = dbUser?.id ?? "unknown";

  const snapshot = {
    slug: page.slug,
    title: page.title,
    sections: page.sections.map((s) => ({
      id: s.id,
      type: s.type,
      sortOrder: s.sortOrder,
      data: s.draftData ?? s.data,
    })),
  };

  await prisma.$transaction(async (tx) => {
    for (const s of page.sections) {
      if (s.draftData) {
        await tx.section.update({
          where: { id: s.id },
          data: { data: s.draftData, draftData: null },
        });
      }
    }
    await tx.pageRevision.create({
      data: {
        pageId: page.id,
        snapshot: JSON.stringify(snapshot),
        publishedById: userId,
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: userId === "unknown" ? null : userId,
        actorEmail: userEmail,
        action: "page.publish",
        target: `page:${slug}`,
      },
    });
  });

    revalidateTag(`page:${slug}`);
    console.log(`[cms] published · ${userEmail} · page ${slug}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[cms] publish fatal:", err);
    return NextResponse.json(
      { ok: false, error: "Server error while publishing — try again." },
      { status: 500 },
    );
  }
}
