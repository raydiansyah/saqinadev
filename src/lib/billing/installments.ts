/** Pure helpers for filling a payment schedule: even splits and monthly due dates. */

/** The instalment counts offered after the down payment is set. */
export const INSTALLMENT_MONTHS = [3, 6, 12, 24] as const;
export type InstallmentMonths = (typeof INSTALLMENT_MONTHS)[number];

/**
 * Splits `total` (minor units) into `count` whole amounts that add up exactly: every part is the
 * rounded-down share and the last one takes the remainder. Null when a part would be zero.
 */
export function splitEvenly(total: number, count: number): number[] | null {
  if (!Number.isInteger(total) || !Number.isInteger(count) || count < 1) return null;
  const share = Math.floor(total / count);
  if (share < 1) return null;
  const parts = Array.from({ length: count }, () => share);
  parts[count - 1] += total - share * count;
  return parts;
}

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** `iso` plus `months` calendar months; a day past the end of the month is clamped (31 Jan + 1 = 28/29 Feb). */
export function addMonthsIso(iso: string, months: number): string | null {
  const m = ISO_DAY.exec(iso);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]) - 1;
  const day = Number(m[3]);
  const index = year * 12 + month + months;
  const y = Math.floor(index / 12);
  const mo = index - y * 12;
  const last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  const d = Math.min(day, last);
  return `${String(y).padStart(4, "0")}-${String(mo + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** Today in the reader's own calendar, as YYYY-MM-DD. */
export function localTodayIso(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

/** What a term at 0-based `position` in the whole schedule is called: the down payment, then 1, 2, ... */
export function termRole(position: number): { kind: "down" } | { kind: "term"; number: number } {
  return position <= 0 ? { kind: "down" } : { kind: "term", number: position };
}
