// Server-only Supabase client.
//
// Uses the service-role key so server code bypasses RLS. Per CLAUDE.md, this
// module must never be imported from a Client Component — Node-only callers
// such as Server Components, Route Handlers, Server Actions, and the seed
// script.
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/db-types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set");
if (!serviceRoleKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");

declare global {
  var __supabase: SupabaseClient<Database> | undefined;
}

export const supabase: SupabaseClient<Database> =
  global.__supabase ??
  createClient<Database>(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    db: { schema: "public" },
  });

if (process.env.NODE_ENV !== "production") global.__supabase = supabase;

export function newId(): string {
  return crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}
