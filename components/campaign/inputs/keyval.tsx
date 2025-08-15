import Link from "next/link";

import type { InputHTMLAttributes } from "react";

import { useState } from "react";
import type { FormEvent } from "react";

import { IconPlus, IconTrash } from "@tabler/icons-react";

import { useI18n } from "@/locales/client";
import { ActionIcon, Button, TextInput } from "@mantine/core";

export interface KeyVal {
  [key: string]: string | number;
}

export default function Keyval({
  value,
  onChange,
  name,
  ...params
}: {
  value: KeyVal;
  onChange(n: KeyVal | string | boolean | null, isObject?: boolean): void;
  name?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
    docs?: string;
    help?: string;
  }) {
  const [key, setKey] = useState<string>("");
  const [val, setVal] = useState<string>("");

  const t = useI18n();

  const addKeyval = (e: FormEvent) => {
    e.preventDefault();

    if (!key || !val) return;

    const n = {
      ...value,
      [key]: val,
    };

    onChange(n, true);

    setKey("");
    setVal("");
  };

  const removeKeyval = (key: string) => {
    const n = Object.keys(value)
      .filter((k) => k !== key)
      .reduce((acc, v) => ({ ...acc, [v]: value[v] }), {});
    onChange(
      {
        ...n,
      },
      true,
    );
  };

  return (
    <label className="h-full flex flex-col justify-between">
      <div>
        <span
          className="flex gap-2 items-center justify-between"
          style={{ fontSize: "var(--mantine-font-size-sm)" }}
        >
          {name && <span>{name}</span>}
          {params.docs && (
            <Link
              href={params.docs}
              target="_blank"
              className="flex gap-2 items-center underline text-neutral-500 text-sm"
            >
              Docs
            </Link>
          )}
        </span>
        {params.help && (
          <span className="text-sm text-neutral-500">{params.help}</span>
        )}

        <ul className="mt-2">
          {Object.keys(value).map((key) => (
            <li
              className="font-mono flex justify-between items-center"
              key={key}
            >
              {key} = {value[key]}
              <ActionIcon
                onClick={() => removeKeyval(key)}
                color="red"
                variant="transparent"
              >
                <IconTrash />
              </ActionIcon>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={addKeyval} className="flex gap-2 items-center">
        <TextInput
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder={t("key")}
          className="flex-1"
        />
        <TextInput
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder={t("value")}
          className="flex-1"
        />
        <Button type="submit" className="flex-none" disabled={!key || !val}>
          <IconPlus />
        </Button>
      </form>
    </label>
  );
}
