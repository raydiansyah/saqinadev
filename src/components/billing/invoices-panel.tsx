"use client";

import { Bell, BellOff, Mail, MessageCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useState } from "react";
import {
  createInvoiceAction,
  remindInvoiceAction,
  setInvoiceRemindersAction,
  transitionInvoiceAction,
} from "@/app/[locale]/(app)/project/[slug]/billing/actions";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { useRun } from "@/components/platform/use-run";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Currency, EffectiveInvoiceStatus } from "@/lib/domain/business";
import { formatMoney, formatPercent } from "@/lib/money";
import { BillingError, useBillingErrorText } from "./billing-error";
import { CustomInvoiceForm } from "./custom-invoice-form";
import { formatDay } from "./format";
import { PaymentDialog, type PayTarget } from "./payment-dialog";
import type { TermView } from "./schedule-editor";
import { StatusChip } from "./status-chip";

export interface InvoiceView {
  id: string;
  number: string | null;
  title: string;
  status: EffectiveInvoiceStatus;
  dueDate: string | null;
  total: number;
  balance: number;
  /** Automatic reminders for this invoice. */
  remindersEnabled: boolean;
  /** How many reminder emails the team has already sent for this invoice. */
  remindersSent: number;
  /** `wa.me` link with the reminder written, or null without a usable client number. */
  whatsappUrl: string | null;
}

const OPEN: EffectiveInvoiceStatus[] = ["issued", "sent", "partially_paid", "overdue"];

/** Terms ready to invoice, the invoice list with its lifecycle actions, and custom invoices. */
export function InvoicesPanel({
  slug,
  currency,
  invoices,
  terms,
  canWrite,
  hasWhatsapp,
}: {
  slug: string;
  currency: Currency;
  invoices: InvoiceView[];
  terms: TermView[];
  canWrite: boolean;
  /** The client has a phone number WhatsApp can use. */
  hasWhatsapp: boolean;
}) {
  const t = useTranslations("billing.invoices");
  const tt = useTranslations("billing.terms");
  const locale = useLocale();
  const id = useId();
  const { pending, error, run, clear } = useRun();
  const errorText = useBillingErrorText(error);
  const [cancelling, setCancelling] = useState<InvoiceView | null>(null);
  const [paying, setPaying] = useState<PayTarget | null>(null);
  const [resending, setResending] = useState<InvoiceView | null>(null);
  const [notice, setNotice] = useState<"email" | "switch" | null>(null);
  const money = (minor: number) => formatMoney(minor, currency, locale);
  const ready = terms.filter((x) => x.invoiceId === null);
  const name = (i: InvoiceView) => i.number ?? t("draft");

  return (
    <section aria-labelledby={`${id}-invoices`} className="rounded-lg border border-border p-5">
      <h2 id={`${id}-invoices`} className="font-semibold">
        {t("title")}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("hint")}</p>

      {canWrite && ready.length > 0 ? (
        <div className="mt-5">
          <h3 className="text-sm font-medium">{tt("title")}</h3>
          <p className="mt-1 text-xs text-subtle-foreground">{tt("hint")}</p>
          <ul className="mt-3 divide-y divide-border rounded-md border border-border">
            {ready.map((term) => (
              <li key={term.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2">
                <span className="min-w-0 flex-1 text-sm">
                  <span className="font-medium">{term.label}</span>
                  {term.percentBp != null ? (
                    <span className="ml-2 font-mono text-xs text-muted-foreground">
                      {formatPercent(term.percentBp)}
                    </span>
                  ) : null}
                </span>
                <span className="font-mono text-sm">{money(term.amount)}</span>
                <span className="text-xs text-muted-foreground">
                  {term.dueDate ? formatDay(term.dueDate, locale) : tt("noDue")}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={pending}
                  onClick={() => run(() => createInvoiceAction(slug, { termId: term.id }))}
                >
                  {tt("create")}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {invoices.length === 0 ? (
        <p className="mt-5 text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="mt-5 space-y-3">
          {invoices.map((inv) => (
            <li key={inv.id} className="rounded-lg border border-border p-4">
              <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-muted-foreground">{name(inv)}</p>
                  <p className="font-medium break-words">{inv.title}</p>
                </div>
                <StatusChip status={inv.status} />
              </div>
              <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-sm min-[420px]:grid-cols-3">
                <div>
                  <dt className="text-xs text-muted-foreground">{t("due")}</dt>
                  <dd>{formatDay(inv.dueDate, locale)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">{t("total")}</dt>
                  <dd className="font-mono">{money(inv.total)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">{t("balance")}</dt>
                  <dd className="font-mono">
                    {inv.status === "cancelled" || inv.status === "draft"
                      ? "-"
                      : money(inv.balance)}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 grid gap-4 border-t border-border pt-4 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-end">
                {OPEN.includes(inv.status) ? (
                  <div>
                    <p className="mb-2 text-xs font-medium text-muted-foreground">
                      {t("reminder")}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {canWrite ? (
                        <Button
                          size="sm"
                          variant="outline"
                          role="switch"
                          aria-checked={inv.remindersEnabled}
                          title={
                            inv.remindersEnabled
                              ? t("remindersDisableFor", { invoice: name(inv) })
                              : t("remindersEnableFor", { invoice: name(inv) })
                          }
                          disabled={pending}
                          onClick={() => {
                            setNotice(null);
                            run(
                              () => setInvoiceRemindersAction(slug, inv.id, !inv.remindersEnabled),
                              () => setNotice("switch"),
                            );
                          }}
                        >
                          {inv.remindersEnabled ? (
                            <Bell aria-hidden="true" />
                          ) : (
                            <BellOff aria-hidden="true" />
                          )}
                          {inv.remindersEnabled ? t("remindersOn") : t("remindersEnable")}
                        </Button>
                      ) : (
                        <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                          {inv.remindersEnabled ? (
                            <Bell aria-hidden="true" className="size-4" />
                          ) : (
                            <BellOff aria-hidden="true" className="size-4" />
                          )}
                          {inv.remindersEnabled ? t("remindersOn") : t("remindersOff")}
                        </span>
                      )}
                      {canWrite ? (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={pending}
                          onClick={() => {
                            setNotice(null);
                            // Already sent once or more: say how many times and ask first.
                            if (inv.remindersSent > 0) {
                              clear();
                              setResending(inv);
                              return;
                            }
                            run(
                              () => remindInvoiceAction(slug, inv.id),
                              () => setNotice("email"),
                            );
                          }}
                        >
                          <Mail aria-hidden="true" />
                          {t("remind")}
                        </Button>
                      ) : null}
                      {canWrite && inv.whatsappUrl ? (
                        <a
                          href={inv.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={t("whatsappFor", { invoice: name(inv) })}
                          className={buttonVariants({ size: "sm", variant: "outline" })}
                        >
                          <MessageCircle aria-hidden="true" />
                          {t("whatsapp")}
                        </a>
                      ) : canWrite ? (
                        <span
                          className="text-xs text-subtle-foreground"
                          title={hasWhatsapp ? undefined : t("whatsappNoPhoneHint")}
                        >
                          {t("whatsappNoPhone")}
                        </span>
                      ) : null}
                      {inv.remindersSent > 0 ? (
                        <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                          {t("remindSentCount", { count: inv.remindersSent })}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <span aria-hidden="true" className="hidden xl:block" />
                )}
                <div className="flex flex-wrap gap-2 xl:justify-end">
                  {canWrite && inv.status === "draft" ? (
                    <Button
                      size="sm"
                      disabled={pending}
                      onClick={() => run(() => transitionInvoiceAction(slug, inv.id, "issue"))}
                    >
                      {t("issue")}
                    </Button>
                  ) : null}
                  {canWrite && OPEN.includes(inv.status) ? (
                    <Button
                      size="sm"
                      onClick={() =>
                        setPaying({ id: inv.id, label: name(inv), balance: inv.balance })
                      }
                    >
                      {t("recordPayment")}
                    </Button>
                  ) : null}
                  {canWrite && (inv.status === "issued" || inv.status === "overdue") ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={pending}
                      onClick={() => run(() => transitionInvoiceAction(slug, inv.id, "send"))}
                    >
                      {t("send")}
                    </Button>
                  ) : null}
                  <Link
                    href={`/project/${slug}/billing/invoices/${inv.id}`}
                    className={buttonVariants({ size: "sm", variant: "outline" })}
                  >
                    {t("view")}
                  </Link>
                  {canWrite && inv.status !== "cancelled" && inv.status !== "paid" ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        clear();
                        setCancelling(inv);
                      }}
                    >
                      {t("cancel")}
                    </Button>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {!cancelling && !resending ? <BillingError error={error} /> : null}
      {notice && !error ? (
        <p role="status" className="mt-3 text-sm text-success">
          {notice === "email" ? t("reminded") : t("remindersSaved")}
        </p>
      ) : null}

      {canWrite ? <CustomInvoiceForm slug={slug} currency={currency} /> : null}

      <ConfirmDialog
        open={cancelling !== null}
        title={t("cancelTitle")}
        body={
          <>
            <p className="font-mono text-foreground">
              {cancelling ? `${name(cancelling)} · ${cancelling.title}` : ""}
            </p>
            <p className="mt-2">{t("cancelBody")}</p>
          </>
        }
        confirmLabel={t("cancelConfirm")}
        pending={pending}
        error={errorText}
        onClose={() => setCancelling(null)}
        onConfirm={() => {
          const target = cancelling;
          if (!target) return;
          run(
            () => transitionInvoiceAction(slug, target.id, "cancel"),
            () => setCancelling(null),
          );
        }}
      />
      <ConfirmDialog
        open={resending !== null}
        title={t("resendTitle")}
        body={
          resending ? (
            <>
              <p className="font-mono text-foreground">{`${name(resending)} · ${resending.title}`}</p>
              <p className="mt-2">
                {t("resendBody", {
                  count: resending.remindersSent,
                  next: resending.remindersSent + 1,
                })}
              </p>
            </>
          ) : null
        }
        confirmLabel={t("resendConfirm", { next: (resending?.remindersSent ?? 0) + 1 })}
        pending={pending}
        error={errorText}
        onClose={() => setResending(null)}
        onConfirm={() => {
          const target = resending;
          if (!target) return;
          run(
            () => remindInvoiceAction(slug, target.id, true),
            () => {
              setResending(null);
              setNotice("email");
            },
          );
        }}
      />
      <PaymentDialog
        slug={slug}
        currency={currency}
        target={paying}
        onClose={() => setPaying(null)}
      />
    </section>
  );
}
