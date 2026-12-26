import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

const googleClientId = process.env.AUTH_GOOGLE_ID ?? process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.AUTH_GOOGLE_SECRET ?? process.env.GOOGLE_CLIENT_SECRET;

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Support Auth.js v5 names and the GOOGLE_CLIENT_* names already documented by this project.
  providers: [
    Google({
      clientId: googleClientId,
      clientSecret: googleClientSecret,
    }),
  ],
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    // Without a database adapter, use Google's stable account ID across devices.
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
