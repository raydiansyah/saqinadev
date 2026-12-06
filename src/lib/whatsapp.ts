import type { Locale } from "@/i18n/locales";
import { normalizePhone } from "@/lib/phone";

/**
 * WhatsApp without a provider: a `wa.me` link that opens WhatsApp with the message already
 * written. The person presses send themselves, so nothing is sent from the server and no number
 * or text is stored. Pure, so it is safe in a server component and in tests.
 */

/** `https://wa.me/<digits>?text=...`, or null when the phone number cannot be placed. */
export function waLink(phone: string | null | undefined, text: string): string | null {
  const e164 = normalizePhone(phone);
  if (!e164) return null;
  return `https://wa.me/${e164.slice(1)}?text=${encodeURIComponent(text)}`;
}

export interface InvoiceReminderFacts {
  /** Who is writing: the agency's name. */
  sender: string;
  /** The client's contact name; falls back to a plain greeting. */
  client: string | null;
  number: string;
  /** Already formatted, e.g. "Rp 1.000.000". */
  amount: string;
  /** Already formatted for the reader, or empty when the invoice has no due date. */
  due: string;
  project: string;
  /** Portal address of the invoice. */
  link: string;
  overdue: boolean;
}

const WORDS = {
  en: {
    hello: (name: string | null) => (name ? `Hello ${name},` : "Hello,"),
    due: (f: InvoiceReminderFacts) =>
      `a reminder from ${f.sender}: invoice ${f.number} for ${f.amount} (${f.project}) is due${f.due ? ` on ${f.due}` : ""}.`,
    overdue: (f: InvoiceReminderFacts) =>
      `a reminder from ${f.sender}: invoice ${f.number} for ${f.amount} (${f.project}) was due${f.due ? ` on ${f.due}` : ""} and is still open.`,
    details: "Details and the PDF:",
    thanks: "Thank you.",
  },
  id: {
    hello: (name: string | null) => (name ? `Halo ${name},` : "Halo,"),
    due: (f: InvoiceReminderFacts) =>
      `pengingat dari ${f.sender}: invoice ${f.number} sebesar ${f.amount} (${f.project}) jatuh tempo${f.due ? ` pada ${f.due}` : ""}.`,
    overdue: (f: InvoiceReminderFacts) =>
      `pengingat dari ${f.sender}: invoice ${f.number} sebesar ${f.amount} (${f.project}) sudah lewat jatuh tempo${f.due ? ` (${f.due})` : ""} dan belum lunas.`,
    details: "Rincian dan PDF:",
    thanks: "Terima kasih.",
  },
} as const;

/** The message of a manual invoice reminder, in the project's language. */
export function invoiceReminderText(locale: Locale, f: InvoiceReminderFacts): string {
  const w = WORDS[locale];
  return [
    `${w.hello(f.client)} ${f.overdue ? w.overdue(f) : w.due(f)}`,
    `${w.details} ${f.link}`,
    w.thanks,
  ].join("\n\n");
}
