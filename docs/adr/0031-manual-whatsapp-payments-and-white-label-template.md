# 31. WhatsApp by link, payments confirmed by hand, white label by hand with a template

Status: accepted (2026-11-15). Risk lane: Yellow (reminders, receipts and a read-only document; no auth or money movement).

## Context

The PRD of v1 left four questions open: which WhatsApp provider, whether clients pay inside the portal,
how to treat payments recorded before receipts existed, and which plans include white label. The owner
answered all four on 2026-11-15, and added that reminders should be buttons on the invoice itself.

## Decision

- **WhatsApp has no provider.** The automatic channel (a sender interface with a console sender, a rule
  toggle, delivery rows) is removed. On an open invoice a button opens `https://wa.me/<number>?text=...`
  with the reminder written; the person presses send in WhatsApp. Saqina sends and stores nothing.
  `src/lib/whatsapp.ts` builds the link and the text (client, invoice, amount, due date, portal link, in the
  project's language). The `reminder_rules.whatsapp` column stays, unused: migrations only add.
- **Reminders are buttons per invoice**: automatic reminders on or off (`invoices.reminders_enabled`, on by
  default so nothing changes for existing invoices, audited as `invoice.reminders_toggled`), send an email
  reminder now (the existing manual reminder, once per day), and WhatsApp. The organization's rules (when,
  who) are unchanged; a switched-off invoice is only left out of the daily run.
- **Clients pay outside Saqina** (bank transfer) and see invoices and receipts only. The team's act of
  recording the payment is the confirmation: it issues the receipt in the same transaction. No gateway, no
  "I have paid" step.
- **Missing receipts are created in one step**, per project or per organization, oldest payment first so the
  numbers follow the money. A voided payment gets none. The unique index on the payment and a re-check under
  lock make a second press harmless.
- **White label stays a manual decision.** The platform owner opens it per customer (a paid plan or a signed
  agreement, as before). Saqina only writes the paper: an agreement template filled from the customer's own
  record, with a visible `[PLACEHOLDER]` for anything the record lacks, in English or Indonesian, to copy or
  download. Generating it opens nothing and is not stored.

## Consequences

- No reminder is ever sent to WhatsApp without a person pressing send, so there is no template approval, no
  business number and no provider contract to maintain. The cost is that nobody is reminded while the team
  is not looking.
- A client who has paid but is not yet recorded still gets reminders until the team records the payment;
  the per-invoice switch is the way to pause them.
- The template is a draft for the company's lawyer, not legal advice; its fixed text lives in
  `src/lib/white-label/template.ts` and follows the policy lists in `policy.ts`.
