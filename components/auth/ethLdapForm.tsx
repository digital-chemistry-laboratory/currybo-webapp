"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { signIn } from "next-auth/react";

import { Button } from "@/components/ui/button";

import { useI18n } from "@/locales/client";

import type { ReactNode } from "react";

interface FormDataBody {
  [key: string]: string;
}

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

  const handleSubmit = (formData: FormData) => {
    signIn("credentials", {
      username: formData.get("username"),
      password: formData.get("password"),
      redirectTo: redirectUri,
    });
  };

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
          <form action={handleSubmit} className="flex flex-col gap-4">
            <label className="w-full" htmlFor="credentials-username">
              <p>{t("username")}</p>
              <input
                name="username"
                type="text"
                className="p-2 border rounded-sm w-full"
                placeholder="maxmu"
              />
            </label>
            <label className="w-full" htmlFor="credentials-password">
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
