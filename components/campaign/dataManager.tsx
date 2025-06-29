"use client";

import Columns from "@/components/campaign/data/columns";
import Options from "@/components/campaign/data/options";
import Measurements from "@/components/campaign/data/measurements";
import Objectives from "@/components/campaign/data/objectives";

import type { RunWithColumns } from "@/types/types";
import type { CurryboInterface } from "@/types/currybo-interface";

export default function DataManager({
  run,
  curryboInterface,
  refetch,
}: {
  run: RunWithColumns;
  curryboInterface: CurryboInterface;
  refetch(): void;
}) {
  return (
    <div className="flex gap-4 justify-center flex-wrap">
      <Columns run={run} refetch={refetch} />
      <Options run={run} refetch={refetch} />
      <Measurements run={run} refetch={refetch} />
      <Objectives
        run={run}
        refetch={refetch}
        curryboInterface={curryboInterface}
      />
    </div>
  );
}
