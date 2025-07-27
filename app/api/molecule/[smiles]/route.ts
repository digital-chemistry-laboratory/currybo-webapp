import { NextRequest } from "next/server";
import fs from "node:fs";
import { promisify } from "util";

const exec = promisify(require("child_process").exec);

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ smiles: string }> },
) {
  const { smiles } = await params;
  const searchParams = request.nextUrl.searchParams;
  const dark = searchParams.get("dark") ?? false;

  const filepath = `${process.cwd()}/data/molecules/${smiles.replace(/\//g, "\!")}${dark ? "_dark" : ""}.svg`;

  if (!fs.existsSync(filepath)) {
    try {
      await exec(
        `python ${process.cwd()}/python/smilesToImage.py "${smiles}" "${filepath}"`,
      );
    } catch (e) {
      fs.cpSync(`${process.cwd()}/python/invalid_smiles.svg`, filepath);
    }
  }

  const buf = fs.readFileSync(filepath);

  const res = new Response(buf, {
    status: 200,
    statusText: "OK",
  });

  res.headers.append("Content-Type", `image/svg+xml`);

  return res;
}
