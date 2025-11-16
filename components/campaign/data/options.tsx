"use client";

import { useState, useEffect } from "react";
import type { FormEvent } from "react";

import { IconDeviceFloppy, IconList } from "@tabler/icons-react";

import { Button, Tabs, Textarea } from "@mantine/core";

import { useI18n } from "@/locales/client";

import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";

import type { RunWithColumns, Options as RunOptions } from "@/types/types";
import SmilesGallery from "@/components/smilesGallery";
import Table from "@/components/campaign/data/table";
import { getKeys } from "@/utils/helpers";

export type Options = { [key: string]: string[] };

export default function Options({
  run,
  refetch,
}: {
  run: RunWithColumns;
  refetch(): void;
}) {
  const columns = run.columns.filter((c) => c.columnType !== "TARGET");
  const getInitialOptions = (run: RunWithColumns): Options =>
    run.columns
      .filter((c) => c.columnType !== "TARGET")
      .reduce((acc, val) => {
        const matchingOptions = run.options.filter(
          (o) => o.columnId === val.id,
        );

        return { ...acc, [val.id]: matchingOptions[0]?.values || [] };
      }, {});

  const [options, setOptions] = useState<Options>(getInitialOptions(run));
  const [loading, setLoading] = useState<boolean>(false);

  const trpc = useTRPC();
  const optionsAdder = useMutation(trpc.addOptions.mutationOptions());

  const t = useI18n();

  const initialOptions = getInitialOptions(run);
  const longestOptionsArray = Object.keys(initialOptions)
    .map((k) => initialOptions[k].length)
    .reduce((acc, val) => (val > acc ? val : acc), 0);

  const optionsAsTable = getKeys(options).reduce(
    (acc, val) => [...acc, options[val]],
    [] as string[][],
  );

  const updateOptions = (value: string, id: number) => {
    const newOptions = {
      ...options,
      [id]: value.split("\n"),
    };

    setOptions(newOptions);
  };

  const addOptions = (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    optionsAdder.mutate(
      { runId: run.id, options },
      {
        onSuccess: () => {
          refetch();
          setLoading(false);
        },
      },
    );
  };

  const getOptionsForColumn = (columnId: number, options: RunOptions[]) =>
    options.find((o) => o.columnId === columnId)?.values ?? [];

  useEffect(() => {
    setOptions(getInitialOptions(run));
  }, [run]);

  const validate = (data: string[][]): string | null => {
    // data[0] is a column
    /*
     * Rules for valid options:
     * - at least one option for each column
     */
    const lengths = data.map((c) => c.filter((v) => v).length);
    const min = Math.min(...lengths);
    return min > 0 ? null : "All columns need at least one option";
  };

  const update = (data: string[][]) => {
    const columns = run.columns.filter((c) => c.columnType !== "TARGET");
    const newData = columns.reduce(
      (acc, val, i) => ({ ...acc, [String(val.id)]: data[i].filter((v) => v) }),
      {},
    );
    setOptions(newData);
  };

  return (
    <>
      <form onSubmit={addOptions} className="w-full max-w-full mb-4">
        <Tabs defaultValue="csvImport">
          <Tabs.List>
            <Tabs.Tab value="csvImport">{t("csvImport")}</Tabs.Tab>
            <Tabs.Tab value="manual">{t("manual")}</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="csvImport">
            <Table
              columns={run.columns.filter((c) => c.columnType !== "TARGET")}
              data={optionsAsTable}
              validate={validate}
              update={update}
            />
          </Tabs.Panel>
          <Tabs.Panel value="manual">
            <Tabs defaultValue={String(columns[0]?.id || "")} className="mt-4">
              <Tabs.List>
                {columns.map((col) => (
                  <Tabs.Tab key={col.id} value={String(col.id)}>
                    {col.name}
                  </Tabs.Tab>
                ))}
              </Tabs.List>
              {columns.map((col) => (
                <Tabs.Panel key={col.id} value={String(col.id)}>
                  <Textarea
                    value={options[col.id]?.join("\n") || ""}
                    onChange={(e) => updateOptions(e.target.value, col.id)}
                    placeholder={t("optionsPlaceholder")}
                    rows={10}
                    className="font-mono mt-4"
                  />
                </Tabs.Panel>
              ))}
            </Tabs>
          </Tabs.Panel>
        </Tabs>

        <Button
          type="submit"
          className="mt-4"
          leftSection={<IconDeviceFloppy />}
          loading={loading}
          disabled={validate(optionsAsTable) !== null}
        >
          {t("save")}
        </Button>
      </form>

      <SmilesGallery
        options={run.options}
        columns={run.columns}
        smiles={columns.reduce(
          (acc, val) => ({
            ...acc,
            [val.name]: getOptionsForColumn(val.id, run.options),
          }),
          {},
        )}
      />
    </>
  );
}
