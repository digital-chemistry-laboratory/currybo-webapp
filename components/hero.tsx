import path from "path";
import { readdirSync } from "node:fs";

import Animation from "@/components/animation";
import animationData from "@/public/hero/data.json";

import { getCurrentLocale } from "@/locales/server";
import { I18nProviderClient } from "@/locales/client";

interface ImagesType {
  [key: string]: string[];
}

export default async function Hero() {
  const folders = ["substrate", "base", "fluoride"];
  const basePath = path.join(process.cwd(), "public", "hero");
  const staticPath = path.join("/", "hero");
  const files = folders.reduce(
    (acc, val) => ({
      ...acc,
      [val]: readdirSync(path.join(basePath, val)).map((f) =>
        path.join(staticPath, val, f),
      ),
    }),
    {},
  ) as ImagesType;

  const start = folders.reduce(
    (acc, val) => ({
      ...acc,
      [val]: Math.floor(Math.random() * files[val].length),
    }),
    {},
  );

  const locale = await getCurrentLocale();

  return (
    <div className="w-full p-6">
      <div className="mb-16">
        <h1 className="text-center font-black text-5xl md:text-7xl mb-8">
          <span className="bg-gradient-to-tl from-amber-600 to-red-600 bg-clip-text text-transparent">
            Optimize
          </span>{" "}
          for General Reaction Conditions
        </h1>
        <p className="text-center text-xl md:text-3xl">
          CurryBO enables you to get the{" "}
          <span className="font-black bg-gradient-to-tl from-amber-600 to-red-600 bg-clip-text text-transparent">
            most general conditions
          </span>{" "}
          with the{" "}
          <span className="font-black bg-gradient-to-tl from-amber-600 to-red-600 bg-clip-text text-transparent">
            fewest experiments
          </span>
        </p>
      </div>
      <I18nProviderClient locale={locale}>
        <Animation images={files} data={animationData} start={start} />
      </I18nProviderClient>
      <div className="text-center text-2xl italic p-8 border-l-4 border border-amber-600 mt-4 bg-amber-50/30 rounded-lg backdrop-blur-sm max-w-[1200px] mx-auto w-full">
        <p>
          What base and fluoride do I have to pick to get the highest average
          yield for my substrates?
        </p>
      </div>
    </div>
  );
}
