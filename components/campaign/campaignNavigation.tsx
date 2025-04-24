"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { useState } from "react";

import { useTRPC } from "@/trpc/client";
import { useQuery, useMutation } from "@tanstack/react-query";

import {
  IconLoader2,
  IconTrash,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
} from "@tabler/icons-react";

import CampaignDialog from "@/components/campaign/campaignDialog";

import { useI18n } from "@/locales/client";

import type { Campaign } from "@/types/types";

export default function CampaignNavigation() {
  const [toggle, setToggle] = useState<boolean>(false);

  const t = useI18n();
  const { id: campaignId } = useParams();

  const trpc = useTRPC();
  const { data: campaigns, refetch } = useQuery(trpc.getCampaigns.queryOptions());
  const campaignDeleter = useMutation(trpc.deleteCampaign.mutationOptions());

  const currentCampaign = campaigns !== undefined
    ? campaigns.filter((c) => c.id === Number(campaignId))[0]
    : null;

  const deleteCampaign = (id: number) => {
    campaignDeleter.mutate(
      { id },
      {
        onSuccess: () => refetch(),
      },
    );
  };

  return (
    <aside
      className={`w-full max-w-96 shadow-md bg-white dark:bg-black relative top-0 h-full p-6 transition duration-250 ${toggle ? "-left-96" : "left-0"}`}
    >
      <button
        onClick={() => setToggle(!toggle)}
        className={`hover:bg-neutral-200 cursor-pointer rounded-md mb-4 absolute w-12 h-12 flex items-center justify-center left-[408px]`}
      >
        <IconLayoutSidebarLeftCollapse
          className={`transition-opacity duration-250 absolute ${toggle ? "opacity-0" : "opacity-100"}`}
          size={24}
        />
        <IconLayoutSidebarLeftExpand
          className={`transition-opacity duration-250 absolute ${!toggle ? "opacity-0" : "opacity-100"}`}
          size={24}
        />
      </button>

      <h2 className="font-bold text-xl">{t("campaigns")}</h2>

      <ul>
        {campaigns ? (
          campaigns.map((campaign, i) => (
            <li key={i} className="my-2 flex">
              <Link
                className={`p-4 rounded-md w-full flex justify-between ${Number(campaignId) === campaign.id ? "bg-amber-600 text-white hover:bg-amber-700 dark:bg-neutral-200 dark:hover:bg-neutral-300 font-semibold" : "bg-white dark:bg-black hover:bg-neutral-100 dark:hover:bg-neutral-800"}`}
                href={`/campaigns/${campaign.id}`}
              >
                {campaign.name}
              </Link>
            </li>
          ))
        ) : (
          <div className="w-full flex justify-center my-4 text-lg">
            <IconLoader2 className="animate-spin" />
          </div>
        )}
      </ul>

      {currentCampaign && (
        <div className="mt-8">
          <h3 className="font-bold text-xl">{currentCampaign.name}</h3>

          <ul className="w-full flex flex-col gap-2 mt-2">
            <li className="w-full">
              <button
                className="p-4 rounded-md flex gap-2 items-center bg-red-100 text-red-600 hover:bg-red-600 hover:text-white font-semibold w-full cursor-pointer"
                onClick={() => deleteCampaign(currentCampaign.id)}
              >
                <IconTrash />
                {t("deleteCampaign")}
              </button>
            </li>
          </ul>
        </div>
      )}

      <div className="mt-8">
        <CampaignDialog refetch={refetch} />
      </div>
    </aside>
  );
}
