import "server-only";
import { eq } from "drizzle-orm";
import { formatDay } from "@/components/billing/format";
import { db } from "@/lib/db/client";
import { clients } from "@/lib/db/schema";
import { siteBase } from "@/lib/email/layout";
import { toLocale } from "@/lib/email/templates";
import { formatMoney } from "@/lib/money";
import { invoiceReminderText, waLink } from "@/lib/whatsapp";
import { loadIssuer } from "@/lib/white-label/brand";

interface ProjectFacts {
  slug: string;
  name: string;
  locale: string;
  organizationId: string;
  clientId: string | null;
}

interface OpenInvoice {
  id: string;
  number: string | null;
  currency: Parameters<typeof formatMoney>[1];
  dueDate: string | null;
  total: number;
  amountPaid: number;
  status: string;
}

/**
 * The manual WhatsApp reminder of each open invoice: a `wa.me` link to the client's phone number
 * with the message written. Nothing is sent from here and nothing is stored. An invoice is left
 * out (the screen then says why) when the project has no client or the number cannot be placed.
 */
export async function invoiceWhatsappLinks(
  project: ProjectFacts,
  invoices: OpenInvoice[],
): Promise<{ links: Map<string, string>; hasPhone: boolean }> {
  const links = new Map<string, string>();
  if (!project.clientId || invoices.length === 0) return { links, hasPhone: false };
  const [client] = await db
    .select({ name: clients.name, phone: clients.phone })
    .from(clients)
    .where(eq(clients.id, project.clientId));
  if (!client || !waLink(client.phone, "x")) return { links, hasPhone: false };
  const locale = toLocale(project.locale);
  const sender = (await loadIssuer(project.organizationId)).name;
  for (const i of invoices) {
    const text = invoiceReminderText(locale, {
      sender,
      client: client.name,
      number: i.number ?? "",
      amount: formatMoney(i.total - i.amountPaid, i.currency, locale),
      due: i.dueDate ? formatDay(i.dueDate, locale) : "",
      project: project.name,
      link: `${siteBase()}/${locale}/portal/projects/${project.slug}/invoices/${i.id}`,
      overdue: i.status === "overdue",
    });
    const url = waLink(client.phone, text);
    if (url) links.set(i.id, url);
  }
  return { links, hasPhone: true };
}
