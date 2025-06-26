"use client";

import { useEffect, useState } from "react";

import { IconArrowRight, IconSearch } from "@tabler/icons-react";

import { useI18n } from "@/locales/client";

import { Input } from "@/components/ui/input";

import useDebouncedState from "@/hooks/useDebouncedState";

import CampaignDialog from "@/components/campaign/campaignDialog";
import { Card } from "@/components/docs/cards";

import { useTRPC } from "@/trpc/client";
import { useQuery, useMutation } from "@tanstack/react-query";

import type { Campaign } from "@/types/types";

export default function Campaigns() {
  const [query, setQuery] = useDebouncedState("", 200);
  const [filtered, setFiltered] = useState<Campaign[]>([]);
  const t = useI18n();

  const trpc = useTRPC();
  const { data: campaigns, refetch } = useQuery(
    trpc.getCampaigns.queryOptions(),
  );

  useEffect(() => {
    if (!campaigns) return;

    setFiltered(campaigns);
  }, [campaigns]);

  useEffect(() => {
    if (!campaigns) return;
    setFiltered(
      campaigns.filter((c) =>
        c.name.toLowerCase().includes(query.toLowerCase()),
      ),
    );
  }, [query, setFiltered, campaigns]);

  return (
    <div className="w-full max-w-[1200px] p-6 mx-auto">
      <h1 className="font-black text-3xl lg:text-5xl">
        {t("campaignSelection")}
      </h1>

      <div className="flex justify-center my-8">
        <CampaignDialog refetch={refetch} />
      </div>

      <div className="flex gap-4 items-center relative">
        <IconSearch
          className="absolute left-3 flex items-center pointer-events-none"
          size={20}
        />
        <Input
          defaultValue={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("search")}
          className="my-4 text-lg pl-10"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-16">
        {filtered.map((c, i) => (
          <Card
            title={c.name}
            href={`/campaigns/${c.id}`}
            icon={<IconArrowRight />}
            key={i}
          />
        ))}
      </div>
    </div>
  );
}
