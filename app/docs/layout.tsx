import type { ReactNode } from "react";

import { Footer, Layout, Navbar } from "nextra-theme-docs";
import { getPageMap } from "nextra/page-map";
import "nextra-theme-docs/style.css";

export const metadata = {
  // Define your metadata here
  // For more information on metadata API, see: https://nextjs.org/docs/app/building-your-application/optimizing/metadata
};

const navbar = (
  <Navbar
    logo={
      <div className="flex gap-4 items-center">
        <img
          src="/images/CurryBO-logo.svg"
          alt="CurryBO Logo"
          className="h-12"
        />
        <p className="font-black text-3xl">CurryBO</p>
      </div>
    }
    projectLink="https://github.com/felix-s-k/general-optimizers"
  />
);
const footer = <Footer>MIT {new Date().getFullYear()} © Nextra.</Footer>;

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <Layout
        navbar={navbar}
        pageMap={await getPageMap()}
        docsRepositoryBase="https://github.com/felix-s-k/general-optimizers/tree/main"
        footer={footer}
      >
        {children}
      </Layout>
    </>
  );
}
