"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { Container } from "@/components/ui/container";

export function MapEmbed({ data }: { data: Record<string, unknown> }) {
  const h2 = (data.h2 as string) ?? "Our Location";
  const paragraph = data.paragraph as string | undefined;
  const embedUrl = data.embedUrl as string;
  const captionLabel = (data.captionLabel as string) ?? "View on Google Maps";
  const captionHref = data.captionHref as string;
  const styleObj = (data.style ?? {}) as { bg?: string; text?: string };
  const inlineStyle: React.CSSProperties = {};
  if (styleObj.bg) inlineStyle.backgroundColor = styleObj.bg;
  if (styleObj.text) inlineStyle.color = styleObj.text;

  const [loaded, setLoaded] = useState(false);

  return (
    <section style={inlineStyle} className="py-16 md:py-24">
      <Container>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl dark:text-white">
          {h2}
        </h2>
        {paragraph ? (
          <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-400">{paragraph}</p>
        ) : null}

        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10">
          {loaded ? (
            <iframe
              title="Map of NMJ Group, Doha, Qatar"
              src={embedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block h-[360px] w-full md:h-[420px]"
            />
          ) : (
            <button
              type="button"
              onClick={() => setLoaded(true)}
              aria-label="Load interactive map"
              className="group flex h-[360px] w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-100 to-slate-200 transition-colors hover:from-slate-200 hover:to-slate-300 dark:from-slate-800 dark:to-slate-900 dark:hover:from-slate-700 dark:hover:to-slate-800 md:h-[420px]"
            >
              <MapPin className="h-10 w-10 text-[var(--color-primary)] dark:text-[var(--color-accent)]" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Click to load interactive map
              </span>
            </button>
          )}
        </div>

        <p className="mt-4 text-sm">
          <a
            href={captionHref}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[var(--color-primary)] hover:underline"
          >
            {captionLabel}
          </a>
        </p>
      </Container>
    </section>
  );
}
