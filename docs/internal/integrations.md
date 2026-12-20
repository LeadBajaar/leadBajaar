# Integrations

How LeadBajaar talks to the outside world, with the data each connection stores and what can go wrong.

## In plain words

LeadBajaar is useful because it is connected to the places leads and conversations already live: Facebook ads (where leads come from), WhatsApp (where people talk), Google Calendar (where meetings live), email (for campaigns), and payment and phone-notification services. Each connection is made once by the customer in the **Integrations** page (sign in to the service and approve access). After that LeadBajaar listens for events from the service and sends actions back.

## Summary

| Service | Used for | Where the code is | Credentials |
|---|---|---|---|
| Meta Graph API (Facebook) | Login, pages, lead forms, ads, pixels, audiences | `FacebookApiService`, `Meta/*`, `MetaService`, `MetaSyncService` | App id and secret in `.env`; user/page tokens encrypted in DB |
| Meta Conversions API | Server events (leads, stage changes, purchases) | `FacebookConversionApiService`, `TrackingController` | Pixel id and access token per company |
| WhatsApp Cloud API | Official WhatsApp | `WhatsAppService`, `WhatsAppWebhookController`, `IntegrationController` | WABA id, phone number id, token in the integration config |
| Evolution API | WhatsApp linked by QR code | `app/Modules/Evolution` | Global token in `.env`, per-instance token (encrypted) |
| PayPerWA | A third WhatsApp provider (templates) | `PayperwaService`, `PayperwaWebhookController` | Per-company account |
| Google | Calendar, Contacts | `GoogleIntegrationController`, `CalendarController` | Refresh token in `google_accounts` |
| Amazon SES / SMTP | Email | `EmailConfiguration`, mail jobs | Platform `.env` or per-company config |
| Razorpay | Subscription payments | `SubscriptionController` | Key id and secret in `.env` |
| Cloudflare R2 | File storage | `R2StorageService`, `FileUploadController` | R2 keys in `.env` |
| Firebase Cloud Messaging | Mobile push | `FcmService`, `SendPushNotificationJob` | Service account JSON |
| Reverb | Websockets | Laravel broadcasting | `REVERB_*` in `.env` |
| LLM (Groq by default) | Copilot and AI chatbot | `CopilotService`, `AiChatbotService` | `COPILOT_API_KEY` or `GROQ_API_KEY` |

## Meta: Facebook and Instagram ads

**Connect.** The customer clicks Connect; `GET /meta/connect` (or `/facebook/oauth/auth-url`) returns Meta's login URL. After approval Meta redirects to `/meta/callback` (a public route) with a state value that identifies the user. The backend exchanges the code, stores long-lived tokens, and discovers businesses, pages, ad accounts and pixels. `meta:check-tokens` checks token expiry and notifies users to reconnect; it is not on the schedule yet.

**Lead capture, two paths that back each other up**
1. **Webhook (fast).** The customer subscribes a page (`POST /meta/pages/{page}/subscribe`). Meta calls `/webhook/leadform` when someone submits a lead form. The verify token is currently a fixed string in code (see known issues). The handler fetches the full lead from Meta, creates or updates the lead (dedupe by company and phone) and fires the `facebook_lead` workflow event. A welcome chatbot flow (`@leadform`) is tried first (`ChatbotWelcomeService`: Cloud API or Evolution by the flow's channel; also for a returning lead after 30 untouched days); failures go to `failed_webhook_leads` and retry every 5 minutes.
2. **Scheduled sync (safety net).** `AutomatedLeadSyncService` re-reads leads from Meta: `recent` every 15 minutes, `gap_fill` hourly, `comprehensive` daily at 02:00, `full_history` weekly (Sunday 03:00, 7 days; configurable, up to 90 days). `meta:poll-leads` polls manually tracked page forms every 15 minutes. Locks (10 minutes) stop overlapping syncs. `leads:monitor` reports a health score hourly.
Tuning variables are in `config/lead_sync.php` (`LEAD_SYNC_*`).

**Ads Manager.** `meta/ads/*` routes list and create campaigns, ad sets, ads, creatives, images, videos, audiences (custom and lookalike), rules and offline event sets; duplicate campaigns; show insights and previews. Launch templates are stored in `meta_campaign_templates`. Synced objects are cached in `meta_*` tables.

**Pixel and Conversions API.**
- Browser snippet: the customer pastes it on their site. It sends events to the public `POST /tracking/event` (limited to 120 requests per minute per IP).
- The endpoint requires an active pixel, **hashes personal data with SHA-256 before saving**, stores the event in `meta_events`, and immediately forwards it to Meta using the company's token. `event_id` is the key Meta uses to merge the browser event with the server event.
- CRM events: creating a lead and changing its stage send events; email clicks send `ViewContent`; closed deals can send `Purchase` with value.
- `meta/pixels/roi-summary` reports events and attributed value.

**Compliance.** Public callbacks `/meta/deauthorize` and `/meta/data-deletion` (with `/meta/deletion-status`) satisfy Meta's requirements.

**Verifying.** `meta/pages/{page}/webhook-checklist` and `subscription-status` show whether a page is wired correctly; `meta/debug/lead/{id}` fetches a lead for troubleshooting. Guides for customers are in `public/docs/`.

## WhatsApp: three ways to send

| | Cloud API | Device (Evolution) | PayPerWA |
|---|---|---|---|
| Account | Meta WhatsApp Business account | Any normal WhatsApp number, linked by QR | Provider account |
| Setup | Enter WABA id, number id, token; backend checks them live with Meta | `POST /evolution/accounts` then scan QR | Connect account |
| Messages | Templates for first contact, free text inside the 24-hour window, buttons | Plain text and media | Approved templates |
| Incoming | `/webhook/whatsapp?id=<userId>` | `/evolution/webhook` (queued) | `/payperwa/webhook` |
| Storage | `chat_histories` | `evolution_*` | via integration |
| Chatbot | Full engine | Simple text engine | n/a |

`WhatsAppSender` chooses the provider for workflows (`cloud`, `payperwa`, `evolution`).

**Cloud details.**
- Templates are created and synced from Meta (`integrations/whatsapp/{account}/templates*`) and stored in `whatsapp_templates` with status (approved, pending, rejected). Sending a template reads the local copy.
- The webhook finds the integration using the `id` (user id) in the URL; the payload's phone number id is logged but not used to look it up.
- Every send, success or failure, writes `chat_histories` and broadcasts `WhatsAppMessageEvent` (channels `whatsapp.chat.{integration}` and `whatsapp.user.{user}`).

**Device details.**
- Instance names look like `user_{id}_{8 random}`. One account per user; not shared by teammates (the table has no `company_id`).
- `connect` heals itself: if Evolution does not know the instance it creates it and sets the webhook.
- Webhook processing is queued: `ProcessEvolutionWebhookJob` stores messages and dispatches `ProcessEvolutionChatbotJob`. Status updates never move backwards (read does not become delivered).
- Outgoing messages are saved at once as pending and delivered by `SendEvolutionMessageJob`.
- Risk: unofficial linked-device messaging can be restricted by WhatsApp. Advise the Cloud API for volume.

## Google
`GET /google/connect` starts OAuth asking for login scopes plus the requested ones (Calendar, Contacts), with offline access. The callback saves the **refresh token and scopes** only. `status` reports which scopes are granted; `disconnect` revokes at Google and deletes the row. Calendar availability checks and booking events use a fresh access token each time.

## Email
- Platform default through `.env` (`MAIL_*`); a company can add its own SES or SMTP in **Email Marketing** and test it. Only one config is active per company.
- Quota per plan; counted per send; reset monthly.
- Tracking: open pixel, click redirect (also sends a Meta event), unsubscribe link. Workflows can trigger on opens, clicks and unsubscribes.

## Payments (Razorpay)
Checkout creates an order for the amount (minimum from settings, coupon applied), the browser pays, and `verify` checks the signature. The company becomes **Temporary Active** until a Super Admin approves. See [backend](backend.md#billing-subscriptioncontroller-paymentcontroller).

## Storage (Cloudflare R2)
Uploads go through `storage/r2/*` (image, video, media, delete). Avatars, finance receipts and payslips, and ad media use it. Old avatars are deleted on replacement.

## Push (Firebase)
`FcmService` signs in with the Firebase service account file (`FIREBASE_SERVICE_ACCOUNT`, default `firebase-service-account.json` in the project root) and sends to each device token. The mobile app registers tokens at login and at `POST /save-fcm-token`. **Keep this file out of git** (see [security](security-and-known-issues.md)).

## Outbound webhooks
`WebhookDispatchService` posts JSON to customer URLs with an HMAC signature header, so receivers can verify the sender. Workflow step `call_webhook` posts `{event: "workflow.step", source: "leadbajaar_crm", lead, ...}`.

## Environment variables by service

| Group | Variables |
|---|---|
| App | `APP_URL`, `FRONTEND_URL`, `APP_TIMEZONE`, `OLD_LEAD_THRESHOLD_DAYS` |
| Meta | `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`, `FACEBOOK_REDIRECT_URI`, `META_API_VERSION`, `FACEBOOK_WEBHOOK_VERIFY_TOKEN`, `FACEBOOK_DEFAULT_PIXEL_ID` |
| WhatsApp | `WHATSAPP_VERIFY_TOKEN`, `EVOLUTION_API_URL`, `EVOLUTION_GLOBAL_TOKEN`, `EVOLUTION_WEBHOOK_URL`, `EVOLUTION_WEBHOOK_TOKEN` |
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` |
| Mail | `MAIL_*` |
| Storage | `CLOUDFLARE_R2_*` (and legacy `AWS_*`) |
| Push | `FIREBASE_SERVICE_ACCOUNT` |
| Payments | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` |
| Realtime | `BROADCAST_CONNECTION`, `REVERB_*` |
| Queue/cache | `QUEUE_CONNECTION=database`, `CACHE_STORE=database`, `SESSION_DRIVER=database` |
| AI | `COPILOT_API_KEY` / `GROQ_API_KEY` / `OPENAI_API_KEY`, `COPILOT_BASE_URL`, `COPILOT_MODEL` |
| Sync | `LEAD_SYNC_*` |

Values are never listed in docs. Keep them in the server's `.env`.
