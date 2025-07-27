import { providerMap } from "@/lib/auth";
import { signIn } from "next-auth/react";
import { AuthError } from "next-auth";

import { IconBrandGoogleFilled, IconLock, IconX } from "@tabler/icons-react";

import EthLdapForm from "@/components/auth/ethLdapForm";

import { I18nProviderClient } from "@/locales/client";
import { getCurrentLocale, getI18n } from "@/locales/server";

import type { ReactNode } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type SearchParams = Promise<{ callbackUrl: string; code?: string }>;
interface FormDataBody {
  [key: string]: string;
}
interface IconsType {
  [key: string]: ReactNode;
}

function ProviderButton({
  name,
  icon,
}: {
  name: string;
  icon: ReactNode;
}): ReactNode {
  return (
    <button
      type="submit"
      className="h-32 w-32 rounded-md shadow-md p-4 flex flex-col items-center justify-center scale-none cursor-pointer transition hover:bg-neutral-100 dark:hover:bg-neutral-700"
    >
      <div>{icon}</div>
      <span className="font-bold">{name}</span>
    </button>
  );
}

export default async function Login({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const t = await getI18n();

  const handleSubmit = async (formData: FormDataBody, redirectUri: string) => {
    "use server";
    await signIn("credentials", { ...formData, redirectTo: redirectUri });
    // const res = await signIn("credentials", formData);
  };

  const errorCode = (await searchParams).code ?? "";
  const redirectUri = (await searchParams).callbackUrl ?? "";

  // const handleSubmit = async (formData: FormDataBody) => {
  //   const res = signIn("credentials", formData);
  //   console.log(res);
  // }

  const locale = await getCurrentLocale();

  const iconSize = 48;

  const icons = {
    google: <IconBrandGoogleFilled size={iconSize} />,
  } as IconsType;

  return (
    <div className="pt-24 p-4 max-w-[1200px] w-full mx-auto flex flex-col items-center justify-center">
      <div className="flex gap-4">
        <I18nProviderClient locale={locale}>
          <EthLdapForm
            key="eth"
            onSubmit={handleSubmit}
            button={
              <div className="h-32 w-32 rounded-md shadow-md p-4 flex flex-col items-center justify-center scale-none cursor-pointer transition hover:bg-neutral-100 dark:hover:bg-neutral-700">
                <img
                  src="/images/eth.svg"
                  alt="ETH Zurich Logo"
                  className="w-12 h-12"
                />
                <span className="font-bold">ETH Zürich</span>
              </div>
            }
            redirectUri={redirectUri}
          />
        </I18nProviderClient>
        {Object.values(providerMap).map((provider) => (
          <form
            key={provider.id}
            id={provider.id}
            action={async () => {
              "use server";
              await signIn(provider.id, {
                redirectTo: redirectUri,
              });
            }}
          >
            <ProviderButton name={provider.name} icon={icons[provider.id]} />
          </form>
        ))}
      </div>

      {errorCode === "credentials" && (
        <Alert className="bg-red-600 text-white mt-4">
          <IconLock />
          <AlertTitle>{t("invalidCredentials")}</AlertTitle>
          <AlertDescription className="text-white">
            {t("invalidCredentialsDesc")}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
