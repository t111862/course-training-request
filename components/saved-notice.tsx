"use client";

import { useSyncExternalStore } from "react";
import { getSavedRequest, subscribe } from "@/lib/saved-request";

/** Confirms the request that was just submitted. */
export function SavedNotice({ message }: { message: string }) {
  const saved = useSyncExternalStore(subscribe, getSavedRequest, () => null);
  if (!saved) return null;

  return (
    <p
      role="status"
      className="mt-6 rounded-lg bg-approved-soft px-4 py-3 text-approved wrap-anywhere"
    >
      <strong className="font-semibold">{message}</strong>{" "}
      <bdi>{saved.course}</bdi> (<bdi>{saved.id}</bdi>)
    </p>
  );
}
