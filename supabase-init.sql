-- =====================================================================
-- NMJ Group — Supabase schema initialization
-- Paste this into the Supabase SQL Editor and click "Run".
-- Tables use camelCase identifiers (quoted) to match the codebase types
-- in lib/db-types.ts. The schema is the canonical source of truth — keep
-- the TypeScript types in sync if you change a column here.
-- =====================================================================

-- CreateTable
CREATE TABLE IF NOT EXISTS "Page" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "seoTitle" TEXT NOT NULL,
    "metaDescription" TEXT NOT NULL,
    "canonicalUrl" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Page_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Section" (
    "id" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "data" TEXT NOT NULL,
    "draftData" TEXT,
    "updatedById" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Section_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "PageRevision" (
    "id" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "snapshot" TEXT NOT NULL,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "publishedById" TEXT NOT NULL,

    CONSTRAINT "PageRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Division" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "intro" TEXT NOT NULL,
    "website" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "whatsapp" TEXT,
    "address" TEXT,
    "hours" TEXT,
    "socials" TEXT,
    "imageUrl" TEXT,
    "imageAlt" TEXT,
    "sortOrder" INTEGER NOT NULL,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Division_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "MediaAsset" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "bytes" INTEGER NOT NULL,
    "mimeType" TEXT NOT NULL,
    "alt" TEXT,
    "uploadedBy" TEXT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'admin',
    "sessionInvalidationAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "actorEmail" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "target" TEXT,
    "diff" TEXT,
    "ip" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "ContactSubmission" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'new',
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Page_slug_key" ON "Page"("slug");
CREATE INDEX IF NOT EXISTS "Section_pageId_sortOrder_idx" ON "Section"("pageId", "sortOrder");
CREATE INDEX IF NOT EXISTS "PageRevision_pageId_publishedAt_idx" ON "PageRevision"("pageId", "publishedAt");
CREATE UNIQUE INDEX IF NOT EXISTS "Division_slug_key" ON "Division"("slug");
CREATE UNIQUE INDEX IF NOT EXISTS "MediaAsset_url_key" ON "MediaAsset"("url");
CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");
CREATE INDEX IF NOT EXISTS "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- AddForeignKey
DO $$ BEGIN
    ALTER TABLE "Section" ADD CONSTRAINT "Section_pageId_fkey"
        FOREIGN KEY ("pageId") REFERENCES "Page"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    ALTER TABLE "PageRevision" ADD CONSTRAINT "PageRevision_pageId_fkey"
        FOREIGN KEY ("pageId") REFERENCES "Page"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- =====================================================================
-- Atomic publish: promote every section's draftData -> data, clear the
-- draft, insert a PageRevision snapshot, and write an audit log row in
-- a single transaction. The TypeScript caller pre-validates section data
-- against the zod schema and constructs `p_snapshot` before invoking.
-- =====================================================================
CREATE OR REPLACE FUNCTION publish_page(
    p_page_id      TEXT,
    p_slug         TEXT,
    p_user_id      TEXT,
    p_user_email   TEXT,
    p_snapshot     TEXT,
    p_revision_id  TEXT,
    p_audit_id     TEXT
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE "Section"
    SET "data"        = "draftData",
        "draftData"   = NULL,
        "updatedById" = p_user_id,
        "updatedAt"   = CURRENT_TIMESTAMP
    WHERE "pageId" = p_page_id AND "draftData" IS NOT NULL;

    INSERT INTO "PageRevision" ("id", "pageId", "snapshot", "publishedById", "publishedAt")
    VALUES (p_revision_id, p_page_id, p_snapshot, p_user_id, CURRENT_TIMESTAMP);

    INSERT INTO "AuditLog" ("id", "actorId", "actorEmail", "action", "target", "createdAt")
    VALUES (
        p_audit_id,
        CASE WHEN p_user_id = 'unknown' THEN NULL ELSE p_user_id END,
        p_user_email,
        'page.publish',
        'page:' || p_slug,
        CURRENT_TIMESTAMP
    );
END;
$$;

-- =====================================================================
-- After running this:
--   1) Copy NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
--      SUPABASE_SERVICE_ROLE_KEY from Supabase → Project Settings → API
--      into .env.local (and Vercel envs).
--   2) Run  `npm run db:seed`  to populate pages, divisions, admin user.
-- =====================================================================
