import type { ReactNode } from "react";
import Link from "next/link";

export function Cards({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 my-4">
      {children}
    </div>
  );
}

export function Card({
  title,
  href,
  icon,
  description,
}: {
  title: string;
  href: string;
  icon?: ReactNode;
  description?: string;
}) {
  return (
    <Link
      className="rounded-lg bg-white flex gap-2 border border-zinc-200 p-4 shadow-sm text-zinc-400 hover:border-zinc-300 hover:text-black dark:bg-zinc-900 dark:text-zinc-600 dark:border-zinc-700 dark:hover:border-zinc-600 dark:hover:text-white transition transition-150 overflow-hidden"
      href={href}
    >
      {icon && <div className="grow-none">{icon}</div>}
      <div className="grow">
        <p className="font-bold text-md text-black dark:text-white">{title}</p>
        {description && (
          <p className="text-zinc-500 text-sm dark:text-zinc-400 mt-2 leading-5">
            {description}
          </p>
        )}
      </div>
    </Link>
  );
}
