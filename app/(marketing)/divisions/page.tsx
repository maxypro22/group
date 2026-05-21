import { notFound } from "next/navigation";
import { getPageWithSections } from "@/lib/page-fetch";
import { pageMetadata } from "@/lib/seo";
import { RenderSection } from "@/components/sections";
import { JsonLd, breadcrumbSchema } from "@/components/seo/json-ld";

export async function generateMetadata() {
  const page = await getPageWithSections("divisions");
  if (!page) return {};
  return pageMetadata(page);
}

export default async function DivisionsPage() {
  const page = await getPageWithSections("divisions");
  if (!page) notFound();
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Divisions", path: "/divisions/" },
        ])}
      />
      {page.sections.map((s) => (
        <RenderSection key={s.id} type={s.type} data={s.data} hidden={s.hidden} />
      ))}
    </>
  );
}
