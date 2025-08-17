import { SessionProvider } from "next-auth/react";

import { I18nProviderClient } from "@/locales/client";

import Nav from "@/components/nav";

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: "de" | "en" }>;
}>) {
  const { locale } = await params;

  return (
    <I18nProviderClient locale={locale}>
      <SessionProvider>
        <Nav />
      </SessionProvider>
      <main className="relative w-full min-h-[calc(100vh-134px)] h-full flex flex-col duration-250 bg-[#ffffff] dark:bg-[#0a0a0a]">
        {children}
      </main>
    </I18nProviderClient>
  );
}
