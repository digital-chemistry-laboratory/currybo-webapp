export function getFilePath(
  type: "options" | "data",
  campaignId: number,
  runId: number,
) {
  const filename = `${type}_run-${runId}.csv`;
  return `${process.cwd()}/data/currybo_cli_files/${campaignId}/${filename}`;
}
