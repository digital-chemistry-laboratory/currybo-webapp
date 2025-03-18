"use client";

import { useState } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";

import Icon from "@/components/icon";

import { useCurrentLocale } from "@/locales/client";

export default function LanguageSwitcher({
  darkBackground = true,
}: {
  darkBackground?: boolean;
}) {
  const [languageDialogOpen, setLanguageDialogOpen] = useState<boolean>(false);

  const locale = useCurrentLocale();
  const pathname = usePathname();

  const getLocaleLink = (l: string) => {
    const withoutLocale = pathname.slice(3);
    return `/${l}${withoutLocale}`;
  };

  const locales = {
    de: "Deutsch",
    en: "English",
  };

  return (
    <Menu>
      <MenuButton>
        <div>
          <div
            className={`cursor-pointer flex text-sm items-center ${darkBackground ? "text-neutral-200" : "text-black"}`}
          >
            <span>{locales[locale] || "en"}</span>
            <Icon
              name={languageDialogOpen ? "expand_less" : "expand_more"}
              className="ml-1 text-sm!"
            />
          </div>
        </div>
      </MenuButton>
      <MenuItems
        anchor={{ gap: 4, to: "bottom end" }}
        className="bg-white dark:bg-black p-1 rounded-md shadow-md w-32 z-50"
      >
        {Object.keys(locales).map((l) => (
          <MenuItem key={l}>
            <Link
              className="p-3 rounded-md bg-white dark:bg-black hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer block"
              key={l}
              href={getLocaleLink(l)}
            >
              {locales[l as "de" | "en"]}
            </Link>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  );
}
