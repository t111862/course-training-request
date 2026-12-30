import { io } from "next/cache";
import type { ComponentProps } from "react";
import { loadProfile } from "@/app/actions";
import { SiteNav } from "@/components/site-nav";

/** The menu for the signed-in user's role. */
export async function RoleNav(props: Omit<ComponentProps<typeof SiteNav>, "role">) {
  await io();
  const profile = await loadProfile();
  return <SiteNav {...props} role={profile?.role} />;
}
