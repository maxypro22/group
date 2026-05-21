import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";
import type { PageRow } from "@/lib/db-types";

const SITE = "https://www.nmj-group.qa";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data, error } = await supabase
    .from("Page")
    .select("slug,updatedAt")
    .returns<Pick<PageRow, "slug" | "updatedAt">[]>();
  if (error) console.error("[sitemap] fetch error:", error);
  const pages = data ?? [];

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
        lastModified: new Date(p.updatedAt),
        changeFrequency: "monthly" as const,
        priority: slugToPriority[p.slug] ?? 0.5,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
}
