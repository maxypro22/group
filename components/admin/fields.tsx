"use client";

import { Plus, Trash2, GripVertical } from "lucide-react";
import type { Field } from "@/lib/cms/section-config";
import type React from "react";

type Updater = (next: unknown) => void;

export function SectionForm({
  fields,
  value,
  errors,
  onChange,
}: {
  fields: Field[];
  value: Record<string, unknown>;
  errors: Record<string, string>;
  onChange: (next: Record<string, unknown>) => void;
}) {
  const set = (key: string, next: unknown) => {
    onChange({ ...value, [key]: next });
  };

  return (
    <div className="space-y-6">
      {fields.map((f) => (
        <FieldView
          key={f.key}
          field={f}
          value={value[f.key]}
          onChange={(v) => set(f.key, v)}
          path={f.key}
          errors={errors}
        />
      ))}
    </div>
  );
}

function FieldView({
  field,
  value,
  onChange,
  path,
  errors,
}: {
  field: Field;
  value: unknown;
  onChange: Updater;
  path: string;
  errors: Record<string, string>;
}) {
  const err = errors[path];

  switch (field.kind) {
    case "text":
      return (
        <Group label={field.label} helper={field.helper} error={err}>
          <TextInput
            value={(value as string) ?? ""}
            onChange={onChange}
            max={field.max}
          />
          {field.max ? (
            <Counter value={(value as string) ?? ""} max={field.max} />
          ) : null}
        </Group>
      );

    case "textarea":
      return (
        <Group label={field.label} helper={field.helper} error={err}>
          <TextArea
            value={(value as string) ?? ""}
            onChange={onChange}
            max={field.max}
          />
          {field.max ? (
            <Counter value={(value as string) ?? ""} max={field.max} />
          ) : null}
        </Group>
      );

    case "url":
      return (
        <Group label={field.label} helper={field.helper} error={err}>
          <TextInput
            value={(value as string) ?? ""}
            onChange={onChange}
            placeholder="https://… or /path/"
          />
        </Group>
      );

    case "select":
      return (
        <Group label={field.label} helper={field.helper} error={err}>
          <select
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
            className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15"
          >
            <option value="">— select —</option>
            {field.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Group>
      );

    case "image":
      return (
        <Group label={field.label} helper={field.helper} error={err}>
          <TextInput
            value={(value as string) ?? ""}
            onChange={onChange}
            placeholder="https://…/image.jpg"
          />
          {typeof value === "string" && value ? (
            <div className="mt-2 overflow-hidden rounded-md border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={value as string}
                alt=""
                className="block max-h-40 w-auto object-contain"
              />
            </div>
          ) : null}
        </Group>
      );

    case "cta":
      return (
        <Group label={field.label} helper={field.helper} error={err}>
          <CtaField
            value={(value as { label?: string; href?: string }) ?? undefined}
            onChange={onChange}
            labelErr={errors[`${path}.label`]}
            hrefErr={errors[`${path}.href`]}
          />
        </Group>
      );

    case "string-list":
      return (
        <Group label={field.label} helper={field.helper} error={err}>
          <StringListField
            value={(value as string[]) ?? []}
            onChange={onChange}
            maxItems={field.maxItems}
          />
        </Group>
      );

    case "card-list":
      return (
        <Group label={field.label} helper={field.helper} error={err}>
          <CardListField
            value={(value as Array<Record<string, unknown>>) ?? []}
            onChange={onChange}
            item={field.item ?? []}
            maxItems={field.maxItems}
            minItems={field.minItems}
            path={path}
            errors={errors}
          />
        </Group>
      );
  }
}

/* ───────────────────────── Primitives ───────────────────────── */

function Group({
  label,
  helper,
  error,
  children,
}: {
  label: string;
  helper?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-800">{label}</label>
      {helper ? <p className="mt-0.5 text-xs text-slate-500">{helper}</p> : null}
      <div className="mt-1.5">{children}</div>
      {error ? <p className="mt-1 text-xs text-red-700">{error}</p> : null}
    </div>
  );
}

function TextInput({
  value,
  onChange,
  max,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  max?: number;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      maxLength={max}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15"
    />
  );
}

function TextArea({
  value,
  onChange,
  max,
}: {
  value: string;
  onChange: (v: string) => void;
  max?: number;
}) {
  return (
    <textarea
      value={value}
      maxLength={max}
      rows={4}
      onChange={(e) => onChange(e.target.value)}
      className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15"
    />
  );
}

function Counter({ value, max }: { value: string; max: number }) {
  const len = value?.length ?? 0;
  const ratio = len / max;
  const cls = ratio > 0.95 ? "text-red-700" : ratio > 0.8 ? "text-amber-700" : "text-slate-400";
  return (
    <p className={`mt-1 text-right text-[11px] ${cls}`}>
      {len} / {max}
    </p>
  );
}

function CtaField({
  value,
  onChange,
  labelErr,
  hrefErr,
}: {
  value?: { label?: string; href?: string };
  onChange: Updater;
  labelErr?: string;
  hrefErr?: string;
}) {
  const label = value?.label ?? "";
  const href = value?.href ?? "";

  function update(nextLabel: string, nextHref: string) {
    if (!nextLabel && !nextHref) onChange(undefined);
    else onChange({ label: nextLabel, href: nextHref });
  }

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_2fr]">
      <div>
        <input
          type="text"
          placeholder="Label"
          value={label}
          maxLength={80}
          onChange={(e) => update(e.target.value, href)}
          className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15"
        />
        {labelErr ? <p className="mt-1 text-xs text-red-700">{labelErr}</p> : null}
      </div>
      <div>
        <input
          type="text"
          placeholder="/path/ or https://…"
          value={href}
          onChange={(e) => update(label, e.target.value)}
          className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15"
        />
        {hrefErr ? <p className="mt-1 text-xs text-red-700">{hrefErr}</p> : null}
      </div>
    </div>
  );
}

function StringListField({
  value,
  onChange,
  maxItems,
}: {
  value: string[];
  onChange: Updater;
  maxItems?: number;
}) {
  const update = (next: string[]) => onChange(next);
  const add = () => {
    if (maxItems && value.length >= maxItems) return;
    update([...value, ""]);
  };
  const remove = (i: number) => update(value.filter((_, idx) => idx !== i));
  const set = (i: number, v: string) =>
    update(value.map((s, idx) => (idx === i ? v : s)));

  return (
    <div className="space-y-2">
      {value.map((s, i) => (
        <div key={i} className="flex items-start gap-2">
          <div className="grid h-9 w-6 shrink-0 place-items-center text-xs text-slate-400">
            {i + 1}.
          </div>
          <textarea
            value={s}
            rows={2}
            onChange={(e) => set(i, e.target.value)}
            className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15"
          />
          <button
            type="button"
            onClick={() => remove(i)}
            aria-label="Remove item"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      {!maxItems || value.length < maxItems ? (
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add item
        </button>
      ) : null}
    </div>
  );
}

function CardListField({
  value,
  onChange,
  item,
  maxItems,
  minItems = 1,
  path,
  errors,
}: {
  value: Array<Record<string, unknown>>;
  onChange: Updater;
  item: Field[];
  maxItems?: number;
  minItems?: number;
  path: string;
  errors: Record<string, string>;
}) {
  const set = (next: Array<Record<string, unknown>>) => onChange(next);
  const add = () => {
    if (maxItems && value.length >= maxItems) return;
    const empty: Record<string, unknown> = {};
    item.forEach((f) => {
      if (f.kind === "string-list") empty[f.key] = [];
      else if (f.kind === "card-list") empty[f.key] = [];
      else empty[f.key] = "";
    });
    set([...value, empty]);
  };
  const remove = (i: number) => {
    if (value.length <= minItems) return;
    set(value.filter((_, idx) => idx !== i));
  };
  const setItem = (i: number, next: Record<string, unknown>) =>
    set(value.map((row, idx) => (idx === i ? next : row)));

  return (
    <div className="space-y-3">
      {value.map((row, i) => (
        <div
          key={i}
          className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"
        >
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <GripVertical className="h-3.5 w-3.5 text-slate-400" />
              Item {i + 1}
            </div>
            <button
              type="button"
              onClick={() => remove(i)}
              disabled={value.length <= minItems}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-500 hover:bg-slate-200 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          </div>
          <div className="space-y-3">
            {item.map((sub) => (
              <FieldView
                key={sub.key}
                field={sub}
                value={row[sub.key]}
                onChange={(v) => setItem(i, { ...row, [sub.key]: v })}
                path={`${path}.${i}.${sub.key}`}
                errors={errors}
              />
            ))}
          </div>
        </div>
      ))}
      {!maxItems || value.length < maxItems ? (
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add item
        </button>
      ) : null}
    </div>
  );
}
