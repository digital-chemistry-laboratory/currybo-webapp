import Link from "next/link";

import { useState } from "react";

import {
  IconBug,
  IconCheck,
  IconCopy,
  IconDownload,
  IconLoader2,
  IconPlayerPlay,
  IconTerminal,
  IconTool,
} from "@tabler/icons-react";

import GeneralInput from "@/components/campaign/generalInput";

import { useI18n } from "@/locales/client";

import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";
import type { TRPCClientErrorLike } from "@trpc/client";
import type { AppRouter } from "@/trpc/routers/_app";

import { getCommand } from "@/utils/cli";

import type { RunWithColumns } from "@/types/types";
import type { CurryboInterface } from "@/types/currybo-interface";
import { getKeys } from "@/utils/helpers";
import { Accordion, Alert, Button } from "@mantine/core";

export type ReducedCurryboInterface = Omit<
  CurryboInterface,
  | "name"
  | "desc"
  | "conditions"
  | "objectives"
  | "substrates"
  | "dataset"
  | "measurements"
  | "options"
  | "targets"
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
    conditions,
    objectives,
    substrates,
    dataset,
    measurements,
    options,
    targets,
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

  const getInitialValue = (obj: {
    comp?: string;
    default?: string | number | boolean;
  }) => {
    if ("comp" in obj && obj.comp === "keyval") return {};
    return String(obj.default) ?? {};
  };

  const initialObj = getKeys(reducedInterface).reduce(
    (acc, val) => ({
      ...acc,
      [val]: getInitialValue(reducedInterface[val]),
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

  const onChange = (
    key: string,
    val: string | number,
    isObject: boolean = false,
  ) => {
    const n = { ...params, [key]: isObject ? val : String(val) };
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 my-4">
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
                onChange={(val: string | number, isObject?: boolean) =>
                  onChange(key, val, isObject)
                }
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

      <Accordion className="my-4" multiple>
        <Accordion.Item value="advanced-options">
          <Accordion.Control icon={<IconTool />}>
            {t("advancedOptions")}
          </Accordion.Control>
          <Accordion.Panel>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-4 gap-y-8 my-8">
              {getKeys(initialObj)
                .filter((key) =>
                  "advanced" in reducedInterface[key]
                    ? reducedInterface[key].advanced
                    : false,
                )
                .map((key) => (
                  <GeneralInput
                    value={params[key]}
                    onChange={(val: string | number, isObject?: boolean) =>
                      onChange(key, val, isObject)
                    }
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
          </Accordion.Panel>
        </Accordion.Item>
        <Accordion.Item value="command">
          <Accordion.Control icon={<IconTerminal />}>
            {t("showCommand")}
          </Accordion.Control>
          <Accordion.Panel>
            <div className="rounded-md border p-4 mb-8 font-mono flex justify-between items-start gap-2">
              <code className="flex-none">$</code>
              <pre className="block whitespace-pre-wrap flex-1">
                {getCommand(curryboInterface, params, run)}
              </pre>
              <button
                className="text-neutral-400 hover:text-black dark:text-neutral-500 dark:hover:text-white flex-none"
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
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>

      {error && (
        <Alert
          icon={<IconBug />}
          title={error.data?.code ?? ""}
          className="my-4 whitespace-pre-wrap font-mono"
          color="red"
          variant="filled"
        >
          {error.message}
        </Alert>
      )}

      <div className="flex gap-2 items-center">
        <Button
          onClick={runBO}
          disabled={loading}
          leftSection={<IconPlayerPlay />}
          loading={loading}
        >
          {t("runBO")}
        </Button>
        <Button
          onClick={runBO}
          component={Link}
          href={`/api/options/${run.id}`}
          target="_blank"
          download
          leftSection={<IconDownload />}
          variant="light"
        >
          {t("downloadOptions")}
        </Button>
        <Button
          onClick={runBO}
          component={Link}
          href={`/api/data/${run.id}`}
          target="_blank"
          download
          leftSection={<IconDownload />}
          variant="light"
        >
          {t("downloadMeasurements")}
        </Button>
      </div>
    </div>
  );
}
