import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { EmptyState, PageHeading } from "@/components/app/states";
import { MissingReceiptsButton } from "@/components/finance/missing-receipts-button";
import { orgPageAccess } from "@/components/finance/page-access";
import { PaymentTable } from "@/components/finance/payment-table";
import { requireActorPage } from "@/lib/auth/server";
import { orgMissingReceipts, orgPayments } from "@/lib/billing/summary";
import { canOrg } from "@/lib/organizations/service";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("finance.payments");
  return { title: t("metaTitle"), robots: { index: false } };
}

export default async function PaymentsPage() {
  const actor = await requireActorPage("/dashboard/payments");
  const { org, role } = await orgPageAccess(actor, "billing:read");
  const canWrite = canOrg(role, "billing:write");
  const [payments, missing, t] = await Promise.all([
    orgPayments(org.id),
    canWrite ? orgMissingReceipts(org.id) : Promise.resolve(0),
    getTranslations("finance.payments"),
  ]);
  return (
    <>
      <PageHeading title={t("title")} description={t("description")} />
      {canWrite ? <MissingReceiptsButton count={missing} /> : null}
      {payments.length === 0 ? (
        <EmptyState title={t("emptyTitle")} body={t("emptyBody")} />
      ) : (
        <PaymentTable payments={payments} />
      )}
    </>
  );
}
