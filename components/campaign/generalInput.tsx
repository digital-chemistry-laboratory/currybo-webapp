import type { InputHTMLAttributes } from "react";

import NumberInput from "@/components/campaign/inputs/numberInput";
import Switch from "@/components/campaign/inputs/switch";
import Select from "@/components/campaign/inputs/select";
import Keyval from "@/components/campaign/inputs/keyval";
import type { KeyVal } from "@/components/campaign/inputs/keyval";

export default function GeneralInput({
  value,
  onChange,
  comp,
  ...params
}: {
  value: string | number | boolean | null | undefined | KeyVal;
  onChange(
    v: string | number | boolean | null | undefined | KeyVal,
    isObject?: boolean,
  ): void;
  comp: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
    docs?: string;
    help?: string;
    name?: string;
    choices?: string[];
  }) {
  if (!comp) return <></>;

  const { type, ...sanitizedParams } = params;

  if (["number", "numberInput"].includes(comp) && typeof value === "string")
    return (
      <NumberInput
        value={Number(value)}
        onChange={onChange}
        {...sanitizedParams}
      />
    );
  if (comp === "boolean" && typeof value === "boolean")
    return <Switch value={value} onChange={onChange} />;
  if (comp === "select" && typeof value === "string")
    return <Select value={value} onChange={onChange} {...sanitizedParams} />;
  if (comp === "keyval" && typeof value === "object" && value !== null)
    return <Keyval value={value} onChange={onChange} {...sanitizedParams} />;

  return <></>;
}
