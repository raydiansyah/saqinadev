import type { Locale } from "@/i18n/locales";
import { WHITE_LABEL_MAY, WHITE_LABEL_NEVER } from "./policy";

/**
 * The white-label agreement as a template: the text is fixed, the customer's own data fills the
 * variables. Whether white label opens is decided by the platform owner by hand (a paid plan or a
 * signed agreement); this only writes the paper that goes with that decision. Anything the
 * customer's record does not have stays a visible [PLACEHOLDER], never a guess. A draft for the
 * company's lawyer, not legal advice. Pure.
 */

export interface WhiteLabelVars {
  /** The customer's legal name, brand name or workspace name, in that order of preference. */
  customerName: string | null;
  taxNumber: string | null;
  address: string | null;
  contactName: string | null;
  contactEmail: string | null;
  /** The name the customer's clients will see. */
  brandName: string | null;
  basis: "paid_plan" | "agreement" | null;
  /** Plan code or agreement reference. */
  reference: string | null;
  /** YYYY-MM-DD, or null for no end date. */
  validUntil: string | null;
  /** YYYY-MM-DD of the day it is written. */
  date: string;
}

const PROVIDER = "Abati Technology (Saqina Dev)";

const ph = (value: string | null | undefined, label: string) =>
  value?.trim() ? value.trim() : `[${label}]`;

const COPY = {
  en: {
    title: "White label agreement",
    draft: "Draft for review by the company's lawyer. This is not legal advice.",
    ref: "Reference",
    date: "Date",
    parties: "Parties",
    provider: "Provider",
    customer: "Customer",
    taxNumber: "Tax number",
    address: "Address",
    contact: "Contact",
    scope: "What is licensed",
    scopeIntro:
      "The Provider lets the Customer present the client portal of the Saqina service under the Customer's own brand, for the Customer's own clients only. The Customer may set:",
    may: {
      name: "the portal name",
      logo: "the logo",
      accent_colour: "the accent colour",
      email_sender: "the sender name of emails to its clients",
      issuer_details:
        "the issuer details on invoices, receipts and agreements (legal name, tax number, address)",
    } as Record<string, string>,
    brandLine: "Name shown to the Customer's clients",
    basis: "Basis",
    basisPlan: "A paid plan whose terms include white label",
    basisAgreement: "This agreement, signed by both parties",
    term: "Term",
    until: "Valid until",
    noEnd: "No end date; it runs until it is ended as set out below.",
    never: "What is never hidden or changed",
    neverList: {
      sign_in_and_security: "the sign-in and security screens work the same way",
      privacy_and_terms_links: "the privacy and terms links stay",
      no_impersonation: "the Customer does not present itself as another company",
      ai_marker: "text produced by an AI stays marked as such",
      abuse_contact: "an abuse and security contact stays reachable",
      team_area: "the team area always shows Saqina, not the Customer's brand",
    } as Record<string, string>,
    lock: "When it closes",
    lockBody:
      "White label closes when the plan or this agreement ends or is breached, when the Provider revokes it, or the day after the end date. Closing deletes nothing: the portal shows the default Saqina brand again, and documents already issued keep the issuer details they were issued with.",
    data: "Data and responsibility",
    dataBody:
      "The Customer is responsible for its clients' data and for what it sends them. The Provider processes that data only to run the service. The Customer is the issuer of its invoices, receipts and agreements; the Provider is never named as the seller.",
    fees: "Fees",
    feesBody: "[FEES OR PLAN PRICE]",
    law: "Governing law",
    lawBody: "[GOVERNING LAW AND PLACE OF DISPUTES]",
    sign: "Signatures",
    signFor: "For",
    name: "Name",
    position: "Position",
    signature: "Signature",
    signDate: "Date",
  },
  id: {
    title: "Perjanjian white label",
    draft: "Draf untuk ditinjau pengacara perusahaan. Ini bukan nasihat hukum.",
    ref: "Referensi",
    date: "Tanggal",
    parties: "Para pihak",
    provider: "Penyedia",
    customer: "Pelanggan",
    taxNumber: "NPWP",
    address: "Alamat",
    contact: "Kontak",
    scope: "Yang dilisensikan",
    scopeIntro:
      "Penyedia mengizinkan Pelanggan menampilkan portal klien layanan Saqina dengan merek Pelanggan sendiri, hanya untuk klien Pelanggan. Pelanggan boleh mengatur:",
    may: {
      name: "nama portal",
      logo: "logo",
      accent_colour: "warna aksen",
      email_sender: "nama pengirim email ke klien",
      issuer_details:
        "data penerbit pada invoice, kwitansi, dan perjanjian (nama hukum, NPWP, alamat)",
    } as Record<string, string>,
    brandLine: "Nama yang dilihat klien Pelanggan",
    basis: "Dasar",
    basisPlan: "Paket berbayar yang ketentuannya mencakup white label",
    basisAgreement: "Perjanjian ini, ditandatangani kedua pihak",
    term: "Jangka waktu",
    until: "Berlaku sampai",
    noEnd: "Tanpa tanggal berakhir; berjalan sampai diakhiri sesuai ketentuan di bawah.",
    never: "Yang tidak pernah disembunyikan atau diubah",
    neverList: {
      sign_in_and_security: "layar masuk dan keamanan bekerja sama seperti biasa",
      privacy_and_terms_links: "tautan privasi dan syarat tetap ada",
      no_impersonation: "Pelanggan tidak mengaku sebagai perusahaan lain",
      ai_marker: "teks buatan AI tetap diberi tanda",
      abuse_contact: "kontak penyalahgunaan dan keamanan tetap bisa dihubungi",
      team_area: "area tim selalu menampilkan Saqina, bukan merek Pelanggan",
    } as Record<string, string>,
    lock: "Kapan ditutup",
    lockBody:
      "White label ditutup saat paket atau perjanjian ini berakhir atau dilanggar, saat Penyedia mencabutnya, atau sehari setelah tanggal berakhir. Penutupan tidak menghapus apa pun: portal kembali menampilkan merek Saqina bawaan, dan dokumen yang sudah terbit tetap memuat data penerbit saat diterbitkan.",
    data: "Data dan tanggung jawab",
    dataBody:
      "Pelanggan bertanggung jawab atas data kliennya dan apa yang dikirim ke klien. Penyedia memproses data itu hanya untuk menjalankan layanan. Pelanggan adalah penerbit invoice, kwitansi, dan perjanjiannya; Penyedia tidak pernah disebut sebagai penjual.",
    fees: "Biaya",
    feesBody: "[BIAYA ATAU HARGA PAKET]",
    law: "Hukum yang berlaku",
    lawBody: "[HUKUM YANG BERLAKU DAN TEMPAT SENGKETA]",
    sign: "Tanda tangan",
    signFor: "Untuk",
    name: "Nama",
    position: "Jabatan",
    signature: "Tanda tangan",
    signDate: "Tanggal",
  },
} as const;

const dateLong = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));

/** The agreement as Markdown, in the language asked for. */
export function renderWhiteLabelTemplate(locale: Locale, v: WhiteLabelVars): string {
  const c = COPY[locale];
  const customer = ph(v.customerName, locale === "id" ? "NAMA PELANGGAN" : "CUSTOMER NAME");
  const basis =
    v.basis === "paid_plan" ? c.basisPlan : v.basis === "agreement" ? c.basisAgreement : null;
  const may = WHITE_LABEL_MAY.map((k) => `- ${c.may[k]}`).join("\n");
  const never = WHITE_LABEL_NEVER.map((k) => `- ${c.neverList[k]}`).join("\n");
  return [
    `# ${c.title}`,
    `*${c.draft}*`,
    `**${c.ref}:** ${ph(v.reference, locale === "id" ? "NOMOR REFERENSI" : "REFERENCE NUMBER")}  \n**${c.date}:** ${dateLong(v.date, locale)}`,
    `## 1. ${c.parties}`,
    [
      `**${c.provider}:** ${PROVIDER}`,
      `**${c.customer}:** ${customer}`,
      `**${c.taxNumber}:** ${ph(v.taxNumber, c.taxNumber.toUpperCase())}`,
      `**${c.address}:** ${ph(v.address, c.address.toUpperCase())}`,
      `**${c.contact}:** ${ph(v.contactName, locale === "id" ? "NAMA KONTAK" : "CONTACT NAME")}, ${ph(v.contactEmail, "EMAIL")}`,
    ].join("  \n"),
    `## 2. ${c.scope}`,
    `${c.scopeIntro}\n\n${may}`,
    `**${c.brandLine}:** ${ph(v.brandName, locale === "id" ? "NAMA MEREK" : "BRAND NAME")}`,
    `## 3. ${c.basis}`,
    basis ?? `[${locale === "id" ? "PAKET BERBAYAR ATAU PERJANJIAN" : "PAID PLAN OR AGREEMENT"}]`,
    `## 4. ${c.term}`,
    v.validUntil ? `${c.until}: ${dateLong(v.validUntil, locale)}.` : c.noEnd,
    `## 5. ${c.never}`,
    never,
    `## 6. ${c.lock}`,
    c.lockBody,
    `## 7. ${c.data}`,
    c.dataBody,
    `## 8. ${c.fees}`,
    c.feesBody,
    `## 9. ${c.law}`,
    c.lawBody,
    `## ${c.sign}`,
    [
      `**${c.signFor} ${PROVIDER}**  \n${c.name}: ______________________  \n${c.position}: ______________________  \n${c.signature}: ______________________  \n${c.signDate}: ______________________`,
      `**${c.signFor} ${customer}**  \n${c.name}: ______________________  \n${c.position}: ______________________  \n${c.signature}: ______________________  \n${c.signDate}: ______________________`,
    ].join("\n\n"),
  ].join("\n\n");
}
