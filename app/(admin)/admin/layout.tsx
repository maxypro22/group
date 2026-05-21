import { auth, signOut } from "@/lib/auth";
import { AdminShell } from "@/components/admin/shell";
import { ToastProvider } from "@/components/admin/toast";

export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/admin/login" });
}

export default async function AdminGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The login page lives at /admin/login under this group — let it render
  // without the shell. The shell expects an authed session.
  const session = await auth();
  if (!session?.user) {
    // Pass through; nested pages handle their own gating. Login uses its own layout.
    return <>{children}</>;
  }

  const email = session.user.email ?? "admin";
  return (
    <ToastProvider>
      <AdminShell email={email} signOut={signOutAction}>
        {children}
      </AdminShell>
    </ToastProvider>
  );
}
