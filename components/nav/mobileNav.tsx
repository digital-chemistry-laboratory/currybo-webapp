"use client";

import { useState } from "react";

import Link from "next/link";

import Burger from "@/components/nav/burger";
import LanguageSwitcher from "@/components/nav/languageSwitcher";

interface NavItem {
  title: string;
  uri: string;
  isActive: boolean;
}

export default function MobileNav({ navItems }: { navItems: NavItem[] }) {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <div className="px-6 pb-4 lg:hidden">
      <div className="flex">
        <Burger
          opened={open}
          onClick={() => {
            setOpen(!open);
          }}
        />
        <span className="ml-4">CurryBO</span>
      </div>

      <div
        className={`top-[114px] z-40 flex min-h-[calc(100vh-114px)] w-screen flex-col justify-between border-x-0 border-y border-solid border-stone-300 bg-white px-6 py-8 shadow-md dark:border-stone-600 dark:bg-[#242424] fixed duration-250 ${open ? "left-0" : "-left-[100vw]"}`}
      >
        <div>
          {navItems.map((item) => (
            <Link
              href={item.uri}
              key={item.uri}
              className={`block border-x-0 border-b border-t-0 border-solid border-stone-300 py-4 text-xl text-black no-underline dark:border-stone-600 dark:text-[#e5e7eb] ${item.isActive ? "font-semibold" : "font-medium"}`}
            >
              {item.title}
            </Link>
          ))}
        </div>
        <div className="mt-[80px]">
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
}
