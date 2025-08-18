import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { getToken } from "next-auth/jwt";
import { headers } from "next/headers";

import { isValidApiKey } from "@/auth/auth";

export async function GET(request: Request) {
  const filePath = path.join(process.cwd(), "data", "wheels");
  const files = fs
    .readdirSync(filePath)
    .toSorted((a, b) =>
      a.replace(/^[a-z_]*\-/, "") > b.replace(/^[a-z_]*\-/, "") ? 1 : -1,
    )
    .reverse();
  const whlFiles = files.filter((f) => f.includes(".whl"));
  if (whlFiles.length === 0)
    return Response.json({
      status: 404,
      statusText: "No Wheel files present on server",
    });

  const newestVersion = `${process.env.AUTH_URL}/api/pylib/${whlFiles[0]}`;

  const res = new Response(newestVersion);

  return res;
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  const headersList = await headers();
  const auth = headersList.get("authorization") || "";

  if (!isValidApiKey(auth))
    return Response.json({ status: "401", message: "Invalid API Key" });

  if (!file || !(file instanceof File))
    return Response.json({ status: "400", message: "No file provided" });

  const destinationDirPath = path.join(process.cwd(), "data", "wheels");
  const filePath = path.join(destinationDirPath, file.name);

  const fileArrayBuffer = await file.arrayBuffer();

  try {
    fs.writeFileSync(filePath, Buffer.from(fileArrayBuffer));
  } catch (e) {
    if (e) console.error(e);
  }

  const url = `${process.env.AUTH_URL || "http://localhost:3000"}/api/wheels/${file.name}`;
  return Response.json({ status: "200", url });
}
