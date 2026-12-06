import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import type { Actor } from "@/lib/auth/actor";
import { loadProjectAccess } from "@/lib/auth/permissions";
import { createInvoice, transitionInvoice } from "@/lib/billing/invoices";
import { recordPayment, voidPayment } from "@/lib/billing/payments";
import { issueMissingReceipts, issueMissingReceiptsForOrg } from "@/lib/billing/receipts";
import { addDays, todayIso } from "@/lib/billing/rules";
import { projectBilling } from "@/lib/billing/summary";
import { listTerms, setPaymentSchedule } from "@/lib/billing/terms";
import { acceptInvitation, createInvitation } from "@/lib/clients/invitations";
import { createClient, setProjectClient } from "@/lib/clients/service";
import { db } from "@/lib/db/client";
import { auditEvents, clients, invoices, receipts } from "@/lib/db/schema";
import { AppError } from "@/lib/errors";
import { setInvoiceReminders } from "@/lib/reminders/manual";
import { runReminders } from "@/lib/reminders/service";
import { invoiceWhatsappLinks } from "@/lib/reminders/whatsapp";
import { createUser, resetDatabase } from "../helpers/db";
import { project } from "../helpers/project";

const code = async (p: Promise<unknown>) => {
  try {
    await p;
    return "OK";
  } catch (e) {
    return e instanceof AppError ? e.code : String(e);
  }
};

let owner: Actor;
let client: Actor;
let stranger: Actor;
let slug: string;
let projectId: string;
let clientId: string;

async function overdueInvoice() {
  await setPaymentSchedule(owner, slug, {
    value: 10_000_000,
    terms: [{ label: "DP", percentBp: 10_000, dueDate: addDays(todayIso(), -10) }],
  });
  const [term] = await listTerms(projectId);
  const { id } = await createInvoice(owner, slug, { termId: term.id });
  await transitionInvoice(owner, slug, id, "issue");
  return id;
}

async function paidInvoice(amount: number, paidAt: string) {
  const invoice = await createInvoice(owner, slug, {
    title: `Work ${paidAt}`,
    items: [{ description: "Work", quantity: 1, unitAmount: amount }],
  });
  await transitionInvoice(owner, slug, invoice.id, "issue");
  return recordPayment(owner, slug, invoice.id, {
    amount,
    paidAt,
    method: "cash",
    reference: "",
  });
}

beforeEach(async () => {
  await resetDatabase();
  owner = await createUser("Owner");
  stranger = await createUser("Stranger");
  slug = await project(owner, "Website redesign");
  projectId = (await loadProjectAccess(owner, { slug }, "project:read")).project.id;
  const c = await createClient(owner, {
    name: "PT ABC",
    company: "ABC Group",
    email: "client@abc.test",
    phone: "0812-3456-7890",
  });
  clientId = c.id;
  await setProjectClient(owner, slug, { clientId, portalEnabled: true, currency: "IDR" });
  const { url } = await createInvitation(owner, clientId, { email: "client@abc.test" });
  client = await createUser("Budi", "client@abc.test");
  await acceptInvitation(client, url.split("/invite/")[1]);
});

describe("automatic reminders, switched per invoice", () => {
  it("are on by default, and an invoice switched off is left out of the run", async () => {
    const id = await overdueInvoice();
    expect(
      (await projectBilling({ id: projectId, currency: "IDR", value: null })).invoices[0],
    ).toMatchObject({
      remindersEnabled: true,
    });

    await setInvoiceReminders(owner, slug, id, { enabled: false });
    expect((await runReminders()).sent).toBe(0);

    await setInvoiceReminders(owner, slug, id, { enabled: true });
    expect((await runReminders()).sent).toBeGreaterThan(0);
    const audit = await db.select().from(auditEvents).where(eq(auditEvents.entityId, id));
    expect(audit.filter((a) => a.type === "invoice.reminders_toggled")).toHaveLength(2);
  });

  it("can be switched only by someone who writes billing, in their own project", async () => {
    const id = await overdueInvoice();
    expect(await code(setInvoiceReminders(stranger, slug, id, { enabled: false }))).not.toBe("OK");
    expect(await code(setInvoiceReminders(client, slug, id, { enabled: false }))).not.toBe("OK");
    expect(await code(setInvoiceReminders(owner, slug, "not-an-id", { enabled: false }))).toBe(
      "NOT_FOUND",
    );
    expect(await code(setInvoiceReminders(owner, slug, id, { enabled: "no" }))).toBe(
      "VALIDATION_ERROR",
    );
    const [row] = await db.select().from(invoices).where(eq(invoices.id, id));
    expect(row.remindersEnabled).toBe(true);
  });
});

describe("the manual WhatsApp reminder (wa.me)", () => {
  const facts = async (id: string) => {
    const { project: p } = await loadProjectAccess(owner, { slug }, "project:read");
    const [i] = await db.select().from(invoices).where(eq(invoices.id, id));
    return { p, open: [{ ...i, status: "overdue" }] };
  };

  it("builds a link to the client's number with the message ready", async () => {
    const id = await overdueInvoice();
    const { p, open } = await facts(id);
    const { links, hasPhone } = await invoiceWhatsappLinks(p, open);
    expect(hasPhone).toBe(true);
    const url = links.get(id) ?? "";
    expect(url.startsWith("https://wa.me/6281234567890?text=")).toBe(true);
    const text = decodeURIComponent(url.split("?text=")[1]);
    expect(text).toContain("PT ABC");
    expect(text).toContain(`/portal/projects/${slug}/invoices/${id}`);
  });

  it("offers no link when the client has no usable number or the project has no client", async () => {
    const id = await overdueInvoice();
    await db.update(clients).set({ phone: "call me maybe" }).where(eq(clients.id, clientId));
    const { p, open } = await facts(id);
    expect(await invoiceWhatsappLinks(p, open)).toMatchObject({ hasPhone: false });
    expect((await invoiceWhatsappLinks({ ...p, clientId: null }, open)).links.size).toBe(0);
  });
});

describe("all missing receipts in one step", () => {
  /** Payments from before receipts existed: the payment is there, the receipt is not. */
  async function withoutReceipts() {
    const first = await paidInvoice(500_000, "2026-08-01");
    const second = await paidInvoice(700_000, "2026-09-01");
    await db.delete(receipts);
    return { first, second };
  }

  it("creates one receipt per payment, oldest payment first, and does it only once", async () => {
    const { first, second } = await withoutReceipts();
    expect(await issueMissingReceipts(owner, slug)).toEqual({ created: 2 });
    const rows = await db.select().from(receipts);
    const number = (paymentId: string) => rows.find((r) => r.paymentId === paymentId)?.number ?? "";
    expect(number(first.id) < number(second.id)).toBe(true);
    expect(await issueMissingReceipts(owner, slug)).toEqual({ created: 0 });
    expect(await db.select().from(receipts)).toHaveLength(2);
  });

  it("gives a voided payment no receipt", async () => {
    const { first } = await withoutReceipts();
    await voidPayment(owner, slug, first.id, { reason: "entered twice" });
    expect(await issueMissingReceipts(owner, slug)).toEqual({ created: 1 });
  });

  it("covers the whole organization, and never another organization or project", async () => {
    await withoutReceipts();
    // A stranger has a workspace of their own: asking there touches nothing of this organization.
    expect(await issueMissingReceiptsForOrg(stranger)).toEqual({ created: 0 });
    expect(await code(issueMissingReceipts(stranger, slug))).not.toBe("OK");
    expect(await db.select().from(receipts)).toHaveLength(0);
    expect(await issueMissingReceiptsForOrg(owner)).toEqual({ created: 2 });
  });
});
