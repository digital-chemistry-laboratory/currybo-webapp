"use client";

import { use } from "react";

import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";

import DataManager from "@/components/campaign/dataManager";

export default function Campaign({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const parameters = use(params);
  const { id } = parameters;

  const trpc = useTRPC();
  const { data: campaign, refetch } = useQuery(
    trpc.getCampaign.queryOptions({ id: Number(id) }),
  );

  if (!campaign) return <></>;

  return (
    <div className="w-full max-w-[1200px] p-6 mx-auto">
      <h1 className="font-black text-5xl">{campaign.name}</h1>

      <div>
        <DataManager campaign={campaign} refetch={refetch} />
      </div>
    </div>
  );
}
