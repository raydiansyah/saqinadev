import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { loadMoreUserActivityAction } from "@/app/[locale]/(app)/activity-actions";
import { EmptyState, PageHeading } from "@/components/app/states";
import { ActivityFeed } from "@/components/project/activity-feed";
import { buildActivityRows } from "@/lib/activity/rows";
import { formatActivityCursor, listRecentActivityForUser } from "@/lib/activity/service";
import { requireActorPage } from "@/lib/auth/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("app.activity");
  return { title: t("metaTitle"), robots: { index: false } };
}

export default async function DashboardActivityPage() {
  const actor = await requireActorPage("/dashboard/activity");
  const { items, next } = await listRecentActivityForUser(actor.id);
  const t = await getTranslations("app.activity");
  return (
    <>
      <PageHeading title={t("title")} />
      {items.length > 0 ? (
        <ActivityFeed
          initial={{
            rows: await buildActivityRows(items, actor.name, true),
            next: next ? formatActivityCursor(next) : null,
          }}
          loadMore={loadMoreUserActivityAction}
        />
      ) : (
        <EmptyState title={t("title")} body={t("empty")} />
      )}
    </>
  );
}
