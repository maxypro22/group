import { notFound } from "next/navigation";
import { getPageWithSections } from "@/lib/page-fetch";
import { pageMetadata } from "@/lib/seo";
import { RenderSection } from "@/components/sections";
import { JsonLd, organizationSchema } from "@/components/seo/json-ld";

export async function generateMetadata() {
  const page = await getPageWithSections("home");
  if (!page) return {};
  return pageMetadata(page);
}

export default async function HomePage() {
  const page = await getPageWithSections("home");
  if (!page) notFound();
  return (
    <>
      <JsonLd data={organizationSchema} />
      {page.sections.map((s) => (
        <RenderSection key={s.id} type={s.type} data={s.data} hidden={s.hidden} />
      ))}
    </>
  );
}
