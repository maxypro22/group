// Hand-written Supabase row types — mirrors supabase-init.sql.
// Keep in sync when the SQL schema changes.

export type PageRow = {
  id: string;
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  createdAt: string;
  updatedAt: string;
};

export type SectionRow = {
  id: string;
  pageId: string;
  type: string;
  sortOrder: number;
  hidden: boolean;
  data: string;
  draftData: string | null;
  updatedById: string | null;
  updatedAt: string;
};

export type PageRevisionRow = {
  id: string;
  pageId: string;
  snapshot: string;
  publishedAt: string;
  publishedById: string;
};

export type DivisionRow = {
  id: string;
  slug: string;
  name: string;
  intro: string;
  website: string | null;
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
  address: string | null;
  hours: string | null;
  socials: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  sortOrder: number;
  hidden: boolean;
  updatedAt: string;
};

export type MediaAssetRow = {
  id: string;
  url: string;
  filename: string;
  width: number;
  height: number;
  bytes: number;
  mimeType: string;
  alt: string | null;
  uploadedBy: string;
  uploadedAt: string;
};

export type UserRow = {
  id: string;
  email: string;
  passwordHash: string;
  role: string;
  sessionInvalidationAt: string | null;
  createdAt: string;
};

export type AuditLogRow = {
  id: string;
  actorId: string | null;
  actorEmail: string;
  action: string;
  target: string | null;
  diff: string | null;
  ip: string | null;
  userAgent: string | null;
  createdAt: string;
};

export type ContactSubmissionRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  ip: string | null;
  createdAt: string;
};

// supabase-js Database generic — tells the client about our tables and the
// shape of insert/update payloads. Keep in sync with the row types above.
type TableShape<Row> = {
  Row: Row;
  Insert: Partial<Row> & { id: string };
  Update: Partial<Row>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      Page: TableShape<PageRow>;
      Section: TableShape<SectionRow>;
      PageRevision: TableShape<PageRevisionRow>;
      Division: TableShape<DivisionRow>;
      MediaAsset: TableShape<MediaAssetRow>;
      User: TableShape<UserRow>;
      AuditLog: TableShape<AuditLogRow>;
      ContactSubmission: TableShape<ContactSubmissionRow>;
    };
    Views: Record<string, never>;
    Functions: {
      publish_page: {
        Args: {
          p_page_id: string;
          p_slug: string;
          p_user_id: string;
          p_user_email: string;
          p_snapshot: string;
          p_revision_id: string;
          p_audit_id: string;
        };
        Returns: void;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
