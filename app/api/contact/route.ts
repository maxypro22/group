import { NextResponse } from "next/server";
import { Resend } from "resend";
import { contactSchema } from "@/lib/validation/contact";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { supabase, newId } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATIC_HOSTS = [
  "localhost:3000",
  "127.0.0.1:3000",
  "www.nmj-group.qa",
  "nmj-group.qa",
];

function allowedHosts(req: Request): Set<string> {
  const hosts = new Set<string>(STATIC_HOSTS);
  // Same-origin fetches: the request's own Host is always trusted.
  const host = req.headers.get("host");
  if (host) hosts.add(host);
  // Vercel-managed deploy URLs (preview + production).
  if (process.env.VERCEL_URL) hosts.add(process.env.VERCEL_URL);
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    hosts.add(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  }
  return hosts;
}

function badOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");
  if (!origin && !referer) return false; // same-origin fetches may omit
  const hosts = allowedHosts(req);
  try {
    if (origin) {
      const u = new URL(origin);
      if (!hosts.has(u.host)) return true;
    }
    if (referer) {
      const u = new URL(referer);
      if (!hosts.has(u.host)) return true;
    }
  } catch {
    return true;
  }
  return false;
}

export async function POST(req: Request) {
  if (badOrigin(req)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const path = issue.path.join(".");
      if (path && !fieldErrors[path]) fieldErrors[path] = issue.message;
    }
    return NextResponse.json(
      { error: "validation_failed", fieldErrors },
      { status: 400 },
    );
  }

  // Honeypot — silently accept-but-drop.
  if (parsed.data.company && parsed.data.company.length > 0) {
    return NextResponse.json({ ok: true });
  }

  // Rate limit: 5 requests / 10 minutes / IP+email
  const ip = clientIp(req);
  const limit = rateLimit(`contact:${ip}:${parsed.data.email}`, 5, 600);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "rate_limited", retryAfter: limit.retryAfterSeconds },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSeconds),
          "RateLimit-Limit": "5",
          "RateLimit-Remaining": "0",
          "RateLimit-Reset": String(Math.floor(limit.resetAt / 1000)),
        },
      },
    );
  }

  const { name, email, phone, subject, message } = parsed.data;

  const { error: insertErr } = await supabase.from("ContactSubmission").insert({
    id: newId(),
    name,
    email,
    phone: phone ?? null,
    subject,
    message,
    ip,
  });
  if (insertErr) {
    console.error("[contact] insert error:", insertErr);
    return NextResponse.json(
      { error: "server_error" },
      { status: 500 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO ?? "info@nmj-group.qa";
  const from = process.env.CONTACT_FROM ?? "noreply@nmj-group.qa";

  if (apiKey) {
    try {
      const resend = new Resend(apiKey);
      await resend.emails.send({
        from,
        to,
        replyTo: email,
        subject: `[NMJ contact] ${subject}`,
        text:
          `From: ${name} <${email}>\n` +
          (phone ? `Phone: ${phone}\n` : "") +
          `\n${message}\n`,
      });
    } catch {
      // Submission is already stored — surface a non-blocking warning client-side via 202.
      return NextResponse.json({ ok: true, queued: true }, { status: 202 });
    }
  }

  return NextResponse.json({ ok: true });
}
