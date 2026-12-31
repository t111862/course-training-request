import type { Role } from "@/data/profile";

/** Each dashboard remembers its own appearance in this browser. */
export const modeKey = (role: Role) => `appearance-${role}`;

/**
 * Sets the colours of the dashboard before the page is drawn, so it never flashes.
 * The colours themselves are in `app/globals.css`.
 */
export function DashboardTheme({ role }: { role: Role }) {
  const script = `(() => {
  const root = document.documentElement;
  let mode = null;
  try { mode = localStorage.getItem("${modeKey(role)}"); } catch {}
  root.dataset.theme = "${role}";
  root.dataset.mode = ["light", "dark", "auto"].includes(mode) ? mode : "light";
})()`;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
