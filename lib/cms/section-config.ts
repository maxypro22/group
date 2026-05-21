import type { SectionType } from "@/lib/validation/sections";

export type FieldKind =
  | "text"
  | "textarea"
  | "url"
  | "cta"
  | "string-list"
  | "card-list"
  | "image"
  | "select";

export type Field = {
  key: string;
  label: string;
  kind: FieldKind;
  helper?: string;
  max?: number;
  options?: Array<{ value: string; label: string }>;
  item?: Field[];
  min?: number;
  maxItems?: number;
  minItems?: number;
};

export const SECTION_LABEL: Record<SectionType, string> = {
  hero: "Hero",
  snapshot: "Group Overview Snapshot",
  "core-identity": "Core Identity",
  "divisions-summary": "Divisions Summary",
  "leadership-preview": "Leadership Preview",
  "future-expansion": "Future Expansion Strategy",
  "cta-band": "Final Contact CTA",
  "about-text": "About Body Text",
  "what-drives-us": "What Drives Us",
  "what-we-offer": "What We Offer",
  "leadership-message": "Leadership Message",
  "divisions-intro": "Divisions Intro",
  "division-block": "Division Block",
  "contact-info": "Contact Information",
  "contact-form": "Contact Form",
  map: "Location / Map",
};

const ctaField = (key: string, label: string): Field => ({
  key,
  label,
  kind: "cta",
  helper: 'Button label + link (relative "/about/" or full "https://…")',
});

export const SECTION_FIELDS: Record<SectionType, Field[]> = {
  hero: [
    {
      key: "variant",
      label: "Variant",
      kind: "select",
      helper: "Use “Home” for the homepage hero, “Sub” for other pages.",
      options: [
        { value: "home", label: "Home (tall)" },
        { value: "sub", label: "Sub-page (compact)" },
      ],
    },
    { key: "h1", label: "Heading (H1)", kind: "text", max: 200 },
    { key: "paragraph", label: "Subheading", kind: "textarea", max: 600 },
    ctaField("primaryCta", "Primary Button"),
    ctaField("secondaryCta", "Secondary Button"),
  ],
  snapshot: [
    { key: "h2", label: "Section Heading (H2)", kind: "text", max: 200 },
    {
      key: "cards",
      label: "Cards",
      kind: "card-list",
      minItems: 1,
      maxItems: 6,
      item: [
        { key: "title", label: "Title", kind: "text", max: 80 },
        { key: "body", label: "Body", kind: "textarea", max: 400 },
      ],
    },
  ],
  "core-identity": [
    { key: "h2", label: "Section Heading (H2)", kind: "text", max: 200 },
    {
      key: "boxes",
      label: "Identity Boxes",
      kind: "card-list",
      minItems: 1,
      maxItems: 6,
      item: [
        { key: "title", label: "Title", kind: "text", max: 80 },
        { key: "body", label: "Body", kind: "textarea", max: 600 },
      ],
    },
  ],
  "divisions-summary": [
    { key: "h2", label: "Section Heading (H2)", kind: "text", max: 200 },
    { key: "intro", label: "Intro Paragraph", kind: "textarea", max: 600 },
    {
      key: "cards",
      label: "Division Cards",
      kind: "card-list",
      minItems: 1,
      maxItems: 12,
      item: [
        { key: "title", label: "Title", kind: "text", max: 80 },
        { key: "body", label: "Body", kind: "textarea", max: 400 },
      ],
    },
    ctaField("cta", "Section Button"),
  ],
  "leadership-preview": [
    { key: "h2", label: "Section Heading (H2)", kind: "text", max: 200 },
    { key: "text", label: "Lead Paragraph", kind: "textarea", max: 600 },
    {
      key: "bullets",
      label: "Bullets",
      kind: "string-list",
      maxItems: 8,
    },
    ctaField("cta", "Button"),
    { key: "imageUrl", label: "Image URL", kind: "image" },
    { key: "imageAlt", label: "Image Alt Text", kind: "text", max: 200 },
  ],
  "future-expansion": [
    { key: "h2", label: "Section Heading (H2)", kind: "text", max: 200 },
    {
      key: "cards",
      label: "Cards",
      kind: "card-list",
      minItems: 1,
      maxItems: 8,
      item: [{ key: "title", label: "Title", kind: "text", max: 120 }],
    },
  ],
  "cta-band": [
    { key: "h2", label: "Section Heading (H2)", kind: "text", max: 200 },
    { key: "paragraph", label: "Paragraph", kind: "textarea", max: 600 },
    { key: "phone", label: "Phone (optional)", kind: "text", max: 40 },
    { key: "email", label: "Email (optional)", kind: "text", max: 120 },
    ctaField("primaryCta", "Primary Button"),
    ctaField("secondaryCta", "Secondary Button"),
  ],
  "about-text": [
    { key: "h2", label: "Section Heading (H2)", kind: "text", max: 200 },
    {
      key: "paragraphs",
      label: "Paragraphs",
      kind: "string-list",
      maxItems: 6,
    },
  ],
  "what-drives-us": [
    { key: "h2", label: "Section Heading (H2)", kind: "text", max: 200 },
    { key: "mission", label: "Mission", kind: "textarea", max: 800 },
    { key: "vision", label: "Vision", kind: "textarea", max: 800 },
    {
      key: "values",
      label: "Core Values",
      kind: "string-list",
      maxItems: 12,
    },
  ],
  "what-we-offer": [
    { key: "h2", label: "Section Heading (H2)", kind: "text", max: 200 },
    {
      key: "cards",
      label: "Offer Cards",
      kind: "card-list",
      minItems: 1,
      maxItems: 8,
      item: [
        { key: "title", label: "Title", kind: "text", max: 120 },
        { key: "body", label: "Body", kind: "textarea", max: 400 },
      ],
    },
  ],
  "leadership-message": [
    { key: "h2", label: "Section Heading (H2)", kind: "text", max: 200 },
    {
      key: "paragraphs",
      label: "Paragraphs",
      kind: "string-list",
      maxItems: 6,
    },
  ],
  "divisions-intro": [
    { key: "h2", label: "Section Heading (H2)", kind: "text", max: 200 },
    { key: "paragraph", label: "Paragraph", kind: "textarea", max: 800 },
  ],
  "division-block": [
    { key: "h2", label: "Division Heading (H2)", kind: "text", max: 200 },
    { key: "intro", label: "Intro", kind: "textarea", max: 600 },
    {
      key: "brands",
      label: "Brands / Companies",
      kind: "card-list",
      minItems: 1,
      maxItems: 4,
      item: [
        { key: "name", label: "Brand Name", kind: "text", max: 120 },
        { key: "body", label: "Description", kind: "textarea", max: 400 },
        { key: "href", label: "Link (website or /contact/)", kind: "url" },
      ],
    },
  ],
  "contact-info": [
    { key: "h2", label: "Section Heading (H2)", kind: "text", max: 200 },
    {
      key: "cards",
      label: "Contact Cards",
      kind: "card-list",
      minItems: 1,
      maxItems: 8,
      item: [
        { key: "title", label: "Card Title", kind: "text", max: 80 },
        { key: "value", label: "Displayed Value", kind: "text", max: 200 },
        { key: "href", label: "Link (URL / mailto: / tel:)", kind: "url" },
        {
          key: "icon",
          label: "Icon",
          kind: "select",
          options: [
            { value: "map-pin", label: "Location" },
            { value: "phone", label: "Phone" },
            { value: "mail", label: "Email" },
            { value: "linkedin", label: "LinkedIn" },
          ],
        },
      ],
    },
  ],
  "contact-form": [
    { key: "h2", label: "Section Heading (H2)", kind: "text", max: 200 },
    { key: "intro", label: "Intro", kind: "textarea", max: 600 },
    { key: "submitLabel", label: "Submit Button Label", kind: "text", max: 40 },
    { key: "successMessage", label: "Success Message", kind: "textarea", max: 300 },
  ],
  map: [
    { key: "h2", label: "Section Heading (H2)", kind: "text", max: 200 },
    { key: "paragraph", label: "Paragraph", kind: "textarea", max: 600 },
    {
      key: "embedUrl",
      label: "Google Maps Embed URL",
      kind: "url",
      helper: "Use the …?…output=embed share URL.",
    },
    { key: "captionLabel", label: "Caption Label", kind: "text", max: 200 },
    { key: "captionHref", label: "Caption Link", kind: "url" },
  ],
};
