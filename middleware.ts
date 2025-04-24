import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { match } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";

import { auth } from "@/lib/auth";

const LOCALE_HEADER = "X-Next-Locale";
const locales = ["en", "de"];

function getLocale(request: NextRequest, current: string) {
  /*
   * If the user has a locale in its referer, keep it.
   */
  if (current) return current;

  /*
   * Read the accept-language header and match it to a provided locale
   */
  const headers = {
    "accept-language": request.headers.get("accept-language") || undefined,
  };
  let languages = new Negotiator({ headers }).languages();
  let defaultLocale = "en";

  let lang = match(languages, locales, defaultLocale);

  return lang;
}

export async function middleware(request: NextRequest) {
  const session = await auth();

  const headers = new Headers(request.headers);
  const current = headers.get("next-url") || "";

  const { pathname, search } = request.nextUrl;

  headers.set("x-current-path", pathname);
  if (/^\/docs.*$/.test(pathname)) return NextResponse.next({ headers });

  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`,
  );

  const refererHasLocale = locales.some(
    (locale) =>
      current &&
      (current.startsWith(`/${locale}/`) || current === `/${locale}`),
  );

  const locale = pathnameHasLocale
    ? pathname.substr(1, 2)
    : refererHasLocale
      ? getLocale(request, current.substr(1, 2))
      : getLocale(request, "");

  headers.set(LOCALE_HEADER, locale);

  if (pathname.includes("campaigns") && !session) {
    const url = new URL(`/${locale}/login`, request.url);
    return Response.redirect(url);
  }

  if (!pathnameHasLocale) {
    request.nextUrl.pathname = `/${locale}${pathname}`;
    return Response.redirect(request.nextUrl);
  }

  return NextResponse.next({ headers });
}

export const config = {
  matcher: [
    "/((?!api|static|images|.*\\..*|_next|favicon.ico|robots.txt|serviceWorker).*)",
  ],
  runtime: "nodejs",
};
