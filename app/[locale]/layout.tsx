import Nav from "@/components/nav";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Nav />
      <main className="w-full min-h-[calc(100vh-134px)] h-full flex flex-col">
        {children}
      </main>
    </>
  );
}
