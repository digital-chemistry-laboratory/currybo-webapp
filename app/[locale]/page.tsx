import Image from "next/image";

import Hero from "@/components/hero";
import { getCurrentLocale } from "@/locales/server";

import HowDoesItWorkEN from "@/content/main/howDoesItWork.en.mdx";
import HowDoesItWorkDE from "@/content/main/howDoesItWork.de.mdx";
import { ReactNode } from "react";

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

export default async function Home() {
  const locale = await getCurrentLocale();

  return (
    <>
      <div className="bg-neutral-100 flex-1 text-black dark:bg-neutral-950 dark:text-white relative flex flex-col">
        <div className="absolute w-full top-1/2 md:top-1/4">
          <img src="/hero/GP.svg" className="w-full block dark:hidden" />
          <img
            src="/hero/GP_inv.svg"
            className="w-full hidden dark:block blur-sm"
          />
        </div>
        <div className="max-w-[1500px] w-full mx-auto flex-1 flex items-center justify-center relative z-10">
          <Hero />
        </div>
      </div>

      <div className="bg-neutral-100 flex-1 text-black dark:bg-neutral-950 dark:text-white">
        <div className="max-w-[1200px] w-full mx-auto p-6">
          {locale === "en" ? (
            <HowDoesItWorkEN components={overrideComponents} />
          ) : (
            <HowDoesItWorkDE components={overrideComponents} />
          )}
        </div>
      </div>
    </>
  );
}
