import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { supabase, newId } from "@/lib/supabase";
import type { PageRow, SectionRow, UserRow } from "@/lib/db-types";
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

    type PageWithSections = Pick<
      PageRow,
      "id" | "slug" | "title"
    > & {
      sections: Pick<
        SectionRow,
        "id" | "type" | "sortOrder" | "data" | "draftData"
      >[];
    };

    const { data: page, error: pageErr } = await supabase
      .from("Page")
      .select(
        "id,slug,title,sections:Section(id,type,sortOrder,data,draftData)",
      )
      .eq("slug", slug)
      .order("sortOrder", { foreignTable: "Section", ascending: true })
      .maybeSingle<PageWithSections>();
    if (pageErr) {
      console.error("[cms] publish find error:", pageErr);
      return NextResponse.json(
        { ok: false, error: "Server error while loading page." },
        { status: 500 },
      );
    }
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
    const { data: dbUser } = await supabase
      .from("User")
      .select("id")
      .eq("email", userEmail)
      .maybeSingle<Pick<UserRow, "id">>();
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

    const { error: rpcErr } = await supabase.rpc("publish_page", {
      p_page_id: page.id,
      p_slug: page.slug,
      p_user_id: userId,
      p_user_email: userEmail,
      p_snapshot: JSON.stringify(snapshot),
      p_revision_id: newId(),
      p_audit_id: newId(),
    });
    if (rpcErr) {
      console.error("[cms] publish rpc error:", rpcErr);
      return NextResponse.json(
        { ok: false, error: "Server error while publishing — try again." },
        { status: 500 },
      );
    }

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
