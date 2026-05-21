import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import type { AuditLogRow } from "@/lib/db-types";

export const dynamic = "force-dynamic";

export default async function AuditAdminPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const { data, error } = await supabase
    .from("AuditLog")
    .select("*")
    .order("createdAt", { ascending: false })
    .limit(100)
    .returns<AuditLogRow[]>();
  if (error) console.error("[admin] audit fetch error:", error);
  const rows = data ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Audit log</h1>
        <p className="mt-1 text-sm text-slate-600">
          Most recent 100 admin actions.
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-8 text-center text-sm text-slate-500">
          No audit entries yet.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">When</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Target</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-slate-100">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                    {new Date(r.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{r.actorEmail}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">
                    {r.action}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">
                    {r.target ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
