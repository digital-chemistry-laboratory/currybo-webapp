import "@mantine/core/styles.css";

import type { ReactNode } from "react";

import { createTheme, MantineProvider } from "@mantine/core";

import { I18nProviderClient } from "@/locales/client";

import { TRPCReactProvider } from "@/trpc/client";
import { SessionProvider } from "next-auth/react";

export default async function CampaignLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const theme = createTheme({
    primaryColor: "orange",
    fontFamily: "Geist",
    colors: {
      orange: [
        "#ffedd4",
        "#ffd6a7",
        "#ffb86a",
        "#ff8904",
        "#ff6900",
        "#f54900",
        "#ca3500",
        "#9f2d00",
        "#7e2a0c",
        "#441306",
      ],
    },
  });

  return (
    <>
      <I18nProviderClient locale={locale || "en"}>
        <TRPCReactProvider>
          <MantineProvider theme={theme} defaultColorScheme="auto">
            <SessionProvider>{children}</SessionProvider>
          </MantineProvider>
        </TRPCReactProvider>
      </I18nProviderClient>
    </>
  );
}
