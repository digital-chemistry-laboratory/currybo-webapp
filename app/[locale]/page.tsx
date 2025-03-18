import Image from "next/image";

import Hero from "@/components/hero";

export default function Home() {
  return (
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
  );
}
