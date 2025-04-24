"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import Icon from "@/components/icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useI18n } from "@/locales/client";

import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";

export default function CampaignDialog({ refetch }: { refetch(): void }) {
  const [campaignName, setCampaignName] = useState<string>("");
  const [open, setOpen] = useState<boolean>(false);

  const t = useI18n();

  const trpc = useTRPC();
  const campaignCreator = useMutation(trpc.createCampaign.mutationOptions());

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    campaignCreator.mutate(
      { name: campaignName },
      {
        onSuccess: refetch,
      },
    );

    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={() => setOpen(!open)}>
      <DialogTrigger asChild>
        <Button className="flex gap-2 items-center">
          <Icon name="add" />
          {t("createCampaign")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("createCampaign")}</DialogTitle>
          <DialogDescription>{t("createCampaignDesc")}</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          className="grid w-full items-center gap-2"
        >
          <div className="grid w-full items-center gap-2">
            <Label htmlFor="campaignName">{t("campaignName")}</Label>
            <Input
              id="campaignName"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              placeholder={t("borylation")}
            />
          </div>
          <Button type="submit" className="w-fit" disabled={!campaignName}>
            <Icon name="add" />
            {t("createCampaign")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
