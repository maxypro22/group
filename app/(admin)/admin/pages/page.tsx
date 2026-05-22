import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, CircleDot } from "lucide-react";
import { auth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { SECTION_LABEL } from "@/lib/cms/section-config";
import type { SectionType } from "@/lib/validation/sections";
import type { PageRow, SectionRow } from "@/lib/db-types";

export const dynamic = "force-dynamic";

type PageWithCounts = Pick<
  PageRow,
  "id" | "slug" | "title" | "metaDescription"
> & {
  sections: Pick<SectionRow, "id" | "draftData" | "type">[];
  revisions: { id: string }[];
};

export default async function PagesIndex() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const { data, error } = await supabase
    .from("Page")
    .select(
      "id,slug,title,metaDescription,sections:Section(id,draftData,type),revisions:PageRevision(id)",
    )
    .order("slug", { ascending: true })
    .returns<PageWithCounts[]>();
  if (error) console.error("[admin] pages fetch error:", error);
  const pages = data ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Pages
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Click a page to open the editor. Save drafts and publish to update the live website.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {pages.map((p) => {
          const drafts = p.sections.filter((s) => s.draftData).length;
          const types = Array.from(
            new Set(p.sections.map((s) => SECTION_LABEL[s.type as SectionType] ?? s.type)),
          );
          return (
            <Link
              key={p.id}
              href={`/admin/pages/${p.slug}`}
              className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-all hover:border-[var(--color-primary)] hover:shadow-sm dark:border-white/10 dark:bg-[#2a2b2e] dark:hover:border-[var(--color-accent)]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base font-semibold text-slate-900 dark:text-white">
                    {p.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    /{p.slug}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {drafts > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30">
                      <CircleDot className="h-3 w-3" />
                      {drafts} draft{drafts === 1 ? "" : "s"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30">
                      Published
                    </span>
                  )}
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition-colors group-hover:text-[var(--color-primary)] dark:text-slate-500 dark:group-hover:text-[var(--color-accent)]" />
                </div>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                {p.metaDescription}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {types.slice(0, 4).map((t) => (
                  <span
                    key={t}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-600 dark:bg-white/5 dark:text-slate-300"
                  >
                    {t}
                  </span>
                ))}
                {types.length > 4 ? (
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600 dark:bg-white/5 dark:text-slate-300">
                    +{types.length - 4}
                  </span>
                ) : null}
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{p.sections.length} sections</span>
                <span>{p.revisions.length} published revisions</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
