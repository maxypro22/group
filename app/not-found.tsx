import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold text-[var(--color-accent)]">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        We couldn’t find what you were looking for.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded-md bg-[var(--color-primary)] px-5 py-2.5 text-white hover:bg-[var(--color-primary-hover)]"
        >
          Go home
        </Link>
        <Link
          href="/contact/"
          className="rounded-md border border-[var(--color-primary)] px-5 py-2.5 text-[var(--color-primary)] hover:bg-slate-50 dark:border-white dark:text-white dark:hover:bg-white/10"
        >
          Contact us
        </Link>
      </div>
    </div>
  );
}
