import Link from "next/link";

import type { InputHTMLAttributes } from "react";

import { Select } from "@mantine/core";

export default function CustomSelect({
  value,
  onChange,
  name,
  choices,
  ...params
}: {
  value: string;
  onChange(n: string): void;
  name?: string;
  choices?: string[];
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
    docs?: string;
    help?: string;
  }) {
  if (!choices) return <></>;
  return (
    <Select
      label={
        <>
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
        </>
      }
      value={value}
      onChange={(v) => onChange(v ?? "")}
      placeholder={name}
      data={choices}
      className="h-full flex flex-col justify-between"
      classNames={{
        label: "w-full",
      }}
    />
  );
}
