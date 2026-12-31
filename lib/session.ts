import "server-only";
import { cache } from "react";
import type { Role } from "@/data/profile";
import { getSupabase } from "@/lib/supabase";

/** What the database says about this sign-in. Only `ready` can read or change data. */
export type SessionState =
  | { state: "signed-out" | "passkey" | "expired" }
  | { state: "suspended"; until: string; reason: string }
  | { state: "maintenance"; until: string }
  | { state: "admin-ended"; from: string | null; to: string | null }
  | { state: "ready"; role: Role; expires_at: string };

export const getSessionState = cache(async (): Promise<SessionState> => {
  const supabase = await getSupabase();
  const { data: user } = await supabase.auth.getClaims();
  if (!user) return { state: "signed-out" };
  const { data, error } = await supabase.rpc("session_state");
  if (error) throw new Error(`Could not check the session: ${error.message}`);
  return data as SessionState;
});

/** Seconds until the session ends. 0 when it is over. */
export async function getSecondsLeft() {
  const session = await getSessionState();
  if (session.state !== "ready") return 0;
  return Math.max(
    0,
    Math.floor((Date.parse(session.expires_at) - Date.now()) / 1000),
  );
}

/** When the maintenance ends. Null when the system is open. Works signed out. */
export async function getMaintenanceEnd(): Promise<string | null> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.rpc("maintenance_until");
  if (error) throw new Error(`Could not check maintenance: ${error.message}`);
  return data as string | null;
}
