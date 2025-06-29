import { useState, useEffect } from "react";
import type { FormEvent } from "react";

import {
  IconDeviceFloppy,
  IconEaseInOutControlPoints,
  IconMathMaxMin,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";

import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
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

  const columns = run.columns.filter((c) => c.columnType === "OUTPUT");

  const [open, setOpen] = useState<boolean>(false);
  const [objective, setObjective] = useState<string | number | boolean>("");
  const [objectives, setObjectives] = useState<ObjectiveParams[]>([]);
  const [objectiveType, setObjectiveType] = useState<ObjectiveType | undefined>(
    undefined,
  );
  const [column, setColumn] = useState<string>(
    String(columns[0]?.id) ?? String(0),
  );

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
    <Dialog open={open} onOpenChange={() => setOpen(!open)}>
      <DialogTrigger asChild={true}>
        <button
          className="w-48 h-48 flex flex-col gap-2 items-center justify-center bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 rounded-md p-4 disabled:text-neutral-400"
          disabled={columns.length === 0}
        >
          <IconMathMaxMin size={28} />
          {t("defineObjectives")}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-[900px]!">
        <DialogHeader>
          <DialogTitle>{t("defineObjectives")}</DialogTitle>
          <DialogDescription>
            {t("defineObjectivesDescription")}
          </DialogDescription>
        </DialogHeader>

        <form className="flex gap-4 items-center" onSubmit={addOption}>
          <Select
            value={column}
            onValueChange={(v) => setColumn(v)}
            disabled={objectives.length > 0}
          >
            <SelectTrigger>
              <SelectValue placeholder={t("selectColumn")} />
            </SelectTrigger>
            <SelectContent>
              {columns.map((col, i) => (
                <SelectItem value={String(col.id)} key={i}>
                  {col.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={objectiveType}
            onValueChange={(v: ObjectiveType) => setObjectiveType(v)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder={t("objectivesPlaceholder")} />
            </SelectTrigger>
            <SelectContent>
              {getKeys(options).map((option, i) => (
                <SelectItem value={option} key={i}>
                  {t(option)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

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
          <Alert>
            <IconEaseInOutControlPoints />
            <AlertTitle>
              {t("stagingChanges", {
                column:
                  columns?.find((c) => String(c.id) === column)?.name || "",
              })}
            </AlertTitle>
            <AlertDescription>
              <p>{t("submitOrDelete")}</p>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-semibold">
                      {t("option")}
                    </TableHead>
                    <TableHead className="font-semibold">
                      {t("value")}
                    </TableHead>
                    <TableHead className="text-right" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {objectives.map((o, i) => (
                    <TableRow key={i}>
                      <TableCell>{t(o.option)}</TableCell>
                      <TableCell>{String(o.value)}</TableCell>
                      <TableCell className="text-right">
                        <button
                          onClick={() => removeOption(o.option)}
                          className="bg-transparent hover:bg-red-100 p-1 rounded-md"
                        >
                          <IconTrash className="text-red-600" size={20} />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <Button onClick={handleSubmit}>
                <IconDeviceFloppy />
                {t("save")}
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {run.objectives.map((obj, i) => (
          <Alert key={i}>
            <IconMathMaxMin />
            <AlertTitle className="flex justify-between">
              {columns.find((c) => c.id === obj.columnId)?.name ?? ""}
              <button
                className="bg-transparent hover:bg-red-100 p-1 rounded-md"
                onClick={() => removeObjective(obj.columnId, i)}
              >
                <IconTrash className="text-red-600" size={20} />
              </button>
            </AlertTitle>
            <AlertDescription>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-semibold">
                      {t("option")}
                    </TableHead>
                    <TableHead className="font-semibold">
                      {t("value")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {obj.params.map((o, j) => (
                    <TableRow key={j}>
                      <TableCell>{t(o.option)}</TableCell>
                      <TableCell>{String(o.value)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </AlertDescription>
          </Alert>
        ))}
      </DialogContent>
    </Dialog>
  );
}
