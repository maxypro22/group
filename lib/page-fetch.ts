import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

const PAGE_SELECT = {
  slug: true,
  title: true,
  seoTitle: true,
  metaDescription: true,
  canonicalUrl: true,
  sections: {
    where: { hidden: false },
    orderBy: { sortOrder: "asc" as const },
    select: { id: true, type: true, data: true, hidden: true },
  },
} as const;

export const getPageWithSections = cache((slug: string) =>
  unstable_cache(
    () => prisma.page.findUnique({ where: { slug }, select: PAGE_SELECT }),
    [`page:${slug}`],
    { tags: [`page:${slug}`] },
  )(),
);
