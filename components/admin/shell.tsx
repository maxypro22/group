"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Building2,
  Image as ImageIcon,
  Inbox,
  ScrollText,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const NAV = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/pages", label: "Pages", icon: FileText, matchPrefix: true },
  { href: "/admin/divisions", label: "Divisions", icon: Building2 },
  { href: "/admin/media", label: "Media", icon: ImageIcon },
  { href: "/admin/submissions", label: "Submissions", icon: Inbox },
  { href: "/admin/audit", label: "Audit log", icon: ScrollText },
];

export function AdminShell({
  email,
  children,
  signOut,
}: {
  email: string;
  children: React.ReactNode;
  signOut: () => Promise<void>;
}) {
  const pathname = usePathname() || "";
  const [openMobile, setOpenMobile] = useState(false);

  const isActive = (item: (typeof NAV)[number]) => {
    if (item.matchPrefix) return pathname.startsWith(item.href);
    return pathname === item.href || pathname === `${item.href}/`;
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-[#202124] dark:text-white">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-slate-200 bg-white transition-transform duration-200 dark:border-white/10 dark:bg-[#202124] lg:static lg:translate-x-0 ${
          openMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-white/10">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--color-primary)] text-xs font-bold text-white">
              NMJ
            </span>
            <span className="text-sm font-semibold text-slate-900 dark:text-white">NMJ Group Admin</span>
          </Link>
          <button
            type="button"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5 lg:hidden"
            onClick={() => setOpenMobile(false)}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex h-[calc(100vh-4rem)] flex-col px-3 py-4">
          <ul className="space-y-1">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpenMobile(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                      active
                        ? "bg-[var(--color-primary)] text-white"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-auto space-y-2 border-t border-slate-200 pt-4 dark:border-white/10">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View live site
            </a>
            <div className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
              <p className="truncate font-medium text-slate-700 dark:text-slate-200">{email}</p>
              <p className="mt-0.5">Signed in</p>
            </div>
            <form action={signOut}>
              <button
                type="submit"
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </form>
          </div>
        </nav>
      </aside>

      {openMobile ? (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={() => setOpenMobile(false)}
        />
      ) : null}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8 dark:border-white/10 dark:bg-[#202124]">
          <button
            type="button"
            className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10 lg:hidden"
            onClick={() => setOpenMobile(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Crumbs pathname={pathname} />
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

function Crumbs({ pathname }: { pathname: string }) {
  const parts = pathname.split("/").filter(Boolean);
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-slate-600 dark:text-slate-400">
      <ol className="flex flex-wrap items-center gap-x-2">
        {parts.map((p, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 ? <span className="text-slate-300 dark:text-slate-600">/</span> : null}
            <span
              className={
                i === parts.length - 1
                  ? "font-medium text-slate-900 dark:text-white"
                  : ""
              }
            >
              {decodeURIComponent(p).replace(/-/g, " ")}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
