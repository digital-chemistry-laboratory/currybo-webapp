import fs from "node:fs";

import prisma from "@/lib/prisma";

import { auth } from "@/lib/auth";

import { authorizeCampaign } from "@/auth/auth";

export async function getFile(type: "data" | "options", runId: number) {
  const session = await auth();

  const run = await prisma.run.findUnique({
    where: {
      id: Number(runId),
    },
    include: {
      campaign: true,
    },
  });

  if (!run) {
    return new Response("Error", {
      status: 404,
      statusText: `No Run with id ${runId} was found.`,
    });
  }

  if (!session) {
    return new Response("Error", {
      status: 401,
      statusText: `No session was found`,
    });
  }

  authorizeCampaign(run.campaign, session);

  const filename = `${type}_run-${run.id}.csv`;
  const path = `${process.cwd()}/data/currybo_cli_files/${run.campaign.id}/${filename}`;

  const buf = fs.readFileSync(path);

  const res = new Response(buf, {
    status: 200,
    statusText: "OK",
  });

  res.headers.append("Content-Type", `text/csv`);

  return res;
}
