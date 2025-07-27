import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

import { Client } from "ldapts";

import type { Provider } from "next-auth/providers";

import prisma from "@/lib/prisma";

import type { Session, User } from "next-auth";
import type { JWT } from "next-auth/jwt";

type EnhancedJWT = JWT & { user?: User | undefined };

declare module "next-auth" {
  /**
   * Returned by `auth`, `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
   */
  interface User {
    email: string;
    firstName: string;
    lastName: string;
  }
}

const client = new Client({
  url: process.env.LDAP_URI || "",
});

const providers: Provider[] = [
  Google({
    clientId: process.env.AUTH_GOOGLE_ID,
    clientSecret: process.env.AUTH_GOOGLE_SECRET,
    profile: (_profile) => {
      return {
        id: _profile.sub,
        firstName: _profile.given_name,
        lastName: _profile.family_name,
        name: _profile.name,
        email: _profile.email,
      };
    },
  }),
  Credentials({
    credentials: {
      username: { label: "Username", type: "text" },
      password: { label: "Password", type: "password" },
    },
    authorize: async (credentials) => {
      if (!credentials.username || !credentials.password) return null;

      const base = `cn=${credentials.username},ou=users,ou=nethz,ou=id,ou=auth,o=ethz,c=ch`;

      let entry;
      try {
        const opts = {
          attributes: ["uid", "sn", "givenName", "mail"],
        };

        await client.bind(base, credentials.password as string);

        const { searchEntries } = await client.search(base, opts);

        if (!searchEntries || searchEntries.length === 0) return null;

        entry = searchEntries[0];
      } catch (e) {
        return null;
      }

      const data = {
        username: entry.uid as string,
        firstName: entry.givenName as string,
        lastName: entry.sn as string,
        name: `${entry.givenName} ${entry.sn}`,
        email: entry.mail as string,
      };

      return data;
    },
  }),
];

export const providerMap = providers
  .map((provider) => {
    if (typeof provider === "function") {
      const providerData = provider();
      return { id: providerData.id, name: providerData.name };
    } else {
      return { id: provider.id, name: provider.name };
    }
  })
  .filter((provider) => provider.id !== "credentials");

export const { handlers, signIn, signOut, auth } = NextAuth({
  pages: {
    signIn: "/login",
  },
  providers,
  callbacks: {
    signIn: async ({ user }) => {
      // we use this callback in order to make sure this user exists in the database
      const existingUser = await prisma.user.findUnique({
        where: {
          email: user.email,
        },
      });

      if (!existingUser) {
        await prisma.user.create({
          data: {
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
          },
        });
      }

      return true;
    },
    jwt: ({ token, user }) => {
      if (user)
        return {
          ...token,
          user: user,
        };
      return token;
    },
    session: ({ session, token }: { session: Session; token: EnhancedJWT }) => {
      return { ...session, user: token.user };
    },
  },
});
