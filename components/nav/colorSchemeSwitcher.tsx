"use client";

import { useState, useEffect, Fragment } from "react";

import { cookies } from "next/headers";

import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";

import Icon from "@/components/icon";
import { useI18n } from "@/locales/client";

type ColorScheme = "light" | "dark" | "auto";
type ResolvedColorScheme = "light" | "dark";

export default function ColorSchemeSwitcher() {
  const [current, setCurrent] = useState<"dark" | "light" | "auto">("auto");
  const t = useI18n();

  const applyColorScheme = (which: ResolvedColorScheme) => {
    document.documentElement.classList.toggle("dark", which === "dark");
  };

  const setColorScheme = (which: ColorScheme) => {
    setCurrent(which);
    const resolvedCs = which === "auto" ? getSystemDefault() : which;
    applyColorScheme(resolvedCs);

    document.cookie = `currybo-theme=${which}`;
    console.log(document.cookie);
  };

  const getColorScheme = (): [ResolvedColorScheme, ColorScheme] => {
    const themeCookie =
      document.cookie
        .split("; ")
        .filter((entry) => entry.split("=")[0] === "currybo-theme")[0] || "";
    console.log("cookie", themeCookie);
    if (themeCookie) {
      const theme = themeCookie.split("=")[1] as ColorScheme;

      if (theme !== "auto") return [theme, theme];
    }

    return [getSystemDefault(), "auto"];
  };

  const getSystemDefault = () =>
    window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";

  useEffect(() => {
    const [resolvedCs, cs] = getColorScheme();
    applyColorScheme(resolvedCs);
    setCurrent(resolvedCs);
  }, []);

  const data = [
    {
      label: t("system"),
      value: "auto",
      icon: "devices",
      active: current === "auto",
    },
    {
      label: t("light"),
      value: "light",
      icon: "light_mode",
      active: current === "light",
    },
    {
      label: t("dark"),
      value: "dark",
      icon: "dark_mode",
      active: current === "dark",
    },
  ] as const;

  return (
    <Menu>
      <MenuButton as={Fragment}>
        {({ active }) => (
          <button className="cursor-pointer flex text-sm items-center gap-2">
            <Icon
              name={current === "dark" ? "dark_mode" : "light_mode"}
              className="text-md"
              size="14pt"
            />
            <span className="hidden lg:block">{t("colorScheme")}</span>
            <Icon
              name="expand_more"
              className={`text-md transition duration-100 ${active ? "rotate-180" : "rotate-0"}`}
              size="14pt"
            />
          </button>
        )}
      </MenuButton>
      <MenuItems
        anchor={{ gap: 4, to: "bottom end" }}
        className="bg-white dark:bg-black p-1 rounded-md shadow-md z-50"
      >
        {data.map((item) => (
          <Menu.Item key={item.value}>
            <button
              className={`p-3 rounded-md cursor-pointer block w-full flex gap-4 items-center ${item.active ? "bg-orange-100 hover:bg-orange-200 dark:bg-orange-900 dark:hover:bg-orange-800" : "bg-white dark:bg-black hover:bg-neutral-100 dark:hover:bg-neutral-800"}`}
              onClick={() => setColorScheme(item.value)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </button>
          </Menu.Item>
        ))}
      </MenuItems>
    </Menu>
  );
}
