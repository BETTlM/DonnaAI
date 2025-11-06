// In: src/app/api/auth/[...nextauth]/route.ts

import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { Adapter } from "next-auth/adapters";
import EmailProvider from "next-auth/providers/email";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as Adapter,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
    
    // --- 3. ADD THIS ENTIRE BLOCK ---
    EmailProvider({
      // This is the "magic link" provider
      server: {
        host: "smtp.resend.com",
        port: 465,
        auth: {
          user: "resend",
          pass: process.env.RESEND_API_KEY as string,
        },
      },
      from: "onboarding@bettim.tech", // Change this to your "from" email
      // This is the function that sends the email
      async sendVerificationRequest({ identifier: email, url }) {
        await resend.emails.send({
          from: "Bettim-SaaS <onboarding@bettim.tech>", // Change this
          to: email,
          subject: "Sign in to Bettim-SaaS",
          text: `Click the link to sign in: ${url}`,
          // You can create a nice HTML email component later
        });
      },
    }),
    // ---------------------------------
  ],

  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
      }
      return session;
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };