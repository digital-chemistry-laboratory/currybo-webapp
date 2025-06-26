"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { IconPlus, IconTable, IconTrash } from "@tabler/icons-react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";

import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";

import type { CampaignWithColumns, DataType, ColumnType } from "@/types/types";

export const dataTypes = ["SMILES", "SCALAR"] as const;
export const columnTypes = ["SUBSTRATE", "CONDITION", "OUTPUT"] as const;

export default function Columns({
  campaign,
  refetch,
}: {
  campaign: CampaignWithColumns;
  refetch(): void;
}) {
  const [open, setOpen] = useState<boolean>(false);

  const [name, setName] = useState<string>("");
  const [dataType, setDataType] = useState<DataType>("SMILES");
  const [columnType, setColumnType] = useState<ColumnType>("SUBSTRATE");

  const trpc = useTRPC();
  const columnAdder = useMutation(trpc.addColumn.mutationOptions());
  const columnDeleter = useMutation(trpc.deleteColumn.mutationOptions());

  const t = useI18n();

  const addColumn = (e: FormEvent) => {
    e.preventDefault();

    if (!name) return;

    columnAdder.mutate(
      { campaignId: campaign.id, name, columnType, dataType },
      {
        onSuccess: () => refetch(),
      },
    );

    setName("");
  };

  const removeColumn = (id: number) => {
    columnDeleter.mutate(
      { id },
      {
        onSuccess: () => refetch(),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={() => setOpen(!open)}>
      <DialogTrigger asChild={true}>
        <button className="w-48 h-48 flex flex-col gap-2 items-center justify-center bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 rounded-md p-4">
          <IconTable size={28} />
          {t("defineColumns")}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-[900px]!">
        <DialogHeader>
          <DialogTitle>{t("defineColumns")}</DialogTitle>
          <DialogDescription>{t("defineColumnsDescription")}</DialogDescription>
        </DialogHeader>

        <form onSubmit={addColumn} className="flex gap-2">
          <Input
            className="flex-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("columnNamePlaceholder")}
          />
          <Select
            value={columnType}
            onValueChange={(v: ColumnType) => setColumnType(v)}
          >
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="ColumnType" />
            </SelectTrigger>
            <SelectContent>
              {columnTypes.map((ct, i) => (
                <SelectItem key={i} value={ct}>
                  {t(ct)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={dataType}
            onValueChange={(v: DataType) => setDataType(v)}
          >
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="DataType" />
            </SelectTrigger>
            <SelectContent>
              {dataTypes.map((dt, i) => (
                <SelectItem key={i} value={dt}>
                  {t(dt)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="submit">
            <IconPlus />
          </Button>
        </form>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">{t("name")}</TableHead>
              <TableHead className="font-semibold">{t("columnType")}</TableHead>
              <TableHead className="font-semibold">{t("dataType")}</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {campaign.columns.map((col, i) => (
              <TableRow key={i}>
                <TableCell>{col.name}</TableCell>
                <TableCell>{t(col.columnType)}</TableCell>
                <TableCell>{t(col.dataType)}</TableCell>
                <TableCell>
                  <button
                    onClick={() => removeColumn(col.id)}
                    className="bg-transparent hover:bg-red-100 p-1 rounded-md"
                  >
                    <IconTrash className="text-red-600" size={20} />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DialogContent>
    </Dialog>
  );
}
