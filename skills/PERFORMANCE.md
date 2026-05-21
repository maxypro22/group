# PERFORMANCE.md

Re-read before touching rendering, data fetching, images, fonts, middleware, or the build.

## Budgets (block merge on regression)
| Metric | Budget |
|---|---|
| Lighthouse Perf / A11y / BP / SEO | ≥ 90 / 95 / 95 / 95, mobile + desktop |
| LCP / INP / CLS (p75 RUM) | ≤ 2.0 s / 200 ms / 0.05 |
| TBT (Lighthouse mobile) | ≤ 200 ms |
| First-load JS per route | ≤ 130 KB gzipped |
| TTFB (edge hit) | ≤ 200 ms |

## Rendering
- Static generation for all 4 marketing pages. Reads tagged: `fetch(..., { cache: 'force-cache', next: { tags: ['page:<slug>', 'section:<id>'] } })`.
- Publish calls `revalidateTag('page:<slug>')`. **Never** use `dynamic = 'force-dynamic'` on marketing routes.
- Push `'use client'` as deep as possible — mobile menu toggle yes, surrounding header no.
- Wrap dynamic sub-trees in `<Suspense>` with a route-level `loading.tsx`.

## Cache headers
- Static assets / blob images: `public, max-age=31536000, immutable`.
- HTML (statically generated): `public, s-maxage=31536000, stale-while-revalidate=86400`.
- `GET /api/cms/*` and `POST /api/contact`: `private, no-store`.
- `robots.txt` / `sitemap.xml`: `public, max-age=3600, s-maxage=86400`.
- Hot DB reads: `unstable_cache(..., [key], { tags: [...] })`, invalidated via the same tag on publish.

## Images
- `next/image` always; never bare `<img>` for photos.
- Explicit `width`/`height` (or `fill` with sized parent) — every image.
- `priority` on exactly one LCP image per page; everything else lazy.
- `quality={75}` default, `{85}` only for hero. Never above.
- Accurate `sizes`: hero `(min-width:1024px) 600px, 100vw`; card `(min-width:1024px) 400px, (min-width:768px) 50vw, 100vw`; full-bleed `100vw`.
- `next.config.ts`: `images.formats = ['image/avif', 'image/webp']`.
- CMS uploads downscale max-edge 2400 px; EXIF stripped per `SECURITY.md`.

## Fonts
- `next/font/google` Inter, weights actually used only, `display:'swap'`, prefer variable file. No third-party CDN font loads.

## Lazy
- `next/dynamic` for >20 KB below-fold components, interaction-mounted UI (modals/drawers), and client-only libs (rich-text editor `{ ssr:false, loading: <Skeleton/> }`).
- Marketing sections stay server-rendered — no dynamic-import.
- Google Map: render static placeholder; swap to `<iframe loading="lazy">` on click or `IntersectionObserver` entry.

## JS budget
- Named imports only (`import { z } from 'zod'`). No moment, no whole-lodash. `lucide-react` icons imported individually.
- `next.config.ts`: `experimental.optimizePackageImports: ['lucide-react']`, `poweredByHeader: false`, `productionBrowserSourceMaps: false`.
- `browserslist: "defaults, not IE 11"`.

## Data
- N+1 forbidden: use supabase-js foreign-table embeds (`.select('*, Section(...)')`) with `.order(..., { foreignTable })`. Index every column hit by `.eq` / `.order` / FK.
- All Supabase access is server-side via `lib/supabase.ts` (service-role). Cache reads via `unstable_cache` with tags; invalidate via `revalidateTag('page:<slug>')` on publish.
- All third-party calls (Resend, Blob, Maps) have a 5 s timeout + graceful fallback.

## Error states
- Per route: `error.tsx` (calm message + retry, never raw stack), `loading.tsx`, `not-found.tsx`.
- Contact form states distinct: idle / submitting / success / error. Field-level errors first; network failure shows the team's email as fallback.
- Renderer falls back to last published revision if a section's `data` fails zod parse, and surfaces an admin error.

## Vercel
- Primary region `fra1`. Edge runtime for marketing routes + middleware. Node runtime for DB-touching API routes (`/api/cms/*`, `/api/contact`, `/api/auth/*`).
- Vercel Analytics + Speed Insights enabled — verify JS budget after enabling.
- No third-party `<script>` tags on marketing site.

## Process
- Capture `next build` "First Load JS" in PR description; regressions >5 KB on any route fail.
- Run Lighthouse mobile against `pnpm build && pnpm start` locally before merge; re-run vs production after deploy.
- If p75 LCP/INP drift above budget for 7 days → treat as regression, bisect.
