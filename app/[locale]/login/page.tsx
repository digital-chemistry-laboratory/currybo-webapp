import { signIn, providerMap } from "@/lib/auth";
import { AuthError } from "next-auth";

import { IconBrandGoogleFilled } from "@tabler/icons-react";

import EthLdapForm from "@/components/auth/ethLdapForm";

import { I18nProviderClient } from "@/locales/client";
import { getCurrentLocale } from "@/locales/server";

import type { ReactNode } from "react";

type SearchParams = Promise<{ callbackUrl: string }>;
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
      className="h-32 w-32 rounded-md shadow-md p-4 flex flex-col items-center justify-center scale-none hover:scale-110 hover:cursor-pointer transition"
    >
      <div>{icon}</div>
      <span className="font-bold">{name}</span>
    </button>
  );
}

export default async function Login(props: { searchParams: SearchParams }) {
  const handleSubmit = async (formData: FormDataBody, redirectUri: string) => {
    "use server";
    //await signIn("credentials", {...formData, redirectTo: redirectUri});
    await signIn("credentials", formData);
  };

  const locale = await getCurrentLocale();

  const iconSize = 48;

  const icons = {
    google: <IconBrandGoogleFilled size={iconSize} />,
  } as IconsType;

  const redirectUri = (await props.searchParams)?.callbackUrl ?? "";

  return (
    <div className="pt-24 p-4 max-w-[1200px] w-full mx-auto flex items-center justify-center">
      <div className="flex gap-4">
        <I18nProviderClient locale={locale}>
          <EthLdapForm
            key="eth"
            onSubmit={handleSubmit}
            button={
              <div className="h-32 w-32 rounded-md shadow-md p-4 flex flex-col items-center justify-center scale-none hover:scale-110 hover:cursor-pointer transition">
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
    </div>
  );
}
