import {
  Building2,
  Layers,
  Network,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Sparkles,
  Hotel,
  HardHat,
  PartyPopper,
  Briefcase,
  Cpu,
  Rocket,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { parseSection, type SectionType } from "@/lib/validation/sections";
import { ContactForm } from "@/components/sections/contact-form";
import { MapEmbed } from "@/components/sections/map-embed";

type CtaShape = { label: string; href: string };

function CtaPair({
  primary,
  secondary,
  primaryVariant = "primary",
  secondaryVariant = "secondary",
}: {
  primary?: CtaShape;
  secondary?: CtaShape;
  primaryVariant?: "primary" | "ghost-light";
  secondaryVariant?: "secondary" | "ghost-light";
}) {
  if (!primary && !secondary) return null;
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      {primary ? (
        <ButtonLink href={primary.href} variant={primaryVariant}>
          {primary.label}
        </ButtonLink>
      ) : null}
      {secondary ? (
        <ButtonLink href={secondary.href} variant={secondaryVariant}>
          {secondary.label}
        </ButtonLink>
      ) : null}
    </div>
  );
}

function Hero({ data }: { data: Record<string, unknown> }) {
  const variant = (data.variant as string) ?? "sub";
  const h1 = data.h1 as string;
  const paragraph = data.paragraph as string | undefined;
  const primaryCta = data.primaryCta as CtaShape | undefined;
  const secondaryCta = data.secondaryCta as CtaShape | undefined;

  const isHome = variant === "home";

  if (isHome) {
    return (
      <section style={styleAttr(data)} className="relative bg-white dark:bg-[var(--color-bg)]">
        <Container className="grid items-center gap-10 py-20 md:py-28 lg:grid-cols-2 lg:gap-16">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white md:text-5xl lg:text-6xl">
              {h1}
            </h1>
            {paragraph ? (
              <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400 md:text-lg">
                {paragraph}
              </p>
            ) : null}
            <CtaPair
              primary={primaryCta}
              secondary={secondaryCta}
              primaryVariant="primary"
              secondaryVariant="secondary"
            />
          </div>
          <div
            aria-hidden="true"
            className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-slate-200 via-slate-100 to-slate-300 dark:from-slate-800 dark:via-slate-700 dark:to-slate-900 lg:aspect-[5/4]"
          />
        </Container>
      </section>
    );
  }

  return (
    <section
      style={styleAttr(data)}
      className="relative min-h-[320px] bg-white md:min-h-[380px] dark:bg-[#202124]! dark:text-white!"
    >
      <Container className="flex h-full flex-col justify-center py-16 md:py-20">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">
            {h1}
          </h1>
          {paragraph ? (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-400 md:text-lg">
              {paragraph}
            </p>
          ) : null}
          <CtaPair
            primary={primaryCta}
            secondary={secondaryCta}
            primaryVariant="primary"
            secondaryVariant="secondary"
          />
        </div>
      </Container>
    </section>
  );
}

function SectionHeader({ h2, intro }: { h2: string; intro?: string }) {
  return (
    <div className="max-w-3xl">
      <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">
        {h2}
      </h2>
      {intro ? (
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-400">{intro}</p>
      ) : null}
    </div>
  );
}

function Card({
  title,
  body,
  icon,
}: {
  title: string;
  body?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#2a2b2e] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_10px_30px_rgba(37,99,235,0.18)]">
      {icon ? <div className="mb-4 text-[var(--color-primary)]">{icon}</div> : null}
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
      {body ? <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{body}</p> : null}
    </div>
  );
}

type Style = { bg?: string; text?: string };
function styleAttr(data: Record<string, unknown>): React.CSSProperties | undefined {
  const s = (data.style ?? {}) as Style;
  const bg = s.bg && s.bg.length > 0 ? s.bg : undefined;
  const text = s.text && s.text.length > 0 ? s.text : undefined;
  if (!bg && !text) return undefined;
  const style: React.CSSProperties = {};
  if (bg) style.backgroundColor = bg;
  if (text) style.color = text;
  return style;
}

const ICONS: Record<string, React.ReactNode> = {
  building: <Building2 className="h-7 w-7" />,
  layers: <Layers className="h-7 w-7" />,
  network: <Network className="h-7 w-7" />,
  hotel: <Hotel className="h-7 w-7" />,
  brief: <Briefcase className="h-7 w-7" />,
  hardhat: <HardHat className="h-7 w-7" />,
  party: <PartyPopper className="h-7 w-7" />,
  cpu: <Cpu className="h-7 w-7" />,
  sparkles: <Sparkles className="h-7 w-7" />,
  rocket: <Rocket className="h-7 w-7" />,
  "map-pin": <MapPin className="h-6 w-6" />,
  phone: <Phone className="h-6 w-6" />,
  mail: <Mail className="h-6 w-6" />,
  linkedin: <Linkedin className="h-6 w-6" />,
};

function Snapshot({ data }: { data: Record<string, unknown> }) {
  const h2 = data.h2 as string;
  const cards = (data.cards as Array<{ title: string; body: string; icon?: string }>) ?? [];
  return (
    <section style={styleAttr(data)} className="py-16 md:py-24">
      <Container>
        <SectionHeader h2={h2} />
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {cards.map((c) => (
            <Card key={c.title} title={c.title} body={c.body} icon={ICONS[c.icon ?? ""] ?? ICONS.building} />
          ))}
        </div>
      </Container>
    </section>
  );
}

function CoreIdentity({ data }: { data: Record<string, unknown> }) {
  const h2 = data.h2 as string;
  const boxes = (data.boxes as Array<{ title: string; body: string }>) ?? [];
  return (
    <section style={styleAttr(data)} className="bg-[var(--color-surface)] py-16 md:py-24">
      <Container>
        <SectionHeader h2={h2} />
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {boxes.map((b) => (
            <div
              key={b.title}
              className="rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#2a2b2e] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_10px_30px_rgba(37,99,235,0.18)]"
            >
              <h3 className="text-base font-semibold uppercase tracking-wide text-[var(--color-primary)]">
                {b.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-300">{b.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function DivisionsSummary({ data }: { data: Record<string, unknown> }) {
  const h2 = data.h2 as string;
  const intro = data.intro as string | undefined;
  const cards = (data.cards as Array<{ title: string; body: string }>) ?? [];
  const cta = data.cta as CtaShape | undefined;
  return (
    <section style={styleAttr(data)} className="py-16 md:py-24">
      <Container>
        <SectionHeader h2={h2} intro={intro} />
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => (
            <Card key={c.title} title={c.title} body={c.body} />
          ))}
        </div>
        {cta ? (
          <div className="mt-10">
            <ButtonLink href={cta.href}>{cta.label}</ButtonLink>
          </div>
        ) : null}
      </Container>
    </section>
  );
}

function LeadershipPreview({ data }: { data: Record<string, unknown> }) {
  const h2 = data.h2 as string;
  const text = data.text as string;
  const bullets = (data.bullets as string[]) ?? [];
  const cta = data.cta as CtaShape | undefined;
  return (
    <section style={styleAttr(data)} className="bg-[var(--color-surface)] py-16 md:py-24">
      <Container>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-slate-200 via-slate-100 to-slate-300 dark:from-slate-800 dark:via-slate-700 dark:to-slate-900" />
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">
              {h2}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
            <ul className="mt-6 space-y-3">
              {bullets.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--color-accent)]" />
                  <span className="text-slate-700 dark:text-slate-300">{b}</span>
                </li>
              ))}
            </ul>
            {cta ? (
              <div className="mt-6">
                <ButtonLink href={cta.href} variant="secondary">
                  {cta.label}
                </ButtonLink>
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}

function FutureExpansion({ data }: { data: Record<string, unknown> }) {
  const h2 = data.h2 as string;
  const cards = (data.cards as Array<{ title: string }>) ?? [];
  const icons = [Rocket, Building2, HardHat, Cpu];
  return (
    <section style={styleAttr(data)} className="py-12 md:py-16">
      <Container>
        <SectionHeader h2={h2} />
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {cards.map((c, i) => {
            const Icon = icons[i % icons.length];
            return (
              <div
                key={c.title}
                className="flex flex-col items-start rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#2a2b2e] p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_10px_30px_rgba(37,99,235,0.18)]"
              >
                <Icon className="h-6 w-6 text-[var(--color-primary)]" />
                <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {c.title}
                </p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

function CtaBand({ data }: { data: Record<string, unknown> }) {
  const h2 = data.h2 as string;
  const paragraph = data.paragraph as string | undefined;
  const phone = data.phone as string | undefined;
  const email = data.email as string | undefined;
  const primaryCta = data.primaryCta as CtaShape | undefined;
  const secondaryCta = data.secondaryCta as CtaShape | undefined;
  return (
    <section style={styleAttr(data)} className="bg-[var(--color-cta-bg)] py-12 text-white md:py-16">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{h2}</h2>
          {paragraph ? (
            <p className="mt-3 text-slate-200">{paragraph}</p>
          ) : null}
          {phone || email ? (
            <p className="mt-4 text-sm text-slate-300">
              {phone ? (
                <a className="hover:text-white" href={`tel:${phone.replace(/\s/g, "")}`}>
                  {phone}
                </a>
              ) : null}
              {phone && email ? "  ·  " : null}
              {email ? (
                <a className="hover:text-white" href={`mailto:${email}`}>
                  {email}
                </a>
              ) : null}
            </p>
          ) : null}
          <div className="mt-6 flex justify-center">
            <CtaPair
              primary={primaryCta}
              secondary={secondaryCta}
              primaryVariant="primary"
              secondaryVariant="ghost-light"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}

function AboutText({ data }: { data: Record<string, unknown> }) {
  const h2 = data.h2 as string;
  const paragraphs = (data.paragraphs as string[]) ?? [];
  return (
    <section style={styleAttr(data)} className="py-16 md:py-24">
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-slate-200 via-slate-100 to-slate-300 dark:from-slate-800 dark:via-slate-700 dark:to-slate-900" />
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">
              {h2}
            </h2>
            <div className="mt-4 space-y-4">
              {paragraphs.map((p, i) => (
                <p key={i} className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

function WhatDrivesUs({ data }: { data: Record<string, unknown> }) {
  const h2 = data.h2 as string;
  const mission = data.mission as string;
  const vision = data.vision as string;
  const values = (data.values as string[]) ?? [];
  return (
    <section style={styleAttr(data)} className="bg-[var(--color-surface)] py-16 md:py-24">
      <Container>
        <SectionHeader h2={h2} />
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#2a2b2e] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_10px_30px_rgba(37,99,235,0.18)]">
            <h3 className="text-base font-semibold uppercase tracking-wide text-[var(--color-primary)]">
              Mission
            </h3>
            <p className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-300">{mission}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#2a2b2e] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_10px_30px_rgba(37,99,235,0.18)]">
            <h3 className="text-base font-semibold uppercase tracking-wide text-[var(--color-primary)]">
              Vision
            </h3>
            <p className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-300">{vision}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#2a2b2e] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_10px_30px_rgba(37,99,235,0.18)]">
            <h3 className="text-base font-semibold uppercase tracking-wide text-[var(--color-primary)]">
              Core Values
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-slate-700 dark:text-slate-300">
              {values.map((v) => (
                <li key={v} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" />
                  {v}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}

function WhatWeOffer({ data }: { data: Record<string, unknown> }) {
  const h2 = data.h2 as string;
  const cards = (data.cards as Array<{ title: string; body: string }>) ?? [];
  const icons = [Hotel, PartyPopper, HardHat, Briefcase, Cpu];
  return (
    <section style={styleAttr(data)} className="py-16 md:py-24">
      <Container>
        <SectionHeader h2={h2} />
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((c, i) => {
            const Icon = icons[i % icons.length];
            return (
              <Card
                key={c.title}
                title={c.title}
                body={c.body}
                icon={<Icon className="h-7 w-7" />}
              />
            );
          })}
        </div>
      </Container>
    </section>
  );
}

function LeadershipMessage({ data }: { data: Record<string, unknown> }) {
  const h2 = data.h2 as string;
  const paragraphs = (data.paragraphs as string[]) ?? [];
  return (
    <section style={styleAttr(data)} className="bg-[var(--color-surface)] py-16 md:py-24">
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          <div className="aspect-[4/5] rounded-2xl bg-gradient-to-br from-slate-300 via-slate-200 to-slate-400 dark:from-slate-800 dark:via-slate-700 dark:to-slate-900 lg:aspect-auto" />
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">
              {h2}
            </h2>
            <div className="mt-4 space-y-4">
              {paragraphs.map((p, i) => (
                <p key={i} className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

function DivisionsIntro({ data }: { data: Record<string, unknown> }) {
  const h2 = data.h2 as string;
  const paragraph = data.paragraph as string;
  return (
    <section style={styleAttr(data)} className="py-16 md:py-24">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">
            {h2}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">{paragraph}</p>
        </div>
      </Container>
    </section>
  );
}

function DivisionBlock({ data }: { data: Record<string, unknown> }) {
  const h2 = data.h2 as string;
  const intro = data.intro as string;
  const brands = (data.brands as Array<{ name: string; body: string; href?: string }>) ?? [];
  return (
    <section style={styleAttr(data)} className="border-t border-slate-200 py-16 md:py-24 dark:border-white/10">
      <Container>
        <SectionHeader h2={h2} intro={intro} />
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {brands.map((b) => (
            <div
              key={b.name}
              className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#2a2b2e] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_10px_30px_rgba(37,99,235,0.18)]"
            >
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{b.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{b.body}</p>
              {b.href ? (
                <div className="mt-4">
                  <ButtonLink href={b.href} variant="secondary">
                    {b.href.startsWith("/") ? "Contact" : "Visit Website"}
                  </ButtonLink>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function ContactInfo({ data }: { data: Record<string, unknown> }) {
  const h2 = data.h2 as string;
  const cards =
    (data.cards as Array<{ title: string; value: string; href: string; icon?: string }>) ?? [];
  return (
    <section style={styleAttr(data)} className="py-16 md:py-24">
      <Container>
        <SectionHeader h2={h2} />
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => {
            const isHttp = /^https?:/.test(c.href);
            return (
              <a
                key={c.title}
                href={c.href}
                {...(isHttp
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#2a2b2e] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-primary)] hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_10px_30px_rgba(37,99,235,0.18)]"
              >
                <div className="text-[var(--color-primary)]">{ICONS[c.icon ?? ""] ?? <MapPin className="h-6 w-6" />}</div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {c.title}
                </p>
                <p className="mt-1 text-base font-medium text-slate-900 dark:text-white group-hover:text-[var(--color-primary)]">
                  {c.value}
                </p>
              </a>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

const RENDERERS: Record<string, React.ComponentType<{ data: Record<string, unknown> }>> = {
  hero: Hero,
  snapshot: Snapshot,
  "core-identity": CoreIdentity,
  "divisions-summary": DivisionsSummary,
  "leadership-preview": LeadershipPreview,
  "future-expansion": FutureExpansion,
  "cta-band": CtaBand,
  "about-text": AboutText,
  "what-drives-us": WhatDrivesUs,
  "what-we-offer": WhatWeOffer,
  "leadership-message": LeadershipMessage,
  "divisions-intro": DivisionsIntro,
  "division-block": DivisionBlock,
  "contact-info": ContactInfo,
  "contact-form": ContactForm,
  map: MapEmbed,
};

export function RenderSection({
  type,
  data,
  hidden,
}: {
  type: string;
  data: string;
  hidden: boolean;
}) {
  if (hidden) return null;
  const Component = RENDERERS[type];
  if (!Component) return null;
  const parsed = parseSection(type as SectionType, data);
  if (!parsed) return null;
  return <Component data={parsed as Record<string, unknown>} />;
}

/** Variant for the admin live preview — accepts an already-parsed data object. */
export function RenderSectionData({
  type,
  data,
}: {
  type: string;
  data: Record<string, unknown>;
}) {
  const Component = RENDERERS[type];
  if (!Component) return null;
  return <Component data={data} />;
}
