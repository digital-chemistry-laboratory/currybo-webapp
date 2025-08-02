import SmilesGallery from "@/components/smilesGallery";
import { useI18n } from "@/locales/client";
import { Button, Modal } from "@mantine/core";
import { IconFlask } from "@tabler/icons-react";
import { useState } from "react";

interface Smiles {
  [key: string]: string[];
}

interface SetOfTargets {
  [key: string]: string;
}

export default function NextMeasurements({
  smiles,
  refetch,
}: {
  smiles: Smiles[];
  refetch(): void;
}) {
  const [open, setOpen] = useState<boolean>(false);
  const [values, setValues] = useState<SetOfTargets[]>([]);

  const t = useI18n();

  return (
    <>
      <Button
        leftSection={<IconFlask />}
        className="mt-4"
        onClick={() => setOpen(true)}
      >
        {t("addNextMeasurements")}
      </Button>

      <Modal
        opened={open}
        onClose={() => setOpen(false)}
        title={t("addNextMeasurements")}
        size="lg"
      >
        <ul>
          {smiles.map((s, i) => (
            <li className="my-4">
              <SmilesGallery smiles={s} />
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );
}
