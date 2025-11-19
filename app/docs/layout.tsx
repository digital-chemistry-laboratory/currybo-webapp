import type { ReactNode } from "react";

import { Footer, Layout, Navbar } from "nextra-theme-docs";
import { getPageMap } from "nextra/page-map";
import "nextra-theme-docs/style.css";

import "katex/dist/katex.min.css";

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
    projectLink="https://gitlab.ethz.ch/digital-chemistry-laboratory/currybo"
    projectIcon={
      <svg width="24" height="24" fill="currentColor" viewBox="0 0 256 256">
        <path d="m231.9 169.8l-94.8 65.6a15.7 15.7 0 0 1-18.2 0l-94.8-65.6a16.1 16.1 0 0 1-6.4-17.3L45 50a12 12 0 0 1 22.9-1.1L88.5 104h79l20.6-55.1A12 12 0 0 1 211 50l27.3 102.5a16.1 16.1 0 0 1-6.4 17.3Z" />
      </svg>
    }
  />
);
const footer = <Footer>MIT {new Date().getFullYear()} © Nextra.</Footer>;

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pageMap = (await getPageMap()).filter(
    (ele) => !("name" in ele && ele.name === "[locale]"),
  );

  return (
    <>
      <Layout
        navbar={navbar}
        pageMap={pageMap}
        docsRepositoryBase="https://gitlab.ethz.ch/digital-chemistry-laboratory/currybo/-/tree/main"
        footer={footer}
      >
        {children}
      </Layout>
    </>
  );
}
