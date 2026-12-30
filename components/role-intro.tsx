import { io } from "next/cache";
import { Suspense } from "react";
import { loadProfile } from "@/app/actions";
import type { Role } from "@/data/profile";

type RoleIntroProps = { intros: Record<Role, string> };

/** A page intro that depends on the user's role. Its line is kept free while it loads. */
export function RoleIntro({ intros }: RoleIntroProps) {
  return (
    <Suspense fallback={"\u00a0"}>
      <Intro intros={intros} />
    </Suspense>
  );
}

async function Intro({ intros }: RoleIntroProps) {
  await io();
  const profile = await loadProfile();
  return intros[profile?.role ?? "employee"];
}
