"use client";

import Columns from "@/components/campaign/data/columns";
import Options from "@/components/campaign/data/options";
import Measurements from "@/components/campaign/data/measurements";
import Objectives from "@/components/campaign/data/objectives";

import type { CampaignWithColumns } from "@/types/types";
import type { CurryboInterface } from "@/types/currybo-interface";

export default function DataManager({
  campaign,
  curryboInterface,
  refetch,
}: {
  campaign: CampaignWithColumns;
  curryboInterface: CurryboInterface;
  refetch(): void;
}) {
  return (
    <div className="flex gap-4 justify-center flex-wrap">
      <Columns campaign={campaign} refetch={refetch} />
      <Options campaign={campaign} refetch={refetch} />
      <Measurements campaign={campaign} refetch={refetch} />
      <Objectives
        campaign={campaign}
        refetch={refetch}
        curryboInterface={curryboInterface}
      />
    </div>
  );
}
