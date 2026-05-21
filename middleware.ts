import { NextRequest, NextResponse } from "next/server";

const isProd = process.env.NODE_ENV === "production";

function buildCsp(nonce: string): string {
  // In dev mode, Next.js's react-refresh runtime uses eval() and inline scripts,
  // which the strict prod CSP would block — so we relax script-src and connect-src
  // for localhost only. Production keeps the hardened nonce + strict-dynamic policy.
  const scriptSrc = isProd
    ? `'self' 'nonce-${nonce}' 'strict-dynamic' https://va.vercel-scripts.com`
    : `'self' 'unsafe-eval' 'unsafe-inline' 'nonce-${nonce}' https://va.vercel-scripts.com`;
  const styleSrc = isProd ? "'self'" : "'self' 'unsafe-inline'";
  const connectSrc = isProd
    ? "'self' https://vitals.vercel-insights.com"
    : "'self' ws: wss: http://localhost:* https://vitals.vercel-insights.com";

  const directives: string[] = [
    `default-src 'self'`,
    `script-src ${scriptSrc}`,
    `style-src ${styleSrc}`,
    `img-src 'self' data: blob: https://*.public.blob.vercel-storage.com https://www.google.com https://maps.googleapis.com https://maps.gstatic.com`,
    `font-src 'self' data:`,
    `connect-src ${connectSrc}`,
    `frame-src https://www.google.com https://maps.google.com`,
    `frame-ancestors 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `object-src 'none'`,
  ];
  if (isProd) directives.push("upgrade-insecure-requests");
  return directives.join("; ");
}

export function middleware(req: NextRequest) {
  // Generate a per-request CSP nonce (32 bytes, base64url).
  const nonce = Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString(
    "base64",
  );

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);

  // Admin gate: bounce to /admin/login if there's no Auth.js session cookie.
  // Real authorization is enforced in the (admin) layout server-side.
  const { pathname } = req.nextUrl;
  const normalized = pathname.replace(/\/+$/, "") || "/";
  const isAdminRoute =
    normalized.startsWith("/admin") && normalized !== "/admin/login";
  if (isAdminRoute) {
    const hasSession =
      req.cookies.has("authjs.session-token") ||
      req.cookies.has("__Secure-authjs.session-token");
    if (!hasSession) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.searchParams.set("from", pathname);
      return NextResponse.redirect(url);
    }
  }

  const res = NextResponse.next({ request: { headers: requestHeaders } });

  res.headers.set("x-nonce", nonce);
  res.headers.set("Content-Security-Policy", buildCsp(nonce));
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  );
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  res.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  if (isProd) {
    res.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload",
    );
  }
  return res;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};
