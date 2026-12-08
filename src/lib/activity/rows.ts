import "server-only";
import { getLocale, getTranslations } from "next-intl/server";
import { formatLongDate, formatRelative } from "@/lib/format";
import type { ActivityView } from "./service";

/** One event, already turned into plain text, so it can cross to the browser as-is. */
export interface ActivityRow {
  id: string;
  text: string;
  /** Project name and "via assistant" notes, ready to show before the time. */
  detail: string;
  iso: string;
  when: string;
  /** Calendar day in UTC, the grouping key. */
  dayKey: string;
  /** "Today", "Yesterday" or the long date. */
  dayLabel: string;
}

type Item = ActivityView & { projectName?: string };

/** One sentence per meaningful event: who did what, and when. */
export async function buildActivityRows(
  items: Item[],
  viewerName: string,
  showProject = false,
): Promise<ActivityRow[]> {
  const t = await getTranslations("activity");
  // Event sentences take different placeholders per type; pass the full set to each.
  const sentence = t as unknown as ((key: string, values: Record<string, string>) => string) & {
    has(key: string): boolean;
  };
  const locale = await getLocale();
  const now = new Date();
  const dayRelative = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  return items.map((item) => {
    const actor = !item.actorName
      ? t("system")
      : item.actorName === viewerName
        ? t("you")
        : item.actorName;
    const meta = item.metadata;
    // Rows written by features that no longer exist (e.g. agent_failed) get a plain sentence.
    const key = `types.${item.type.replace(".", "_")}`;
    const text = sentence(sentence.has(key) ? key : "unknownEvent", {
      actor,
      title: String(meta.title ?? ""),
      number: String(meta.number ?? "").padStart(3, "0"),
      file: `${String(meta.slug ?? "doc").toUpperCase()}.md`,
      invoice: String(meta.invoice ?? ""),
    });
    // Changes made through chat or an agent say so, so nobody mistakes them for manual edits.
    const via =
      meta.via === "assistant" ? t("viaAssistant") : meta.via === "agent" ? t("viaAgent") : null;
    const dayKey = item.createdAt.toISOString().slice(0, 10);
    const daysAgo = Math.round((Date.parse(`${dayKey}T00:00:00Z`) - today) / 86_400_000);
    return {
      id: item.id,
      text,
      detail: [showProject ? item.projectName : null, via].filter(Boolean).join(" · "),
      iso: item.createdAt.toISOString(),
      when: formatRelative(item.createdAt, locale, now),
      dayKey,
      dayLabel:
        daysAgo === 0 || daysAgo === -1
          ? capitalise(dayRelative.format(daysAgo, "day"), locale)
          : formatLongDate(item.createdAt, locale),
    };
  });
}

const capitalise = (s: string, locale: string) =>
  s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);
