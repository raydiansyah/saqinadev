import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/locales";
import { type Copy, type EmailBrand, type EmailContent, renderEmail, siteBase } from "./layout";

/**
 * One function per message. Each renders in the recipient's language only and returns
 * subject + html + text, ready for the sender.
 */

export interface Rendered {
  subject: string;
  html: string;
  text: string;
}

/** Any stored or detected value to a supported locale. */
export const toLocale = (value: string | null | undefined): Locale =>
  value && isLocale(value) ? value : DEFAULT_LOCALE;

const build = (
  subject: Copy,
  content: EmailContent,
  locale: Locale,
  brand: EmailBrand | null = null,
): Rendered => ({
  subject: subject[locale],
  ...renderEmail(content, locale, undefined, brand),
});

const hi = (name: string): Copy => ({ en: `Hi ${name},`, id: `Halo ${name},` });

export function verifyEmailMessage(name: string, url: string, locale: Locale): Rendered {
  return build(
    { en: "Verify your Saqina Dev email", id: "Verifikasi email Saqina Dev Anda" },
    {
      preheader: {
        en: "Confirm your email to finish creating your account.",
        id: "Konfirmasi email Anda untuk menyelesaikan pembuatan akun.",
      },
      greeting: hi(name),
      title: { en: "Confirm your email", id: "Konfirmasi email Anda" },
      body: {
        en: ["Confirm your email address to finish creating your Saqina Dev account."],
        id: ["Konfirmasi alamat email Anda untuk menyelesaikan pembuatan akun Saqina Dev."],
      },
      buttons: [{ label: { en: "Verify email", id: "Verifikasi email" }, url }],
      footnote: {
        en: "If you did not sign up, you can ignore this email.",
        id: "Jika Anda tidak mendaftar, abaikan email ini.",
      },
    },
    locale,
  );
}

export function resetEmailMessage(name: string, url: string, locale: Locale): Rendered {
  return build(
    { en: "Reset your Saqina Dev password", id: "Atur ulang kata sandi Saqina Dev Anda" },
    {
      preheader: {
        en: "Choose a new password. The link expires in one hour.",
        id: "Buat kata sandi baru. Tautan berlaku satu jam.",
      },
      greeting: hi(name),
      title: { en: "Reset your password", id: "Atur ulang kata sandi" },
      body: {
        en: ["Use the button below to choose a new password. The link expires in one hour."],
        id: ["Gunakan tombol di bawah untuk membuat kata sandi baru. Tautan berlaku satu jam."],
      },
      buttons: [{ label: { en: "Choose a new password", id: "Buat kata sandi baru" }, url }],
      footnote: {
        en: "If you did not ask for this, you can ignore this email. Your password stays the same.",
        id: "Jika Anda tidak memintanya, abaikan email ini. Kata sandi Anda tidak berubah.",
      },
    },
    locale,
  );
}

export function inviteEmailMessage(
  org: string,
  client: string,
  url: string,
  locale: Locale,
): Rendered {
  return build(
    {
      en: `${org} invited you to the project portal`,
      id: `${org} mengundang Anda ke portal project`,
    },
    {
      preheader: {
        en: `${org} invited you to follow your projects.`,
        id: `${org} mengundang Anda memantau project.`,
      },
      title: { en: "You are invited to the project portal", id: "Anda diundang ke portal project" },
      body: {
        en: [`${org} invited you to follow your projects with ${client} on Saqina Dev.`],
        id: [`${org} mengundang Anda memantau project ${client} di Saqina Dev.`],
      },
      buttons: [{ label: { en: "Open the portal", id: "Buka portal" }, url }],
      footnote: {
        en: "The link works once and expires in 7 days.",
        id: "Tautan berlaku sekali dan kedaluwarsa dalam 7 hari.",
      },
    },
    locale,
  );
}

/** Event titles. The subject reuses them, so a change here updates both. */
export const EVENT_TITLES: Record<string, Copy> = {
  "reminder.invoice_due": { en: "Invoice due soon", id: "Invoice segera jatuh tempo" },
  "reminder.invoice_overdue": { en: "Invoice overdue", id: "Invoice lewat jatuh tempo" },
  "reminder.document_signature_pending": {
    en: "Signature still waiting",
    id: "Tanda tangan masih menunggu",
  },
  "reminder.maintenance_renewal": {
    en: "Maintenance ends soon",
    id: "Maintenance segera berakhir",
  },
  "document.signed": {
    en: "Document waiting for your signature",
    id: "Dokumen menunggu tanda tangan Anda",
  },
  "document.issued": { en: "Document issued", id: "Dokumen terbit" },
  "document.changes_requested": {
    en: "Changes requested on a document",
    id: "Perubahan diminta pada dokumen",
  },
  "invoice.issued": { en: "New invoice", id: "Invoice baru" },
  "receipt.issued": { en: "New receipt", id: "Kwitansi baru" },
  "meeting_note.shared": { en: "Meeting notes shared", id: "Catatan meeting dibagikan" },
  "meeting_note.accepted": { en: "Meeting note accepted", id: "Catatan meeting diterima" },
  "meeting_note.declined": { en: "Meeting note declined", id: "Catatan meeting ditolak" },
  "client.reminder": { en: "Reminder", id: "Pengingat" },
};
const FALLBACK_TITLE: Copy = { en: "Project update", id: "Pembaruan project" };

const INVOICE_REMINDERS = new Set(["reminder.invoice_due", "reminder.invoice_overdue"]);
const MANUAL_INVOICE_REMINDER = "client.reminder.invoice";

const day = (iso: string, locale: Locale) => {
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? iso
    : new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(date);
};

/** Whole days from `now` to the due date: negative once it has passed. */
const daysUntil = (iso: string, now: Date) => {
  const due = Date.parse(`${iso}T00:00:00Z`);
  const today = Date.parse(`${now.toISOString().slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(due) ? null : Math.round((due - today) / 86_400_000);
};

/**
 * Mail about an unpaid invoice, in plain words: what is open, for which project, when it was due,
 * then the facts in a labelled table. The client is addressed directly; the team (whose link goes
 * to the billing page) gets the same facts worded about the client.
 */
function invoiceReminderEmail(
  type: string,
  p: Record<string, string>,
  href: string | null,
  locale: Locale,
  brand: EmailBrand | null,
  now: Date,
): Rendered | null {
  if (!INVOICE_REMINDERS.has(type) && type !== MANUAL_INVOICE_REMINDER) return null;
  const left = p.due ? daysUntil(p.due, now) : null;
  const overdue =
    type === "reminder.invoice_overdue" ||
    (type === MANUAL_INVOICE_REMINDER && left !== null && left < 0);
  const toClient = href?.startsWith("/portal/") ?? false;
  const name = p.title || p.number || "";
  const project = p.project ?? "";
  const date = p.due ? day(p.due, locale) : "";
  const sender = brand?.name ?? "Saqina Dev";
  const base = siteBase();

  const title: Copy = overdue
    ? toClient
      ? { en: "Payment reminder: overdue", id: "Reminder jatuh tempo pembayaran" }
      : { en: "Invoice overdue", id: "Tagihan lewat jatuh tempo" }
    : toClient
      ? { en: "Payment reminder", id: "Reminder pembayaran" }
      : { en: "Invoice due soon", id: "Tagihan segera jatuh tempo" };

  const when = {
    en: date ? (overdue ? ` that passed its due date on ${date}` : `, due on ${date}`) : "",
    id: date
      ? overdue
        ? ` yang telah melewati jatuh tempo pada ${date}`
        : ` yang jatuh tempo pada ${date}`
      : "",
  };
  const lines: Copy = toClient
    ? overdue
      ? {
          en: `You have an open invoice "${name}" for the project "${project}"${when.en}. Please pay it as soon as you can and let us know once it is done. Thank you.`,
          id: `Anda memiliki tagihan berjalan "${name}" untuk project "${project}"${when.id}. Mohon segera lakukan pembayaran dan konfirmasi ke kami. Terima kasih.`,
        }
      : {
          en: `You have an open invoice "${name}" for the project "${project}"${when.en}. Please pay before then and let us know once it is done. Thank you.`,
          id: `Anda memiliki tagihan berjalan "${name}" untuk project "${project}"${when.id}. Mohon lakukan pembayaran sebelum tanggal itu, lalu konfirmasi ke kami. Terima kasih.`,
        }
    : overdue
      ? {
          en: `The invoice "${name}" for the project "${project}"${when.en} and is still unpaid. Follow up with the client, or record the payment if it has arrived.`,
          id: `Tagihan "${name}" untuk project "${project}"${when.id} dan belum lunas. Hubungi klien, atau catat pembayarannya jika sudah masuk.`,
        }
      : {
          en: `The invoice "${name}" for the project "${project}"${when.en} and is still unpaid.`,
          id: `Tagihan "${name}" untuk project "${project}"${when.id} dan belum lunas.`,
        };

  const status: Copy | null =
    left === null
      ? null
      : left < 0
        ? {
            en: `${-left} ${-left === 1 ? "day" : "days"} overdue`,
            id: `Terlambat ${-left} hari`,
          }
        : left === 0
          ? { en: "Due today", id: "Jatuh tempo hari ini" }
          : {
              en: `Due in ${left} ${left === 1 ? "day" : "days"}`,
              id: `Jatuh tempo ${left} hari lagi`,
            };

  const row = (label: Copy, value: string | undefined, emphasis?: "strong" | "alert") =>
    value ? [{ label, value, ...(emphasis ? { emphasis } : {}) }] : [];
  const details = [
    ...row({ en: "Invoice", id: "Invoice" }, p.number),
    ...row({ en: "Description", id: "Tagihan" }, p.title),
    ...row({ en: "Project", id: "Project" }, project),
    ...row({ en: "Due date", id: "Jatuh tempo" }, date),
    ...(status
      ? row({ en: "Status", id: "Status" }, status[locale], overdue ? "alert" : undefined)
      : []),
    ...row({ en: "Amount due", id: "Sisa tagihan" }, p.amount, "strong"),
  ];

  const subject: Copy = {
    en: `${sender}: ${title.en}${p.number ? ` ${p.number}` : ""}`,
    id: `${sender}: ${title.id}${p.number ? ` ${p.number}` : ""}`,
  };
  return build(
    subject,
    {
      preheader: {
        en: [p.number, p.amount, date && `due ${date}`].filter(Boolean).join(", "),
        id: [p.number, p.amount, date && `jatuh tempo ${date}`].filter(Boolean).join(", "),
      },
      title,
      body: { en: [lines.en], id: [lines.id] },
      details,
      buttons: [
        {
          label: toClient
            ? { en: "View invoice", id: "Lihat invoice" }
            : { en: "Open billing", id: "Buka tagihan" },
          url: href ? `${base}/${locale}${href}` : base,
        },
      ],
      ...(toClient
        ? {
            footnote: {
              en: "Already paid? Tell us, and we will record it.",
              id: "Sudah membayar? Kabari kami, nanti kami catat.",
            },
          }
        : {}),
    },
    locale,
    brand,
  );
}

/** Notification mail: the event title, its details, and a link into the app in the same language. */
export function notificationEmailMessage(
  type: string,
  params: Record<string, string>,
  href: string | null,
  locale: Locale,
  brand: EmailBrand | null = null,
  now: Date = new Date(),
): Rendered {
  const invoice = invoiceReminderEmail(type, params, href, locale, brand, now);
  if (invoice) return invoice;
  const title = EVENT_TITLES[type] ?? FALLBACK_TITLE;
  const sender = brand?.name ?? "Saqina Dev";
  const base = siteBase();
  // Params are free-form values from the event (project, title, amount): shown as rows.
  const details = Object.values(params)
    .filter(Boolean)
    .map((value) => ({ label: "", value }));
  return build(
    { en: `${sender}: ${title.en}`, id: `${sender}: ${title.id}` },
    {
      preheader: title,
      title,
      body: {
        en: ["There is an update on your project. Open Saqina Dev to see the details."],
        id: ["Ada pembaruan pada project Anda. Buka Saqina Dev untuk melihat detailnya."],
      },
      details,
      buttons: [
        {
          label: { en: "Open Saqina Dev", id: "Buka Saqina Dev" },
          url: href ? `${base}/${locale}${href}` : base,
        },
      ],
    },
    locale,
    brand,
  );
}

export function inquiryEmailMessage(name: string, slug: string | null, locale: Locale): Rendered {
  const base = siteBase();
  return build(
    { en: "New service inquiry", id: "Pertanyaan layanan baru" },
    {
      preheader: {
        en: `${name} sent a service inquiry.`,
        id: `${name} mengirim pertanyaan layanan.`,
      },
      title: { en: "New service inquiry", id: "Pertanyaan layanan baru" },
      body: {
        en: ["Someone sent an inquiry through the services page. Reply from the inbox."],
        id: ["Seseorang mengirim pertanyaan lewat halaman layanan. Balas dari inbox."],
      },
      details: [
        { label: { en: "From", id: "Dari" }, value: name },
        ...(slug ? [{ label: { en: "Service", id: "Layanan" }, value: slug }] : []),
      ],
      buttons: [
        {
          label: { en: "Open inbox", id: "Buka inbox" },
          url: `${base}/${locale}/dashboard/services/inquiries`,
        },
      ],
    },
    locale,
  );
}
