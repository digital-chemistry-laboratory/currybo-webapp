"use client";

import { useState } from "react";
//import { auth, signIn, signOut } from "@/lib/auth";
import { useSession, signIn, signOut } from "next-auth/react";

import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";

import { useI18n } from "@/locales/client";

import Icon from "@/components/icon";

export default function Auth() {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const { data: session } = useSession();
  const t = useI18n();

  return (
    <>
      {!session?.user ? (
        <form
          //action={async () => {
          //  "use server";
          //  await signIn();
          //}}
          action={() => {
            signIn();
          }}
        >
          <button
            type="submit"
            className="text-neutral-600 dark:text-neutral-300 hover:cursor-pointer flex gap-2 items-center"
          >
            <Icon name="lock" className="text-md" size="14pt" />
            {t("login")}
          </button>
        </form>
      ) : (
        <Menu>
          <MenuButton>
            <div>
              <div className="cursor-pointer flex text-sm items-center gap-2">
                <Icon name="account_circle" className="text-md" size="14pt" />
                {session.user?.name ?? ""}
                <Icon
                  name={menuOpen ? "expand_less" : "expand_more"}
                  className="text-md"
                  size="14pt"
                />
              </div>
            </div>
          </MenuButton>
          <MenuItems
            anchor={{ gap: 4, to: "bottom end" }}
            className="bg-white dark:bg-black p-4 rounded-md shadow-md z-50"
          >
            <Menu.Item>
              {() => (
                <div className="border-b-2 border-stone-600 pb-4">
                  <p className="inline-block w-full rounded-md text-left">
                    {`${session.user?.name ?? ""}`}
                  </p>
                  <p className="w-full rounded-md text-left text-sm text-stone-600 dark:text-stone-400">
                    {session.user?.email ?? ""}
                  </p>
                </div>
              )}
            </Menu.Item>
            <MenuItem>
              <button
                className="p-3 rounded-md bg-white dark:bg-black hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer block w-full flex items-center gap-2"
                onClick={() => signOut()}
              >
                <Icon
                  name="power_settings_new"
                  size="14pt"
                  className="flex-none"
                />
                {t("logout")}
              </button>
            </MenuItem>
          </MenuItems>
        </Menu>
      )}
    </>
  );
}
