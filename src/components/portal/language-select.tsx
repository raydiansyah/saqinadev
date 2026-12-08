"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId, useTransition } from "react";
import { setLanguageAction } from "@/app/[locale]/(portal)/portal/profile/actions";
import { FIELD_CLASS } from "@/components/ui/form";
import { LOCALES, type Locale } from "@/i18n/locales";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** The language of the portal as a drop-down. The choice is also remembered for email. */
export function LanguageSelect({ className }: { className?: string }) {
  const t = useTranslations("common.language");
  const p = useTranslations("portal.profile");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const id = useId();
  const [pending, start] = useTransition();

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {p("language")}
      </label>
      <select
        id={id}
        value={locale}
        disabled={pending}
        aria-describedby={`${id}-hint`}
        onChange={(e) => {
          const next = e.target.value as Locale;
          start(async () => {
            await setLanguageAction(next);
            router.replace(pathname, { locale: next });
          });
        }}
        className={cn(FIELD_CLASS, "min-h-11 w-full max-w-xs py-2.5")}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l} lang={l}>
            {t(l)}
          </option>
        ))}
      </select>
      <p id={`${id}-hint`} className="mt-1 text-xs text-muted-foreground">
        {p("languageHint")}
      </p>
    </div>
  );
}
