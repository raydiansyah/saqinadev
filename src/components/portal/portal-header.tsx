import { getTranslations } from "next-intl/server";
import { UserMenu } from "@/components/app/user-menu";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { BrandMark } from "@/components/primitives/brand-mark";
import { Link } from "@/i18n/navigation";
import type { Actor } from "@/lib/auth/actor";
import type { BrandView } from "@/lib/white-label/brand";
import { PortalNav } from "./portal-nav";

/** Client portal top bar. Links only to portal pages; never to the internal workspace. */
export async function PortalHeader({ actor, brand }: { actor: Actor; brand: BrandView | null }) {
  const t = await getTranslations("portal.nav");
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm print:hidden">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-3 px-4 sm:px-6">
        <Link
          href="/portal"
          className="inline-flex min-h-11 items-center rounded-sm"
          aria-label={t("brandHome")}
        >
          <BrandMark brand={brand} />
        </Link>
        <div className="ml-auto hidden md:block">
          <PortalNav />
        </div>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <NotificationBell actor={actor} href="/portal/notifications" />
          <UserMenu
            name={actor.name}
            email={actor.email}
            role="client"
            settingsHref="/portal/profile"
            settingsLabel="profile"
          />
        </div>
      </div>
      <div className="mx-auto w-full max-w-5xl border-t border-border px-2 md:hidden">
        <PortalNav />
      </div>
    </header>
  );
}
