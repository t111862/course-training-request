import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isRole } from "@/data/profile";
import { defaultLocale, hasLocale, localeCookie, type Locale } from "@/lib/i18n";
import type { SessionState } from "@/lib/session";
import { getSupabaseConfig } from "@/lib/supabase-config";

/** The only pages that open without signing in. */
const signedOutPages = ["sign-in", "sign-up"];
/** Photos and attachments. They have no dashboard in their address. */
const filePaths = ["photos", "files"];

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

/** Checks the session, and renews its token when that is about to end. */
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

  let session: SessionState = { state: "signed-out" };
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) {
    const result = await supabase.rpc("session_state");
    // Without an answer nothing is shown: the page asks to sign in again.
    if (result.data) session = result.data as SessionState;
    else console.error(result.error);
    if (session.state === "expired") {
      await supabase.rpc("end_session", { timed_out: true });
    }
    if (result.data && ["expired", "signed-out"].includes(session.state)) {
      // Clears the cookies of a session that is over.
      await supabase.auth.signOut({ scope: "local" });
    }
  }
  return { session, response };
}

/** Where the visitor has to be instead, or null when the page is right. */
function findRedirect(session: SessionState, page: string | undefined) {
  const isSignedOutPage = signedOutPages.includes(page ?? "");
  switch (session.state) {
    case "signed-out":
      return isSignedOutPage ? null : "sign-in";
    case "expired":
      return "sign-in?ended=timeout";
    case "passkey":
      return "sign-in?step=passkey";
    case "ready":
      return page === session.role || filePaths.includes(page ?? "")
        ? null
        : session.role;
    default:
      return page === "blocked" ? null : "blocked";
  }
}

export async function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const [, locale, page] = url.pathname.split("/");
  if (!hasLocale(locale)) {
    url.pathname = `/${getLocale(request)}${url.pathname}`;
    return NextResponse.redirect(url);
  }
  // `/en/Employee` works as well as `/en/employee`.
  if (page && page !== page.toLowerCase() && isRole(page.toLowerCase())) {
    url.pathname = url.pathname.replace(page, page.toLowerCase());
    return NextResponse.redirect(url);
  }

  const { session, response } = await readSession(request);
  // Forms are answered by the page they are on. The database checks who sends them.
  if (request.method !== "GET" && request.method !== "HEAD") return response;

  const target = findRedirect(session, page);
  if (!target) return response;
  const goal = new URL(`/${locale}/${target}`, url);
  if (goal.pathname === url.pathname && goal.search === url.search) return response;

  const redirect = NextResponse.redirect(goal);
  // Keeps the cookies of a session that was just renewed or ended.
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  redirect.headers.set("cache-control", "private, no-store");
  return redirect;
}

export const config = {
  // Skip Next.js internals and files such as icon.svg.
  matcher: ["/((?!_next|.*\\.).*)"],
};
