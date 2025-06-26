import Link from "next/link";

import type { InputHTMLAttributes } from "react";

import { useState } from "react";
import type { FormEvent } from "react";

import { IconPlus, IconTrash } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { useI18n } from "@/locales/client";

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
  onChange(n: KeyVal | string | boolean | null): void;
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

    onChange({
      ...value,
      [key]: val,
    });
  };

  const removeKeyval = (key: string) => {
    const n = Object.keys(value)
      .filter((k) => k !== key)
      .reduce((acc, v) => ({ ...acc, [v]: value[v] }), {});
    onChange({
      ...n,
    });
  };

  return (
    <label>
      <span className="flex gap-2 items-center justify-between">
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
      <form onSubmit={addKeyval} className="flex gap-2 items-center">
        <Input
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder={t("key")}
        />
        <Input
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder={t("value")}
        />
        <Button type="submit" className="flex-none">
          <IconPlus />
        </Button>
      </form>
      <ul className="mt-2">
        {Object.keys(value).map((key) => (
          <li className="font-mono flex justify-between items-center" key={key}>
            {key} = {value[key]}
            <button
              onClick={() => removeKeyval(key)}
              className="text-red p-1 rounded-md hover:bg-red-100 text-red-600"
            >
              <IconTrash />
            </button>
          </li>
        ))}
      </ul>
    </label>
  );
}
