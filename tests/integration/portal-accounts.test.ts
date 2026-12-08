import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import type { Actor } from "@/lib/auth/actor";
import { acceptInvitation, createInvitation } from "@/lib/clients/invitations";
import {
  sendPortalPasswordReset,
  signOutPortalUser,
  updatePortalAccount,
} from "@/lib/clients/portal-accounts";
import { createClient, setProjectClient } from "@/lib/clients/service";
import { db } from "@/lib/db/client";
import { auditEvents, sessions, users } from "@/lib/db/schema";
import { AppError } from "@/lib/errors";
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
let clientId: string;

beforeEach(async () => {
  await resetDatabase();
  owner = await createUser("Owner");
  client = await createUser("Budi", "budi@abc.test");
  stranger = await createUser("Stranger");
  const slug = await project(owner, "Website redesign");
  const c = await createClient(owner, { name: "PT ABC", email: "kontak@abc.test" });
  clientId = c.id;
  await setProjectClient(owner, slug, { clientId, portalEnabled: true, currency: "IDR" });
  const { url } = await createInvitation(owner, clientId, { email: "budi@abc.test" });
  await acceptInvitation(client, url.split("/invite/")[1]);
});

const makePlatformOwner = (actor: Actor) =>
  db.update(users).set({ platformRole: "owner" }).where(eq(users.id, actor.id));

describe("account care for portal users", () => {
  it("is for the platform owner only: an organization owner is refused", async () => {
    const input = { name: "Budi S", email: "budi@abc.test" };
    expect(await code(updatePortalAccount(owner, clientId, client.id, input))).toBe(
      "AUTHORIZATION_ERROR",
    );
    expect(await code(sendPortalPasswordReset(owner, clientId, client.id))).toBe(
      "AUTHORIZATION_ERROR",
    );
    expect(await code(signOutPortalUser(owner, clientId, client.id))).toBe("AUTHORIZATION_ERROR");
    const [row] = await db.select().from(users).where(eq(users.id, client.id));
    expect(row.name).toBe("Budi");
  });

  it("changes the name and email, ends the sessions and writes an audit event without the email", async () => {
    await makePlatformOwner(owner);
    await db.insert(sessions).values({
      id: "s1",
      token: "t1",
      userId: client.id,
      expiresAt: new Date(Date.now() + 3_600_000),
    });
    const result = await updatePortalAccount(owner, clientId, client.id, {
      name: "  Budi Santoso ",
      email: "Budi.New@ABC.test",
    });
    expect(result).toEqual({ changed: true });
    const [row] = await db.select().from(users).where(eq(users.id, client.id));
    expect(row).toMatchObject({ name: "Budi Santoso", email: "budi.new@abc.test" });
    expect(await db.select().from(sessions).where(eq(sessions.userId, client.id))).toHaveLength(0);
    const audit = await db.select().from(auditEvents).where(eq(auditEvents.entityId, clientId));
    const event = audit.find((a) => a.type === "client.portal_user_updated");
    expect(event?.metadata).toMatchObject({ emailChanged: true, nameChanged: true });
    expect(JSON.stringify(event?.metadata)).not.toContain("abc.test");
  });

  it("keeps the sessions when only the name changes, and does nothing when nothing changes", async () => {
    await makePlatformOwner(owner);
    await db.insert(sessions).values({
      id: "s2",
      token: "t2",
      userId: client.id,
      expiresAt: new Date(Date.now() + 3_600_000),
    });
    await updatePortalAccount(owner, clientId, client.id, {
      name: "Budi S",
      email: "budi@abc.test",
    });
    expect(await db.select().from(sessions).where(eq(sessions.userId, client.id))).toHaveLength(1);
    expect(
      await updatePortalAccount(owner, clientId, client.id, {
        name: "Budi S",
        email: "budi@abc.test",
      }),
    ).toEqual({ changed: false });
  });

  it("refuses an email another account uses, and bad input", async () => {
    await makePlatformOwner(owner);
    const taken = await code(
      updatePortalAccount(owner, clientId, client.id, { name: "Budi", email: stranger.email }),
    );
    expect(taken).toBe("CONFLICT");
    expect(
      await code(updatePortalAccount(owner, clientId, client.id, { name: "", email: "x" })),
    ).toBe("VALIDATION_ERROR");
  });

  it("only reaches people of this client in the owner's own organization", async () => {
    await makePlatformOwner(owner);
    await makePlatformOwner(stranger);
    // Not a portal user of this client.
    expect(
      await code(
        updatePortalAccount(owner, clientId, stranger.id, { name: "X", email: "x@abc.test" }),
      ),
    ).toBe("NOT_FOUND");
    // A platform owner of another organization cannot reach this client at all.
    expect(
      await code(
        updatePortalAccount(stranger, clientId, client.id, { name: "X", email: "x@abc.test" }),
      ),
    ).toBe("NOT_FOUND");
  });

  it("signs a person out on every device", async () => {
    await makePlatformOwner(owner);
    for (const n of ["a", "b"])
      await db.insert(sessions).values({
        id: `s-${n}`,
        token: `t-${n}`,
        userId: client.id,
        expiresAt: new Date(Date.now() + 3_600_000),
      });
    await signOutPortalUser(owner, clientId, client.id);
    expect(await db.select().from(sessions).where(eq(sessions.userId, client.id))).toHaveLength(0);
  });
});
