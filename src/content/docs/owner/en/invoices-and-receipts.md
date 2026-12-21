---
title: Invoices, payments and receipts
description: Bill a client from a payment term or your own lines, record the payments you receive, and give the client a numbered receipt for each one.
order: 1
updated: 2026-11-12
---

Billing lives in the project, under **Billing**. A project holds a payment schedule, its invoices and the history of payments. Every figure on the page is added up from those records. The page has three tabs: **Schedule** (the project value and terms), **Invoices** (invoices, reminders and actions) and **History** (payments and receipts). The tab you chose stays in the address, so a reload opens the same one. On a phone each invoice is a card, and the reminder and action buttons wrap instead of being squeezed into a table.

## Create an invoice

1. In **Billing**, set the project value and split it into payment terms (a percentage or a fixed amount, with a due date). A term that already has an invoice is locked. The first term is named **Down Payment** and the next ones **Installment 1**, **Installment 2** and so on; type over a name to change it. After the project value and the down payment are filled in, **Spread the rest over** offers 3, 6, 12 or 24 months. Choosing one fills that many equal installments from what is left, one per month after the down payment's due date (or after today when it has none). Edit any row before you save.
2. Draft an invoice from a term, or write your own lines with a description, a quantity and a price. A draft is visible only to your team.
3. Press **Issue**. The invoice gets a number such as `INV-2026-001` and becomes visible to the client. A number is issued once and never reused, and a draft has none.
4. Press **Mark as sent** when you have sent it yourself. The client also sees it on the portal and gets an email with the invoice attached as a PDF.

You can cancel an invoice that has no payments. Void the payments first if it has any.

## Record a payment

Open an issued invoice in **Billing** and press **Record payment**. Enter the amount, the date, the method and a reference such as a bank transfer number. You cannot record more than the balance. The invoice moves to partly paid or paid by itself.

![The transaction history with each payment and its receipt number](/api/docs/assets/owner/invoices-01-ledger.webp)

## The receipt

Recording a payment issues its receipt in the same step, numbered like `KWT-2026-001`. The receipt copies the amount, date, method and reference from the payment and writes the amount in words. The client is notified, gets the receipt as a PDF in the email, and finds it under **Payments** on the portal.

![A receipt with the amount in words, the invoice it pays and the issuer](/api/docs/assets/owner/invoices-02-receipt.webp)

Use **Print or save as PDF** or **Download PDF** on the receipt or invoice page. The paper is white, so a white or very pale logo is printed on a small dark plate to stay visible; a dark logo is printed as it is.

A payment recorded before receipts existed shows **Issue receipt** in the history. Press it once to create the receipt, or press **Create all missing receipts** above the history to create every missing one in a single step. The same button on **Payments** in the dashboard covers all projects of your organization. A payment that already has a receipt is skipped.

Clients pay you directly (a bank transfer, for example). Saqina does not collect money: when the money arrives, you confirm it by hand with **Record payment**.

## Correct a mistake

Payments are never deleted. Press **Void** on the payment and give a reason. The row stays in the history with a line through it, the invoice balance is recalculated, and the receipt is voided with it. Its number is not reused. The client no longer sees a voided receipt. Record the payment again if it was entered wrongly.

## Good to know

- The currency of a project cannot change once it has an invoice.
- Only owners and admins can issue, cancel or record payments. Editors and viewers can read.
- The issuer on an invoice and a receipt is your organization. With white label open it is your legal name, tax number and address (see the white label policy).
