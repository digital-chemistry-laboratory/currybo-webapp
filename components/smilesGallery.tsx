import { useI18n } from "@/locales/client";
import { getKeys } from "@/utils/helpers";
import { ActionIcon, Tooltip } from "@mantine/core";
import { IconCopy } from "@tabler/icons-react";

interface Smiles {
  [key: string]: string[];
}

export default function SmilesGallery({
  smiles,
  className = "",
}: {
  smiles: Smiles;
  className?: string;
}) {
  const t = useI18n();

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
                <div className="flex items-center">
                  <span className="text-sm flex-1 block">
                    {s.includes(";") ? s.replace(/;.+$/, "") : ""}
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
                  src={`/api/molecule/${encodeURIComponent(s.replace(/^.+;/, ""))}`}
                  className="block dark:hidden rounded-md h-48 w-48"
                />
                <img
                  src={`/api/molecule/${encodeURIComponent(s.replace(/^.+;/, ""))}?dark=true`}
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
