# SECURITY.md

Re-read before touching auth, forms, sessions, headers, env, or any write path.

## Auth (CMS only — no public accounts)
- `next-auth` v5 Credentials, JWT sessions, signed with `NEXTAUTH_SECRET` (≥ 32 random bytes; rotate yearly or on suspected leak).
- Session: 8h absolute, 1h sliding. Cookies `__Host-*`, `Secure`, `HttpOnly`, `SameSite=Lax`.
- Passwords: bcrypt cost 12. Min 12 chars, mixed case + digit + symbol, enforced server-side via zod.
- Lockout: 5 fails per IP+email / 15 min → 30 min lock; 6th lockout needs admin unlock. Add constant 200–400 ms delay every attempt.
- `middleware.ts` guards `/admin/:path*` and `/api/cms/:path*`; every write re-checks `auth()`. Force-logout via `users.sessionInvalidationAt` (JWT callback rejects older tokens).

## Validation
- All API routes, server actions, search/route params parse via zod first. Reject 400 on failure — do not coerce. Schemas in `lib/validation/`, one per shape, never inline. `react-hook-form` resolvers are UX, not security.
- URLs in CMS: allow only `https?://`, `mailto:`, `tel:`. Block `javascript:`, `data:`, `vbscript:`, `file:`.
- Rich text: server-side `DOMPurify` allowlist `p,strong,em,a,ul,ol,li,h2,h3,br` + `href,target,rel`; auto-add `rel="noopener noreferrer"` on `target="_blank"`.
- Image uploads: MIME allowlist `jpeg/png/webp/avif/svg`, max 5 MB, re-encode via `sharp`, **strip EXIF**, sanitize or reject SVG.
- Output: only one sanctioned `<SafeHtml />` wraps `dangerouslySetInnerHTML`; lint blocks all other usage.

## CSRF
- Admin writes require `X-CSRF-Token` matching `__Host-csrf` cookie (double-submit, `SameSite=Strict`). CORS is never a CSRF defense.
- Public contact form: `Origin`/`Referer` host check + rate limit + honeypot field (no CSRF token).

## SQL
- All DB access goes through `@/lib/supabase` (`supabase-js`). PostgREST parameterizes by default — never build query strings by concat. For multi-statement atomicity use a Postgres function and `.rpc(...)`; never sequence writes that need to be all-or-nothing.
- The service-role client lives in `lib/supabase.ts` and is marked `import "server-only"`. Never import it from a Client Component.
- Schema lives in `supabase-init.sql` (canonical). Changes are applied via the Supabase SQL Editor; manual prod SQL needs user approval and is logged. Keep `lib/db-types.ts` in sync.

## Rate limits (Upstash in prod, in-memory dev) — 429 with `Retry-After`. Trust rightmost `x-forwarded-for` only behind Vercel proxy. Never log request body.
| Endpoint | Limit | Window | Key |
|---|---|---|---|
| `POST /api/contact` | 5 | 10 min | IP+email |
| login | 5 | 15 min | IP+email |
| `*/api/cms/*` writes | 60 | 1 min | user id |
| `GET /api/cms/*` | 300 | 1 min | user id |
| Other `GET` | 600 | 1 min | IP |

## Headers (middleware + `next.config.ts`) — generate CSP nonce per request; HSTS `preload` only after prod domain verified
```
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{N}' 'strict-dynamic' https://va.vercel-scripts.com;
  style-src 'self'; img-src 'self' data: https://*.public.blob.vercel-storage.com https://www.google.com https://maps.googleapis.com;
  font-src 'self'; connect-src 'self' https://vitals.vercel-insights.com; frame-src https://www.google.com https://maps.google.com;
  frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
```

## Env / secrets
- `.env.local` gitignored; prod env in Vercel. **Never** prefix a secret with `NEXT_PUBLIC_` — treat any leak as an incident.
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are public by design (anon key is gated by RLS). `SUPABASE_SERVICE_ROLE_KEY` is a secret — server-only, never logged, never sent to the browser.
- Rotate `NEXTAUTH_SECRET`, `ADMIN_PASSWORD`, and `SUPABASE_SERVICE_ROLE_KEY` yearly and on personnel change.

## Logging / audit
- No PII, no bodies, no `Authorization` headers in logs.
- `audit_log` row for every login, failed login, sensitive-action re-auth, publish, media upload, env-affecting CMS change — actor, action, target, before/after diff snippet, IP, UA.

## Dependencies
- `npm audit` in CI; high/critical block merge. Pin Next / `@supabase/supabase-js` / next-auth to minor.

## Forbidden
- `dangerouslySetInnerHTML` outside `<SafeHtml />`. `eval`, `new Function`, user-controlled dynamic `import()`.
- Secrets read from Client Components. `cors: "*"` on API routes. Disabling CSP, TypeScript, or ESLint in builds.
- Skipping zod on a server endpoint. Storing tokens/PII in `localStorage`/`sessionStorage`.
