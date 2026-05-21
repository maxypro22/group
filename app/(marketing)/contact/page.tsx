import { notFound } from "next/navigation";
import { getPageWithSections } from "@/lib/page-fetch";
import { pageMetadata } from "@/lib/seo";
import { RenderSection } from "@/components/sections";
import {
  JsonLd,
  localBusinessSchema,
  breadcrumbSchema,
} from "@/components/seo/json-ld";

export async function generateMetadata() {
  const page = await getPageWithSections("contact");
  if (!page) return {};
  return pageMetadata(page);
}

export default async function ContactPage() {
  const page = await getPageWithSections("contact");
  if (!page) notFound();
  return (
    <>
      <JsonLd data={localBusinessSchema} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact/" },
        ])}
      />
      {page.sections.map((s) => (
        <RenderSection key={s.id} type={s.type} data={s.data} hidden={s.hidden} />
      ))}
    </>
  );
}
