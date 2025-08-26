"use client";

import { use, useEffect, useState, useRef } from "react";

import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";

import { useI18n } from "@/locales/client";

import CampaignSettings from "@/components/campaign/campaignSettings";
import DataManager from "@/components/campaign/dataManager";
import ParametersManager from "@/components/campaign/parametersManager";
import ResultsDisplay from "@/components/campaign/results/resultsDisplay";

import { Button } from "@/components/ui/button";
import { CampaignWithRunsAndColumns } from "@/types/types";
import { useSession } from "next-auth/react";
import { Tabs } from "@mantine/core";
import { EditRunName } from "@/components/campaign/editRunName";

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

  const [run, setRun] = useState<string | null>(null);
  const previousCampaign = useRef<CampaignWithRunsAndColumns | null>(null);

  const { data: session } = useSession();

  const getParentRunName = (parentId: number) =>
    campaign?.runs.find((r) => r.id === parentId)?.name ?? "";

  useEffect(() => {
    if (!campaign) return;
    setRun(String(campaign.runs.at(-1)!.id));
  }, [campaign]);

  useEffect(() => {
    /*
     * If we got a new run (length of old and new campaign.run don't match),
     * switch to the newly created run.
     */
    if (!campaign) return;

    if (previousCampaign.current) {
      if (previousCampaign.current.runs.length !== campaign.runs.length) {
        setRun(String(campaign.runs.at(-1)!.id));
      }
    }

    previousCampaign.current = campaign;
  }, [campaign]);

  if (!campaign) return <></>;
  if (run === null) return <></>;

  return (
    <div className="w-full max-w-[1200px] p-6 mx-auto">
      <div className="flex gap-8 items-center mt-8">
        <h1 className="font-black text-3xl lg:text-5xl">{campaign.name}</h1>
        {session?.user?.email === campaign.owner.email && (
          <CampaignSettings campaign={campaign} refetch={refetch} />
        )}
      </div>

      <Tabs
        value={run}
        onChange={(v: string | null) => setRun(v)}
        className="mt-8"
      >
        <Tabs.List>
          {campaign.runs.map((run) => (
            <Tabs.Tab key={run.id} value={String(run.id)}>
              {run.name}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {campaign.runs.map((run, i) => (
          <Tabs.Panel key={run.id} value={String(run.id)} className="mt-8">
            <div className="gap-8 items-center flex">
              <h2 className="font-semibold text-xl lg:text-3xl">{run.name}</h2>
              <EditRunName runId={run.id} name={run.name} refetch={refetch} />
            </div>
            {run.parentId !== null && (
              <p>{t("clonedData", { run: getParentRunName(run.parentId) })}</p>
            )}
            {i > 0 && (
              <div className="mt-16 mx-auto">
                <ResultsDisplay
                  runId={run.id}
                  results={
                    campaign.runs.find((r) => r.id === run.parentId)?.results ??
                    null
                  }
                  prevRunName={getParentRunName(run.parentId || 0)}
                  columns={run.columns}
                  measurements={run.measurements}
                  options={run.options}
                  refetch={refetch}
                />
              </div>
            )}
            <div className="mt-16 mx-auto">
              {curryboInterface && (
                <DataManager
                  run={run}
                  refetch={refetch}
                  curryboInterface={curryboInterface}
                />
              )}
            </div>
            <div>
              {curryboInterface && (
                <ParametersManager
                  run={run}
                  refetch={refetch}
                  curryboInterface={curryboInterface}
                />
              )}
            </div>
          </Tabs.Panel>
        ))}
      </Tabs>
    </div>
  );
}
