"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import { FormError } from "@/components/platform/form-error";
import { useRun } from "@/components/platform/use-run";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { onSubmitData } from "@/components/ui/form-submit";
import { whiteLabelTemplateAction } from "../actions";

/**
 * Platform owner only: the white-label agreement written from one customer's own data. It opens
 * nothing; the owner decides by hand, then copies or downloads the text for the lawyer and signing.
 */
export function WhiteLabelTemplate({ orgs }: { orgs: { id: string; name: string }[] }) {
  const t = useTranslations("app.whiteLabel.template");
  const uiLocale = useLocale();
  const id = useId();
  const { pending, error, run } = useRun();
  const [out, setOut] = useState<{ markdown: string; filename: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);

  const copy = async () => {
    if (!out) return;
    try {
      await navigator.clipboard.writeText(out.markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The clipboard can be blocked: select the text so Ctrl+C still works.
      area.current?.select();
    }
  };

  const download = () => {
    if (!out) return;
    const url = URL.createObjectURL(new Blob([out.markdown], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = out.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-labelledby={`${id}-h`} className="rounded-lg border border-border p-5">
      <h2 id={`${id}-h`} className="font-medium">
        {t("title")}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("body")}</p>
      <form
        className="mt-4 space-y-4"
        onSubmit={onSubmitData((form) => {
          setOut(null);
          run<{ markdown: string; filename: string }>(
            () =>
              whiteLabelTemplateAction({
                organizationId: form.get("organizationId"),
                locale: form.get("locale"),
              }),
            (result) => setOut(result),
          );
        })}
      >
        <Select id={`${id}-org`} name="organizationId" label={t("organization")} required>
          {orgs.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </Select>
        <Select
          id={`${id}-lang`}
          name="locale"
          label={t("language")}
          defaultValue={uiLocale === "id" ? "id" : "en"}
        >
          <option value="en">English</option>
          <option value="id">Bahasa Indonesia</option>
        </Select>
        <Button type="submit" disabled={pending}>
          {t("generate")}
        </Button>
      </form>
      <FormError error={error} />
      {out ? (
        <div className="mt-5 space-y-3">
          <p className="text-xs text-muted-foreground">{t("placeholders")}</p>
          <label htmlFor={`${id}-text`} className="sr-only">
            {t("text")}
          </label>
          <textarea
            id={`${id}-text`}
            ref={area}
            readOnly
            value={out.markdown}
            rows={18}
            className="w-full rounded-md border border-border-strong bg-surface p-3 font-mono text-xs leading-relaxed"
          />
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => void copy()}>
              {copied ? t("copied") : t("copy")}
            </Button>
            <Button size="sm" variant="outline" onClick={download}>
              {t("download")}
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
