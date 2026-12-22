# Ads and tracking

- **Meta Pixel** snippet generator for the customer's website (browser events).
- **Conversions API (CAPI)**: server-side events with SHA-256 hashing of personal data for privacy. Set up on **Integrations → Meta Conversions API** (tabs: Setup, Activity, Advanced).
  - **What is sent:** `Lead` when a lead is created (any lead with an email, phone, Meta lead id, click or pixel), `LeadQualified` once when a meeting is booked, and `Purchase` (with the deal value) when a lead reaches a won stage. Lost stages and the first stage send nothing. "Every stage" mode also sends other stages under their own names.
  - **Limit it:** choose which lead sources and which booking calendars are reported. With none chosen, everything is. A meeting on an unchosen calendar does not qualify a lead.
  - **Test mode:** events carry the test event code and appear only in Events Manager → Test events, until test mode is switched off. Only admins can change settings.
  - **Landing-page leads** (LB Forms, webhooks) have no Meta lead id, so they are matched by the ad click (`fbc`), browser id (`fbp`), IP, browser, hashed email and phone. The LB Forms embed code passes the click and browser ids from the host page; embeds made before this need the new code.
  - **Delivery:** events are queued, retried on Meta outages, and dropped after about six days. Needs a running queue worker.
  - **Manage Pixels** (Advanced tab) lists saved datasets; each can be disabled, enabled or deleted. Saving the same dataset again updates it instead of adding a copy.
- **Offline conversions**: send closed-sale value back to Meta so campaigns optimise for revenue, not just leads.
- **Audiences**: custom and lookalike audiences built from CRM data.
- **Meta Ads Manager features**: campaigns, ad sets, ads, creative library, delivery estimates, performance views.
- **Diagnostics**: webhook checklist per page, test console for pixel events, debug lead retrieval.
- Meta setup guides are in the app (Developer Hub) and under `public/docs/`.

## Status note
Some ad-management screens exist as routes but are not in every plan's navigation. Confirm before promising them in a demo.
