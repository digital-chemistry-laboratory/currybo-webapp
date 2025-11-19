"use client";

import Link from "next/link";

import type { ReactNode } from "react";

import { Alert, Button, Group, Tabs } from "@mantine/core";

import { IconBrandPython, IconDownload } from "@tabler/icons-react";

import { useCurrentLocale, useI18n } from "@/locales/client";

import { getDateString } from "@/utils/dates";

import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import { getKeys } from "@/utils/helpers";

import InstallDE from "@/content/pythonLibraries/howToInstall.de.mdx";
import InstallEN from "@/content/pythonLibraries/howToInstall.en.mdx";

const overrideComponents = {
  h1: ({ children }: { children: string }) => (
    <h1 className="font-bold text-5xl mt-16">{children}</h1>
  ),
  h2: ({ children }: { children: string }) => (
    <h2 className="font-bold text-3xl mt-16 mb-8">{children}</h2>
  ),
  ul: ({ children }: { children: ReactNode[] }) => (
    <ul className="list-disc ml-6 text-lg">{children}</ul>
  ),
  p: ({ children }: { children: string }) => (
    <p className="my-4 text-lg">{children}</p>
  ),
};

export default function PythonLibraries() {
  const trpc = useTRPC();
  const t = useI18n();
  const locale = useCurrentLocale();

  const { data } = useQuery(trpc.getPythonLibraries.queryOptions());

  const titles = {
    currybo: "CurryBO Core",
    currybo_benchmarks: "CurryBO Benchmarks",
  };

  if (!data) return;

  const getComponents = (lib: "currybo" | "currybo_benchmarks") => ({
    Button: () => (
      <Button
        leftSection={<IconDownload />}
        component={Link}
        href={data[lib][0].wheelUrl}
        target="_blank"
        download
      >
        {t("download")}
      </Button>
    ),
    Commands: () => (
      <div className="rounded-md p-4 font-mono bg-neutral-100 dark:bg-neutral-900">
        <p>cd ~/Downloads</p>
        <p>python -m venv venv</p>
        <p>source venv/bin/activate</p>
        <p>pip install ./{data[lib][0].wheelUrl.split("/")[5]}</p>
        <p className="mt-4">
          {lib.replace("_", "-")} --help # test installation
        </p>
      </div>
    ),
    ...overrideComponents,
  });

  return (
    <div className="w-full max-w-[1200px] p-6 mx-auto mt-8">
      <h1 className="font-black text-3xl lg:text-5xl">
        {t("pythonLibraries")}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {getKeys(data).map((k) => (
          <div key={k}>
            <h2 className="font-bold mt-8 mb-4 text-xl">{titles[k]}</h2>

            <ul className="grid grid-cols-1 gap-4">
              {data[k].map((entry) => (
                <li key={entry.version}>
                  <Alert
                    icon={<IconBrandPython />}
                    title={t("version", { version: entry.version })}
                  >
                    {t("publishedOn", {
                      dateStr: getDateString(entry.lastModified, locale),
                    })}
                    <Group className="mt-4">
                      <Button
                        leftSection={<IconDownload />}
                        component={Link}
                        href={entry.wheelUrl}
                        target="_blank"
                        download
                      >
                        {t("downloadWheel")}
                      </Button>
                      {entry.tarballUrl && (
                        <Button
                          leftSection={<IconDownload />}
                          component={Link}
                          href={entry.tarballUrl}
                          variant="light"
                          target="_blank"
                          download
                        >
                          {t("downloadTarball")}
                        </Button>
                      )}
                    </Group>
                  </Alert>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h2 className="font-bold text-3xl mt-16 mb-8">{t("installation")}</h2>

      <Tabs defaultValue="currybo" className="mt-8">
        <Tabs.List>
          <Tabs.Tab value="currybo" leftSection={<IconBrandPython size={12} />}>
            CurryBO Core
          </Tabs.Tab>
          <Tabs.Tab
            value="currybo_benchmarks"
            leftSection={<IconBrandPython size={12} />}
          >
            CurryBO Benchmarks
          </Tabs.Tab>
        </Tabs.List>

        {getKeys(data).map((k) => (
          <Tabs.Panel value={k} key={k}>
            {locale === "de" ? (
              <InstallDE components={getComponents(k)} />
            ) : (
              <InstallEN components={getComponents(k)} />
            )}
          </Tabs.Panel>
        ))}
      </Tabs>
    </div>
  );
}
