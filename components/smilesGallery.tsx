import { useI18n } from "@/locales/client";
import { getKeys } from "@/utils/helpers";
import { ActionIcon, Tooltip } from "@mantine/core";
import { IconCopy } from "@tabler/icons-react";

import type { Options } from "@/types/types";

interface Smiles {
  [key: string]: string[];
}

export default function SmilesGallery({
  smiles,
  options,
  className = "",
}: {
  smiles: Smiles;
  options: Options[];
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
    return "invalid";
  };

  const getLabel = (str: string): string => {
    // pure SMILES
    if (
      str.trim().match(/^([^J][0-9BCOHNSOPrIFla@+\-\[\]\(\)\\\/%=#$]{6,})$/gi)
    )
      return "";

    // SMILES with label
    if (str.match(";")) return str.trim().replace(/;.*$/, "");

    return str.trim();
  };

  return (
    <div
      className={`${className} flex gap-1 overflow-x-auto flex-nowrap h-max`}
    >
      {getKeys(smiles).map((k, i) => (
        <div
          className="bg-neutral-200 dark:bg-neutral-800 p-2 rounded-md h-max"
          key={i}
        >
          <p className="font-semibold">{k}</p>
          <div className="flex gap-1 flex-nowrap w-max">
            {smiles[k].map((s, j) => (
              <div key={j}>
                <div className="flex items-center max-w-48">
                  <span className="text-sm flex-1 block truncate">
                    {getLabel(s)}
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
                <img
                  src={`/api/molecule/${encodeURIComponent(getSmiles(s))}`}
                  className="block dark:hidden rounded-md h-48 w-48"
                />
                <img
                  src={`/api/molecule/${encodeURIComponent(getSmiles(s))}?dark=true`}
                  className="dark:block hidden rounded-md h-48 w-48"
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
