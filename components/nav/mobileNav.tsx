"use client";

import { useState, useEffect } from "react";

import Link from "next/link";

import Burger from "@/components/nav/burger";
import LanguageSwitcher from "@/components/nav/languageSwitcher";

interface NavItem {
  title: string;
  uri: string;
  isActive: boolean;
  visible: boolean;
}

export default function MobileNav({ navItems }: { navItems: NavItem[] }) {
  const [open, setOpen] = useState<boolean>(false);

  useEffect(() => {
    const main = document.querySelector("main");

    if (open) main?.classList.add("hidden");
    else main?.classList.remove("hidden");
  }, [open]);

  return (
    <div className="px-6 pb-4 lg:hidden border-b border-stone-300 dark:border-stone-600 bg-white dark:bg-black">
      <div className="flex">
        <Burger
          opened={open}
          onClick={() => {
            setOpen(!open);
          }}
        />
        <span className="ml-4">CurryBO</span>
      </div>

      <aside
        className={`top-[111px] z-40 flex min-h-[calc(100vh-111px)] h-content w-screen flex-col justify-between border-x-0 border-y border-solid border-stone-300 bg-white px-6 py-8 shadow-md dark:border-stone-600 z-40 dark:bg-[#242424] absolute duration-250 ${open ? "left-0" : "-left-[100vw]"}`}
      >
        <div>
          {navItems
            .filter((item) => item.visible)
            .map((item) => (
              <Link
                href={item.uri}
                key={item.uri}
                className={`block border-x-0 border-b border-t-0 border-solid border-stone-300 py-4 text-xl no-underline dark:border-stone-600 ${item.isActive ? "font-semibold text-orange-600" : "font-medium text-black dark:text-[#e5e7eb]"}`}
              >
                {item.title}
              </Link>
            ))}
        </div>
        <div className="mt-[80px]">
          <LanguageSwitcher darkBackground={false} />
        </div>
      </aside>
    </div>
  );
}
