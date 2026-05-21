import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import type { DivisionRow } from "@/lib/db-types";

export const dynamic = "force-dynamic";

export default async function DivisionsAdminPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const { data, error } = await supabase
    .from("Division")
    .select("*")
    .order("sortOrder", { ascending: true })
    .returns<DivisionRow[]>();
  if (error) console.error("[admin] divisions fetch error:", error);
  const divisions = data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Divisions</h1>
        <p className="mt-1 text-sm text-slate-600">
          The 8 brand records read everywhere they appear on the marketing site. Editing UI ships next.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Website</th>
            </tr>
          </thead>
          <tbody>
            {divisions.map((d) => (
              <tr key={d.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium text-slate-900">{d.name}</td>
                <td className="px-4 py-3 text-slate-700">{d.phone ?? "—"}</td>
                <td className="px-4 py-3 text-slate-700">{d.email ?? "—"}</td>
                <td className="px-4 py-3">
                  {d.website ? (
                    <a
                      href={d.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--color-primary)] hover:underline"
                    >
                      Visit
                    </a>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
