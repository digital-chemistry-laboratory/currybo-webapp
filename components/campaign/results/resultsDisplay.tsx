import { Alert, Button } from "@mantine/core";

import SmilesGallery from "@/components/smilesGallery";
import { useI18n } from "@/locales/client";

import type { Results } from "@/types/types";
import { getKeys } from "@/utils/helpers";
import { IconFlask, IconReportAnalytics } from "@tabler/icons-react";
import { round } from "@/utils/round";
import NextMeasurements from "../data/nextMeasurements";

export default function ResultsDisplay({
  results,
  prevRunName,
  refetch,
}: {
  results: Results | null;
  prevRunName: string;
  refetch(): void;
}) {
  const t = useI18n();

  if (!results) return <></>;

  const currentOptimumPoint = results.estimated_current_optimum.point;
  const currentOptimumValue = results.estimated_current_optimum.value;
  const next = results.next_points;

  return (
    <Alert
      icon={<IconReportAnalytics />}
      title={`${t("previousRunResults")} (${prevRunName})`}
      className="my-4 whitespace-pre-wrap"
    >
      <p className="font-semibold">{t("currentOptimumEstimate")}</p>

      <ul>
        {getKeys(currentOptimumPoint).map((key, i) => (
          <li key={i}>
            <SmilesGallery
              smiles={{ [key]: [currentOptimumPoint[key]] }}
              className="my-2"
            />
          </li>
        ))}
      </ul>

      <p>{t("estimatedValue")}:</p>
      <ul className="list-disc ml-4">
        {getKeys(currentOptimumValue).map((key, i) => (
          <li key={i}>
            {t("general")} {key}:{" "}
            <span className="text-lg font-semibold">
              {round(Number(currentOptimumValue[key]))}
            </span>
          </li>
        ))}
      </ul>

      <p className="font-semibold mt-8 mb-4">
        {t("optimalPointsToMeasureNext")}
      </p>

      {next.map((point, i) => (
        <div key={i}>
          <SmilesGallery
            smiles={getKeys(point.point).reduce(
              (acc, val) => ({ ...acc, [val]: [point.point[val]] }),
              {},
            )}
            className="my-2"
          />

          <p>{t("expectedResults")}</p>

          <ul className="list-disc ml-4">
            {getKeys(point.value).map((key, j) => (
              <li key={j}>
                {key}:{" "}
                <span className="font-semibold">
                  {round(point.value[key].mean, point.value[key].stdev)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <NextMeasurements
        smiles={next.map((point) =>
          getKeys(point.point).reduce(
            (acc, val) => ({ ...acc, [val]: [point.point[val]] }),
            {},
          ),
        )}
        refetch={refetch}
      />
    </Alert>
  );
}
