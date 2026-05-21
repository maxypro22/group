"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About" },
  { href: "/divisions/", label: "Divisions" },
  { href: "/contact/", label: "Contact" },
];

export function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu-panel"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--color-primary)] hover:bg-slate-100 dark:text-white dark:hover:bg-white/10"
      >
        {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {open ? (
        <div
          id="mobile-menu-panel"
          className="absolute inset-x-0 top-[85px] border-t border-slate-200 bg-white shadow-md dark:border-white/10 dark:bg-[#0f172a]"
        >
          <nav className="mx-auto flex max-w-7xl flex-col px-4 py-3 sm:px-6 lg:px-8">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="py-3 text-base font-medium text-slate-800 transition-colors hover:text-[var(--color-accent)] dark:text-slate-100 dark:hover:text-[var(--color-accent)]"
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/contact/"
              className="mt-2 inline-flex items-center justify-center rounded-md bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)]"
              onClick={() => setOpen(false)}
            >
              Contact Us
            </Link>

            <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-white/10">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Theme
              </span>
              <ThemeToggle />
            </div>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
