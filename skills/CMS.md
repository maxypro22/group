# CMS.md

Re-read before touching the admin UI, content schema, or section components.

## Audience
- Non-technical NMJ Group staff on laptop or iPad. No HTML/Markdown/JSON exposed. UTF-8 + RTL-safe inputs.

## v1 scope
- Login / logout `/admin`.
- Dashboard: 4 pages (Home, About, Divisions, Contact) + 8 division records + Media + Submissions + Audit Log.
- Per page: edit each section's content (heading, body, buttons, image, background color from fixed palette, hidden toggle).
- Per division: name, intro, website, phone, email, whatsapp, address, hours, socials, image + alt.
- Draft auto-save + Publish (with confirm modal on first publish per session).
- Version history (last 20 per page), one-click restore creates a new revision.
- Image library with drag-drop upload, required alt text (or explicit "decorative" checkbox).
- Audit log of who/what/when with content diff.
- **Out of scope v1:** add/remove/reorder sections, multilingual UI, roles beyond admin, blog, scheduled publish, A/B.

## IA
- Pages are seeded by `prisma/seed.ts` and **not deletable** from UI. Slugs `home|about|divisions|contact` immutable.
- `Section.type` is fixed per `CLAUDE.md` §4; editors edit `data`, not structure.
- `data` validated by a type-specific zod schema in `lib/validation/sections/<type>.ts` on both write and render. Render falls back to last published revision on parse failure and surfaces admin error.

## Editor UX
- Visual click-to-edit: rendered page on left, hover shows outline + pencil, click opens inline right-side panel with that section's fields.
- Each field: label + helper sentence + char counter (where bounded) + on-blur validation message in calm tone.
- Two preview modes: inline (live as you type, draft only) and full-screen via signed preview cookie (never leaks publicly).
- Buttons: **Save Draft** (secondary), **Publish** (primary). Publish opens confirm modal first time per session.
- Ctrl/Cmd+S = save draft. Ctrl/Cmd+Shift+P = publish modal. Esc = close panel. Document via one-time tooltip.
- Touch targets ≥ 44 px. iPad landscape minimum supported.
- Network failure on save: keep working copy in IndexedDB, banner "Saved locally, retrying…".
- Status dot in top bar: Saved / Unsaved draft / Saving…. Use toasts for transient feedback, not modals.

## Publish flow
1. Edit → debounced 600 ms `PATCH /api/cms/sections/:id/draft` writes `draftData`.
2. Publish → validate all sections → promote `draftData → data`, clear `draftData` → insert `PageRevision` snapshot → `revalidateTag('page:<slug>')` → `audit_log` entry.
3. On validation failure: modal lists errors with "Jump to fix" per field. Nothing lost.

## Critical fields
- SEO Title (50–60), Meta Description (150–160), Canonical URL per page. Render via `generateMetadata`.
- Contact-form recipient email: reveal-to-view, requires password re-auth to change, audit log row marked sensitive.
- Footer Career / News links: per-link visibility toggle, default hidden in v1.

## Storage (canonical: `prisma/schema.prisma`)
- `Page { slug @unique, title, seoTitle, metaDescription, canonicalUrl, sections[], revisions[] }`
- `Section { pageId, type, sortOrder, hidden, data Json, draftData Json?, updatedById, @@index([pageId,sortOrder]) }`
- `PageRevision { pageId, snapshot Json, publishedAt, publishedById }`
- `Division { slug @unique, name, intro, website, phone, email, whatsapp, address, hours Json, socials Json, imageUrl, imageAlt, sortOrder, hidden }`
- `MediaAsset { url @unique, filename, width, height, bytes, mimeType, alt, uploadedAt, uploadedBy }`
- `User { email @unique, passwordHash, role @default("admin"), sessionInvalidationAt }`
- `AuditLog { actorEmail, action, target, diff Json?, ip, userAgent, createdAt, @@index([createdAt]) }`
- `ContactSubmission { name, email, phone?, subject, message, status @default("new"), createdAt }`

## Admin shell
- Same color/typography tokens as public site (`CLAUDE.md` §3).
- Sidebar: Dashboard, Pages, Divisions, Media, Submissions, Audit Log, Logout.
- Auth, headers, validation, rate limits, CSRF: see `SECURITY.md`.

## Forbidden
- Exposing Markdown / Raw HTML field to editors.
- Section add / delete / reorder in v1.
- Filesystem-backed content.
- Publish without zod validation, or without `revalidateTag`.
- Stack traces / DB errors shown in admin UI (calm message + logged detail).
- Auto-publishing on keystroke. Only Publish promotes to live.
