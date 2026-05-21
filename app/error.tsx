"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        We hit an unexpected issue. Please try again, or contact us if it keeps happening.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-md bg-[var(--color-primary)] px-5 py-2.5 text-white hover:bg-[var(--color-primary-hover)]"
      >
        Try again
      </button>
    </div>
  );
}
