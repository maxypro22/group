"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { CheckCircle2, AlertCircle, Loader2, Info, X } from "lucide-react";

type ToastKind = "success" | "error" | "info" | "loading";

type Toast = {
  id: number;
  kind: ToastKind;
  title: string;
  message?: string;
};

type Ctx = {
  toast: (t: Omit<Toast, "id">) => number;
  update: (id: number, patch: Omit<Toast, "id">) => void;
  dismiss: (id: number) => void;
};

const ToastCtx = createContext<Ctx | null>(null);

export function useToast(): Ctx {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: number) => {
    setToasts((arr) => arr.filter((t) => t.id !== id));
    const t = timers.current.get(id);
    if (t) {
      clearTimeout(t);
      timers.current.delete(id);
    }
  }, []);

  const schedule = useCallback(
    (id: number, kind: ToastKind) => {
      if (kind === "loading") return;
      const t = setTimeout(() => dismiss(id), kind === "error" ? 5500 : 3500);
      timers.current.set(id, t);
    },
    [dismiss],
  );

  const toast = useCallback<Ctx["toast"]>(
    (t) => {
      const id = ++idRef.current;
      setToasts((arr) => [...arr, { id, ...t }]);
      schedule(id, t.kind);
      return id;
    },
    [schedule],
  );

  const update = useCallback<Ctx["update"]>(
    (id, patch) => {
      setToasts((arr) => arr.map((t) => (t.id === id ? { id, ...patch } : t)));
      const prev = timers.current.get(id);
      if (prev) {
        clearTimeout(prev);
        timers.current.delete(id);
      }
      schedule(id, patch.kind);
    },
    [schedule],
  );

  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((t) => clearTimeout(t));
      map.clear();
    };
  }, []);

  return (
    <ToastCtx.Provider value={{ toast, update, dismiss }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:right-6 sm:items-end sm:px-0"
      >
        {toasts.map((t) => (
          <ToastView key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

function ToastView({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const styles: Record<ToastKind, string> = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
    error: "border-red-200 bg-red-50 text-red-900",
    info: "border-slate-200 bg-white text-slate-900",
    loading: "border-slate-200 bg-white text-slate-900",
  };
  const Icon =
    toast.kind === "success"
      ? CheckCircle2
      : toast.kind === "error"
        ? AlertCircle
        : toast.kind === "loading"
          ? Loader2
          : Info;
  return (
    <div
      role={toast.kind === "error" ? "alert" : "status"}
      className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${styles[toast.kind]}`}
    >
      <Icon
        className={`mt-0.5 h-5 w-5 shrink-0 ${
          toast.kind === "loading" ? "animate-spin text-slate-500" : ""
        }`}
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{toast.title}</p>
        {toast.message ? (
          <p className="mt-0.5 text-sm opacity-80">{toast.message}</p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="rounded-md p-1 text-slate-500 hover:bg-black/5"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
