"use server";

import { runAction } from "@/lib/actions";
import { buildActivityRows } from "@/lib/activity/rows";
import {
  formatActivityCursor,
  listActivity,
  listRecentActivityForUser,
  parseActivityCursor,
} from "@/lib/activity/service";
import { requireActor, requireProjectAccess } from "@/lib/auth/server";
import { AppError } from "@/lib/errors";

/** Next page of the activity across every project the signed-in user belongs to. */
export async function loadMoreUserActivityAction(cursor: string) {
  return runAction("activity.more.user", {}, async () => {
    const actor = await requireActor();
    const before = parseActivityCursor(cursor);
    if (!before) throw new AppError("VALIDATION_ERROR", "Invalid cursor");
    const { items, next } = await listRecentActivityForUser(actor.id, { before });
    return {
      rows: await buildActivityRows(items, actor.name, true),
      next: next ? formatActivityCursor(next) : null,
    };
  });
}

/** Next page of one project's activity; the same access check as the page. */
export async function loadMoreProjectActivityAction(slug: string, cursor: string) {
  return runAction("activity.more.project", { slug }, async () => {
    const { project, actor } = await requireProjectAccess(slug);
    const before = parseActivityCursor(cursor);
    if (!before) throw new AppError("VALIDATION_ERROR", "Invalid cursor");
    const { items, next } = await listActivity(project.id, { before });
    return {
      rows: await buildActivityRows(items, actor.name),
      next: next ? formatActivityCursor(next) : null,
    };
  });
}
