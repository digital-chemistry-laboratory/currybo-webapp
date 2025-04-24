import type { ReactNode } from "react";

import { I18nProviderClient } from "@/locales/client";

import CampaignNavigation from "@/components/campaign/campaignNavigation";

import { TRPCReactProvider } from "@/trpc/client";

export default async function CampaignLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <>
      <I18nProviderClient locale={locale || "en"}>
        <TRPCReactProvider>
          <div className="flex">
            <CampaignNavigation />
            <div>{children}</div>
          </div>
        </TRPCReactProvider>
      </I18nProviderClient>
    </>
  );
}
