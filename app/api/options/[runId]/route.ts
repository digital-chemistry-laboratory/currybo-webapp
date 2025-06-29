import { getFile } from "@/utils/fileDownload";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ runId: string }> },
) {
  const { runId } = await params;
  return await getFile("options", Number(runId));
}
