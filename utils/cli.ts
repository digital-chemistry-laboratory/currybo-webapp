import type { CampaignWithColumns, Objective } from "@/types/types";
import type { CurryboInterface } from "@/types/currybo-interface";
import type { ColumnType } from "@/types/types";

import { getKeys } from "./helpers";

import type { ReducedCurryboInterfaceKeys } from "@/components/campaign/parametersManager";

export function getCommand(
  config: CurryboInterface,
  params: ReducedCurryboInterfaceKeys,
  campaign: CampaignWithColumns,
) {
  const getDataKeyval = (t: ColumnType) =>
    campaign.columns
      .filter((c) => c.columnType === t)
      .map((c) => `name=${c.name},type=${c.dataType.toLowerCase()}`)
      .join(" ");

  const getObjectiveParams = (o: Objective) =>
    o.params.map((p) => `${p.option}=${p.value}`);
  const getObjectives = () =>
    campaign.objectives
      .map(
        (o: Objective) =>
          `name=${campaign.columns.find((c) => c.id === o.columnId)?.name || ""},${getObjectiveParams(o)}`,
      )
      .join(" ");

  const data = "--data [your-data-file.csv] --options [your-options-file.csv]";
  const substrates = `${config["input"]["arg"]} ${getDataKeyval("SUBSTRATE")}`;
  const conditions = `${config["w-columns"]["arg"]} ${getDataKeyval("CONDITION")}`;
  const outputs = `${config["output"]["arg"]} ${getDataKeyval("OUTPUT")}`;
  const objectives = `${config["objectives"]["arg"]} ${getObjectives()}`;

  const options = getKeys(params)
    .map((key) => {
      if (!params[key]) return "";
      if (
        typeof params[key] === "object" &&
        Object.keys(params[key]).length === 0
      )
        return "";
      if (params[key] === config[key]["default"]) return "";

      const val = (() => {
        if (!("comp" in config[key])) return "";
        if (config[key]["comp"] === "numberInput") return params[key];
        if (config[key]["comp"] === "select") return params[key];
        if (config[key]["comp"] === "keyval") {
          if (typeof params[key] !== "object") return params[key];
          const p = params[key] as object;
          return getKeys(p)
            .map((k) => `${String(k)}=${p[k]}`)
            .join(",") as string;
        }
        return "";
      })();

      return `${config[key]["arg"]} ${val}`;
    })
    .filter((k) => k)
    .join(" \\ \n");

  return `currybo \\
${data} \\
${substrates} \\
${conditions} \\
${outputs} \\
${objectives} \\
${options}`;
}
