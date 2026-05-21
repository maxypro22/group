"use client";

import { Pipette, X } from "lucide-react";

// Brand-aligned + neutral preset palette. "" = clear / use default.
const PRESETS: Array<{ value: string; label: string }> = [
  { value: "", label: "Default" },
  { value: "#ffffff", label: "White" },
  { value: "#f8fafc", label: "Light surface" },
  { value: "#0b1220", label: "Near-black" },
  { value: "#0b1f33", label: "Deep navy" },
  { value: "#0f3a5f", label: "Brand primary" },
  { value: "#c8a85a", label: "Brand accent" },
  { value: "#fef3c7", label: "Soft cream" },
  { value: "#e0f2fe", label: "Sky" },
  { value: "#fee2e2", label: "Soft red" },
  { value: "#dcfce7", label: "Mint" },
];

export function ColorPicker({
  label,
  value,
  onChange,
  helper,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  helper?: string;
}) {
  const current = (value ?? "").trim();
  const isHex = /^#[0-9a-fA-F]{6}$/.test(current);

  return (
    <div>
      <label className="block text-sm font-medium text-slate-800">{label}</label>
      {helper ? <p className="mt-0.5 text-xs text-slate-500">{helper}</p> : null}

      <div className="mt-1.5 flex items-center gap-2">
        <div className="relative">
          <span
            aria-hidden="true"
            className="block h-9 w-9 rounded-md border border-slate-300 shadow-inner"
            style={{
              background:
                current && current !== ""
                  ? current
                  : "repeating-linear-gradient(45deg, #e2e8f0 0 8px, #f8fafc 8px 16px)",
            }}
          />
          <input
            type="color"
            value={isHex ? current : "#ffffff"}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`${label} color picker`}
            className="absolute inset-0 h-9 w-9 cursor-pointer opacity-0"
          />
        </div>

        <input
          type="text"
          value={current}
          placeholder="#hex, var(--…), or empty"
          maxLength={40}
          onChange={(e) => onChange(e.target.value)}
          className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-900 shadow-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15"
        />

        {current ? (
          <button
            type="button"
            onClick={() => onChange("")}
            title="Clear (use default)"
            aria-label="Clear color"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-slate-300 text-slate-500 hover:bg-slate-50 hover:text-red-700"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.value || "default"}
            type="button"
            onClick={() => onChange(p.value)}
            title={p.label}
            aria-label={p.label}
            className={`h-6 w-6 rounded-md border transition-transform hover:scale-110 ${
              current === p.value
                ? "border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/30"
                : "border-slate-300"
            }`}
            style={{
              background:
                p.value === ""
                  ? "repeating-linear-gradient(45deg, #e2e8f0 0 4px, #f8fafc 4px 8px)"
                  : p.value,
            }}
          />
        ))}
        <span className="ml-1 inline-flex items-center text-xs text-slate-400">
          <Pipette className="mr-1 h-3 w-3" />
          presets
        </span>
      </div>
    </div>
  );
}
