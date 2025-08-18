import fs from "fs";
import path from "path";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;

  let filePath = "";
  if (filename === "latest") {
    const folder = path.join(process.cwd(), "data", "lib");
    const files: string[] = fs
      .readdirSync(folder)
      .filter((file) => file.includes(`currybo-`))
      .toSorted((a, b) =>
        a.replace(/^[a-z_]*\-/, "") > b.replace(/^[a-z_]*\-/, "") ? 1 : -1,
      )
      .reverse();
    const whlFiles = files.filter((f) => f.includes(".whl"));
    filePath = path.join(process.cwd(), "data", "lib", whlFiles[0] ?? "");
  } else {
    filePath = path.join(process.cwd(), "data", "lib", filename);
  }

  const fileBuffer = fs.readFileSync(filePath);

  const res = new Response(fileBuffer, {
    status: 200,
    statusText: "OK",
  });

  res.headers.append("Content-Type", "application/x-wheel+zip");

  return res;
}
