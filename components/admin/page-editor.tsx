"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  CircleDot,
  CheckCircle2,
  Loader2,
  Save,
  Send,
  Undo2,
  ExternalLink,
  AlertTriangle,
  Paintbrush,
  Settings,
  ChevronDown,
} from "lucide-react";
import {
  SECTION_FIELDS,
  SECTION_LABEL,
} from "@/lib/cms/section-config";
import type { SectionType } from "@/lib/validation/sections";
import { SectionForm } from "@/components/admin/fields";
import { ColorPicker } from "@/components/admin/color-picker";
import { useToast } from "@/components/admin/toast";

type ApiResult = { ok: true } | { ok: false; error: string };

async function postJson(url: string, body: unknown): Promise<ApiResult> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "same-origin",
    });
    const data = (await res.json().catch(() => ({}))) as Partial<ApiResult> & {
      error?: string;
    };
    if (res.ok && data.ok) return { ok: true };
    return { ok: false, error: data.error ?? `Request failed (${res.status})` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error.",
    };
  }
}

const saveDraft = (sectionId: string, data: unknown) =>
  postJson("/api/cms/save-draft", { sectionId, data });
const publishPage = (slug: string) => postJson("/api/cms/publish", { slug });
const discardDrafts = (slug: string) =>
  postJson("/api/cms/discard-drafts", { slug });
const savePageMeta = (meta: {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
}) => postJson("/api/cms/page-meta", meta);

export type EditorSection = {
  id: string;
  type: string;
  sortOrder: number;
  hidden: boolean;
  data: Record<string, unknown>;
  publishedData: Record<string, unknown>;
  hasDraft: boolean;
};

type SaveStatus = "saved" | "dirty" | "saving" | "error";

export type PageMeta = {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
};

export function PageEditor({
  pageSlug,
  pageTitle,
  pageMeta,
  sections: initial,
}: {
  pageSlug: string;
  pageTitle: string;
  pageMeta: PageMeta;
  sections: EditorSection[];
}) {
  const { toast, update: updateToast, dismiss } = useToast();

  const [sections, setSections] = useState<EditorSection[]>(initial);
  const [selectedId, setSelectedId] = useState<string>(initial[0]?.id ?? "");
  const [errors, setErrors] = useState<Record<string, Record<string, string>>>({});
  const [errorMessages, setErrorMessages] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Record<string, SaveStatus>>(() =>
    Object.fromEntries(initial.map((s) => [s.id, s.hasDraft ? "saved" : "saved"])),
  );
  const [isPublishing, startPublishing] = useTransition();
  const [isDiscarding, startDiscarding] = useTransition();
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [meta, setMeta] = useState<PageMeta>(pageMeta);
  const [savingMeta, setSavingMeta] = useState(false);

  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  // Sections the user has touched in this session — these are the only ones
  // we need to save. Without this, "Save draft" / "Publish" would re-POST
  // every section on every click.
  const touched = useRef<Set<string>>(new Set());
  // Ref mirror of `sections` so async callbacks see the latest data.
  const sectionsRef = useRef<EditorSection[]>(initial);

  const selected = sections.find((s) => s.id === selectedId) ?? sections[0];
  const hasAnyDraft = sections.some((s) => s.hasDraft);

  /* ─── Debounced save ─── */
  const persist = useCallback(
    async (sectionId: string, data: Record<string, unknown>) => {
      setStatus((m) => ({ ...m, [sectionId]: "saving" }));
      const res = await saveDraft(sectionId, data);
      if (res.ok) {
        setStatus((m) => ({ ...m, [sectionId]: "saved" }));
        setErrors((m) => ({ ...m, [sectionId]: {} }));
        setErrorMessages((m) => {
          const next = { ...m };
          delete next[sectionId];
          return next;
        });
        setSections((arr) =>
          arr.map((s) => (s.id === sectionId ? { ...s, hasDraft: true } : s)),
        );
      } else {
        setStatus((m) => ({ ...m, [sectionId]: "error" }));
        setErrors((m) => ({ ...m, [sectionId]: {} }));
        setErrorMessages((m) => ({ ...m, [sectionId]: res.error }));
        toast({
          kind: "error",
          title: "Couldn’t save draft",
          message: res.error,
        });
      }
    },
    [toast],
  );

  const handleChange = (sectionId: string, next: Record<string, unknown>) => {
    setSections((arr) =>
      arr.map((s) => (s.id === sectionId ? { ...s, data: next } : s)),
    );
    setStatus((m) => ({ ...m, [sectionId]: "dirty" }));
    touched.current.add(sectionId);
    const prev = timers.current.get(sectionId);
    if (prev) clearTimeout(prev);
    const t = setTimeout(async () => {
      timers.current.delete(sectionId);
      await persist(sectionId, next);
    }, 700);
    timers.current.set(sectionId, t);
  };

  /**
   * Save only the sections the user has actually touched, sequentially.
   * Cancels pending debounce timers so we don't double-save.
   */
  const flushPending = useCallback(async () => {
    for (const t of timers.current.values()) clearTimeout(t);
    timers.current.clear();

    const ids = Array.from(touched.current);
    if (ids.length === 0) return true;

    let allOk = true;
    for (const id of ids) {
      const section = sectionsRef.current.find((s) => s.id === id);
      if (!section) continue;
      const res = await saveDraft(id, section.data);
      if (res.ok) {
        touched.current.delete(id);
        setStatus((m) => ({ ...m, [id]: "saved" }));
        setErrors((m) => ({ ...m, [id]: {} }));
        setErrorMessages((m) => {
          const next = { ...m };
          delete next[id];
          return next;
        });
        setSections((arr) =>
          arr.map((row) => (row.id === id ? { ...row, hasDraft: true } : row)),
        );
      } else {
        allOk = false;
        setStatus((m) => ({ ...m, [id]: "error" }));
        setErrors((m) => ({ ...m, [id]: {} }));
        setErrorMessages((m) => ({ ...m, [id]: res.error }));
        toast({
          kind: "error",
          title: "Couldn’t save draft",
          message: res.error,
        });
      }
    }
    return allOk;
  }, [toast]);

  const onSaveMeta = useCallback(async () => {
    setSavingMeta(true);
    const id = toast({ kind: "loading", title: "Saving page settings…" });
    const res = await savePageMeta(meta);
    setSavingMeta(false);
    if (res.ok) {
      updateToast(id, {
        kind: "success",
        title: "Page settings saved",
        message: "Live site updated.",
      });
    } else {
      updateToast(id, {
        kind: "error",
        title: "Couldn’t save settings",
        message: res.error,
      });
    }
  }, [meta, toast, updateToast]);

  const onSaveDraft = useCallback(async () => {
    console.log("[editor] Save draft clicked");
    const id = toast({ kind: "loading", title: "Saving draft…" });
    const ok = await flushPending();
    console.log("[editor] flushPending result:", ok);
    if (ok) {
      updateToast(id, {
        kind: "success",
        title: "Draft saved",
        message: "Click Publish to update the live site.",
      });
    } else {
      updateToast(id, {
        kind: "error",
        title: "Save failed",
        message: "Check the highlighted fields and try again.",
      });
    }
  }, [flushPending, toast, updateToast]);

  useEffect(() => {
    sectionsRef.current = sections;
  }, [sections]);

  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((t) => clearTimeout(t));
      map.clear();
    };
  }, []);

  /* ─── Publish ─── */
  const onPublish = () => {
    if (isPublishing) return;
    console.log("[editor] Publish confirmed");
    setShowPublishModal(false);
    const id = toast({ kind: "loading", title: "Publishing…" });
    startPublishing(async () => {
      try {
        const flushed = await flushPending();
        if (!flushed) {
          updateToast(id, {
            kind: "error",
            title: "Publish blocked",
            message: "Some sections couldn’t be saved — try again.",
          });
          return;
        }
        const res = await publishPage(pageSlug);
        if (res.ok) {
          updateToast(id, {
            kind: "success",
            title: "Published",
            message: "Live site updated.",
          });
          touched.current.clear();
          setSections((arr) =>
            arr.map((s) => ({
              ...s,
              hasDraft: false,
              publishedData: s.data,
            })),
          );
        } else {
          updateToast(id, {
            kind: "error",
            title: "Publish failed",
            message: res.error,
          });
        }
      } catch (err) {
        updateToast(id, {
          kind: "error",
          title: "Publish failed",
          message: err instanceof Error ? err.message : "Unknown error.",
        });
      }
    });
  };

  /* ─── Discard drafts ─── */
  const onDiscard = () => {
    if (!confirm("Discard all unsaved drafts on this page? This cannot be undone.")) return;
    const id = toast({ kind: "loading", title: "Discarding…" });
    startDiscarding(async () => {
      const res = await discardDrafts(pageSlug);
      if (res.ok) {
        updateToast(id, {
          kind: "info",
          title: "Drafts discarded",
        });
        touched.current.clear();
        setSections((arr) =>
          arr.map((s) => ({ ...s, data: s.publishedData, hasDraft: false })),
        );
        setStatus((m) =>
          Object.fromEntries(Object.keys(m).map((k) => [k, "saved" as SaveStatus])),
        );
      } else {
        updateToast(id, {
          kind: "error",
          title: "Couldn’t discard",
          message: res.error,
        });
      }
    });
    void dismiss;
  };

  const fields = useMemo(
    () => (selected ? SECTION_FIELDS[selected.type as SectionType] ?? [] : []),
    [selected],
  );

  if (!selected) {
    return <p className="text-sm text-slate-600">This page has no sections.</p>;
  }

  const selectedStatus = status[selected.id] ?? "saved";

  return (
    <div className="space-y-5">
      {/* Page-level header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Editing page
          </p>
          <h1 className="mt-0.5 truncate text-lg font-bold text-slate-900">{pageTitle}</h1>
          <p className="mt-0.5 text-xs text-slate-500">/{pageSlug}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/${pageSlug === "home" ? "" : `${pageSlug}/`}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View live
          </Link>
          <button
            type="button"
            onClick={onDiscard}
            disabled={!hasAnyDraft || isDiscarding}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Discard drafts
          </button>
          <button
            type="button"
            onClick={() => {
              console.log("[editor] Save draft button click");
              void onSaveDraft();
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-primary)] bg-white px-3 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-slate-50"
          >
            <Save className="h-3.5 w-3.5" />
            Save draft
          </button>
          <button
            type="button"
            onClick={() => {
              console.log("[editor] Publish button click");
              setShowPublishModal(true);
            }}
            disabled={isPublishing}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPublishing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            Publish
          </button>
        </div>
      </div>

      {/* Page settings (collapsible) */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <button
          type="button"
          onClick={() => setShowSettings((v) => !v)}
          aria-expanded={showSettings}
          className="flex w-full items-center justify-between px-4 py-3 text-left"
        >
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-[var(--color-primary)]" />
            <span className="text-sm font-semibold text-slate-900">
              Page settings
            </span>
            <span className="text-xs text-slate-500">
              Title, SEO, canonical URL
            </span>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-slate-500 transition-transform ${
              showSettings ? "rotate-180" : ""
            }`}
          />
        </button>
        {showSettings ? (
          <div className="border-t border-slate-200 p-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <MetaField
                label="Display title"
                helper="Shown in the dashboard and breadcrumbs."
                value={meta.title}
                onChange={(v) => setMeta({ ...meta, title: v })}
                max={120}
              />
              <MetaField
                label="SEO title"
                helper="Shown in Google search results. 50–60 characters."
                value={meta.seoTitle}
                onChange={(v) => setMeta({ ...meta, seoTitle: v })}
                max={120}
              />
              <div className="md:col-span-2">
                <MetaField
                  label="Meta description"
                  helper="Shown in Google snippets. 150–160 characters."
                  value={meta.metaDescription}
                  onChange={(v) => setMeta({ ...meta, metaDescription: v })}
                  max={300}
                  multiline
                />
              </div>
              <div className="md:col-span-2">
                <MetaField
                  label="Canonical URL"
                  helper="Tells search engines the preferred URL for this page."
                  value={meta.canonicalUrl}
                  onChange={(v) => setMeta({ ...meta, canonicalUrl: v })}
                  max={500}
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onSaveMeta}
                disabled={savingMeta}
                className="inline-flex items-center gap-1.5 rounded-md bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingMeta ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Save settings
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Sections list */}
        <aside
          className="rounded-xl border border-slate-200 bg-white p-3"
        >
          <p className="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Sections
          </p>
          <ul className="space-y-1">
            {sections.map((s, i) => {
              const label = SECTION_LABEL[s.type as SectionType] ?? s.type;
              const st = status[s.id] ?? "saved";
              const active = s.id === selectedId;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(s.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors ${
                      active
                        ? "bg-[var(--color-primary)]/8 text-[var(--color-primary)]"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="min-w-0 flex-1 truncate">
                      <span className="mr-1 text-[10px] font-mono text-slate-400">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {label}
                    </span>
                    {s.hasDraft ? (
                      <span title="Has unsaved draft">
                        <CircleDot className="h-3.5 w-3.5 text-amber-600" />
                      </span>
                    ) : st === "saving" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Form */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Editing
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                {SECTION_LABEL[selected.type as SectionType] ?? selected.type}
              </h2>
            </div>
            <StatusPill status={selectedStatus} hasDraft={selected.hasDraft} />
          </div>

          {errorMessages[selected.id] ? (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Save failed</p>
                <p className="mt-0.5">{errorMessages[selected.id]}</p>
                {Object.keys(errors[selected.id] ?? {}).length > 0 ? (
                  <p className="mt-1 text-xs">
                    Highlighted field(s) below need attention.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          <SectionForm
            fields={fields}
            value={selected.data}
            errors={errors[selected.id] ?? {}}
            onChange={(next) => handleChange(selected.id, next)}
          />

          {/* Style panel — colors for every section */}
          <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50/60 p-5">
            <div className="flex items-center gap-2">
              <Paintbrush className="h-4 w-4 text-[var(--color-primary)]" />
              <h3 className="text-sm font-semibold text-slate-900">
                Section style
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Override the section background and text colors. Leave empty to
              use the default styling.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
              <ColorPicker
                label="Background color"
                value={
                  ((selected.data.style ?? {}) as { bg?: string }).bg ?? ""
                }
                onChange={(v) => {
                  const prevStyle =
                    (selected.data.style ?? {}) as { bg?: string; text?: string };
                  handleChange(selected.id, {
                    ...selected.data,
                    style: { ...prevStyle, bg: v },
                  });
                }}
              />
              <ColorPicker
                label="Text color"
                value={
                  ((selected.data.style ?? {}) as { text?: string }).text ?? ""
                }
                onChange={(v) => {
                  const prevStyle =
                    (selected.data.style ?? {}) as { bg?: string; text?: string };
                  handleChange(selected.id, {
                    ...selected.data,
                    style: { ...prevStyle, text: v },
                  });
                }}
              />
            </div>
          </div>
        </section>

      </div>

      {/* Publish modal */}
      {showPublishModal ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-amber-50 text-amber-700">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Publish changes to the live site?
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  This will update <span className="font-mono">/{pageSlug}</span> on
                  nmj-group.qa. The previous version is saved in revision history.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onPublish}
                disabled={isPublishing}
                className="inline-flex items-center gap-1.5 rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPublishing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {isPublishing ? "Publishing…" : "Publish"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function MetaField({
  label,
  helper,
  value,
  onChange,
  max,
  multiline,
}: {
  label: string;
  helper?: string;
  value: string;
  onChange: (v: string) => void;
  max?: number;
  multiline?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-800">{label}</label>
      {helper ? (
        <p className="mt-0.5 text-xs text-slate-500">{helper}</p>
      ) : null}
      {multiline ? (
        <textarea
          value={value}
          maxLength={max}
          rows={3}
          onChange={(e) => onChange(e.target.value)}
          className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15"
        />
      ) : (
        <input
          type="text"
          value={value}
          maxLength={max}
          onChange={(e) => onChange(e.target.value)}
          className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15"
        />
      )}
      {max ? (
        <p className="mt-1 text-right text-[11px] text-slate-400">
          {value.length} / {max}
        </p>
      ) : null}
    </div>
  );
}

function StatusPill({ status, hasDraft }: { status: SaveStatus; hasDraft: boolean }) {
  if (status === "saving") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
        <Loader2 className="h-3 w-3 animate-spin" />
        Saving…
      </span>
    );
  }
  if (status === "dirty") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
        <CircleDot className="h-3 w-3" />
        Editing…
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-800 ring-1 ring-red-200">
        <AlertTriangle className="h-3 w-3" />
        Error
      </span>
    );
  }
  if (hasDraft) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
        <Save className="h-3 w-3" />
        Saved draft
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
      <CheckCircle2 className="h-3 w-3" />
      Published
    </span>
  );
}

