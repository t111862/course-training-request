/** Dates are YYYY-MM-DD texts, read as UTC so no time zone can move them. */
const toDate = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`);
const toIso = (date: Date) => date.toISOString().slice(0, 10);

/** Today's date in Kuwait, the same in the browser and on the server. */
export function getToday() {
  // Kuwait is always 3 hours ahead of UTC.
  return toIso(new Date(Date.now() + 3 * 60 * 60 * 1000));
}

export function addDays(isoDate: string, days: number) {
  const date = toDate(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return toIso(date);
}

/** Every calendar day counts, so 5 days from Wednesday end on Sunday. */
export const getEndDate = (startsOn: string, days: number) =>
  addDays(startsOn, days - 1);

/** Sunday is 0. */
export const getWeekday = (isoDate: string) => toDate(isoDate).getUTCDay();

/** In Kuwait the week runs from Sunday to Thursday. Friday and Saturday are off. */
export const isWeekend = (isoDate: string) => getWeekday(isoDate) >= 5;

export function isDate(text: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(text) &&
    !Number.isNaN(toDate(text).getTime()) &&
    toIso(toDate(text)) === text
  );
}

/** The days of a month, with empty places before the first one. Weeks start on Sunday. */
export function getMonthDays(month: string): (string | null)[] {
  const first = `${month}-01`;
  const days: (string | null)[] = Array(getWeekday(first)).fill(null);
  for (let day = first; day.startsWith(month); day = addDays(day, 1)) {
    days.push(day);
  }
  return days;
}

/** Moves a YYYY-MM month. */
export function addMonths(month: string, months: number) {
  const date = toDate(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + months);
  return toIso(date).slice(0, 7);
}
