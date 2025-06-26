"use client";

import { use } from "react";

import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";

import { useI18n } from "@/locales/client";

import CampaignSettings from "@/components/campaign/campaignSettings";
import DataManager from "@/components/campaign/dataManager";
import ParametersManager from "@/components/campaign/parametersManager";

import { Button } from "@/components/ui/button";

export default function Campaign({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const parameters = use(params);
  const { id } = parameters;

  const t = useI18n();

  const trpc = useTRPC();
  const { data: campaign, refetch } = useQuery(
    trpc.getCampaign.queryOptions({ id: Number(id) }),
  );
  const { data: curryboInterface } = useQuery(trpc.getInterface.queryOptions());

  if (!campaign) return <></>;

  return (
    <div className="w-full max-w-[1200px] p-6 mx-auto">
      <div className="flex gap-8 items-center">
        <h1 className="font-black text-3xl lg:text-5xl">{campaign.name}</h1>
        <CampaignSettings campaign={campaign} refetch={refetch} />
      </div>

      <div className="mt-16 mx-auto">
        {curryboInterface && (
          <DataManager
            campaign={campaign}
            refetch={refetch}
            curryboInterface={curryboInterface}
          />
        )}
      </div>
      <div>
        {curryboInterface && (
          <ParametersManager
            campaign={campaign}
            refetch={refetch}
            curryboInterface={curryboInterface}
          />
        )}
      </div>
    </div>
  );
}
