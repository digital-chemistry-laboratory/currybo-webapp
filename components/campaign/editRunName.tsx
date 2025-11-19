import { useI18n } from "@/locales/client";
import { useTRPC } from "@/trpc/client";
import { ActionIcon, Button, Modal, TextInput } from "@mantine/core";
import { IconEdit } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { FormEvent, useState } from "react";

export function EditRunName({
  runId,
  name,
  refetch,
}: {
  runId: number;
  name: string;
  refetch(): void;
}) {
  const [open, setOpen] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>(name);

  const t = useI18n();
  const trpc = useTRPC();

  const runChanger = useMutation(trpc.editRunName.mutationOptions());

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!name) return;

    await runChanger.mutateAsync({
      name: newName,
      runId: runId,
    });

    refetch();
    setOpen(false);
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
        title={t("editRunName")}
      >
        <form onSubmit={handleSubmit}>
          <TextInput
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            label={t("runName")}
            className="mt-2"
          />

          <Button type="submit" className="mt-2" disabled={!name}>
            {t("changeName")}
          </Button>
        </form>
      </Modal>
    </>
  );
}
