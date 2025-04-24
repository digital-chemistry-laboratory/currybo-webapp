"use client";

import Columns from "@/components/campaign/data/columns";
import Options from "@/components/campaign/data/options";
import Measurements from "@/components/campaign/data/measurements";

import type { CampaignWithColumns } from "@/types/types";

export default function DataManager({
  campaign,
  refetch,
}: {
  campaign: CampaignWithColumns;
  refetch(): void;
}) {
  return (
    <div className="flex gap-2">
      <Columns campaign={campaign} refetch={refetch} />
      <Options campaign={campaign} refetch={refetch} />
      <Measurements campaign={campaign} refetch={refetch} />
    </div>
  );
}
