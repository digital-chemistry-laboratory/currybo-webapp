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

import CsvImport from "@/components/campaign/data/csvImport";

import type { CampaignWithColumns } from "@/types/types";

type Options = { [key: string]: string[] };

export default function Options({
  campaign,
  refetch,
}: {
  campaign: CampaignWithColumns;
  refetch(): void;
}) {
  const columns = campaign.columns.filter((c) => c.columnType !== "OUTPUT");
  const getInitialOptions = (campaign: CampaignWithColumns): Options =>
    campaign.columns
      .filter((c) => c.columnType !== "OUTPUT")
      .reduce((acc, val) => {
        const matchingOptions = campaign.options.filter(
          (o) => o.columnId === val.id,
        );

        return { ...acc, [val.id]: matchingOptions[0]?.values || [] };
      }, {});

  const [open, setOpen] = useState<boolean>(false);
  const [options, setOptions] = useState<Options>(getInitialOptions(campaign));

  const trpc = useTRPC();
  const optionsAdder = useMutation(trpc.addOptions.mutationOptions());

  const t = useI18n();

  const initialOptions = getInitialOptions(campaign);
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
      { campaignId: campaign.id, options },
      {
        onSuccess: () => refetch(),
      },
    );
  };

  useEffect(() => {
    setOptions(getInitialOptions(campaign));
  }, [campaign]);

  return (
    <Dialog open={open} onOpenChange={() => setOpen(!open)}>
      <DialogTrigger asChild={true}>
        <button className="w-48 h-48 flex flex-col gap-2 items-center justify-center bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 rounded-md p-4 disabled:text-neutral-400" disabled={columns.length === 0}>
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
              <TabsTrigger value="manual">
                {t('manual')}
              </TabsTrigger>
              <TabsTrigger value="csvImport">
                {t('csvImport')}
              </TabsTrigger>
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
        <div className={`w-full overflow-hidden flex gap-4 max-h-96 overflow-y-auto flex-col lg:flex-row`}>
          {columns.map(c => (
            <div key={c.id} className="flex-1 overflow-x-auto">
              <h3 className="font-semibold mb-2">{c.name}</h3>

              <ul className="text-sm font-mono whitespace-nowrap">
                {campaign.options.filter(o => o.columnId === c.id)[0].values.map((v, i) => (
                  <li key={i}>
                    {v} 
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
