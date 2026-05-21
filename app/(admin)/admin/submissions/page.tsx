import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import type { ContactSubmissionRow } from "@/lib/db-types";

export const dynamic = "force-dynamic";

export default async function SubmissionsAdminPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const { data, error } = await supabase
    .from("ContactSubmission")
    .select("*")
    .order("createdAt", { ascending: false })
    .limit(50)
    .returns<ContactSubmissionRow[]>();
  if (error) console.error("[admin] submissions fetch error:", error);
  const rows = data ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Contact submissions
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Most recent 50 messages received via the public contact form.
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-8 text-center text-sm text-slate-500">
          No submissions yet.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">When</th>
                <th className="px-4 py-3">From</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Message</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-slate-100 align-top">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                    {new Date(r.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{r.name}</p>
                    <p className="text-xs text-slate-500">{r.email}</p>
                    {r.phone ? (
                      <p className="text-xs text-slate-500">{r.phone}</p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-slate-800">{r.subject}</td>
                  <td className="max-w-md px-4 py-3 text-slate-700">
                    <p className="line-clamp-3">{r.message}</p>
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
