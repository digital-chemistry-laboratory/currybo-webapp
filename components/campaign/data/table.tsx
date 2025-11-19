import { useState, useEffect } from "react";
import type { KeyboardEvent } from "react";

import { Column } from "@prisma/client";
import { useI18n } from "@/locales/client";
import { Alert, Button } from "@mantine/core";
import { IconBug, IconClipboardListFilled } from "@tabler/icons-react";
import { Options } from "./options";

export default function Table({
  columns,
  data,
  validate,
  update,
}: {
  columns: Column[];
  data: string[][];
  validate(data: string[][]): string | null;
  update(data: string[][]): void;
}) {
  const transpose = (m: string[][]) => m[0].map((x, i) => m.map((x) => x[i]));
  const t = useI18n();

  const [editInput, setEditInput] = useState<[number, number] | null>(null);
  const [error, setError] = useState<string[]>([]);
  const [validationError, setValidationError] = useState<string>("");

  const dataT = transpose(data);
  const emptyRow = columns.map((_) => "");

  const onChange = (i: number, j: number, val: string) => {
    const row = i === dataT.length ? emptyRow : dataT.find((_, k) => k === i);
    if (!row) return;
    const updatedRow = row.map((v, k) => (k === j ? val : v));
    const updatedData =
      i === dataT.length
        ? [...dataT, updatedRow]
        : dataT.map((r, k) => (k === i ? updatedRow : r));
    update(transpose(updatedData));
  };

  const paste = async () => {
    const v = await navigator.clipboard.readText();
    const split = v.split("\n").filter((row) => row !== "");

    if (split.length === 0) return;

    const splitHeader = split[0].split("\t");

    const colIdx = columns.map((c) => splitHeader.indexOf(c.name));
    const errors = columns
      .map((c, i) => (colIdx[i] === -1 ? c.name : ""))
      .filter((c) => c !== "");

    if (errors.length !== 0) {
      setError(errors);
      return;
    }

    setError([]);

    const matrix = split.slice(1).map((s) => s.split("\t"));
    const transposed = transpose(matrix);

    const opt = columns.reduce(
      (acc, val, i) => ({ ...acc, [val.id]: transposed[colIdx[i]] }),
      {} as Options,
    );

    const matrixInCorrectOrder = columns.map((c) => opt[String(c.id)]);
    update(matrixInCorrectOrder);
  };

  const handleKeyPress = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!editInput) return;
    if (event.key === "ArrowLeft") {
      if (editInput[1] === 0) return;
      const ele = document.getElementById(
        `${editInput[0]}-${editInput[1] - 1}`,
      );
      if (!ele) return;
      ele.focus();
    } else if (event.key === "ArrowRight") {
      if (editInput[1] === columns.length - 1) return;
      const ele = document.getElementById(
        `${editInput[0]}-${editInput[1] + 1}`,
      );
      if (!ele) return;
      ele.focus();
    } else if (event.key === "ArrowUp") {
      if (editInput[0] === 0) return;
      const ele = document.getElementById(
        `${editInput[0] - 1}-${editInput[1]}`,
      );
      if (!ele) return;
      ele.focus();
    } else if (event.key === "ArrowDown") {
      const maxLength = data.reduce(
        (acc, val) => (val.length > acc ? val.length : acc),
        0,
      );
      if (editInput[0] === maxLength) return;
      const ele = document.getElementById(
        `${editInput[0] + 1}-${editInput[1]}`,
      );
      if (!ele) return;
      ele.focus();
    }
  };

  useEffect(() => {
    const validationMessage = validate(data);
    if (validationMessage === null) setValidationError("");

    setValidationError(validationMessage || "");
  });

  return (
    <>
      {error.length > 0 && (
        <Alert
          color="red"
          title={t("error")}
          icon={<IconBug />}
          variant="filled"
          className="mt-4"
        >
          {t("errColumnNamesNotFound", { cols: error.join(", ") })}
        </Alert>
      )}
      {validationError && (
        <Alert
          color="red"
          title={t("error")}
          icon={<IconBug />}
          variant="filled"
          className="mt-4"
        >
          {validationError}
        </Alert>
      )}

      <span className="flex items-center gap-2 whitespace-nowrap mt-4 font-mono">
        <span>{editInput ? `[${editInput[0]},${editInput[1]}]` : "[]"}</span>
        <input
          value={
            editInput && editInput[0] !== dataT.length
              ? (dataT[editInput[0]][editInput[1]] ?? "")
              : ""
          }
          onChange={(e) =>
            editInput && onChange(editInput[0], editInput[1], e.target.value)
          }
          className="border border-1 p-1 w-full border-neutral-300 font-mono"
          disabled={!editInput}
          placeholder={!editInput ? t("selectCell") : ""}
        />
      </span>
      <table className="mt-4 font-mono table-fixed w-full text-left border-collapse">
        <thead className="font-bold">
          <tr className="w-full">
            {columns.map((c) => (
              <th
                key={c.id}
                className="border border-neutral-300 dark:border-neutral-600 border-2 p-1 w-fit"
              >
                {c.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...dataT, emptyRow].map((row, i) => (
            <tr key={i} className="w-full">
              {row.map((val, j) => (
                <td key={j} className="overflow-hidden whitespace-nowrap">
                  <input
                    value={val}
                    onChange={(e) => onChange(i, j, e.target.value)}
                    className="border border-neutral-300 dark:border-neutral-600 w-full p-1 border-2 z-20 focus:border-amber-600 hover:bg-neutral-100 dark:hover:bg-neutral-700"
                    onSelect={() => setEditInput([i, j])}
                    onKeyDown={handleKeyPress}
                    id={`${i}-${j}`}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <Button
        onClick={paste}
        leftSection={<IconClipboardListFilled />}
        variant="light"
        className="mt-4"
      >
        {t("pasteFromClipboard")}
      </Button>
    </>
  );
}
