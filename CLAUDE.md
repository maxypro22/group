# CLAUDE.md — NMJ Group Website

## 0. Read these first, every session
1. `skills/SECURITY.md`
2. `skills/PERFORMANCE.md`
3. `skills/CMS.md`
Missing any of the three → stop and ask. Re-read the relevant file before touching its domain.

## 1. Project
- Client: NMJ Group, Doha, Qatar. Domain: `https://www.nmj-group.qa/`.
- 4 public pages: `/`, `/about/`, `/divisions/`, `/contact/`.
- 8 divisions: Sapphire Plaza Hotel, Steak Town, Dania Real Estate, Al Anaqh, Al Emara Al Islamiya, Dania Maids, NexIT Global, Five Nodes AI.
- Content source of truth: `NMJ group website contnet .pdf`. Use copy verbatim; do not invent.
- English UI v1; CMS fields must accept Arabic (UTF-8, RTL-safe).

## 2. Stack
- Next.js 15 App Router, React 19, TypeScript strict.
- Tailwind v4, shadcn/ui copied into `components/ui/`.
- Supabase (Postgres) via `@supabase/supabase-js`. Server code uses `SUPABASE_SERVICE_ROLE_KEY` (bypasses RLS); no client-side Supabase in v1.
- Schema is hand-managed via `supabase-init.sql` (paste into Supabase SQL Editor). Atomic publish lives in the `publish_page()` Postgres function.
- TS row types in `lib/db-types.ts` — keep them in sync with `supabase-init.sql`.
- `next-auth` v5 Credentials, JWT sessions, bcrypt cost 12. User lookup runs through supabase-js against the `"User"` table.
- Vercel Blob for images, Resend for contact email, Upstash Redis for rate limits.
- Server Components default; `'use client'` only for interactivity.

## 3. Design tokens
- Primary `#0f3a5f`, hover `#0a2a47`, accent `#c8a85a`, CTA band bg `#0b1f33`/fg `#fff`, surface `#f8fafc`, border `#e2e8f0`, fg `#0b1220`, muted `#475569`.
- Inter via `next/font/google`, weights 400/500/600/700, `display: swap`.
- Container `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`. Section padding `py-16 md:py-24` (compact `py-12 md:py-16`).
- Grid: `lg:grid-cols-3 md:grid-cols-2 grid-cols-1`, equal-height cards.
- Sticky header 85px white `shadow-sm` on scroll. Hero 520–620px (Home) / 320–380px (sub).
- WCAG AA contrast required; visible focus rings.

## 4. Page sections (per PDF — do not deviate)
- Home: Hero · Group Overview Snapshot · Core Identity · Divisions Summary (7 cards, single CTA to `/divisions/`) · Leadership Preview · Future Expansion (4 cards) · Final CTA · Footer.
- About: Hero · About NMJ Group · What Drives Us · What We Offer (5 cards) · Leadership Message · Final CTA.
- Divisions: Hero · Intro · Hospitality · Real Estate · Construction · Events · Services · Technology · AI · Future Expansion · Final CTA.
- Contact: Hero · 4 info cards (Location/Phone/Email/LinkedIn, all clickable) · Form (Name/Email/Phone/Subject/Message) · Map · Final CTA.
- Footer: 4 columns + bottom bar `© 2026 NMJ Group. All Rights Reserved.` Career and News links default hidden via CMS toggle.

## 5. Directories
```
app/(marketing)/  app/(admin)/  app/api/{contact,auth,cms}/
components/{ui,sections}/  lib/{supabase,db-types,auth,rate-limit,validation,seo}.ts
middleware.ts  scripts/seed-supabase.ts  supabase-init.sql  skills/
```

## 6. Deployment
- Stage 1 — localhost: create Supabase project → paste `supabase-init.sql` into the SQL Editor → fill `.env.local` from `.env.example` → `npm install` → `npm run db:seed` → `npm run dev`.
- Stage 2 — Vercel: only after Stage 1 works end-to-end. Provision Blob + Upstash, set env, map apex + `www` (canonical `www`), enable Analytics + Speed Insights. Schema changes are applied manually via the Supabase SQL Editor (snapshot diffs in `supabase-init.sql`).
- Env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server-only), `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `AUTH_TRUST_HOST`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `BLOB_READ_WRITE_TOKEN`, `RESEND_API_KEY`, `CONTACT_FROM`, `CONTACT_TO`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`. The `NEXT_PUBLIC_*` Supabase vars are safe to expose; `SUPABASE_SERVICE_ROLE_KEY` is a secret and must never appear in client code.

## 7. Rules
- Localhost first, Vercel second — never deploy without explicit user request.
- Scope v1: 4 pages + CMS for those pages. No blog, no i18n UI, no auth for public users.
- Confirm before destructive ops (drop tables, delete migrations, force-push, env rotation, CMS record delete).
- Every PR keeps Lighthouse ≥ 90 on all four pages, mobile + desktop.
- Update this file when stack / deploy target / tokens / page structure change.
