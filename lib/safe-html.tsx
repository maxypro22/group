import { sanitizeRichText } from "@/lib/sanitize";

export function SafeHtml({
  html,
  className,
}: {
  html: string;
  className?: string;
}) {
  const sanitized = sanitizeRichText(html);
  return (
    <div
      className={className}
      // Sanctioned single-use of dangerouslySetInnerHTML — see skills/SECURITY.md.
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
}
