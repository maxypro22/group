import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseSection, type SectionType } from "@/lib/validation/sections";
import { PageEditor, type EditorSection } from "@/components/admin/page-editor";

export const dynamic = "force-dynamic";

export default async function PageEditorRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const { slug } = await params;
  const page = await prisma.page.findUnique({
    where: { slug },
    include: { sections: { orderBy: { sortOrder: "asc" } } },
  });
  if (!page) notFound();

  const sections: EditorSection[] = [];
  for (const s of page.sections) {
    const live = parseSection(s.type as SectionType, s.data) as
      | Record<string, unknown>
      | null;
    const draft = s.draftData
      ? (parseSection(s.type as SectionType, s.draftData) as
          | Record<string, unknown>
          | null)
      : null;
    if (!live) continue;
    sections.push({
      id: s.id,
      type: s.type,
      sortOrder: s.sortOrder,
      hidden: s.hidden,
      data: draft ?? live,
      publishedData: live,
      hasDraft: !!s.draftData,
    });
  }

  return (
    <PageEditor
      pageSlug={page.slug}
      pageTitle={page.title}
      pageMeta={{
        slug: page.slug,
        title: page.title,
        seoTitle: page.seoTitle,
        metaDescription: page.metaDescription,
        canonicalUrl: page.canonicalUrl,
      }}
      sections={sections}
    />
  );
}
