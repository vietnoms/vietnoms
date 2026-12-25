/**
 * Holiday closures: full days (restaurant-local, YYYY-MM-DD) when we're closed.
 * On these days online ordering is off, and they can't be picked as a pickup or
 * catering date. Past dates are harmless and can be removed any time.
 */
export const CLOSED_DATES: readonly string[] = [
  "2026-12-24",
  "2026-12-25",
  "2026-12-26",
  "2026-12-27",
  "2026-12-31",
  "2027-01-01",
];

/** Sitewide notice, shown through the end of `lastDate` (restaurant-local). */
export const CLOSURE_NOTICE = {
  title: "We'll be closed December 24–27, December 31 and January 1 for the holidays.",
  body: "Online ordering is off on those days. Merry Christmas and Happy New Year!",
  lastDate: "2027-01-01",
};

/** The calendar date at the restaurant (YYYY-MM-DD), whatever zone this code runs in. */
export function restaurantDateString(now: Date = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
}

export function isClosedDate(dateStr: string): boolean {
  return CLOSED_DATES.includes(dateStr);
}

/** True while online ordering is switched off for a closure day. */
export function isOrderingPaused(now: Date = new Date()): boolean {
  return isClosedDate(restaurantDateString(now));
}

export function isClosureNoticeActive(now: Date = new Date()): boolean {
  return restaurantDateString(now) <= CLOSURE_NOTICE.lastDate;
}
