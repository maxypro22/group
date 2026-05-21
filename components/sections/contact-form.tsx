"use client";

import { useState } from "react";
import { Container } from "@/components/ui/container";

type Status = "idle" | "submitting" | "success" | "error";

export function ContactForm({ data }: { data: Record<string, unknown> }) {
  const h2 = (data.h2 as string) ?? "Send Us a Message";
  const intro = data.intro as string | undefined;
  const submitLabel = (data.submitLabel as string) ?? "Send Message";
  const successMessage =
    (data.successMessage as string) ??
    "Thanks — we received your message and will be in touch soon.";

  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg(null);
    setFieldErrors({});

    const formData = new FormData(e.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setStatus("success");
        (e.target as HTMLFormElement).reset();
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        fieldErrors?: Record<string, string>;
      };
      if (res.status === 429) {
        setErrorMsg("Too many requests — please try again in a few minutes.");
      } else if (data.fieldErrors) {
        setFieldErrors(data.fieldErrors);
        setErrorMsg("Please review the highlighted fields.");
      } else {
        setErrorMsg(data.error ?? "Something went wrong. Please try again.");
      }
      setStatus("error");
    } catch {
      setErrorMsg(
        "Network error. Please try again, or email us directly at info@nmj-group.qa.",
      );
      setStatus("error");
    }
  }

  const styleObj = (data.style ?? {}) as { bg?: string; text?: string };
  const inlineStyle: React.CSSProperties = {};
  if (styleObj.bg) inlineStyle.backgroundColor = styleObj.bg;
  if (styleObj.text) inlineStyle.color = styleObj.text;

  if (status === "success") {
    return (
      <section style={inlineStyle} className="py-16 md:py-24">
        <Container>
          <div className="mx-auto max-w-xl rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-500/30 dark:bg-emerald-500/10">
            <h2 className="text-xl font-semibold text-emerald-900 dark:text-emerald-300">Message sent</h2>
            <p className="mt-2 text-emerald-800 dark:text-emerald-200">{successMessage}</p>
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section style={inlineStyle} className="py-16 md:py-24">
      <Container>
        <div className="mx-auto max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl dark:text-white">
            {h2}
          </h2>
          {intro ? <p className="mt-3 text-slate-600 dark:text-slate-400">{intro}</p> : null}

          <form className="mt-8 space-y-5" onSubmit={onSubmit} noValidate>
            {/* Honeypot — hidden from sighted users; bots tend to fill it. */}
            <div className="hidden" aria-hidden="true">
              <label>
                Company
                <input type="text" name="company" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Field
                label="Full Name"
                name="name"
                required
                error={fieldErrors.name}
                autoComplete="name"
              />
              <Field
                label="Email Address"
                name="email"
                type="email"
                required
                error={fieldErrors.email}
                autoComplete="email"
              />
            </div>
            <Field
              label="Phone Number"
              name="phone"
              type="tel"
              error={fieldErrors.phone}
              autoComplete="tel"
            />
            <Field label="Subject" name="subject" required error={fieldErrors.subject} />
            <TextAreaField
              label="Message"
              name="message"
              required
              error={fieldErrors.message}
              rows={6}
            />

            {errorMsg ? (
              <p
                role="alert"
                aria-live="polite"
                className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
              >
                {errorMsg}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex w-full items-center justify-center rounded-md bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-50 md:w-auto"
            >
              {status === "submitting" ? "Sending…" : submitLabel}
            </button>
          </form>
        </div>
      </Container>
    </section>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  error,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  error?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-slate-800 dark:text-slate-200"
      >
        {label} {required ? <span className="text-red-600 dark:text-red-400">*</span> : null}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        className={`mt-1.5 block w-full rounded-md border bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm outline-none transition-colors focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]/20 dark:bg-[#1e293b] dark:text-white dark:placeholder:text-slate-500 ${
          error
            ? "border-red-400 dark:border-red-500/50"
            : "border-slate-300 dark:border-white/10"
        }`}
      />
      {error ? (
        <p className="mt-1 text-xs text-red-700 dark:text-red-300">{error}</p>
      ) : null}
    </div>
  );
}

function TextAreaField({
  label,
  name,
  required,
  error,
  rows = 5,
}: {
  label: string;
  name: string;
  required?: boolean;
  error?: string;
  rows?: number;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-slate-800 dark:text-slate-200"
      >
        {label} {required ? <span className="text-red-600 dark:text-red-400">*</span> : null}
      </label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        className={`mt-1.5 block w-full rounded-md border bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm outline-none transition-colors focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]/20 dark:bg-[#1e293b] dark:text-white dark:placeholder:text-slate-500 ${
          error
            ? "border-red-400 dark:border-red-500/50"
            : "border-slate-300 dark:border-white/10"
        }`}
      />
      {error ? (
        <p className="mt-1 text-xs text-red-700 dark:text-red-300">{error}</p>
      ) : null}
    </div>
  );
}
