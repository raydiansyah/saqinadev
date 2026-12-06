import { getTranslations } from "next-intl/server";
import {
  THEME_CATEGORIES,
  THEME_TIER,
  THEME_TIERS,
  type ThemeTier,
  type UiThemeId,
} from "@/content/ui-themes";
import { THEME_COPY } from "@/content/ui-themes-copy";
import type { Locale } from "@/i18n/locales";
import { cn } from "@/lib/utils";
import { ThemePreview } from "./theme-preview";

/** Tier is shown as text, never as colour alone. */
const TIER_STYLE: Record<ThemeTier, string> = {
  recommended: "border-primary text-primary",
  available: "border-border-strong text-foreground",
  concept: "border-border text-muted-foreground",
};

export function TierBadge({ tier, label }: { tier: ThemeTier; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-sm border px-2 py-0.5 font-mono text-xs",
        TIER_STYLE[tier],
      )}
    >
      {label}
    </span>
  );
}

/**
 * The 21 design themes, each drawn with its own colours, type and shapes. Reference for the
 * platform admin only: nothing here is chosen by a client or shown on the public site.
 */
export async function ThemeGallery({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "app.designThemes" });
  const copy = THEME_COPY[locale];

  const card = (id: UiThemeId) => {
    const theme = copy.themes[id];
    const tier = THEME_TIER[id];
    return (
      <li key={id} id={`theme-${id}`} className="flex scroll-mt-24">
        <article className="flex w-full flex-col gap-4 rounded-lg border border-border bg-surface p-4">
          <ThemePreview theme={id} />
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-medium">{theme.name}</h3>
            <TierBadge tier={tier} label={copy.themeTiers[tier].label} />
          </div>
          <p className="text-sm text-pretty text-muted-foreground">{theme.summary}</p>
          <details>
            <summary className="flex min-h-11 cursor-pointer items-center text-sm text-muted-foreground hover:text-foreground">
              {t("dashboardPreview")}
            </summary>
            <ThemePreview theme={id} variant="dashboard" className="mt-2" />
          </details>
          <p className="mt-auto text-xs text-subtle-foreground">
            {t("bestFor", { value: theme.bestFor })}
          </p>
        </article>
      </li>
    );
  };

  return (
    <div className="space-y-10">
      <section aria-labelledby="theme-tiers-heading">
        <h2 id="theme-tiers-heading" className="font-mono text-xs text-primary">
          {t("tiersTitle")}
        </h2>
        <dl className="mt-3 grid gap-3 sm:grid-cols-3">
          {THEME_TIERS.map((tier) => (
            <div key={tier}>
              <dt>
                <TierBadge tier={tier} label={copy.themeTiers[tier].label} />
              </dt>
              <dd className="mt-1 text-sm text-muted-foreground">{copy.themeTiers[tier].hint}</dd>
            </div>
          ))}
        </dl>
      </section>

      <nav aria-label={t("categoriesNav")} className="flex flex-wrap gap-2">
        {THEME_CATEGORIES.map((c) => (
          <a
            key={c.id}
            href={`#category-${c.id}`}
            className="inline-flex min-h-11 items-center rounded-md border border-border px-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            {copy.themeCategories[c.id]}
          </a>
        ))}
      </nav>

      {THEME_CATEGORIES.map((c) => (
        <section
          key={c.id}
          id={`category-${c.id}`}
          aria-labelledby={`category-${c.id}-heading`}
          className="scroll-mt-24"
        >
          <h2 id={`category-${c.id}-heading`} className="mb-4 text-xl font-semibold tracking-tight">
            {copy.themeCategories[c.id]}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {c.themes.map((id) => card(id))}
          </ul>
        </section>
      ))}
    </div>
  );
}
