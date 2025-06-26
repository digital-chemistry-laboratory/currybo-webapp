import { Switch } from "@/components/ui/switch";

export default function CurryboSwitch({
  value,
  onChange,
}: {
  value: boolean;
  onChange(v: boolean): void;
}) {
  return (
    <Switch checked={value} onCheckedChange={onChange} />
  );
}
