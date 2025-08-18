import fs from "fs";
import path from "path";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;

  const filePath = path.join(process.cwd(), "data", "lib", filename);

  const fileBuffer = fs.readFileSync(filePath);

  const res = new Response(fileBuffer, {
    status: 200,
    statusText: "OK",
  });

  res.headers.append("Content-Type", "application/x-wheel+zip");

  return res;
}
