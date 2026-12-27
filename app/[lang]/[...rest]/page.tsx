import { notFound } from "next/navigation";

// This page never renders content, so there is no instant navigation to check.
export const instant = false;

/** Sends unknown URLs to the translated not-found screen. */
export default function UnknownPage() {
  notFound();
}
