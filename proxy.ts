import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, hasLocale, localeCookie, type Locale } from "@/lib/i18n";
import { getSupabaseConfig } from "@/lib/supabase-config";

/** The only pages that open without signing in. */
const signedOutPages = ["sign-in", "sign-up"];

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

/** Checks the session, and renews it when it is about to end. */
async function readSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key, cookieOptions } = getSupabaseConfig();
  const supabase = createServerClient(url, key, {
    cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items, headers) {
        for (const { name, value } of items) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of items) {
          response.cookies.set(name, value, options);
        }
        for (const [name, value] of Object.entries(headers)) {
          response.headers.set(name, value);
        }
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  return { isSignedIn: Boolean(data?.claims), response };
}

export async function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const [, locale, page] = url.pathname.split("/");
  if (!hasLocale(locale)) {
    url.pathname = `/${getLocale(request)}${url.pathname}`;
    return NextResponse.redirect(url);
  }

  const { isSignedIn, response } = await readSession(request);
  if (isSignedIn !== signedOutPages.includes(page)) return response;

  url.pathname = isSignedIn ? `/${locale}` : `/${locale}/sign-in`;
  url.search = "";
  const redirect = NextResponse.redirect(url);
  // Keeps the cookies of a session that was just renewed or ended.
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  redirect.headers.set("cache-control", "private, no-store");
  return redirect;
}

export const config = {
  // Skip Next.js internals and files such as icon.svg.
  matcher: ["/((?!_next|.*\\.).*)"],
};
