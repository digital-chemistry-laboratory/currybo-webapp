import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

import { Client } from "ldapts";

import type { Provider } from "next-auth/providers";

declare module "next-auth" {
  /**
   * Returned by `auth`, `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
   */
  interface User {
    username: string;
    firstName: string;
    lastName: string;
  }
}

const client = new Client({
  url: process.env.LDAP_URI || "",
});

const providers: Provider[] = [
  Google,
  Credentials({
    credentials: {
      username: { label: "Username", type: "text" },
      password: { label: "Password", type: "password" },
    },
    authorize: async (credentials) => {
      if (!credentials.username || !credentials.password) return null;

      let user = null;

      const base = `cn=${credentials.username},ou=users,ou=nethz,ou=id,ou=auth,o=ethz,c=ch`;

      const opts = {
        attributes: ["uid", "sn", "givenName", "mail"],
      };

      await client.bind(base, credentials.password as string);

      const { searchEntries, searchReferences } = await client.search(
        base,
        opts,
      );

      const data = {
        username: searchEntries[0].uid as string,
        firstName: searchEntries[0].givenName as string,
        lastName: searchEntries[0].sn as string,
        name: `${searchEntries[0].givenName} ${searchEntries[0].sn}`,
        email: searchEntries[0].mail as string,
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
});
