"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { IconCircleDashedPlus, IconPlus } from "@tabler/icons-react";

import { useI18n } from "@/locales/client";

import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";
import { Button, Modal, TextInput } from "@mantine/core";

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
    <>
      <button
        className="flex flex-col gap-2 items-center group"
        onClick={() => setOpen(true)}
      >
        <IconCircleDashedPlus
          name="add"
          stroke={2}
          size={32}
          className="w-16 h-16 group-hover:rotate-90 transition-transform duration-250 text-black dark:text-white"
        />
        {t("createCampaign")}
      </button>

      <Modal
        opened={open}
        onClose={() => setOpen(!open)}
        title={t("createCampaign")}
      >
        <p className="text-sm mb-2">{t("createCampaignDesc")}</p>
        <form
          onSubmit={handleSubmit}
          className="grid w-full items-center gap-2"
        >
          <TextInput
            id="campaignName"
            label={t("campaignName")}
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            placeholder={t("borylation")}
          />
          <Button
            type="submit"
            disabled={!campaignName}
            leftSection={<IconPlus />}
          >
            {t("createCampaign")}
          </Button>
        </form>
      </Modal>
    </>
  );
}
