"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import type { ActivityRow } from "@/lib/activity/rows";
import type { ActionResult } from "@/lib/errors";
import { cn } from "@/lib/utils";

type Page = { rows: ActivityRow[]; next: string | null };

/** A day with more events than this folds the older ones behind "Show more". */
const DAY_PREVIEW = 6;

/**
 * Activity grouped by day. A busy day shows its newest events first and folds the rest, and
 * "Load more" fetches the next page without leaving the screen.
 */
export function ActivityFeed({
  initial,
  loadMore,
  className,
}: {
  initial: Page;
  loadMore: (cursor: string) => Promise<ActionResult<Page>>;
  className?: string;
}) {
  const t = useTranslations("activity");
  const [rows, setRows] = useState(initial.rows);
  const [next, setNext] = useState(initial.next);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();

  const days: { key: string; label: string; rows: ActivityRow[] }[] = [];
  for (const row of rows) {
    const last = days.at(-1);
    if (last && last.key === row.dayKey) last.rows.push(row);
    else days.push({ key: row.dayKey, label: row.dayLabel, rows: [row] });
  }

  const more = () => {
    if (!next) return;
    setFailed(false);
    start(async () => {
      const result = await loadMore(next);
      if (!result.ok) return setFailed(true);
      const seen = new Set(rows.map((r) => r.id));
      setRows([...rows, ...result.data.rows.filter((r) => !seen.has(r.id))]);
      setNext(result.data.next);
    });
  };

  const toggle = (key: string) =>
    setOpen((prev) => {
      const copy = new Set(prev);
      if (!copy.delete(key)) copy.add(key);
      return copy;
    });

  return (
    <div className={className}>
      <div className="space-y-8">
        {days.map((day) => {
          const folds = day.rows.length > DAY_PREVIEW + 1;
          const expanded = open.has(day.key);
          const shown = folds && !expanded ? day.rows.slice(0, DAY_PREVIEW) : day.rows;
          return (
            <section key={day.key} aria-label={day.label}>
              <h2 className="flex items-baseline gap-2 border-b border-border pb-2 text-sm font-medium">
                {day.label}
                <span className="font-mono text-xs font-normal text-subtle-foreground">
                  {day.rows.length}
                </span>
              </h2>
              <ol className="mt-3 space-y-3">
                {shown.map((row) => (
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
              {folds ? (
                <button
                  type="button"
                  onClick={() => toggle(day.key)}
                  aria-expanded={expanded}
                  className="mt-2 inline-flex min-h-11 cursor-pointer items-center text-sm text-primary"
                >
                  {expanded
                    ? t("showLess")
                    : t("showMore", { count: day.rows.length - DAY_PREVIEW })}
                </button>
              ) : null}
            </section>
          );
        })}
      </div>
      <div className={cn("mt-8 flex flex-wrap items-center gap-3", !next && !failed && "hidden")}>
        {next ? (
          <button
            type="button"
            onClick={more}
            disabled={pending}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-border-strong px-4 text-sm hover:bg-surface-raised disabled:cursor-wait disabled:opacity-60"
          >
            {pending ? t("loading") : t("loadMore")}
          </button>
        ) : null}
        <p role="status" className="text-sm text-error">
          {failed ? t("loadError") : ""}
        </p>
      </div>
      {!next ? <p className="mt-8 text-center text-xs text-subtle-foreground">{t("end")}</p> : null}
    </div>
  );
}
