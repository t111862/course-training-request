import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, hasLocale, localeCookie, type Locale } from "@/lib/i18n";

/** Saved choice first, then the browser's language, then English. */
function getLocale(request: NextRequest): Locale {
  const saved = request.cookies.get(localeCookie)?.value;
  if (hasLocale(saved)) return saved;

  const preferred = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((entry) => entry.trim().slice(0, 2).toLowerCase())
    .find(hasLocale);
  return preferred ?? defaultLocale;
}

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  if (hasLocale(url.pathname.split("/")[1])) return;

  url.pathname = `/${getLocale(request)}${url.pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next.js internals and files such as icon.svg.
  matcher: ["/((?!_next|.*\\.).*)"],
};
