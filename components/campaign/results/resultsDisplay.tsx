import { Alert, Button } from "@mantine/core";

import SmilesGallery from "@/components/smilesGallery";
import { useI18n } from "@/locales/client";

import type { Options, Results } from "@/types/types";
import { getKeys } from "@/utils/helpers";
import { IconFlask, IconReportAnalytics } from "@tabler/icons-react";
import { round } from "@/utils/round";
import NextMeasurements from "../data/nextMeasurements";

import type { Column } from "@prisma/client";

export default function ResultsDisplay({
  runId,
  results,
  prevRunName,
  columns,
  measurements,
  options,
  refetch,
}: {
  runId: number;
  results: Results | null;
  prevRunName: string;
  columns: Column[];
  measurements: Options[];
  options: Options[];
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
      variant="outline"
    >
      <p className="font-semibold">{t("currentOptimumEstimate")}</p>

      <ul>
        {getKeys(currentOptimumPoint).map((key, i) => (
          <li key={i}>
            <SmilesGallery
              smiles={{ [key]: [currentOptimumPoint[key]] }}
              columns={columns}
              options={options}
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
            columns={columns}
            options={options}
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
        runId={runId}
        smiles={next.map((point) =>
          getKeys(point.point).reduce(
            (acc, val) => ({ ...acc, [val]: [point.point[val]] }),
            {},
          ),
        )}
        columns={columns}
        measurements={measurements}
        options={options}
        refetch={refetch}
      />
    </Alert>
  );
}
