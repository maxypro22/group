import { z } from "zod";

const url = z.string().max(2000);

const cta = z.object({
  label: z.string().min(1).max(80),
  href: url,
});

/**
 * Per-section style overrides. Any section's data can carry these and the
 * renderer applies them via inline `style={{ backgroundColor, color }}`.
 * Empty string means "no override" (so a cleared color picker resets to default).
 */
const style = z
  .object({
    bg: z.string().max(40).optional().or(z.literal("")),
    text: z.string().max(40).optional().or(z.literal("")),
  })
  .partial()
  .optional();

export const sectionSchemas = {
  hero: z
    .object({
      variant: z.enum(["home", "sub"]).default("sub"),
      h1: z.string().min(1).max(200),
      paragraph: z.string().max(600).optional(),
      primaryCta: cta.optional(),
      secondaryCta: cta.optional(),
      imageUrl: url.optional(),
      imageAlt: z.string().max(200).optional(),
      style,
    }),
  snapshot: z.object({
    h2: z.string().min(1).max(200),
    cards: z
      .array(
        z.object({
          title: z.string().min(1).max(80),
          body: z.string().min(1).max(400),
          icon: z.string().max(40).optional(),
        }),
      )
      .min(1)
      .max(6),
    style,
  }),
  "core-identity": z.object({
    h2: z.string().min(1).max(200),
    boxes: z
      .array(
        z.object({
          title: z.string().min(1).max(80),
          body: z.string().min(1).max(600),
        }),
      )
      .min(1)
      .max(6),
    style,
  }),
  "divisions-summary": z.object({
    h2: z.string().min(1).max(200),
    intro: z.string().max(600).optional(),
    cards: z
      .array(
        z.object({
          title: z.string().min(1).max(80),
          body: z.string().min(1).max(400),
        }),
      )
      .min(1)
      .max(12),
    cta: cta.optional(),
    style,
  }),
  "leadership-preview": z.object({
    h2: z.string().min(1).max(200),
    text: z.string().max(600),
    bullets: z.array(z.string().min(1).max(120)).max(8),
    cta: cta.optional(),
    imageUrl: url.optional(),
    imageAlt: z.string().max(200).optional(),
    style,
  }),
  "future-expansion": z.object({
    h2: z.string().min(1).max(200),
    cards: z
      .array(z.object({ title: z.string().min(1).max(120) }))
      .min(1)
      .max(8),
    style,
  }),
  "cta-band": z.object({
    h2: z.string().min(1).max(200),
    paragraph: z.string().max(600).optional(),
    phone: z.string().max(40).optional(),
    email: z.string().max(120).optional(),
    primaryCta: cta.optional(),
    secondaryCta: cta.optional(),
    style,
  }),
  "about-text": z.object({
    h2: z.string().min(1).max(200),
    paragraphs: z.array(z.string().min(1).max(1200)).min(1).max(6),
    style,
  }),
  "what-drives-us": z.object({
    h2: z.string().min(1).max(200),
    mission: z.string().min(1).max(800),
    vision: z.string().min(1).max(800),
    values: z.array(z.string().min(1).max(80)).min(1).max(12),
    style,
  }),
  "what-we-offer": z.object({
    h2: z.string().min(1).max(200),
    cards: z
      .array(
        z.object({
          title: z.string().min(1).max(120),
          body: z.string().min(1).max(400),
        }),
      )
      .min(1)
      .max(8),
    style,
  }),
  "leadership-message": z.object({
    h2: z.string().min(1).max(200),
    paragraphs: z.array(z.string().min(1).max(1200)).min(1).max(6),
    style,
  }),
  "divisions-intro": z.object({
    h2: z.string().min(1).max(200),
    paragraph: z.string().min(1).max(800),
    style,
  }),
  "division-block": z.object({
    h2: z.string().min(1).max(200),
    intro: z.string().min(1).max(600),
    brands: z
      .array(
        z.object({
          name: z.string().min(1).max(120),
          body: z.string().min(1).max(400),
          href: url.optional(),
        }),
      )
      .min(1)
      .max(4),
    style,
  }),
  "contact-info": z.object({
    h2: z.string().min(1).max(200),
    cards: z
      .array(
        z.object({
          title: z.string().min(1).max(80),
          value: z.string().min(1).max(200),
          href: url,
          icon: z.string().max(40).optional(),
        }),
      )
      .min(1)
      .max(8),
    style,
  }),
  "contact-form": z.object({
    h2: z.string().min(1).max(200),
    intro: z.string().max(600).optional(),
    submitLabel: z.string().min(1).max(40),
    successMessage: z.string().min(1).max(300),
    style,
  }),
  map: z.object({
    h2: z.string().min(1).max(200),
    paragraph: z.string().max(600).optional(),
    embedUrl: url,
    captionLabel: z.string().min(1).max(200),
    captionHref: url,
    style,
  }),
} as const;

export type SectionType = keyof typeof sectionSchemas;

export function parseSection<T extends SectionType>(
  type: T,
  raw: string,
): z.infer<(typeof sectionSchemas)[T]> | null {
  const schema = sectionSchemas[type];
  if (!schema) return null;
  try {
    const json = JSON.parse(raw);
    const parsed = schema.safeParse(json);
    return parsed.success ? (parsed.data as z.infer<(typeof sectionSchemas)[T]>) : null;
  } catch {
    return null;
  }
}
