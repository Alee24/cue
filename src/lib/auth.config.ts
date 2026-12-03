import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as unknown as {
          id: string;
          role: string;
          institutionId: string | null;
          institutionName: string;
          institutionCode: string;
        };
        token.id = u.id;
        token.role = u.role;
        token.institutionId = u.institutionId;
        token.institutionName = u.institutionName;
        token.institutionCode = u.institutionCode;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        Object.assign(session.user, {
          id: token.id as string,
          role: token.role as string,
          institutionId: (token.institutionId as string | null) ?? null,
          institutionName: (token.institutionName as string) ?? "Commission HQ",
          institutionCode: (token.institutionCode as string) ?? "HQ-000",
        });
      }
      return session;
    },
  },
};
