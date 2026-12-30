"use client";

import { useTransition } from "react";
import { signOut } from "@/app/account-actions";
import type { Dictionary } from "@/dictionaries/en";
import { secondaryButton } from "@/lib/button-styles";
import type { Locale } from "@/lib/i18n";
import { openPage } from "@/lib/open-page";

type LogOutButtonProps = {
  locale: Locale;
  labels: Pick<Dictionary["userBar"], "logOut" | "loggingOut">;
  className?: string;
};

export function LogOutButton({
  locale,
  labels,
  className = secondaryButton,
}: LogOutButtonProps) {
  const [isLeaving, startLeaving] = useTransition();

  function logOut() {
    if (isLeaving) return;
    startLeaving(async () => {
      await signOut().catch(() => undefined);
      openPage(`/${locale}/sign-in`);
    });
  }

  return (
    <button
      type="button"
      onClick={logOut}
      aria-disabled={isLeaving}
      className={className}
    >
      {isLeaving ? labels.loggingOut : labels.logOut}
    </button>
  );
}
