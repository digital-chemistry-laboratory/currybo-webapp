import Link from "next/link";

import type { InputHTMLAttributes } from "react";

import { NumberInput } from "@mantine/core";

export default function MyNumberInput({
  value,
  onChange,
  name,
  ...params
}: {
  value: number;
  onChange(n: number | string | boolean | null): void;
  name?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
    docs?: string;
    help?: string;
  }) {
  return (
    <NumberInput
      label={
        <>
          <span className="flex gap-2 items-center justify-between w-full">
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
      onChange={(v) => onChange(Number(v))}
      className="h-full flex flex-col justify-between"
      classNames={{
        label: "w-full",
      }}
    />
  );
}
