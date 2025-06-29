import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useI18n } from "@/locales/client";

import type { Results } from "@/types/types";
import { getKeys } from "@/utils/helpers";
import { IconReportAnalytics } from "@tabler/icons-react";

export default function ResultsDisplay({
  results,
  prevRunName,
}: {
  results: Results | null;
  prevRunName: string;
}) {
  const t = useI18n();

  if (!results) return <></>;

  console.log(results);

  const currentOptimumPoint = results.estimated_current_optimum.point;
  const currentOptimumValue = results.estimated_current_optimum.value;
  const next = results.next_points;

  return (
    <div>
      <Alert className="my-4 whitespace-pre-wrap">
        <IconReportAnalytics />
        <AlertTitle>
          {t("previousRunResults")} ({prevRunName})
        </AlertTitle>
        <AlertDescription>
          <p className="font-semibold">{t("currentOptimumEstimate")}</p>

          <p>{t("conditions")}:</p>
          <ul className="list-disc ml-4">
            {getKeys(currentOptimumPoint).map((key, i) => (
              <li key={i}>
                {key}: {currentOptimumPoint[key]}
              </li>
            ))}
          </ul>

          <p>{t("estimatedValue")}:</p>
          <ul className="list-disc ml-4">
            {getKeys(currentOptimumValue).map((key, i) => (
              <li key={i}>
                {key}: {currentOptimumValue[key]}
              </li>
            ))}
          </ul>

          <p className="font-semibold">{t("optimalPointsToMeasureNext")}</p>

          {next.map((point, i) => (
            <div key={i}>
              <p>{t("parameters")}</p>

              <ul className="list-disc ml-4">
                {getKeys(point.point).map((key, j) => (
                  <li key={j}>
                    {key}: {point.point[key]}
                  </li>
                ))}
              </ul>

              <p>{t("expectedResults")}</p>

              <ul className="list-disc ml-4">
                {getKeys(point.value).map((key, j) => (
                  <li key={j}>
                    {key}: {point.value[key].mean}({point.value[key].stdev})
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </AlertDescription>
      </Alert>
    </div>
  );
}
