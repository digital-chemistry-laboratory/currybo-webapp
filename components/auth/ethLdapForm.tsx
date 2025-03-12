"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import { useI18n } from "@/locales/client";

import type { ReactNode } from "react";

export default function EthLdapForm({
  onSubmit,
  button,
  redirectUri,
}: {
  onSubmit: any;
  button: ReactNode;
  redirectUri: string;
}) {
  const t = useI18n();

  return (
    <Dialog>
      <DialogTrigger>{button}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            <img
              src="/images/eth_full.svg"
              className="w-full max-w-48 mx-auto my-8"
              alt="ETH Zurich Logo"
            />
          </DialogTitle>
          <form
            action={(v) => onSubmit(v, redirectUri)}
            className="flex flex-col gap-4"
          >
            <label className="w-full">
              <p>{t("username")}</p>
              <input
                name="username"
                type="text"
                className="p-2 border rounded-sm w-full"
                placeholder="maxmu"
              />
            </label>
            <label className="w-full">
              <p>{t("password")}</p>
              <input
                name="password"
                type="password"
                className="p-2 border rounded-sm w-full"
              />
            </label>
            <div className="flex justify-center">
              <Button type="submit" className="hover:cursor-pointer">
                {t("signIn")}
              </Button>
            </div>
          </form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
