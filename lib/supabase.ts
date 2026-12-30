import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "@/lib/supabase-config";

/** Connects as the signed-in user. The rules in the database decide what they may do. */
export async function getSupabase() {
  const cookieStore = await cookies();
  const { url, key, cookieOptions } = getSupabaseConfig();
  return createServerClient(url, key, {
    cookieOptions,
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(items) {
        try {
          for (const { name, value, options } of items) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // A page cannot set cookies. `proxy.ts` keeps the session fresh instead.
        }
      },
    },
  });
}
