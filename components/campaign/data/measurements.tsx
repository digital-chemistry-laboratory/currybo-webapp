"use client";

import { useState, useEffect } from "react";
import type { FormEvent } from "react";

import { IconBug, IconDeviceFloppy } from "@tabler/icons-react";

import { useI18n } from "@/locales/client";

import { Alert, Button, Tabs, Textarea } from "@mantine/core";

import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";
import type { TRPCClientErrorLike } from "@trpc/client";
import type { AppRouter } from "@/trpc/routers/_app";

import type { RunWithColumns, Options as OptionsType } from "@/types/types";
import SmilesGallery from "@/components/smilesGallery";
import { getKeys } from "@/utils/helpers";
import CsvImport from "./csvImport";

import Table from "@/components/campaign/data/table";

interface Options {
  [key: string]: string[];
}

export default function Measurements({
  run,
  refetch,
}: {
  run: RunWithColumns;
  refetch(): void;
}) {
  const getInitialMeasurements = (run: RunWithColumns) =>
    run.columns.reduce((acc, val) => {
      const matchingMeasurements = run.measurements.filter(
        (o: OptionsType) => o.columnId === val.id,
      );

      if (matchingMeasurements.length === 0) return { ...acc, [val.id]: [] };

      return { ...acc, [val.id]: matchingMeasurements[0].values };
    }, {});

  const [open, setOpen] = useState<boolean>(false);
  const [measurements, setMeasurements] = useState<Options>(
    getInitialMeasurements(run),
  );
  const [error, setError] = useState<TRPCClientErrorLike<AppRouter> | null>(
    null,
  );
  const [loading, setLoading] = useState<boolean>(false);

  const trpc = useTRPC();
  const measurementsAdder = useMutation(trpc.addMeasurements.mutationOptions());

  const t = useI18n();

  const updateMeasurements = (value: string, id: number) => {
    const newMeasurements = {
      ...measurements,
      [id]: value.split("\n"),
    };

    setMeasurements(newMeasurements);
  };

  const addMeasurements = (e: FormEvent) => {
    setLoading(true);
    e.preventDefault();

    measurementsAdder.mutate(
      { runId: run.id, measurements },
      {
        onSuccess: () => {
          setError(null);
          setLoading(false);
          refetch();
        },
        onError: (e) => {
          setLoading(false);
          setError(e);
        },
      },
    );
  };

  const validate = (data: string[][]): string | null => {
    // data[0] is a column!
    /*
     * Rules for valid measurements:
     * - all columns need to be the same length
     * - at least one measurement required
     */
    const lengths = data.map((r) => r.filter((v) => v).length);
    const valid = new Set(lengths).size === 1 && lengths[0] > 0;
    return valid ? null : "All measurement column lengths need to be the same";
  };

  const update = (data: string[][]) => {
    const columns = run.columns;
    const newData = columns.reduce(
      (acc, val, i) => ({ ...acc, [String(val.id)]: data[i] }),
      {},
    );
    setMeasurements(newData);
  };

  useEffect(() => {
    setMeasurements(getInitialMeasurements(run));
  }, [run]);

  const measurementsAsTable = getKeys(measurements).reduce(
    (acc, val) => [...acc, measurements[val]],
    [] as string[][],
  );

  return (
    <>
      <form onSubmit={addMeasurements}>
        <Tabs defaultValue="csvImport">
          <Tabs.List>
            <Tabs.Tab value="csvImport">{t("csvImport")}</Tabs.Tab>
            <Tabs.Tab value="manual">{t("manual")}</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="csvImport">
            {/*<CsvImport
              options={measurements}
              setOptions={setMeasurements}
              columns={run.columns}
            />*/}
            <Table
              columns={run.columns}
              data={measurementsAsTable}
              validate={validate}
              update={update}
            />
          </Tabs.Panel>
          <Tabs.Panel value="manual">
            <Tabs
              defaultValue={String(run.columns[0]?.id || "")}
              className="mt-4"
            >
              <Tabs.List>
                {run.columns.map((col) => (
                  <Tabs.Tab key={col.id} value={String(col.id)}>
                    {col.name}
                  </Tabs.Tab>
                ))}
              </Tabs.List>
              {run.columns.map((col) => (
                <Tabs.Panel key={col.id} value={String(col.id)}>
                  <Textarea
                    value={measurements[col.id]?.join("\n") || ""}
                    onChange={(e) => updateMeasurements(e.target.value, col.id)}
                    placeholder={t("measurementsPlaceholder")}
                    rows={10}
                    className="font-mono mt-4"
                  />
                </Tabs.Panel>
              ))}
            </Tabs>
          </Tabs.Panel>
        </Tabs>

        {error && (
          <Alert
            className="bg-red-600 text-white mt-4 text-white"
            title={error.data?.code || ""}
            icon={<IconBug />}
          >
            {error.message}
          </Alert>
        )}

        <Button
          type="submit"
          className="mt-4"
          leftSection={<IconDeviceFloppy />}
          loading={loading}
        >
          {t("save")}
        </Button>
      </form>

      <div className="grid grid-cols-1 gap-1 mt-8">
        {run.measurements.length > 0 &&
          Array(run.measurements[0].values.length || 0)
            .fill(0)
            .map((_, i) => (
              <SmilesGallery
                key={i}
                options={run.options}
                smiles={run.columns
                  .filter((c) => c.dataType === "SMILES")
                  .reduce(
                    (acc, val) => ({
                      ...acc,
                      [val.name]: [
                        run.measurements.find((c) => c.columnId === val.id)!
                          .values[i],
                      ],
                    }),
                    {},
                  )}
              />
            ))}
      </div>
    </>
  );
}
