import DOMPurify from "isomorphic-dompurify";

const RICH_TEXT_CONFIG = {
  ALLOWED_TAGS: ["p", "strong", "em", "a", "ul", "ol", "li", "h2", "h3", "br"],
  ALLOWED_ATTR: ["href", "target", "rel"],
  ALLOW_DATA_ATTR: false,
};

export function sanitizeRichText(html: string): string {
  const dirty = String(html ?? "");
  const clean = DOMPurify.sanitize(dirty, RICH_TEXT_CONFIG);
  return clean.replace(
    /<a\s+([^>]*?)target="_blank"([^>]*)>/gi,
    (_m, pre, post) =>
      `<a ${pre}target="_blank" rel="noopener noreferrer"${post}>`,
  );
}

const ALLOWED_URL_SCHEMES = ["http:", "https:", "mailto:", "tel:"];

export function isSafeUrl(value: string): boolean {
  if (typeof value !== "string" || value.length === 0) return false;
  if (value.startsWith("/")) return true; // relative
  try {
    const u = new URL(value);
    return ALLOWED_URL_SCHEMES.includes(u.protocol);
  } catch {
    return false;
  }
}
