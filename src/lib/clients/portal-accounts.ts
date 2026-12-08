import "server-only";
import { and, eq, ne } from "drizzle-orm";
import * as z from "zod";
import { recordAudit } from "@/lib/audit/service";
import type { Actor } from "@/lib/auth/actor";
import { auth } from "@/lib/auth/config";
import { storedLocale } from "@/lib/auth/user-locale";
import { db, type Executor } from "@/lib/db/client";
import { clientUsers, sessions, users } from "@/lib/db/schema";
import { AppError } from "@/lib/errors";
import { requirePlatformOwner } from "@/lib/platform/roles";
import { parse } from "@/lib/validation";
import { loadClient } from "./service";

/**
 * Account care for the people who use a client's portal, done by the platform owner: fix a name
 * or email, send a password reset, sign someone out everywhere. Two gates: the platform owner
 * role, and a client that belongs to the owner's own organization. Every change is audited,
 * without the email or any secret in the record.
 */

const accountInput = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254),
});

async function gate(actor: Actor, clientId: string, userId: string) {
  await requirePlatformOwner(actor);
  const { client } = await loadClient(actor, clientId, true);
  const [member] = await db
    .select({ id: users.id, name: users.name, email: users.email })
    .from(clientUsers)
    .innerJoin(users, eq(users.id, clientUsers.userId))
    .where(and(eq(clientUsers.clientId, client.id), eq(clientUsers.userId, userId)))
    .limit(1);
  if (!member) throw new AppError("NOT_FOUND");
  return { client, member };
}

const audit = (
  tx: Executor,
  actor: Actor,
  clientId: string,
  type: string,
  userId: string,
  extra = {},
) =>
  recordAudit(tx, {
    actorId: actor.id,
    scope: "organization",
    type,
    entityType: "client",
    entityId: clientId,
    metadata: { userId, ...extra },
  });

/** Changes the name and email. Sessions end, so the old email cannot keep a login open. */
export async function updatePortalAccount(
  actor: Actor,
  clientId: string,
  userId: string,
  raw: unknown,
) {
  const data = parse(accountInput, raw);
  const email = data.email.toLowerCase();
  const { client, member } = await gate(actor, clientId, userId);
  const emailChanged = email !== member.email.toLowerCase();
  const nameChanged = data.name !== member.name;
  if (!emailChanged && !nameChanged) return { changed: false };

  await db.transaction(async (tx) => {
    if (emailChanged) {
      const [taken] = await tx
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.email, email), ne(users.id, userId)))
        .limit(1);
      if (taken) throw new AppError("CONFLICT", "Email is taken", { email: "emailTaken" });
    }
    await tx
      .update(users)
      .set({ name: data.name, ...(emailChanged ? { email } : {}) })
      .where(eq(users.id, userId));
    if (emailChanged) await tx.delete(sessions).where(eq(sessions.userId, userId));
    await audit(tx, actor, client.id, "client.portal_user_updated", userId, {
      emailChanged,
      nameChanged,
    });
  });
  return { changed: true };
}

/** Emails the person a password reset link, the same one "Forgot password" sends. */
export async function sendPortalPasswordReset(actor: Actor, clientId: string, userId: string) {
  const { client, member } = await gate(actor, clientId, userId);
  const locale = await storedLocale(userId);
  await auth.api.requestPasswordReset({
    body: { email: member.email, redirectTo: `/${locale}/reset-password` },
  });
  await audit(db, actor, client.id, "client.portal_user_reset_sent", userId);
}

/** Ends every session of the person, on every device. */
export async function signOutPortalUser(actor: Actor, clientId: string, userId: string) {
  const { client } = await gate(actor, clientId, userId);
  await db.transaction(async (tx) => {
    await tx.delete(sessions).where(eq(sessions.userId, userId));
    await audit(tx, actor, client.id, "client.portal_user_signed_out", userId);
  });
}
