import { Prisma } from "@prisma/client";

import type { Campaign } from "@/types/types";
import { TRPCError } from "@trpc/server";

import type { Session } from "next-auth";

type CampaignWithUsers = Prisma.CampaignGetPayload<{
  include: {
    users: true;
  };
}>;

export function authorizeCampaign(
  campaign: Campaign | CampaignWithUsers,
  session: Session | null,
  needsOwnership: boolean = false,
): void | never {
  const allowed = (() => {
    if (needsOwnership) return [campaign.email];
    if ("users" in campaign)
      return [campaign.email, ...campaign.users.map((u) => u.email)];
    return [campaign.email];
  })();

  if (!allowed.includes(session?.user?.email ?? ""))
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "You do not have access to this campaign",
    });

  return;
}

export function authorizeLoggedIn(session: Session | null): void | never {
  if (!session?.user?.email)
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "You need to be logged in in order go get this resource",
    });

  return;
}

export function isValidApiKey(key: string): boolean {
  return key === process.env.CURRYBO_API_KEY;
}
