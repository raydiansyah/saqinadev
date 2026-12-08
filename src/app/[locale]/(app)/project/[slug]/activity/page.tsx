import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { loadMoreProjectActivityAction } from "@/app/[locale]/(app)/activity-actions";
import { EmptyState, PageHeading } from "@/components/app/states";
import { ActivityFeed } from "@/components/project/activity-feed";
import { buildActivityRows } from "@/lib/activity/rows";
import { formatActivityCursor, listActivity } from "@/lib/activity/service";
import { projectPageAccess } from "@/lib/projects/page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("activity");
  return { title: t("metaTitle"), robots: { index: false } };
}

export default async function ProjectActivityPage({
  params,
}: PageProps<"/[locale]/project/[slug]/activity">) {
  const { slug } = await params;
  const { project, actor } = await projectPageAccess(slug);
  const { items, next } = await listActivity(project.id);
  const t = await getTranslations("activity");

  return (
    <>
      <PageHeading title={t("title")} description={t("description")} />
      {items.length === 0 ? (
        <EmptyState title={t("title")} body={t("empty")} />
      ) : (
        <ActivityFeed
          initial={{
            rows: await buildActivityRows(items, actor.name),
            next: next ? formatActivityCursor(next) : null,
          }}
          loadMore={loadMoreProjectActivityAction.bind(null, slug)}
        />
      )}
    </>
  );
}
