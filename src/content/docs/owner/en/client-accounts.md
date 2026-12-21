---
title: Client accounts
description: Fix a client's name or email, send a password reset and sign someone out, as the platform owner.
order: 5
updated: 2026-12-08
---

People who joined a client's portal appear under **Portal users** on the client's page (**Clients**, then the client). Any owner or admin can remove someone's access there. The platform owner can also look after the account itself.

![A portal user with the buttons Edit account, Send password reset, Sign out everywhere and Remove access](/api/docs/assets/owner/accounts-01-portal-users.webp)

## What the platform owner can do

For each portal user:

- **Edit account**: change the name or the email. The email is saved as you type it, so check it twice. Changing it signs the person out on every device, and an email that another account already uses is refused.
- **Send password reset**: emails the person the same reset link that "Forgot password" sends, in the language they last used. You never see or set their password.
- **Sign out everywhere**: ends every session of the person on every device. Use it when a phone is lost.

Each of these is written to the audit log. The log records what kind of change it was, never the email or a password. Someone who is not the platform owner does not see these buttons, and the server refuses the call even if it is sent by hand.

## Good to know

- These actions reach only the portal users of clients in your own organization.
- If a reset email does not arrive, the email service is not set up in production yet: see the installation notes for `RESEND_API_KEY` and `EMAIL_FROM`.
- **Remove access** stays as before: the person keeps their account but stops seeing the client's projects.
