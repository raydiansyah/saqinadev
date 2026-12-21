---
title: Payment and signature reminders
description: Set when Saqina reminds you and your client about unpaid invoices, agreements waiting for a signature and maintenance renewals.
order: 3
updated: 2026-12-08
---

Reminders run once a day and need nothing from you after the rules are set. Open **Reminders** in the dashboard.

![The reminder rules grouped by kind, each with an on and off switch](/api/docs/assets/owner/reminders-01-rules.webp)

## Rules

Each rule says how many days before or after a date it fires and who gets it.

- Invoice due: before the due date, for example 7 and 3 days before and on the day.
- Invoice overdue: after the due date, for example 1 and 7 days after.
- Agreement waiting for a signature: after the team approved a shared agreement and the client has not signed, for example 3 and 7 days after.
- Maintenance renewal: before a maintenance plan ends.

```mermaid
flowchart LR
  A[Daily job] --> B{Rule matches?}
  B -- no --> C[Nothing sent]
  B -- yes --> D[Notification in Saqina]
  D --> E[Email, if a provider is set up]
```

Each rule goes to the team, the client or both. A client only receives reminders while the portal is open for the project. Switch a rule off to stop it. If the job was down for a week, it sends the latest rule that applies, not one message per missed day. The same reminder is never sent twice for the same item.

## Where reminders arrive

Every reminder appears in notifications. An invoice reminder email reads "You have an open invoice ... for the project ... that passed its due date" and then lists the invoice number, description, project, due date, how many days it is overdue and the amount due, with a button to the invoice. The team gets the same facts worded about the client. It also goes out by email when an email provider is set up. WhatsApp is not sent by Saqina. See "Remind one client now" below for the WhatsApp link.

## Run now

Press **Run now** to run the same job for your organization straight away. It says how many reminders were sent and how many had already gone out.


## Remind one client now

On the billing page, an open invoice has a **Remind client** button. An agreement that is approved, shared and waiting for the client's signature has **Remind the client to sign** under its signing steps. Each sends one reminder to the client's portal users straight away and shows "Reminder sent to the client." A second press on the same day for the same item is refused with a message, so a client is never nagged twice in a day.

## Reminders on an invoice

Each open invoice in **Billing** has a **Reminder** column with three controls:

- **Enable reminder** or **Reminders on**: switches the daily rules on or off for that invoice only. New invoices start with reminders on. Turn it off for an invoice the client agreed to pay late.
- **Send reminder (email)**: sends the reminder by email now, as described above. Once an invoice has had a reminder, a small "Sent 1×" appears next to the button, and pressing it again first asks "Send this reminder again?" and says which send this would be (the 2nd, the 3rd, and so on). Confirm to send. The same invoice still takes only one reminder per day.
- **WhatsApp**: opens WhatsApp with the message already written, through a `wa.me` link. You press send yourself, so nothing goes out from Saqina and nothing is stored. The number comes from the client's record and is read in the forms `0812...`, `+62 812...` and `62812...`. Without a usable number the invoice shows "No WhatsApp number".
