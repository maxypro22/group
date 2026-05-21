import { cache } from "react";
import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";
import type { PageRow, SectionRow } from "@/lib/db-types";

type FetchedSection = Pick<SectionRow, "id" | "type" | "data" | "hidden" | "sortOrder">;
type FetchedPage = Pick<
  PageRow,
  "slug" | "title" | "seoTitle" | "metaDescription" | "canonicalUrl"
> & { sections: FetchedSection[] };

export const getPageWithSections = cache((slug: string) =>
  unstable_cache(
    async (): Promise<FetchedPage | null> => {
      const { data, error } = await supabase
        .from("Page")
        .select(
          "slug,title,seoTitle,metaDescription,canonicalUrl,sections:Section(id,type,data,hidden,sortOrder)",
        )
        .eq("slug", slug)
        .order("sortOrder", { foreignTable: "Section", ascending: true })
        .maybeSingle<FetchedPage>();
      if (error) {
        console.error(`[page-fetch] supabase error for slug=${slug}:`, error);
        return null;
      }
      if (!data) {
        console.warn(`[page-fetch] no row for slug=${slug}`);
        return null;
      }
      return {
        ...data,
        sections: (data.sections ?? []).filter((s) => !s.hidden),
      };
    },
    [`page:${slug}`],
    { tags: [`page:${slug}`] },
  )(),
);
