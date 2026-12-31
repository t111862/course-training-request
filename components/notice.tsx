"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getNotice, setNotice, subscribe } from "@/lib/notice";

/** Confirms what was just saved. It is gone when the user opens another page. */
export function Notice() {
  const text = useSyncExternalStore(subscribe, getNotice, () => null);
  useEffect(() => () => setNotice(null), []);

  return (
    <div role="status">
      {text && (
        <p className="mb-6 rounded-lg bg-approved-soft px-4 py-3 font-medium text-approved wrap-anywhere">
          {text}
        </p>
      )}
    </div>
  );
}
