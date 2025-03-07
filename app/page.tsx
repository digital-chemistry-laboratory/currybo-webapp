import Image from "next/image";

import Hero from "@/components/hero";

export default function Home() {
  return (
    <div className="bg-neutral-100 w-full h-full min-h-screen text-black dark:bg-black dark:text-white">
      <div className="w-full relative">
        <div className="absolute w-full">
          <img src="/hero/masked_graphene.png" className="w-full blur-sm" />
        </div>
        <div className="max-w-[1200px] w-full mx-auto flex items-center justify-center h-screen relative z-10 dark:invert invert-none">
          <Hero />
        </div>
      </div>
    </div>
  );
}
