import Link from "next/link";

import type { InputHTMLAttributes } from "react";

import { Input } from "@/components/ui/input";

export default function NumberInput({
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
  console.log(name, value);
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
      <Input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
