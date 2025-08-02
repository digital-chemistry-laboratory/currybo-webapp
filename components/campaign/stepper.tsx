import { useState } from "react";

import { Stepper, Group, Button } from "@mantine/core";

import { useI18n } from "@/locales/client";

// import { defineStepper } from "@/components/ui/stepper";
// import { Button } from "../ui/button";

import Columns from "./data/columns";
import Options from "./data/options";
import Measurements from "./data/measurements";
import Objectives from "./data/objectives";

import type { RunWithColumns } from "@/types/types";
import type { CurryboInterface } from "@/types/currybo-interface";

export default function MyStepper({
  run,
  curryboInterface,
  refetch,
}: {
  run: RunWithColumns;
  curryboInterface: CurryboInterface;
  refetch(): void;
}) {
  const t = useI18n();

  const [active, setActive] = useState<number>(0);

  const disabled = (() => {
    if (active === 0) return run.columns.length === 0;
    if (active === 1) return run.options.length === 0;
    if (active === 2) return run.measurements.length === 0;
    if (active === 3) return run.objectives.length === 0;
    return true;
  })();

  const prevStep = () =>
    setActive((current) => (current > 0 ? current - 1 : current));
  const nextStep = () => {
    if (disabled) return;
    setActive((current) => (current <= 4 ? current + 1 : current));
  };

  const panelClassName = "max-h-[30rem] overflow-y-auto p-4";

  return (
    <>
      <Stepper active={active} onStepClick={setActive}>
        <Stepper.Step label={t("defineColumns")}>
          <div className={panelClassName}>
            <p className="mb-8">{t("defineColumnsDescription")}</p>
            <Columns run={run} refetch={refetch} />
          </div>
        </Stepper.Step>
        <Stepper.Step label={t("defineOptions")}>
          <div className={panelClassName}>
            <p className="mb-8">{t("defineOptionsDescription")}</p>
            <Options run={run} refetch={refetch} />
          </div>
        </Stepper.Step>
        <Stepper.Step label={t("defineMeasurements")}>
          <div className={panelClassName}>
            <p className="mb-8">{t("defineMeasurementsDescription")}</p>
            <Measurements run={run} refetch={refetch} />
          </div>
        </Stepper.Step>
        <Stepper.Step label={t("defineObjectives")}>
          <div className={panelClassName}>
            <p className="mb-8">{t("defineObjectivesDescription")}</p>
            <Objectives
              run={run}
              refetch={refetch}
              curryboInterface={curryboInterface}
            />
          </div>
        </Stepper.Step>
        <Stepper.Completed>
          <p className="font-semibold my-2">{t("done")}</p>
          <p className="mb-2">{t("doneDescription")}</p>
        </Stepper.Completed>
      </Stepper>

      <Group justify="center" mt="xl" className="mb-24">
        <Button variant="default" onClick={prevStep} disabled={active < 1}>
          {t("previous")}
        </Button>
        <Button onClick={nextStep} disabled={disabled}>
          {t("next")}
        </Button>
      </Group>
    </>
  );
}
