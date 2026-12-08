import "server-only";
import { and, count, eq, inArray, notExists, sql } from "drizzle-orm";
import * as z from "zod";
import { recordActivity } from "@/lib/activity/service";
import { recordAudit } from "@/lib/audit/service";
import type { Actor } from "@/lib/auth/actor";
import { loadProjectAccess } from "@/lib/auth/permissions";
import { todayIso } from "@/lib/billing/rules";
import { db } from "@/lib/db/client";
import { activities, documentSignatures, documents, invoices } from "@/lib/db/schema";
import { SIGNABLE_KINDS } from "@/lib/documents/reference";
import { AppError } from "@/lib/errors";
import { formatMoney } from "@/lib/money";
import { clientRecipients, deliver, notifyTx } from "@/lib/notifications/service";
import { parse } from "@/lib/validation";

const input = z.object({
  entityType: z.enum(["invoice", "document"]),
  entityId: z.uuid(),
  /** The person saw "already sent N times" and chose to send again. */
  confirmResend: z.boolean().optional(),
});

/** How many manual reminders were sent for each of these items (one query, no loop). */
export async function manualReminderCounts(
  projectId: string,
  entityType: "invoice" | "document",
  entityIds: string[],
  executor: Pick<typeof db, "select"> = db,
): Promise<Map<string, number>> {
  if (entityIds.length === 0) return new Map();
  const rows = await executor
    .select({ id: activities.entityId, n: count() })
    .from(activities)
    .where(
      and(
        eq(activities.projectId, projectId),
        eq(activities.type, "reminder.sent"),
        eq(activities.entityType, entityType),
        inArray(activities.entityId, entityIds),
        sql`${activities.metadata}->>'manual' = 'true'`,
      ),
    )
    .groupBy(activities.entityId);
  return new Map(rows.flatMap((r) => (r.id ? [[r.id, r.n] as [string, number]] : [])));
}

/**
 * A reminder the team sends now (from a button or an approved Saqina proposal). At most one per
 * item per day, only about something that is still open, and a repeat needs `confirmResend`.
 */
export async function sendClientReminder(actor: Actor, slug: string, raw: unknown) {
  const { entityType, entityId, confirmResend } = parse(input, raw);
  const pending = await db.transaction(async (tx) => {
    const { project } = await loadProjectAccess(actor, { slug }, "project:update", tx);
    let params: Record<string, string>;
    let path: string;
    if (entityType === "invoice") {
      const [i] = await tx
        .select()
        .from(invoices)
        .where(
          and(
            eq(invoices.id, entityId),
            eq(invoices.projectId, project.id),
            inArray(invoices.status, ["issued", "sent", "partially_paid"]),
          ),
        );
      if (!i) throw new AppError("NOT_FOUND");
      params = {
        number: i.number ?? "",
        title: i.title,
        amount: formatMoney(i.total - i.amountPaid, i.currency),
        due: i.dueDate ?? "",
        project: project.name,
      };
      path = `/invoices/${i.id}`;
    } else {
      const [d] = await tx
        .select()
        .from(documents)
        .where(
          and(
            eq(documents.id, entityId),
            eq(documents.projectId, project.id),
            eq(documents.status, "approved"),
            eq(documents.clientVisible, true),
            inArray(documents.type, [...SIGNABLE_KINDS]),
            notExists(
              tx
                .select({ id: documentSignatures.id })
                .from(documentSignatures)
                .where(
                  and(
                    eq(documentSignatures.documentId, documents.id),
                    eq(documentSignatures.party, "client"),
                  ),
                ),
            ),
          ),
        );
      if (!d) throw new AppError("NOT_FOUND");
      params = { title: d.title, project: project.name };
      path = `/documents/${d.slug}`;
    }
    // A second send is a choice, not an accident: the screen asks first and says so here too.
    const before = (await manualReminderCounts(project.id, entityType, [entityId], tx)).get(
      entityId,
    );
    if (before && !confirmResend)
      throw new AppError("CONFLICT", "Already reminded before", {
        confirm: "billing.confirmResend",
      });
    const recipients = await clientRecipients(tx, project.id);
    if (recipients.length === 0)
      throw new AppError("CONFLICT", "No client portal users", {
        portal: "billing.noRecipients",
      });
    const out = await notifyTx(tx, {
      userIds: recipients,
      projectId: project.id,
      type: `client.reminder.${entityType}`,
      params,
      href: `/portal/projects/${project.slug}${path}`,
      dedupKey: `manual:${entityId}:${todayIso()}`,
      email: true,
    });
    if (out.ids.length === 0)
      throw new AppError("CONFLICT", "Already reminded today", {
        entity: "billing.remindedToday",
      });
    await recordActivity(tx, {
      projectId: project.id,
      actorId: actor.id,
      type: "reminder.sent",
      entityType,
      entityId,
      metadata: { manual: true, recipients: out.ids.length, nth: (before ?? 0) + 1 },
    });
    return out;
  });
  await deliver(pending);
  return { recipients: pending.ids.length };
}

/** The same reminder, found by the document's slug inside the project (what the screen knows). */
export async function remindDocumentSignature(actor: Actor, slug: string, docSlug: string) {
  const { project } = await loadProjectAccess(actor, { slug }, "project:update");
  const [doc] = await db
    .select({ id: documents.id })
    .from(documents)
    .where(and(eq(documents.projectId, project.id), eq(documents.slug, docSlug)));
  if (!doc) throw new AppError("NOT_FOUND");
  return sendClientReminder(actor, slug, { entityType: "document", entityId: doc.id });
}

/**
 * Switches the automatic reminders of one invoice on or off. The rules (when, who) stay the
 * organization's; this only says whether this invoice takes part. Audited.
 */
export async function setInvoiceReminders(
  actor: Actor,
  slug: string,
  invoiceId: string,
  raw: unknown,
) {
  const { enabled } = parse(z.object({ enabled: z.boolean() }), raw);
  if (!z.uuid().safeParse(invoiceId).success) throw new AppError("NOT_FOUND");
  await db.transaction(async (tx) => {
    const { project } = await loadProjectAccess(actor, { slug }, "billing:write", tx);
    const [row] = await tx
      .update(invoices)
      .set({ remindersEnabled: enabled })
      .where(and(eq(invoices.id, invoiceId), eq(invoices.projectId, project.id)))
      .returning({ id: invoices.id, number: invoices.number });
    if (!row) throw new AppError("NOT_FOUND");
    await recordAudit(tx, {
      actorId: actor.id,
      scope: "project",
      projectId: project.id,
      type: "invoice.reminders_toggled",
      entityType: "invoice",
      entityId: row.id,
      metadata: { number: row.number, enabled },
    });
  });
  return { enabled };
}
