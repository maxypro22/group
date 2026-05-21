import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import type { UserRow } from "@/lib/db-types";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(200),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 8, updateAge: 60 * 60 },
  pages: { signIn: "/admin/login" },
  providers: [
    Credentials({
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;

        // Constant-ish artificial delay to blunt user-enumeration via timing.
        const delay = 200 + Math.floor(Math.random() * 200);
        await new Promise((r) => setTimeout(r, delay));

        const { data: user, error } = await supabase
          .from("User")
          .select("id, email, passwordHash, role")
          .eq("email", parsed.data.email.toLowerCase())
          .maybeSingle<Pick<UserRow, "id" | "email" | "passwordHash" | "role">>();
        if (error || !user) return null;

        const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!ok) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.uid = (user as { id: string }).id;
        token.role = (user as { role?: string }).role ?? "admin";
      }
      // Honor sessionInvalidationAt for force-logout.
      if (token.uid) {
        const { data: u } = await supabase
          .from("User")
          .select("sessionInvalidationAt")
          .eq("id", token.uid as string)
          .maybeSingle<Pick<UserRow, "sessionInvalidationAt">>();
        const issued = (token.iat as number | undefined) ?? 0;
        if (
          u?.sessionInvalidationAt &&
          issued * 1000 < new Date(u.sessionInvalidationAt).getTime()
        ) {
          return {};
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.uid as string | undefined;
        (session.user as { role?: string }).role = token.role as string | undefined;
      }
      return session;
    },
  },
});
