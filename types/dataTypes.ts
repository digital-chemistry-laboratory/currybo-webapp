import type { DataType } from "@/types/types";

export function convertByDataType(
  val: string[] | number[],
  dataType: DataType,
): string[] | number[] {
  if (dataType === "SCALAR") return val.map((i) => Number(i));
  return val;
}
