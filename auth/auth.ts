import type { Campaign } from "@/types/types";
import { TRPCError } from "@trpc/server";

import type { Session } from "next-auth";

export function authorizeCampaign(
  campaign: Campaign,
  session: Session | null,
  needsOwnership: boolean = false,
): void | never {
  if (campaign.email !== session?.user?.email)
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
