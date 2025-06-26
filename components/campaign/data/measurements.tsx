"use client";

import { useState, useEffect } from "react";
import type { FormEvent } from "react";

import { IconBug, IconDeviceFloppy, IconFlask } from "@tabler/icons-react";

import { useI18n } from "@/locales/client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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

import type {
  CampaignWithColumns,
  Options as OptionsType,
} from "@/types/types";

interface Options {
  [key: string]: string[];
}

export default function Measurements({
  campaign,
  refetch,
}: {
  campaign: CampaignWithColumns;
  refetch(): void;
}) {
  const getInitialMeasurements = (campaign: CampaignWithColumns) =>
    campaign.columns.reduce((acc, val) => {
      const matchingMeasurements = campaign.measurements.filter(
        (o: OptionsType) => o.columnId === val.id,
      );

      if (matchingMeasurements.length === 0) return { ...acc, [val.id]: [] };

      return { ...acc, [val.id]: matchingMeasurements[0].values };
    }, {});

  const [open, setOpen] = useState<boolean>(false);
  const [measurements, setMeasurements] = useState<Options>(
    getInitialMeasurements(campaign),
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
      { campaignId: campaign.id, measurements },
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
    setMeasurements(getInitialMeasurements(campaign));
  }, [campaign]);

  return (
    <Dialog open={open} onOpenChange={() => setOpen(!open)}>
      <DialogTrigger asChild={true}>
        <button
          className="w-48 h-48 flex flex-col gap-2 items-center justify-center bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 rounded-md p-4 disabled:text-neutral-400"
          disabled={campaign.columns.length === 0}
        >
          <IconFlask size={28} />
          {t("defineMeasurements")}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-[900px]!">
        <DialogHeader>
          <DialogTitle>{t("defineMeasurements")}</DialogTitle>
          <DialogDescription>
            {t("defineMeasurementsDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={addMeasurements}>
          <Tabs defaultValue={String(campaign.columns[0]?.id || "")}>
            <TabsList>
              {campaign.columns.map((col) => (
                <TabsTrigger key={col.id} value={String(col.id)}>
                  {col.name}
                </TabsTrigger>
              ))}
            </TabsList>
            {campaign.columns.map((col) => (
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

        <Table>
          <TableHeader>
            <TableRow>
              {campaign.columns.map((c) => (
                <TableHead className="font-semibold" key={c.id}>
                  {c.name}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array(campaign.measurements[0]?.values.length || 0)
              .fill(0)
              .map((_, i) => i)
              .map((i) => (
                <TableRow key={i}>
                  {campaign.columns.map((c) => (
                    <TableCell key={c.id}>
                      {campaign.measurements.filter(
                        (m) => m.columnId === c.id,
                      )[0]?.values[i] || ""}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </DialogContent>
    </Dialog>
  );
}
