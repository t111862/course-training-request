import type { ReactNode } from "react";

/** Confirms inside a popup that something was saved. */
export function FormSuccess({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="rounded-lg bg-approved-soft px-4 py-3 text-approved wrap-anywhere"
    >
      {children}
    </p>
  );
}
