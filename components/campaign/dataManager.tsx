"use client";

import { ReactNode, useState } from "react";

import {
  IconFlask,
  IconList,
  IconMathMaxMin,
  IconTable,
} from "@tabler/icons-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import Columns from "@/components/campaign/data/columns";
import Options from "@/components/campaign/data/options";
import Measurements from "@/components/campaign/data/measurements";
import Objectives from "@/components/campaign/data/objectives";

import type { RunWithColumns } from "@/types/types";
import type { CurryboInterface } from "@/types/currybo-interface";
import Stepper from "./stepper";
import { useI18n } from "@/locales/client";

interface ButtonType {
  icon: ReactNode;
  iconLabel: string;
  title: string;
  desc: string;
  child: ReactNode;
}

export default function DataManager({
  run,
  curryboInterface,
  refetch,
}: {
  run: RunWithColumns;
  curryboInterface: CurryboInterface;
  refetch(): void;
}) {
  const [open, setOpen] = useState<boolean>(false);

  const t = useI18n();

  if (!run.parentId) {
    return (
      <Stepper
        run={run}
        curryboInterface={curryboInterface}
        refetch={refetch}
      />
    );
  }

  const iconSize = 28;

  const buttons = [
    {
      icon: <IconTable size={iconSize} />,
      iconLabel: t("defineColumns"),
      title: t("defineColumns"),
      desc: t("defineColumnsDescription"),
      child: <Columns run={run} refetch={refetch} />,
    },
    {
      icon: <IconList size={iconSize} />,
      iconLabel: t("defineOptions"),
      title: t("defineOptions"),
      desc: t("defineOptionsDescription"),
      child: <Options run={run} refetch={refetch} />,
    },
    {
      icon: <IconFlask size={iconSize} />,
      iconLabel: t("defineMeasurements"),
      title: t("defineMeasurements"),
      desc: t("defineMeasurementsDescription"),
      child: <Measurements run={run} refetch={refetch} />,
    },
    {
      icon: <IconMathMaxMin size={iconSize} />,
      iconLabel: t("defineObjectives"),
      title: t("defineObjectives"),
      desc: t("defineObjectivesDescription"),
      child: (
        <Objectives
          run={run}
          refetch={refetch}
          curryboInterface={curryboInterface}
        />
      ),
    },
  ] as const;

  return (
    <div className="flex gap-4 justify-center flex-wrap">
      {buttons.map((b, i) => (
        <DataModal b={b} key={i} />
      ))}
    </div>
  );
}

function DataModal({ b }: { b: ButtonType }) {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <Dialog open={open} onOpenChange={() => setOpen(!open)}>
      <DialogTrigger asChild={true}>
        <button className="w-48 h-48 flex flex-col gap-2 items-center justify-center bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 rounded-md p-4 disabled:text-neutral-400">
          {b.icon}
          {b.iconLabel}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-[900px]!">
        <DialogHeader>
          <DialogTitle>{b.title}</DialogTitle>
          <DialogDescription>{b.desc}</DialogDescription>
        </DialogHeader>

        {b.child}
      </DialogContent>
    </Dialog>
  );
}
