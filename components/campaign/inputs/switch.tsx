import { Switch } from "@mantine/core";

export default function CurryboSwitch({
  value,
  onChange,
}: {
  value: boolean;
  onChange(v: boolean): void;
}) {
  return (
    <Switch
      checked={value}
      onChange={(e) => onChange(e.currentTarget.checked)}
    />
  );
}
