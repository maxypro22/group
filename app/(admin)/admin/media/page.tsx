import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function MediaAdminPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Media</h1>
      <p className="text-sm text-slate-600">
        Upload pipeline lands in Stage 3 (Vercel Blob). For now, images can be
        referenced by URL in the image fields inside each section editor.
      </p>
    </div>
  );
}
