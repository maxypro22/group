import type { Metadata } from "next";

const SITE = "https://www.nmj-group.qa";

export function pageMetadata(input: {
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
}): Metadata {
  return {
    title: input.seoTitle,
    description: input.metaDescription,
    alternates: {
      canonical: input.canonicalUrl,
      languages: {
        en: input.canonicalUrl,
        "x-default": input.canonicalUrl,
      },
    },
    openGraph: {
      title: input.seoTitle,
      description: input.metaDescription,
      url: input.canonicalUrl,
      siteName: "NMJ Group",
      locale: "en_US",
      type: "website",
      images: [
        {
          url: `${SITE}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: "NMJ Group — Diversified Business Group in Doha, Qatar",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: input.seoTitle,
      description: input.metaDescription,
      images: [`${SITE}/opengraph-image`],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}
