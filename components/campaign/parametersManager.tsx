import Link from "next/link";

import { useState } from "react";

import {
  IconBug,
  IconCheck,
  IconCopy,
  IconDownload,
  IconLoader2,
  IconPlayerPlay,
} from "@tabler/icons-react";

import GeneralInput from "@/components/campaign/generalInput";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

import { useI18n } from "@/locales/client";

import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";
import type { TRPCClientErrorLike } from "@trpc/client";
import type { AppRouter } from "@/trpc/routers/_app";

import { getCommand } from "@/utils/cli";

import type { RunWithColumns } from "@/types/types";
import type { CurryboInterface } from "@/types/currybo-interface";
import { getKeys } from "@/utils/helpers";

export type ReducedCurryboInterface = Omit<
  CurryboInterface,
  | "name"
  | "desc"
  | "input"
  | "objectives"
  | "w-columns"
  | "dataset"
  | "data"
  | "options"
  | "output"
  | "verbose"
  | "json"
>;
export type ReducedCurryboInterfaceKeys = {
  [key in keyof ReducedCurryboInterface]: string | number;
};

export default function ParametersManager({
  run,
  curryboInterface,
  refetch,
}: {
  run: RunWithColumns;
  curryboInterface: CurryboInterface;
  refetch(): void;
}) {
  //const keys = Object.keys(curryboInterface) as keyof typeof CurryboInterface;
  const {
    name,
    desc,
    input,
    objectives,
    "w-columns": w_columns,
    dataset,
    data,
    options,
    output,
    verbose,
    json,
    ...tmp
  } = curryboInterface;

  const reducedInterface = Object.keys(tmp)
    .filter((key) => {
      const k = key as keyof ReducedCurryboInterface;
      const val = curryboInterface[k];
      if (typeof val === "string") return false;
      return "omit_web" in val ? !val["omit_web"] : true;
    })
    .reduce((acc, val) => {
      const k = val as keyof ReducedCurryboInterface;
      return { ...acc, [val]: tmp[k] };
    }, {}) as ReducedCurryboInterface;

  const initialObj = getKeys(reducedInterface).reduce(
    (acc, val) => ({
      ...acc,
      [val]: String(reducedInterface[val].default) ?? {},
    }),
    {},
  ) as ReducedCurryboInterfaceKeys;

  const [params, setParams] = useState<ReducedCurryboInterfaceKeys>(initialObj);
  const [copied, setCopied] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<TRPCClientErrorLike<AppRouter> | null>(
    null,
  );

  const t = useI18n();

  const trpc = useTRPC();
  const runner = useMutation(trpc.runBO.mutationOptions());

  const onChange = (key: string, val: string | number) => {
    const n = { ...params, [key]: String(val) };
    setParams(n);
  };

  const runBO = async () => {
    setLoading(true);
    await runner.mutateAsync(
      { runId: run.id, params },
      {
        onSuccess: () => {
          refetch();
          setError(null);
          setLoading(false);
        },
        onError: (e) => {
          setError(e);
          setLoading(false);
        },
      },
    );
  };

  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 my-8">
        {getKeys(initialObj)
          .filter((key) =>
            "advanced" in reducedInterface[key]
              ? !reducedInterface[key].advanced
              : true,
          )
          .filter((key) => "comp" in reducedInterface[key])
          .map((key) => (
            <div className="py-4" key={key}>
              <GeneralInput
                value={params[key]}
                onChange={(val: string | number) => onChange(key, val)}
                comp={
                  "comp" in reducedInterface[key]
                    ? (reducedInterface[key].comp as string)
                    : "number"
                }
                placeholder={reducedInterface[key].name}
                {...reducedInterface[key]}
              />
            </div>
          ))}
      </div>

      <Accordion type="single" collapsible>
        <AccordionItem value="advanced-options">
          <AccordionTrigger>{t("advancedOptions")}</AccordionTrigger>
          <AccordionContent>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 my-8">
              {getKeys(initialObj)
                .filter((key) =>
                  "advanced" in reducedInterface[key]
                    ? reducedInterface[key].advanced
                    : false,
                )
                .map((key) => (
                  <GeneralInput
                    value={params[key]}
                    onChange={(val: string | number) => onChange(key, val)}
                    comp={
                      "comp" in reducedInterface[key]
                        ? (reducedInterface[key].comp as string)
                        : "number"
                    }
                    key={key}
                    placeholder={reducedInterface[key].name}
                    {...reducedInterface[key]}
                  />
                ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="rounded-md border p-4 mb-8 font-mono flex justify-between items-start gap-2">
        <code className="flex-none">$</code>
        <pre className="block whitespace-pre-wrap flex-1">
          {getCommand(curryboInterface, params, run)}
        </pre>
        <button
          className="text-neutral-400 hover:text-black flex-none"
          onClick={() => {
            setCopied(true);
            navigator.clipboard.writeText(
              `${getCommand(curryboInterface, params, run)}`,
            );
          }}
        >
          {copied ? <IconCheck /> : <IconCopy />}
        </button>
      </div>

      {error && (
        <Alert className="bg-red-600 text-white my-4 whitespace-pre-wrap font-mono">
          <IconBug />
          <AlertTitle>{error.data?.code || ""}</AlertTitle>
          <AlertDescription className="text-white">
            {error.message}
          </AlertDescription>
        </Alert>
      )}

      <div className="flex gap-4 items-center">
        <Button onClick={runBO} disabled={loading}>
          {loading ? (
            <IconLoader2 className="animate-spin" />
          ) : (
            <IconPlayerPlay />
          )}
          {t("runBO")}
        </Button>
        <Button onClick={runBO} asChild variant="secondary">
          <Link href={`/api/options/${run.id}`} target="_blank" download>
            <IconDownload />
            {t("downloadOptions")}
          </Link>
        </Button>
        <Button onClick={runBO} asChild variant="secondary">
          <Link href={`/api/data/${run.id}`} target="_blank" download>
            <IconDownload />
            {t("downloadMeasurements")}
          </Link>
        </Button>
      </div>
    </div>
  );
}
