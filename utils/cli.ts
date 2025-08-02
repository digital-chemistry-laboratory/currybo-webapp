import type { Objective, RunWithColumns } from "@/types/types";
import type { CurryboInterface } from "@/types/currybo-interface";
import type { ColumnType } from "@/types/types";

import { getKeys } from "./helpers";

import type { ReducedCurryboInterfaceKeys } from "@/components/campaign/parametersManager";

interface FilePath {
  data: string;
  options: string;
}

export function getCommand(
  config: CurryboInterface,
  params: ReducedCurryboInterfaceKeys,
  run: RunWithColumns,
  filePath?: FilePath,
  json: boolean = false,
) {
  const getDataKeyval = (t: ColumnType) =>
    run.columns
      .filter((c) => c.columnType === t)
      .map((c) => `"name=${c.name},type=${c.dataType.toLowerCase()}"`)
      .join(" ");

  const getObjectiveParams = (o: Objective) =>
    o.params.map((p) => `${p.option}=${p.value}`);
  const getObjectives = () =>
    run.objectives
      .map((o: Objective) =>
        `"name=${run.columns.find((c) => c.id === o.columnId)?.name || ""},${getObjectiveParams(o)}"`
          .replace("=true", "=True")
          .replace("=false", "=False"),
      )
      .join(" ");

  const data = filePath
    ? `--measurements ${filePath.data} --options ${filePath.options}`
    : "--measurements [your-data-file.csv] --options [your-options-file.csv]";
  const substrates = `${config["substrates"]["arg"]} ${getDataKeyval("SUBSTRATE")}`;
  const conditions = `${config["conditions"]["arg"]} ${getDataKeyval("CONDITION")}`;
  const outputs = `${config["targets"]["arg"]} ${getDataKeyval("TARGET")}`;
  const objectives = `${config["objectives"]["arg"]} ${getObjectives()}`;

  const options = getKeys(params)
    .map((key) => {
      if (!params[key]) return "";
      if (
        typeof params[key] === "object" &&
        Object.keys(params[key]).length === 0
      )
        return "";
      if (params[key] === String(config[key]["default"])) return "";

      const val = (() => {
        if (!("comp" in config[key])) return "";
        if (config[key]["comp"] === "numberInput") return params[key];
        if (config[key]["comp"] === "select") return params[key];
        if (config[key]["comp"] === "keyval") {
          if (typeof params[key] !== "object") return params[key];
          const p = params[key] as object;
          return getKeys(p)
            .map((k) => `"${String(k)}=${p[k]}"`)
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
