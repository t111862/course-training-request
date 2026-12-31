/** The latest confirmation, shown at the top of the page until the user leaves it. */
let notice: string | null = null;
const listeners = new Set<() => void>();

export function setNotice(text: string | null) {
  notice = text;
  listeners.forEach((listener) => listener());
}

export const getNotice = () => notice;

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
