"use server";

import { isLocale } from "@/i18n/locales";
import { runAction } from "@/lib/actions";
import { requireActor } from "@/lib/auth/server";
import { rememberLocale } from "@/lib/auth/user-locale";

/** Remembers the language the person picked, so the email we send them follows it. */
export async function setLanguageAction(locale: string) {
  return runAction("profile.language", { locale }, async () => {
    const actor = await requireActor();
    if (isLocale(locale)) await rememberLocale(actor.id, locale);
  });
}
