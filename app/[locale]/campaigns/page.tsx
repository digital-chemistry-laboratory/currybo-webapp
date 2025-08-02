"use client";

import { useEffect, useState } from "react";

import { IconArrowRight, IconSearch } from "@tabler/icons-react";

import { useI18n } from "@/locales/client";

import useDebouncedState from "@/hooks/useDebouncedState";

import CampaignDialog from "@/components/campaign/campaignDialog";
import { Card } from "@/components/docs/cards";

import { useTRPC } from "@/trpc/client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Prisma } from "@prisma/client";
import { useSession } from "next-auth/react";
import { TextInput } from "@mantine/core";

type CampaignWithOwner = Prisma.CampaignGetPayload<{
  include: {
    owner: {
      select: {
        firstName: true;
        lastName: true;
        email: true;
      };
    };
  };
}>;

export default function Campaigns() {
  const [query, setQuery] = useDebouncedState("", 200);
  const [filtered, setFiltered] = useState<CampaignWithOwner[]>([]);
  const t = useI18n();

  const trpc = useTRPC();
  const { data: campaigns, refetch } = useQuery(
    trpc.getCampaigns.queryOptions(),
  );

  const { data: session } = useSession();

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
    <div className="w-full max-w-[1200px] p-6 mx-auto mt-8">
      <h1 className="font-black text-3xl lg:text-5xl">
        {t("campaignSelection")}
      </h1>

      <div className="flex justify-center my-8">
        <CampaignDialog refetch={refetch} />
      </div>

      <TextInput
        defaultValue={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("search")}
        className="w-full"
        size="lg"
        leftSection={<IconSearch />}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-16">
        {filtered.map((c, i) => (
          <Card
            title={c.name}
            href={`/campaigns/${c.id}`}
            icon={<IconArrowRight />}
            description={
              c.owner.email === session?.user?.email
                ? undefined
                : t("by", { name: `${c.owner.firstName} ${c.owner.lastName}` })
            }
            key={i}
          />
        ))}
      </div>
    </div>
  );
}
