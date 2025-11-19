"use client";

import Image from "next/image";
import Link from "next/link";

import { SessionProvider, useSession } from "next-auth/react";

import Auth from "@/components/auth";
import ColorSchemeSwitcher from "@/components/nav/colorSchemeSwitcher";
import LanguageSwitcher from "@/components/nav/languageSwitcher";
import MobileNav from "@/components/nav/mobileNav";

import { useI18n, useCurrentLocale } from "@/locales/client";
import { I18nProviderClient } from "@/locales/client";
import { usePathname } from "next/navigation";

export default function Nav() {
  const pathname = usePathname();

  const t = useI18n();
  const locale = useCurrentLocale();

  const { data: session } = useSession();

  let navItems = [
    {
      title: t("main"),
      uri: "/",
      visible: true,
      isActive: /^\/(en|de)$/.test(pathname),
    },
    {
      title: t("campaigns"),
      uri: "/campaigns",
      visible: !!session,
      isActive: /^\/(en|de)\/campaigns.*$/.test(pathname),
    },
    {
      title: t("pythonLibraries"),
      uri: "/pythonLibraries",
      visible: true,
      isActive: /^\/(en|de)\/pythonLibraries.*$/.test(pathname),
    },
    {
      title: t("docs"),
      uri: "/docs",
      visible: true,
      isActive: /^\/docs$/.test(pathname),
    },
  ];

  return (
    <div>
      <nav className="shadow-md text-black dark:text-white">
        {/*
         * This button only appears when focussed with a keyboard and will
         * put the user into the main section of the page
         */}
        <div className="absolute left-0 top-0">
          <Link
            href="#mainContent"
            className="sr-only focus:not-sr-only focus:p-4"
          >
            {t("skipToMain")}
          </Link>
        </div>

        {/* Black Bar */}
        <div className="hidden h-8 w-full bg-black px-6 lg:flex justify-end h-4 items-center w-full relative dark:border-b dark:border-neutral-500">
          <LanguageSwitcher />
        </div>

        {/* Top Bar */}
        <div className="relative px-6 py-4 bg-white dark:bg-black">
          <div className="flex justify-between">
            <div className="relative flex items-end">
              <Link href="/">
                <Image
                  className="inline-block dark:hidden"
                  src="/images/eth-logo.svg"
                  height={40}
                  width={140}
                  alt="ETH Zürich Logo"
                  unoptimized
                />
                <Image
                  className="hidden dark:inline-block"
                  src="/images/eth-logo-inv.svg"
                  height={40}
                  width={140}
                  alt="ETH Zürich Logo"
                  unoptimized
                />
              </Link>
              <span className="mb-1 ml-[61px] hidden lg:inline-block">
                CurryBO
              </span>
            </div>
            <div className="flex gap-4 items-center">
              <I18nProviderClient locale={locale}>
                <Auth />
              </I18nProviderClient>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <MobileNav navItems={navItems} />

        <div className="hidden border-b border-stone-300 px-6 dark:border-stone-600 lg:block bg-white dark:bg-black">
          <div className="flex justify-between">
            <ul>
              {navItems
                .filter((item) => item.visible)
                .map((item) => (
                  <li
                    className={`text-md font-medium mr-8 inline-block pb-1 no-underline ${item.isActive ? "border-b-2 border-orange-600 dark:border-orange-400 text-orange-600 dark:text-orange-400" : ""}`}
                    key={item.uri}
                  >
                    <Link href={item.uri}>
                      <span>{item.title}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </nav>
    </div>
  );
}
