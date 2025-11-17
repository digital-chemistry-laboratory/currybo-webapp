import SmilesGallery from "@/components/smilesGallery";
import { useI18n } from "@/locales/client";
import { Button, Divider, Modal, NumberInput } from "@mantine/core";
import { IconCheck, IconFlask } from "@tabler/icons-react";
import { useState } from "react";

import type { Column } from "@prisma/client";
import { getKeys } from "@/utils/helpers";
import { Options } from "@/types/types";
import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";

interface Smiles {
  [key: string]: string[];
}

interface SetOfTargets {
  [key: string]: string | number;
}

export default function NextMeasurements({
  runId,
  smiles,
  columns,
  measurements,
  options,
  refetch,
}: {
  runId: number;
  smiles: Smiles[];
  columns: Column[];
  measurements: Options[];
  options: Options[];
  refetch(): void;
}) {
  const [open, setOpen] = useState<boolean>(false);

  const t = useI18n();

  return (
    <>
      <Button
        leftSection={<IconFlask />}
        className="mt-4"
        onClick={() => setOpen(true)}
      >
        {t("addNextMeasurements")}
      </Button>

      <Modal
        opened={open}
        onClose={() => setOpen(false)}
        title={t("addNextMeasurements")}
        size="lg"
      >
        <ul>
          {smiles.map((s, i) => (
            <SingleNextMeasurement
              key={i}
              runId={runId}
              columns={columns}
              measurements={measurements}
              options={options}
              smiles={s}
              last={i === smiles.length - 1}
              refetch={refetch}
            />
          ))}
        </ul>
      </Modal>
    </>
  );
}

function SingleNextMeasurement({
  runId,
  columns,
  measurements,
  options,
  smiles,
  last,
  refetch,
}: {
  runId: number;
  columns: Column[];
  measurements: Options[];
  options: Options[];
  smiles: Smiles;
  last: boolean;
  refetch(): void;
}) {
  if (measurements.length === 0) return <></>;
  const numMeasurements = measurements[0].values.length;
  const nonTargets = columns.filter((c) => c.columnType !== "TARGET");
  const targets = columns.filter((c) => c.columnType === "TARGET");

  const initialValues = (() => {
    const relevantMeasurements = measurements.filter((m) =>
      nonTargets.map((c) => c.id).includes(m.columnId),
    );
    const relevantTargets = measurements.filter((m) =>
      targets.map((c) => c.id).includes(m.columnId),
    );
    for (let i = 0; i < numMeasurements; i++) {
      const hits = nonTargets.map(
        (n) =>
          relevantMeasurements.find((m) => m.columnId === n.id)!.values[i] ===
          String(smiles[n.name][0]),
      );
      const found = hits.reduce((acc, val) => acc && val, true);
      if (found)
        return targets.reduce(
          (acc, val) => ({
            ...acc,
            [val.id]: relevantTargets.find((m) => m.columnId === val.id)!
              .values[i],
          }),
          {},
        );
    }
    return targets.reduce((acc, val) => ({ ...acc, [val.id]: "" }), {});
  })();

  const [values, setValues] = useState<SetOfTargets>(initialValues);
  const t = useI18n();

  const onChange = (val: number | string, id: number) =>
    setValues({ ...values, [id]: val });

  const trpc = useTRPC();
  const measurementsUpdater = useMutation(
    trpc.addMeasurements.mutationOptions(),
  );

  const updateMeasurements = async () => {
    const m = measurements.map((m) => {
      const val = targets.map((t) => t.id).includes(m.columnId)
        ? String(values[m.columnId])
        : smiles[columns.find((c) => c.id === m.columnId)!.name][0];
      const updatedArr = [...m.values, val].map((v) => String(v));
      return {
        columnId: m.columnId,
        values: updatedArr,
      };
    });

    const formatted = m.reduce(
      (acc, val) => ({ ...acc, [val.columnId]: val.values }),
      {},
    );

    await measurementsUpdater.mutateAsync({
      runId,
      measurements: formatted,
    });

    refetch();
  };

  const filledOut = columns
    .filter((c) => c.columnType === "TARGET")
    .map((c) => (initialValues as SetOfTargets)[String(c.id)] !== "")
    .reduce((acc, val) => acc && val, true);

  return (
    <li className="my-4">
      <SmilesGallery options={options} columns={columns} smiles={smiles} />
      <div className="flex flex-col gap-2">
        {columns
          .filter((c) => c.columnType === "TARGET")
          .map((c) => (
            <NumberInput
              value={values[c.id]}
              onChange={(e) => onChange(String(e), c.id)}
              label={c.name}
              placeholder="3.1415"
              key={c.id}
              disabled={filledOut}
            />
          ))}
        <Button
          leftSection={filledOut ? <IconCheck /> : <IconFlask />}
          onClick={updateMeasurements}
          disabled={
            filledOut ||
            getKeys(values)
              .map((k) => values[k] === "")
              .reduce((acc, val) => acc || val, false)
          }
        >
          {filledOut ? t("updated") : t("updateMeasurements")}
        </Button>
      </div>

      {!last && <Divider className="my-8" />}
    </li>
  );
}
