import { Alert, Textarea } from "@mantine/core";

import type { Options } from "./options";
import { Column } from "@prisma/client";
import { getKeys } from "@/utils/helpers";
import { useState } from "react";
import { IconBug } from "@tabler/icons-react";
import { useI18n } from "@/locales/client";

export default function CsvImport({
  options,
  setOptions,
  columns,
}: {
  options: Options;
  setOptions(o: Options): void;
  columns: Column[];
}) {
  const [error, setError] = useState<string[]>([]);

  const t = useI18n();

  const transpose = (m: string[][]) => m[0].map((x, i) => m.map((x) => x[i]));

  const toStr = (() => {
    const header = getKeys(options)
      .map((k) => columns.find((c) => c.id === Number(k))!.name)
      .join("\t");

    const matrix = getKeys(options).map((k) => options[k]);
    const transposed = transpose(matrix);

    const content = transposed.map((row) => row.join("\t")).join("\n");

    return `${header}\n${content}`;
  })();

  const onChange = (v: string): void => {
    const split = v.split("\n").filter((row) => row !== "");

    if (split.length === 0) {
      const headerIds = columns.map((c) => c.id);
      const obj = headerIds.reduce((acc, val) => ({ ...acc, [val]: [] }), {});
      setOptions(obj);
      return;
    }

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
      {},
    );
    setOptions(opt);
  };

  return (
    <>
      <Textarea
        value={toStr}
        onChange={(e) => onChange(e.target.value)}
        autosize
        minRows={5}
        maxRows={10}
        className="mt-4"
      />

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
    </>
  );
}
