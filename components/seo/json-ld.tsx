import { headers } from "next/headers";

// Renders <script type="application/ld+json"> with a nonce so it passes the
// strict CSP set by middleware. JSON.stringify is XSS-safe for our static
// objects; we escape `<` defensively in case any string ever contains one.
export async function JsonLd({ data }: { data: object }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      nonce={nonce}
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

const SITE = "https://www.nmj-group.qa";

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "NMJ Group",
  alternateName: "NMJ Group Qatar",
  url: SITE,
  logo: `${SITE}/opengraph-image`,
  description:
    "NMJ Group is a diversified business group based in Doha, Qatar, operating across Hospitality, Real Estate, Construction, Events, Services, Technology, and AI.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Doha",
    addressCountry: "QA",
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+974-44440085",
    email: "info@nmj-group.qa",
    contactType: "customer service",
    availableLanguage: ["English", "Arabic"],
  },
  sameAs: ["https://www.linkedin.com/company/nmj-qatar"],
};

export const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${SITE}/#localbusiness`,
  name: "NMJ Group",
  image: `${SITE}/opengraph-image`,
  url: SITE,
  telephone: "+974-44440085",
  email: "info@nmj-group.qa",
  priceRange: "$$$",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Doha",
    addressCountry: "QA",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 25.2854,
    longitude: 51.531,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "08:00",
      closes: "18:00",
    },
  ],
};

export function breadcrumbSchema(crumbs: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE}${c.path}`,
    })),
  };
}
