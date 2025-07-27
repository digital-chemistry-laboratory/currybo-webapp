"use client";

import { useState, useEffect } from "react";
import type { FormEvent } from "react";

import { IconBug, IconDeviceFloppy } from "@tabler/icons-react";

import { useI18n } from "@/locales/client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";
import type { TRPCClientErrorLike } from "@trpc/client";
import type { AppRouter } from "@/trpc/routers/_app";

import type { RunWithColumns, Options as OptionsType } from "@/types/types";
import SmilesGallery from "@/components/smilesGallery";
import { getKeys } from "@/utils/helpers";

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
    e.preventDefault();

    measurementsAdder.mutate(
      { runId: run.id, measurements },
      {
        onSuccess: () => {
          setError(null);
          refetch();
        },
        onError: (e) => {
          setError(e);
        },
      },
    );
  };

  useEffect(() => {
    setMeasurements(getInitialMeasurements(run));
  }, [run]);

  return (
    <>
      <form onSubmit={addMeasurements}>
        <Tabs defaultValue={String(run.columns[0]?.id || "")}>
          <TabsList>
            {run.columns.map((col) => (
              <TabsTrigger key={col.id} value={String(col.id)}>
                {col.name}
              </TabsTrigger>
            ))}
          </TabsList>
          {run.columns.map((col) => (
            <TabsContent key={col.id} value={String(col.id)}>
              <Textarea
                value={measurements[col.id]?.join("\n") || ""}
                onChange={(e) => updateMeasurements(e.target.value, col.id)}
                placeholder={t("measurementsPlaceholder")}
                rows={10}
                className="font-mono"
              />
            </TabsContent>
          ))}
        </Tabs>

        {error && (
          <Alert className="bg-red-600 text-white mt-4">
            <IconBug />
            <AlertTitle>{error.data?.code || ""}</AlertTitle>
            <AlertDescription className="text-white">
              {error.message}
            </AlertDescription>
          </Alert>
        )}

        <Button type="submit" className="mt-4">
          <IconDeviceFloppy />
          {t("save")}
        </Button>
      </form>

      <div className="grid grid-cols-1 gap-1">
        {run.measurements.length > 0 &&
          Array(run.measurements[0].values.length || 0)
            .fill(0)
            .map((_, i) => (
              <SmilesGallery
                key={i}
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
