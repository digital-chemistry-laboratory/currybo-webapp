"use client";

import { IconSettings } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { useI18n } from "@/locales/client";
import type { CampaignWithRunsAndColumns } from "@/types/types";

export default function CampaignSettings({
  campaign,
  refetch,
}: {
  campaign: CampaignWithRunsAndColumns;
  refetch(): void;
}) {
  const t = useI18n();

  return (
    <Dialog>
      <DialogTrigger asChild={true}>
        <button className="group">
          <IconSettings
            className="text-neutral-400 group-hover:text-black group-hover:rotate-180 transform duration-250"
            size={32}
          />
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("campaignSettings")}</DialogTitle>
          <DialogDescription>
            {t("campaignSettingsDescription")}
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
