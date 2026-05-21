import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

const SITE = "https://www.nmj-group.qa";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await prisma.page.findMany({
    select: { slug: true, updatedAt: true },
  });

  const slugToPath: Record<string, string> = {
    home: "/",
    about: "/about/",
    divisions: "/divisions/",
    contact: "/contact/",
  };
  const slugToPriority: Record<string, number> = {
    home: 1.0,
    about: 0.8,
    divisions: 0.8,
    contact: 0.7,
  };

  return pages
    .map((p) => {
      const path = slugToPath[p.slug];
      if (!path) return null;
      return {
        url: `${SITE}${path}`,
        lastModified: p.updatedAt,
        changeFrequency: "monthly" as const,
        priority: slugToPriority[p.slug] ?? 0.5,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
}
