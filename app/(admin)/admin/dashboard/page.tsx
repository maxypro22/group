import { redirect } from "next/navigation";
import { FileText, Inbox, Building2, CircleDot } from "lucide-react";
import { auth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const [pages, drafts, submissions, divisions] = await Promise.all([
    supabase.from("Page").select("*", { count: "exact", head: true }),
    supabase
      .from("Section")
      .select("*", { count: "exact", head: true })
      .not("draftData", "is", null),
    supabase.from("ContactSubmission").select("*", { count: "exact", head: true }),
    supabase.from("Division").select("*", { count: "exact", head: true }),
  ]);

  const pageCount = pages.count ?? 0;
  const draftCount = drafts.count ?? 0;
  const submissionCount = submissions.count ?? 0;
  const divisionCount = divisions.count ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Edit any page section, save a draft, and publish to update the live website.
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Pages" value={pageCount} icon={FileText} />
        <StatCard
          label="Unsaved drafts"
          value={draftCount}
          icon={CircleDot}
          tone={draftCount > 0 ? "warning" : "neutral"}
        />
        <StatCard label="Divisions" value={divisionCount} icon={Building2} />
        <StatCard label="Submissions" value={submissionCount} icon={Inbox} />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone = "neutral",
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "neutral" | "warning";
}) {
  const toneStyles =
    tone === "warning"
      ? "border-amber-200 bg-amber-50/60 dark:border-amber-500/30 dark:bg-amber-500/10"
      : "border-slate-200 bg-white dark:border-white/10 dark:bg-[#1e293b]";
  const iconTone =
    tone === "warning"
      ? "text-amber-700 dark:text-amber-300"
      : "text-[var(--color-primary)] dark:text-[var(--color-accent)]";
  return (
    <div className={`rounded-xl border p-4 ${toneStyles}`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
        <Icon className={`h-4 w-4 ${iconTone}`} />
      </div>
      <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}
