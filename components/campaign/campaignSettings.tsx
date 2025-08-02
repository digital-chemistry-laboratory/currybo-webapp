"use client";

import { IconBug, IconEdit, IconSettings, IconX } from "@tabler/icons-react";

import {
  ActionIcon,
  Alert,
  Button,
  Divider,
  Modal,
  TextInput,
} from "@mantine/core";

import { useI18n } from "@/locales/client";
import type { CampaignWithRunsAndColumns } from "@/types/types";
import { FormEvent, useState } from "react";
import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";
import { TRPCClientErrorLike } from "@trpc/client";
import { AppRouter } from "@/trpc/routers/_app";

export default function CampaignSettings({
  campaign,
  refetch,
}: {
  campaign: CampaignWithRunsAndColumns;
  refetch(): void;
}) {
  const [open, setOpen] = useState<boolean>(false);
  const [name, setName] = useState<string>(campaign.name);
  const [email, setEmail] = useState<string>("");
  const [error, setError] = useState<TRPCClientErrorLike<AppRouter> | null>(
    null,
  );

  const t = useI18n();
  const trpc = useTRPC();

  const campaignEditor = useMutation(trpc.editCampaign.mutationOptions());
  const userAdder = useMutation(trpc.addUser.mutationOptions());
  const userDeleter = useMutation(trpc.deleteUser.mutationOptions());

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    await campaignEditor.mutateAsync({
      id: campaign.id,
      name,
    });

    refetch();
    setOpen(false);
  };

  const addCollaborator = async (e: FormEvent) => {
    e.preventDefault();

    await userAdder.mutateAsync(
      {
        campaignId: campaign.id,
        email,
      },
      {
        onSuccess: () => {
          setEmail("");
          refetch();
        },
        onError: (e) => {
          setError(e);
        },
      },
    );
  };

  const removeUser = async (e: string) => {
    await userDeleter.mutateAsync({
      campaignId: campaign.id,
      email: e,
    });

    refetch();
  };

  return (
    <>
      <ActionIcon onClick={() => setOpen(true)} variant="transparent">
        <IconEdit />
      </ActionIcon>

      <Modal
        opened={open}
        withCloseButton
        onClose={() => setOpen(false)}
        size="lg"
        radius="md"
        title={t("campaignSettings")}
      >
        {t("campaignSettingsDescription")}

        <form onSubmit={handleSubmit}>
          <TextInput
            value={name}
            onChange={(e) => setName(e.target.value)}
            label={t("campaignName")}
            className="mt-2"
          />

          <Button type="submit" className="mt-2" disabled={!name}>
            {t("changeName")}
          </Button>
        </form>

        <Divider className="my-8" />

        <p className="mb-2">{t("collaborators")}</p>

        <ul className="list-disc ml-6">
          {campaign.users.map((u) => (
            <li
              key={u.user.email}
              className="flex justify-between items-center"
            >
              <span>
                {u.user.firstName} {u.user.lastName} ({u.user.email})
              </span>
              <ActionIcon
                onClick={() => removeUser(u.user.email)}
                variant="transparent"
                color="red"
              >
                <IconX />
              </ActionIcon>
            </li>
          ))}
        </ul>

        <form onSubmit={addCollaborator}>
          <TextInput
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            label={t("invitePeople")}
            className="mt-2"
          />

          <Button type="submit" className="mt-2" disabled={!email}>
            {t("inviteCollaborators")}
          </Button>

          {error && (
            <Alert
              icon={<IconBug />}
              color="red"
              title={error.data?.code || ""}
              className="mt-2"
            >
              {error.message}
            </Alert>
          )}
        </form>
      </Modal>
    </>
  );
}
