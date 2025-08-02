"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { IconPlus, IconTable, IconTrash } from "@tabler/icons-react";

import { useI18n } from "@/locales/client";

import { Button, Select, Table, TextInput } from "@mantine/core";

import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";

import type { RunWithColumns, DataType, ColumnType } from "@/types/types";

export const dataTypes = ["SMILES", "SCALAR", "ARRAY"] as const;
export const columnTypes = ["SUBSTRATE", "CONDITION", "TARGET"] as const;

export default function Columns({
  run,
  refetch,
}: {
  run: RunWithColumns;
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
    if (!dataType) return;

    columnAdder.mutate(
      { runId: run.id, name, columnType, dataType },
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
    <div>
      <form onSubmit={addColumn} className="flex gap-2">
        <TextInput
          className="flex-2"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("columnNamePlaceholder")}
        />
        <Select
          value={columnType}
          onChange={(v: string | null) => {
            if (!v) return;
            const val = v as ColumnType;
            setColumnType(val);
          }}
          data={columnTypes}
          placeholder={t("columnType")}
          className="flex-1"
        />
        <Select
          value={dataType}
          onChange={(v: string | null) => {
            if (!v) return;
            const dt = v as DataType;
            setDataType(dt);
          }}
          data={dataTypes.filter((dt) =>
            columnType === "TARGET" && dt !== "SCALAR" ? false : true,
          )}
          placeholder={t("dataType")}
          className="flex-1"
        />
        <Button type="submit">
          <IconPlus />
        </Button>
      </form>

      <Table className="mt-8" striped highlightOnHover withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th className="font-semibold">{t("name")}</Table.Th>
            <Table.Th className="font-semibold">{t("columnType")}</Table.Th>
            <Table.Th className="font-semibold">{t("dataType")}</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {run.columns.map((col, i) => (
            <Table.Tr key={i}>
              <Table.Td>{col.name}</Table.Td>
              <Table.Td>{t(col.columnType)}</Table.Td>
              <Table.Td>{t(col.dataType)}</Table.Td>
              <Table.Td className="text-right">
                <button
                  onClick={() => removeColumn(col.id)}
                  className="bg-transparent hover:bg-red-100 p-1 rounded-md"
                >
                  <IconTrash className="text-red-600" size={20} />
                </button>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </div>
  );
}
