"use client";

import { useEffect, useState } from "react";

import {
  IconArrowRight,
  IconChartScatter,
  IconDownload,
  IconSearch,
} from "@tabler/icons-react";

import { useI18n } from "@/locales/client";

import useDebouncedState from "@/hooks/useDebouncedState";

import CampaignDialog from "@/components/campaign/campaignDialog";
import { Card } from "@/components/docs/cards";

import { useTRPC } from "@/trpc/client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Prisma } from "@prisma/client";
import { useSession } from "next-auth/react";
import { Accordion, Button, Group, TextInput } from "@mantine/core";
import useBibliography from "@/hooks/useBibliography";
import Link from "next/link";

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

  const bib = useBibliography();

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

  const datasets = [
    {
      label: "Denmark",
      options: "/datasets/denmark_options.csv",
      measurements: "/datasets/denmark_measurements.csv",
      full: "/datasets/denmark_full.csv",
      source: "Zahrt2019",
      comment: "N,S-Acetal Formation",
    },
    {
      label: "Denmark MOBO",
      options: "/datasets/Denmark_enhanced_MOBO_options.csv",
      measurements: "/datasets/Denmark_enhanced_MOBO_measurements.csv",
      full: "/datasets/Denmark_enhanced_MOBO_full.csv",
      source: "Zahrt2019",
      comment: "Extended with descriptor-based target",
    },
    {
      label: "Denmark ASGP",
      options: "/datasets/Denmark_enhanced_ASGP_options.csv",
      measurements: "/datasets/Denmark_enhanced_ASGP_measurements.csv",
      full: "/datasets/Denmark_enhanced_ASGP_full.csv",
      source: "Zahrt2019",
      comment: "Replaced Imine (SMILES) with an array of descriptors (ARRAY)",
    },
    {
      label: "Reduced Deoxyfluorination",
      options: "/datasets/reduced_deoxyfluorination_options.csv",
      measurements: "/datasets/reduced_deoxyfluorination_measurements.csv",
      full: "/datasets/reduced_deoxyfluorination_full.csv",
      source: "Nielsen2018",
      comment: "Small subset of Deoxyfluorination",
    },
  ];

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

      <Accordion className="mt-16">
        <Accordion.Item value="datasets">
          <Accordion.Control icon={<IconChartScatter />}>
            {t("dataSets")}
          </Accordion.Control>
          <Accordion.Panel>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {datasets.map((dataset) => (
                <div
                  className="bg-neutral-50 dark:bg-neutral-800 rounded-md p-4 flex flex-col justify-between"
                  key={dataset.label}
                >
                  <div>
                    <p className="font-semibold">{dataset.label}</p>

                    {dataset.comment && (
                      <p className="my-2">{dataset.comment}</p>
                    )}

                    <div className="my-2">
                      {t("source")}: {bib.getCitation(dataset.source)}
                    </div>
                  </div>

                  <Group gap={4} className="mt-2">
                    <Button
                      component={Link}
                      download
                      href={dataset.options}
                      leftSection={<IconDownload />}
                    >
                      {t("options")}
                    </Button>
                    <Button
                      component={Link}
                      download
                      href={dataset.measurements}
                      leftSection={<IconDownload />}
                    >
                      {t("measurements")}
                    </Button>
                    <Button
                      component={Link}
                      download
                      href={dataset.full}
                      leftSection={<IconDownload />}
                    >
                      {t("full")}
                    </Button>
                  </Group>
                </div>
              ))}
            </div>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </div>
  );
}
