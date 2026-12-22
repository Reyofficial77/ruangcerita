import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    // Tanpa database adapter, pakai ID Google agar identitas tetap sama di semua perangkat.
    jwt({ token, account }) {
      if (account) token.sub = `google:${account.providerAccountId}`;
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
