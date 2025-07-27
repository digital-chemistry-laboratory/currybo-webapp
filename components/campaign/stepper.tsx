import type { RunWithColumns } from "@/types/types";
import type { CurryboInterface } from "@/types/currybo-interface";
import { defineStepper } from "@/components/ui/stepper";
import { useI18n } from "@/locales/client";
import Columns from "./data/columns";
import { Button } from "../ui/button";
import Options from "./data/options";
import Measurements from "./data/measurements";
import Objectives from "./data/objectives";

export default function Stepper({
  run,
  curryboInterface,
  refetch,
}: {
  run: RunWithColumns;
  curryboInterface: CurryboInterface;
  refetch(): void;
}) {
  const t = useI18n();

  const { Stepper } = defineStepper(
    {
      id: "parameters",
      title: t("defineColumns"),
      description: t("defineColumnsDescription"),
    },
    {
      id: "options",
      title: t("defineOptions"),
      description: t("defineOptionsDescription"),
    },
    {
      id: "measurements",
      title: t("defineMeasurements"),
      description: t("defineMeasurementsDescription"),
    },
    {
      id: "objectives",
      title: t("defineObjectives"),
      description: t("defineObjectivesDescription"),
    },
    { id: "done", title: t("done"), description: t("done") },
  );

  return (
    <Stepper.Provider className="space-y-4 border rounded-lg p-4">
      {({ methods }) => (
        <>
          <Stepper.Navigation className="pb-4">
            {methods.all.map((step, i) => (
              <Stepper.Step
                of={step.id}
                onClick={() => methods.goTo(step.id)}
                key={i}
              >
                <Stepper.Title className="font-semibold">
                  {step.title}
                </Stepper.Title>
              </Stepper.Step>
            ))}
          </Stepper.Navigation>
          <div className="my-8 h-max max-h-128 overflow-y-auto">
            {methods.switch({
              parameters: () => (
                <div>
                  <p className="mb-8">{t("defineColumnsDescription")}</p>
                  <Columns run={run} refetch={refetch} />
                </div>
              ),
              options: () => (
                <div>
                  <p className="mb-8">{t("defineOptionsDescription")}</p>
                  <Options run={run} refetch={refetch} />
                </div>
              ),
              measurements: () => (
                <div>
                  <p className="mb-8">{t("defineMeasurementsDescription")}</p>
                  <Measurements run={run} refetch={refetch} />
                </div>
              ),
              objectives: () => (
                <div>
                  <p className="mb-8">{t("defineObjectivesDescription")}</p>
                  <Objectives
                    run={run}
                    refetch={refetch}
                    curryboInterface={curryboInterface}
                  />
                </div>
              ),
              done: () => (
                <div>
                  <p>{t("done")}</p>
                  <p>{t("doneDescription")}</p>
                </div>
              ),
            })}
          </div>
          <Stepper.Controls>
            <Button
              variant="secondary"
              onClick={methods.prev}
              disabled={methods.isFirst}
            >
              {t("previous")}
            </Button>
            <Button onClick={methods.next} disabled={methods.isLast}>
              {t("next")}
            </Button>
          </Stepper.Controls>
        </>
      )}
    </Stepper.Provider>
  );
}
