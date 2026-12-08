"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import {
  removePortalUserAction,
  sendPortalResetAction,
  signOutPortalUserAction,
  updatePortalAccountAction,
} from "@/app/[locale]/(app)/dashboard/clients/actions";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { Dialog } from "@/components/app/dialog";
import { FormError } from "@/components/platform/form-error";
import { useRun } from "@/components/platform/use-run";
import { Button } from "@/components/ui/button";
import { Field, Notice } from "@/components/ui/form";

export interface PortalUserView {
  userId: string;
  name: string;
  email: string;
  verified: boolean;
  since: string;
}

export function PortalUsers({
  clientId,
  users,
  canManage,
  canAccounts,
}: {
  clientId: string;
  users: PortalUserView[];
  canManage: boolean;
  /** The platform owner: may also fix names and emails, send a reset, end sessions. */
  canAccounts: boolean;
}) {
  const t = useTranslations("clients.detail");
  const locale = useLocale();
  const [confirm, setConfirm] = useState<PortalUserView | null>(null);
  const [editing, setEditing] = useState<PortalUserView | null>(null);
  const [draft, setDraft] = useState({ name: "", email: "" });
  const [notice, setNotice] = useState<string | null>(null);
  const { pending, error, run, clear } = useRun();
  const emailTaken = error?.field === "emailTaken";
  const day = (iso: string) =>
    new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", { dateStyle: "long" }).format(
      new Date(iso),
    );

  return (
    <section aria-labelledby="portal-users-heading" className="rounded-lg border border-border p-5">
      <h2 id="portal-users-heading" className="font-medium">
        {t("portalUsers")}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("portalUsersHint")}</p>
      {!editing && !emailTaken ? <FormError error={error} /> : null}
      {notice ? (
        <Notice tone="success" className="mt-3">
          {notice}
        </Notice>
      ) : null}
      {users.length === 0 ? (
        <p className="mt-4 text-sm text-subtle-foreground">{t("portalUsersEmpty")}</p>
      ) : (
        <ul className="mt-4 divide-y divide-border">
          {users.map((u) => (
            <li key={u.userId} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{u.name}</p>
                <p className="truncate text-sm text-muted-foreground">{u.email}</p>
                <p className="text-xs text-subtle-foreground">
                  {t("since", { date: day(u.since) })}
                </p>
              </div>
              {canManage ? (
                <div className="flex flex-wrap gap-2">
                  {canAccounts ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={pending}
                        onClick={() => {
                          clear();
                          setNotice(null);
                          setDraft({ name: u.name, email: u.email });
                          setEditing(u);
                        }}
                      >
                        {t("editAccount")}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={pending}
                        onClick={() => {
                          setNotice(null);
                          run(
                            () => sendPortalResetAction(clientId, u.userId),
                            () => setNotice(t("resetSent", { email: u.email })),
                          );
                        }}
                      >
                        {t("sendReset")}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={pending}
                        onClick={() => {
                          setNotice(null);
                          run(
                            () => signOutPortalUserAction(clientId, u.userId),
                            () => setNotice(t("signedOut", { name: u.name })),
                          );
                        }}
                      >
                        {t("signOutEverywhere")}
                      </Button>
                    </>
                  ) : null}
                  <Button size="sm" variant="danger" onClick={() => setConfirm(u)}>
                    {t("remove")}
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      <Dialog
        open={editing !== null}
        onClose={() => {
          clear();
          setEditing(null);
        }}
        title={t("editTitle")}
        description={t("editHint")}
      >
        <form
          className="space-y-4 px-5 py-4"
          onSubmit={(e) => {
            e.preventDefault();
            const target = editing;
            if (!target) return;
            setNotice(null);
            run(
              () => updatePortalAccountAction(clientId, target.userId, draft),
              () => {
                setEditing(null);
                setNotice(t("accountSaved"));
              },
            );
          }}
        >
          <Field
            id="portal-account-name"
            label={t("accountName")}
            value={draft.name}
            maxLength={120}
            required
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
          />
          <Field
            id="portal-account-email"
            label={t("accountEmail")}
            hint={t("accountEmailHint")}
            type="email"
            value={draft.email}
            maxLength={254}
            required
            error={emailTaken ? t("emailTaken") : undefined}
            onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
          />
          {error && !emailTaken ? <FormError error={error} /> : null}
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                clear();
                setEditing(null);
              }}
            >
              {t("cancel")}
            </Button>
            <Button type="submit" disabled={pending}>
              {t("saveAccount")}
            </Button>
          </div>
        </form>
      </Dialog>
      <ConfirmDialog
        open={confirm !== null}
        title={t("removeTitle")}
        body={t("removeBody", { name: confirm?.name ?? "" })}
        confirmLabel={t("remove")}
        pending={pending}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (!confirm) return;
          const userId = confirm.userId;
          setConfirm(null);
          run(() => removePortalUserAction(clientId, userId));
        }}
      />
    </section>
  );
}
