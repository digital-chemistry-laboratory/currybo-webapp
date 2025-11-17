import { useI18n } from "@/locales/client";
import { getKeys } from "@/utils/helpers";
import { ActionIcon, Tooltip } from "@mantine/core";
import { IconCopy } from "@tabler/icons-react";

import type { Options } from "@/types/types";
import { Column } from "@prisma/client";

interface Smiles {
  [key: string]: string[];
}

export default function SmilesGallery({
  smiles,
  options,
  columns,
  className = "",
}: {
  smiles: Smiles;
  options: Options[];
  columns: Column[];
  className?: string;
}) {
  const t = useI18n();

  const getSmiles = (str: string): string => {
    // pure SMILES
    if (
      str.trim().match(/^([^J][0-9BCOHNSOPrIFla@+\-\[\]\(\)\\\/%=#$]{6,})$/gi)
    )
      return str.trim();

    // SMILES with label
    if (str.match(";"))
      return str.replace(/^\s+|\s+$/gm, "").replace(/^.*;/, "");

    // label only
    const hit = options
      .flatMap((o) => o.values as string[])
      .find((o) => o.replace(/;.*$/, "") === str.trim());
    if (hit) return hit.replace(/^.*;/, "");

    // no match
    return str;
  };

  const getType = (key: string) => {
    const col = columns.find((c) => c.name === key);
    if (!col) return "SCALAR";
    return col.dataType;
  };

  const getColumnType = (key: string) => {
    const col = columns.find((c) => c.name === key);
    if (!col) return "SUBSTRATE";
    return col.columnType;
  };

  const getLabel = (str: string): string => {
    // pure SMILES
    if (
      str.trim().match(/^([^J][0-9BCOHNSOPrIFla@+\-\[\]\(\)\\\/%=#$]{6,})$/gi)
    )
      return "";

    // anything with label
    if (str.match(";")) return str.trim().replace(/;.*$/, "");

    // numeric
    const isNumber = (s: string) => !isNaN(Number(s)) && !isNaN(parseFloat(s));
    if (isNumber(str)) return "";

    // array of numeric
    if (
      str
        .split(" ")
        .map(isNumber)
        .reduce((acc, val) => acc && val, true)
    )
      return "";

    return str.trim();
  };

  const colors = {
    SUBSTRATE: "bg-neutral-200 dark:bg-neutral-800",
    CONDITION: "bg-amber-200 dark:bg-amber-700",
    TARGET: "bg-red-200 dark:bg-red-800",
  };

  return (
    <div
      className={`${className} flex gap-1 overflow-x-auto flex-nowrap h-max`}
    >
      {getKeys(smiles).map((k, i) => (
        <div
          className={`${colors[getColumnType(String(k))]} p-2 rounded-md h-max`}
          key={i}
        >
          <p className="font-semibold">{k}</p>
          <div className="flex gap-1 flex-nowrap w-max">
            {smiles[k].map((s, j) => (
              <div key={j}>
                <div className="flex items-center max-w-48">
                  <span className="text-sm flex-1 block truncate">
                    {getLabel(String(s))}
                  </span>
                  <Tooltip label={t("copySmiles")}>
                    <ActionIcon
                      onClick={() =>
                        navigator.clipboard.writeText(s.replace(/^.+;/, ""))
                      }
                      variant="transparent"
                      className="flex-none"
                    >
                      <IconCopy />
                    </ActionIcon>
                  </Tooltip>
                </div>
                {getType(String(k)) === "SMILES" ? (
                  <>
                    <img
                      src={`/api/molecule/${encodeURIComponent(getSmiles(s))}`}
                      className="block dark:hidden rounded-md h-48 w-48"
                    />
                    <img
                      src={`/api/molecule/${encodeURIComponent(getSmiles(s))}?dark=true`}
                      className="dark:block hidden rounded-md h-48 w-48"
                    />
                  </>
                ) : (
                  <div className="block rounded-md h-48 w-48 font-mono flex items-center justify-center bg-white dark:bg-black">
                    <span>{getSmiles(String(s))}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
