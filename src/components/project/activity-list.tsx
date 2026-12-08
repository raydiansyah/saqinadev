import { buildActivityRows } from "@/lib/activity/rows";
import type { ActivityView } from "@/lib/activity/service";
import { cn } from "@/lib/utils";

type Item = ActivityView & { projectName?: string };

/** The latest few events as a plain list, for the project overview. */
export async function ActivityList({
  items,
  viewerName,
  showProject = false,
  className,
}: {
  items: Item[];
  viewerName: string;
  showProject?: boolean;
  className?: string;
}) {
  const rows = await buildActivityRows(items, viewerName, showProject);
  return (
    <ol className={cn("space-y-3", className)}>
      {rows.map((row) => (
        <li key={row.id} className="flex gap-3 text-sm">
          <span
            aria-hidden="true"
            className="mt-2 size-1.5 shrink-0 rounded-full bg-border-strong"
          />
          <div className="min-w-0">
            <p className="text-pretty">{row.text}</p>
            <p className="mt-0.5 text-xs text-subtle-foreground">
              {row.detail ? `${row.detail} · ` : ""}
              <time dateTime={row.iso}>{row.when}</time>
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
