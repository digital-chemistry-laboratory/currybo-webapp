import { I18nProviderClient } from "@/locales/client";
import { getI18n, getCurrentLocale } from "@/locales/server";

import CampaignNavigation from "@/components/campaign/campaignNavigation";

import { TRPCReactProvider } from "@/trpc/client";

export default async function Campaigns() {
  const t = await getI18n();
  const locale = await getCurrentLocale();

  return (
    <>
      <div></div>
    </>
  );
}
