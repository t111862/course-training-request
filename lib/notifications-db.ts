import "server-only";
import { cache } from "react";
import type {
  Details,
  LogEntry,
  Notification,
  NotificationKind,
} from "@/data/notifications";
import { getSupabase } from "@/lib/supabase";

/** The user's own, newest first. */
export async function listNotifications(): Promise<Notification[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("notifications")
    .select("id, kind, details, created_at, read_at")
    .order("id", { ascending: false })
    .limit(100)
    .overrideTypes<
      {
        id: number;
        kind: NotificationKind;
        details: Details;
        created_at: string;
        read_at: string | null;
      }[],
      { merge: false }
    >();
  if (error) throw new Error(`Could not load notifications: ${error.message}`);
  return data.map((record) => ({
    id: record.id,
    kind: record.kind,
    details: record.details,
    createdAt: record.created_at,
    isRead: record.read_at !== null,
  }));
}

export const countUnread = cache(async (): Promise<number> => {
  const supabase = await getSupabase();
  const { count, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .is("read_at", null);
  if (error) throw new Error(`Could not count notifications: ${error.message}`);
  return count ?? 0;
});

export async function markAllRead(): Promise<void> {
  const supabase = await getSupabase();
  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .is("read_at", null);
  if (error) throw new Error(`Could not save: ${error.message}`);
}

export const logPageSize = 50;

/** Admins only. Newest first, one page at a time. */
export async function listLogEntries(
  page: number,
  person: string,
): Promise<{ entries: LogEntry[]; total: number }> {
  const supabase = await getSupabase();
  let query = supabase
    .from("log_entries")
    .select("id, created_at, actor_name, actor_role, action, details", {
      count: "exact",
    });
  if (person) {
    // % and _ are typed as normal letters.
    query = query.ilike("actor_name", `%${person.replace(/[\\%_]/g, "\\$&")}%`);
  }
  const start = (page - 1) * logPageSize;
  const { data, count, error } = await query
    .order("id", { ascending: false })
    .range(start, start + logPageSize - 1)
    .overrideTypes<
      {
        id: number;
        created_at: string;
        actor_name: string | null;
        actor_role: string | null;
        action: string;
        details: Details;
      }[],
      { merge: false }
    >();
  // PGRST103: the page is past the end.
  if (error?.code === "PGRST103") return { entries: [], total: 0 };
  if (error) throw new Error(`Could not load the log book: ${error.message}`);
  return {
    total: count ?? 0,
    entries: data.map((record) => ({
      id: record.id,
      createdAt: record.created_at,
      person: record.actor_name,
      role: record.actor_role,
      action: record.action,
      details: record.details,
    })),
  };
}
