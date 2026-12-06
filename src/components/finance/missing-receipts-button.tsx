"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { issueAllMissingReceiptsAction } from "@/app/[locale]/(app)/dashboard/payments/actions";
import { BillingError } from "@/components/billing/billing-error";
import { useRun } from "@/components/platform/use-run";
import { Button } from "@/components/ui/button";

/** Creates every receipt that is missing across the organization, oldest payment first. */
export function MissingReceiptsButton({ count }: { count: number }) {
  const t = useTranslations("finance.payments");
  const { pending, error, run } = useRun();
  const [made, setMade] = useState<number | null>(null);
  return (
    <div className="mb-6 rounded-lg border border-border p-4">
      <p className="text-sm text-muted-foreground">{t("missingBody")}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {count > 0 ? (
          <Button
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => {
              setMade(null);
              run<{ created: number }>(
                () => issueAllMissingReceiptsAction(),
                (result) => setMade(result.created),
              );
            }}
          >
            {t("missingAction", { count })}
          </Button>
        ) : (
          <span className="text-sm text-muted-foreground">{t("missingNone")}</span>
        )}
        {made !== null && !error ? (
          <span role="status" className="text-sm text-success">
            {t("missingDone", { count: made })}
          </span>
        ) : null}
      </div>
      <BillingError error={error} />
    </div>
  );
}
