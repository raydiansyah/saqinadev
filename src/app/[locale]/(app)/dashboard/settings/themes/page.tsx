import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeading } from "@/components/app/states";
import { ThemeGallery } from "@/components/themes/gallery";
import { isLocale } from "@/i18n/locales";
import { requireActorPage } from "@/lib/auth/server";
import { isPlatformOwner } from "@/lib/platform/roles";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("app.designThemes");
  return { title: t("title"), robots: { index: false } };
}

/** The design themes, for the platform admin only. Anyone else gets the same page as a missing one. */
export default async function DesignThemesPage() {
  const actor = await requireActorPage("/dashboard/settings/themes");
  if (!(await isPlatformOwner(actor))) notFound();
  const [t, locale] = await Promise.all([getTranslations("app.designThemes"), getLocale()]);
  if (!isLocale(locale)) notFound();
  return (
    <>
      <PageHeading title={t("title")} description={t("intro")} />
      <ThemeGallery locale={locale} />
    </>
  );
}
