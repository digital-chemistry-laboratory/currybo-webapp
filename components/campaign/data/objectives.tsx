import { useState, useEffect } from "react";
import type { FormEvent } from "react";

import {
  IconDeviceFloppy,
  IconEaseInOutControlPoints,
  IconMathMax,
  IconMathMaxMin,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";

import GeneralInput from "@/components/campaign/generalInput";

import { getKeys } from "@/utils/helpers";

import { useI18n } from "@/locales/client";

import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";

import type { RunWithColumns, ObjectiveParams } from "@/types/types";
import type {
  CurryboInterface,
  ObjectivesKeys,
} from "@/types/currybo-interface";
import { ActionIcon, Alert, Button, Select, Table } from "@mantine/core";

type Objective = CurryboInterface["objectives"];
type ObjectiveType = keyof Objective["keys"];

export default function Objectives({
  run,
  curryboInterface,
  refetch,
}: {
  run: RunWithColumns;
  curryboInterface: CurryboInterface;
  refetch(): void;
}) {
  const t = useI18n();

  const columns = run.columns.filter((c) => c.columnType === "TARGET");

  const [open, setOpen] = useState<boolean>(false);
  const [objective, setObjective] = useState<string | number | boolean>("");
  const [objectives, setObjectives] = useState<ObjectiveParams[]>([]);
  const [objectiveType, setObjectiveType] = useState<ObjectiveType | null>(
    null,
  );
  const [column, setColumn] = useState<string | null>(null);

  const trpc = useTRPC();
  const objectiveAdder = useMutation(trpc.addObjective.mutationOptions());
  const objectiveDeleter = useMutation(trpc.deleteObjective.mutationOptions());

  const options: ObjectivesKeys | undefined =
    curryboInterface?.objectives?.keys;

  useEffect(() => {
    if (!objectiveType) return;
    const t = options[objectiveType];

    const defaultValue = (() => {
      if (t === "number") return 0;
      if (t === "boolean") return true;
      return "";
    })();

    setObjective(defaultValue);
  }, [objectiveType, options]);

  const addOption = (e: FormEvent) => {
    e.preventDefault();

    if (!column || !objectiveType) return;
    if (objectives.map((o) => o.option).includes(objectiveType)) return;

    setObjectives([
      ...objectives,
      {
        option: objectiveType,
        value:
          options[objectiveType] === "number" ? Number(objective) : objective,
      },
    ]);
  };

  const removeOption = (option: ObjectiveType) => {
    const newObjectives = objectives.filter((ele) => ele.option !== option);
    setObjectives(newObjectives);
  };

  const handleSubmit = () => {
    if (!column || Number(column) === 0) return;

    objectiveAdder.mutate(
      {
        columnId: Number(column),
        options: objectives,
      },
      {
        onSuccess: () => {
          setObjectives([]);
          refetch();
        },
      },
    );
  };

  const removeObjective = async (columnId: number, optionIndex: number) => {
    if (!columnId) return;

    objectiveDeleter.mutate(
      {
        columnId: Number(columnId),
        optionIndex,
      },
      {
        onSuccess: () => refetch(),
      },
    );
  };

  if (!options) return <></>;

  return (
    <>
      <form className="flex gap-4 items-center" onSubmit={addOption}>
        <Select
          value={column}
          onChange={(v) => setColumn(v)}
          disabled={objectives.length > 0}
          placeholder={t("selectColumn")}
          data={columns.map((col) => ({
            label: col.name,
            value: String(col.id),
          }))}
        />

        <Select
          value={objectiveType}
          onChange={(v) => {
            const val = v as ObjectiveType | null;
            if (!val) return;
            setObjectiveType(val);
          }}
          placeholder={t("objectivesPlaceholder")}
          data={getKeys(options).map((o) => ({
            value: o,
            label: t(o),
          }))}
        />

        <div className="flex-1">
          {objectiveType && (
            <GeneralInput
              value={
                options[objectiveType] === "number"
                  ? String(objective)
                  : objective
              }
              onChange={(v: string | number | boolean | null) =>
                setObjective(v ?? "")
              }
              comp={options[objectiveType] ?? ""}
              className="flex-1"
            />
          )}
        </div>

        <Button type="submit">
          <IconPlus />
        </Button>
      </form>

      {objectives.length > 0 && (
        <Alert
          icon={<IconEaseInOutControlPoints />}
          title={t("stagingChanges", {
            column: columns?.find((c) => String(c.id) === column)?.name || "",
          })}
          className="mt-4"
        >
          <p>{t("submitOrDelete")}</p>
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th className="font-semibold">{t("option")}</Table.Th>
                <Table.Th className="font-semibold">{t("value")}</Table.Th>
                <Table.Th className="text-right" />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {objectives.map((o, i) => (
                <Table.Tr key={i}>
                  <Table.Td>{t(o.option)}</Table.Td>
                  <Table.Td>{String(o.value)}</Table.Td>
                  <Table.Td className="text-right">
                    <ActionIcon
                      variant="transparent"
                      onClick={() => removeOption(o.option)}
                      color="red"
                    >
                      <IconTrash />
                    </ActionIcon>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>

          <Button onClick={handleSubmit}>
            <IconDeviceFloppy />
            {t("save")}
          </Button>
        </Alert>
      )}

      {run.objectives.map((obj, i) => (
        <Alert
          className="mt-4"
          key={i}
          icon={<IconMathMaxMin />}
          title={columns.find((c) => c.id === obj.columnId)?.name ?? ""}
        >
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th className="font-semibold">{t("option")}</Table.Th>
                <Table.Th className="font-semibold">{t("value")}</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {obj.params.map((o, j) => (
                <Table.Tr key={j}>
                  <Table.Td>{t(o.option)}</Table.Td>
                  <Table.Td>{String(o.value)}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>

          <Button
            onClick={() => removeObjective(obj.columnId, i)}
            color="red"
            variant="light"
            leftSection={<IconTrash />}
          >
            {t("deleteObjective")}
          </Button>
        </Alert>
      ))}
    </>
  );
}
