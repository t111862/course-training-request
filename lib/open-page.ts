/** A full reload, so nothing from an earlier user stays in the browser. */
export function openPage(path: string) {
  window.location.assign(path);
}
