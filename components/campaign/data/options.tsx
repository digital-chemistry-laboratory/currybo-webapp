"use client";

import { useState, useEffect } from "react";
import type { FormEvent } from "react";

import { IconDeviceFloppy, IconList } from "@tabler/icons-react";

import { useI18n } from "@/locales/client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";

import CsvImport from "@/components/campaign/data/csvImport";

import type { RunWithColumns, Options as RunOptions } from "@/types/types";

type Options = { [key: string]: string[] };

export default function Options({
  run,
  refetch,
}: {
  run: RunWithColumns;
  refetch(): void;
}) {
  const columns = run.columns.filter((c) => c.columnType !== "OUTPUT");
  const getInitialOptions = (run: RunWithColumns): Options =>
    run.columns
      .filter((c) => c.columnType !== "OUTPUT")
      .reduce((acc, val) => {
        const matchingOptions = run.options.filter(
          (o) => o.columnId === val.id,
        );

        return { ...acc, [val.id]: matchingOptions[0]?.values || [] };
      }, {});

  const [open, setOpen] = useState<boolean>(false);
  const [options, setOptions] = useState<Options>(getInitialOptions(run));

  const trpc = useTRPC();
  const optionsAdder = useMutation(trpc.addOptions.mutationOptions());

  const t = useI18n();

  const initialOptions = getInitialOptions(run);
  const longestOptionsArray = Object.keys(initialOptions)
    .map((k) => initialOptions[k].length)
    .reduce((acc, val) => (val > acc ? val : acc), 0);

  const updateOptions = (value: string, id: number) => {
    const newOptions = {
      ...options,
      [id]: value.split("\n"),
    };

    setOptions(newOptions);
  };

  const addOptions = (e: FormEvent) => {
    e.preventDefault();

    optionsAdder.mutate(
      { runId: run.id, options },
      {
        onSuccess: () => refetch(),
      },
    );
  };

  const getOptionsForColumn = (columnId: number, options: RunOptions[]) =>
    options.find((o) => o.columnId === columnId)?.values ?? [];

  useEffect(() => {
    setOptions(getInitialOptions(run));
  }, [run]);

  return (
    <Dialog open={open} onOpenChange={() => setOpen(!open)}>
      <DialogTrigger asChild={true}>
        <button
          className="w-48 h-48 flex flex-col gap-2 items-center justify-center bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 rounded-md p-4 disabled:text-neutral-400"
          disabled={columns.length === 0}
        >
          <IconList size={28} />
          {t("defineOptions")}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-[900px]!">
        <DialogHeader>
          <DialogTitle>{t("defineOptions")}</DialogTitle>
          <DialogDescription>{t("defineOptionsDescription")}</DialogDescription>
        </DialogHeader>

        <form onSubmit={addOptions} className="w-full max-w-full">
          <Tabs defaultValue="manual">
            <TabsList>
              <TabsTrigger value="manual">{t("manual")}</TabsTrigger>
              <TabsTrigger value="csvImport">{t("csvImport")}</TabsTrigger>
            </TabsList>
            <TabsContent value="manual">
              <Tabs defaultValue={String(columns[0]?.id || "")}>
                <TabsList>
                  {columns.map((col) => (
                    <TabsTrigger key={col.id} value={String(col.id)}>
                      {col.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {columns.map((col) => (
                  <TabsContent key={col.id} value={String(col.id)}>
                    <Textarea
                      value={options[col.id]?.join("\n") || ""}
                      onChange={(e) => updateOptions(e.target.value, col.id)}
                      placeholder={t("optionsPlaceholder")}
                      rows={10}
                      className="font-mono"
                    />
                  </TabsContent>
                ))}
              </Tabs>
            </TabsContent>
            <TabsContent value="csvImport">
              <CsvImport />
            </TabsContent>
          </Tabs>

          <Button type="submit" className="mt-4">
            <IconDeviceFloppy />
            {t("save")}
          </Button>
        </form>

        {/*}<div className="w-full overflow-auto shadow-md rounded-md p-4">
          <Table containerClassName="max-h-96">
            <TableHeader>
              <TableRow>
                {columns.map((c) => (
                  <TableHead className="font-semibold" key={c.id}>
                    {c.name}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array(longestOptionsArray)
                .fill(0)
                .map((_, i) => i)
                .map((i) => (
                  <TableRow key={i}>
                    {columns.map((c) => (
                      <TableCell key={c.id}>
                        {campaign.options.filter((o) => o.columnId === c.id)[0]
                          ?.values[i] || ""}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>*/}
        <div
          className={`w-full overflow-hidden flex gap-4 max-h-96 overflow-y-auto flex-col lg:flex-row`}
        >
          {columns.map((c) => (
            <div key={c.id} className="flex-1 overflow-x-auto">
              <div className="flex items-center gap-4 mb-2">
                <h3 className="font-semibold">{c.name}</h3>
                <Badge>{getOptionsForColumn(c.id, run.options).length}</Badge>
              </div>

              <ul className="text-sm font-mono whitespace-nowrap">
                {getOptionsForColumn(c.id, run.options).map((v, i) => (
                  <li key={i}>{v}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
