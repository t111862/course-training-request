import type { ReactNode } from "react";
import { Notice } from "@/components/notice";

/** Starts again on every page, so a confirmation does not follow the user around. */
export default function DashboardTemplate({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <Notice />
      {children}
    </>
  );
}
