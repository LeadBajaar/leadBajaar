# Backend (Laravel API)

Repository: `leadbajar-backend`. Laravel 11, PHP 8.2+, MySQL (SQLite in tests), Laravel Sanctum for login tokens, Laravel Reverb for websockets, the database as queue/cache/session store.

## In plain words

The backend is the "brain and memory" of LeadBajaar. The web app and the phone app are just screens: when you open the Leads page, the screen asks the backend for the leads; when you click "Move to Qualified", the screen tells the backend to do it. The backend also works on its own, without anyone clicking: it pulls new leads from Facebook, sends reminders before meetings, and runs automations. It stores everything in one database and keeps each customer's data separate by tagging every row with the customer's workspace id (`company_id`).

## How a request travels

1. A screen calls `https://api.leadbajaar.com/api/...` with a header `Authorization: Bearer <token>`.
2. **Routing** (`routes/api.php`) finds the controller.
3. **Authentication** (`auth:sanctum`) turns the token into a user.
4. **CheckSubscription middleware** (applied to every API route) blocks users whose company is suspended or expired.
5. The **controller** validates input, filters data by the user's `company_id`, and does the work, often through a **service** class.
6. Side effects that should not slow the response are pushed to the **queue** as jobs (emails, push notifications, workflow steps, WhatsApp sends).
7. The controller returns JSON. If something real-time happened (a new chat message), an **event** is broadcast over Reverb so open screens update.

Public routes (webhooks, booking pages, forms, pixel events) skip step 3.

## Code map

| Folder | What lives there |
|---|---|
| `routes/api.php` | All HTTP routes (about 420). See [API reference](api-reference.md) |
| `routes/console.php` | Scheduled jobs. See [jobs and scheduler](jobs-and-scheduler.md) |
| `routes/channels.php` | Websocket channel permissions (`chat.{id}`) |
| `app/Http/Controllers/` | One controller per feature area; `Admin/`, `Finance/`, `Meta/`, `Webhook/`, `Email/` sub-folders |
| `app/Http/Middleware/` | `CheckSubscription`, `EnsureSuperAdmin`, `InternalTokenAuth`, `NameWorkflowEvent` |
| `app/Models/` | Eloquent models (about 70). See [database](database.md) |
| `app/Services/` | Logic that wraps outside APIs or is too big for a controller |
| `app/Services/Workflows/` | The workflow engine. See [workflow engine](workflow-engine.md) |
| `app/Services/Meta/` | `MetaService`, `MetaSyncService` (ads, pages, pixels, sync) |
| `app/Services/Messaging/` | `WhatsAppSender` (one way to send on any WhatsApp channel), meeting message texts |
| `app/Modules/Evolution/` | The only "module": device WhatsApp (service, repository, jobs, events) |
| `app/Modules/Copilot/` | AI assistant (controller, service, tool registry) |
| `app/Jobs/` | Queued jobs |
| `app/Observers/` | Hooks that react when a Lead, Booking or User is saved |
| `app/Console/Commands/` | Artisan commands run by the scheduler or by hand |
| `app/Events/`, `app/Listeners/` | Broadcast events; mail logging |
| `config/` | Includes `lead_sync.php`, `services.php`, `cors.php` |
| `database/migrations/` | Schema history |
| `tests/` | Feature tests (272 passing) |
| `ai-context/` | Machine-generated knowledge base of every feature and flow; deeper, per-file detail |

## Accounts, roles and tenancy

- **Company** = workspace (tenant). **User** belongs to one company.
- `User.role`: **Super Admin** (platform operator), **Admin**, **Manager**, **Agent**.
- `User.user_type`: **individual**, **agency**, **super_admin**.
- **Agency**: a company that owns client companies through `companies.parent_id`.
- Isolation is by application code: queries filter on `company_id`. There is no Laravel Policy layer; privileged checks are small helper methods inside controllers (for example "is this user an agency or super admin?"). When adding a query, always filter by company.
- Agents only see leads assigned to them; Admins and Managers see all company leads.

### Sign-up and invitation
- `POST /register` creates, inside one transaction, a User (role Admin, type individual), a Company (the workspace), links them, and creates the default pipeline stages. It returns **no token**; the app then calls `/login`.
- Default stages: Lead, Appointment Booked, Qualified, Disqualified, Not Connected, Deal Closed, Closed Won, DNP, Follow Up, Call Back, Consultation (see `StageService`).
- `POST /team/invite` creates a User row immediately with status `Invited`, a random invitation token and a throwaway password, and queues an invitation email. The person finishes with `POST /setup-account`.
- Admins can invite Admin, Manager or Agent only; nobody can change their own role or delete themselves. Removing a member reassigns their leads, bookings and event types to the admin who removed them.

### Login
`POST /login` verifies email and password, optionally stores the mobile push token (when `platform=mobile`), and returns a Sanctum token plus the user. Tokens do not expire on their own; they end on logout or when revoked. Impersonation uses tokens named `super-admin-impersonation` or `agency-impersonation`.

### Subscription gate
`CheckSubscription` runs on every authenticated API call:
1. Always allowed: `/user`, `/logout`, billing, subscription, payments, users routes.
2. Super Admins and Super-Admin impersonation tokens skip the check.
3. No company: `403 NO_COMPANY`.
4. Company status `Suspended`: `403 ACCOUNT_SUSPENDED`.
5. `expires_at` in the past: `402 SUBSCRIPTION_EXPIRED`.
Both apps listen for these and show the renewal screen.

## Feature areas

### Leads (`LeadController`, `LeadDetailController`, `StageController`)
- List with filters; agents restricted to their own.
- **Create/import dedupe:** the phone number is normalised (default country code 91) and matched against existing leads of the same company. A match updates the existing lead (filling empty fields) instead of creating a duplicate.
- Closing: moving a lead to **Deal Closed** or **Closed Won** sets `closed_at`.
- Notes are appended with a timestamp (India time); tags, tasks and an activity timeline are separate rows.
- Facebook leads older than the reactivation threshold (`OLD_LEAD_THRESHOLD_DAYS`, default 7) that resubmit a form are marked as **reactivated** and raise a distinct notification.
- Bulk actions: delete, change stage, change status, assign, export, import.
- Payments recorded against a lead recalculate `leads.paid_amount` as the sum of all completed payments.
- New leads and stage changes send Conversions API events to Meta when a CAPI integration exists (see [integrations](integrations.md)).

### Meetings (`EventTypeController`, `BookingController`, `CalendarController`, `GoogleIntegrationController`)
- **Event type** ids are random strings (not numbers). Reading an event type, checking availability and creating a booking are **public** so guests can book.
- Availability honours working hours, buffers before and after, minimum notice, daily/weekly limits, and conflicts with the connected Google Calendar.
- Booking creation locks the competing rows (`lockForUpdate`) to prevent double booking; group events count invitees against `max_invitees`.
- Booking form answers are mapped to lead fields by matching question text (such as "phone", "email", "city"), so renaming a question can break mapping.
- Times are stored in UTC. A legacy timezone cutover date (`app.timezone_cutover`, default 2026-06-16) makes older bookings convert differently; do not remove it without migrating old data.
- Notifications: confirmation emails go to the guest if the company has email enabled, and to the owner if they opted in.
- `meetings:send-reminders` (every 5 minutes) emails hosts once a meeting is within 35 minutes (a failed send is retried), and, if the company switched it on in Settings → Meeting messages, reminds the lead at the chosen time (15 minutes to 1 day before). Other messages to leads come from workflows.
- Google: only the refresh token is stored; an access token is requested for each use. Scopes are merged over time (calendar, contacts, and so on).

### Conversations
- **Live Chat** (`LiveChatController`, `ChatHistoryController`) reads and writes WhatsApp Cloud messages stored in `chat_histories`. Conversations are derived by grouping messages, not stored. Opening a conversation marks its messages read. Phone numbers match in several formats (with or without `+`, 91 prefix).
- **Device inbox** (`EvolutionInboxController`) uses `evolution_*` tables. Sending saves the message immediately as "pending" and queues delivery, so it appears instantly.
- Real-time: `WhatsAppMessageEvent` and the Evolution events are broadcast through Reverb.

### Chatbots (`ChatbotFlowController`)
- A flow is a graph (`nodes`, `edges`) saved as JSON. `channel_type` is `meta` (Cloud) or `evolution` (device).
- Matching an incoming message: exact trigger text first, then an active session in progress, then a wildcard trigger `*`.
- The Cloud engine supports text, template, buttons and link buttons with routing on the clicked button. The device engine supports plain text only and follows the first outgoing edge.
- Text supports spintax `[hi|hello]` and `{{name}}`.
- New leads can receive a welcome flow whose trigger is `@leadform` (`ChatbotWelcomeService`).
- AI replies: the device chatbot can answer from the company's AI knowledge base (`ai_knowledge_base`) via an LLM; settings under `evolution/ai/*`.
- Flows are looked up by user for execution but company for editing; be careful when changing either.

### Forms and webhooks
- **LB Forms:** public render and submit by slug. Every submission is stored; a lead is created automatically when a phone or email can be found by matching field names. A `website_form` workflow event fires.
- **Incoming webhook:** each webhook integration has a UUID URL `/webhooks/incoming/{uuid}` that maps payload fields to a lead and fires `webhook_received`.
- **Outgoing:** `WebhookDispatchService` sends signed (HMAC) events.
- **Facebook lead forms:** `LeadformWebhookController` receives Meta webhooks; `AutomatedLeadSyncService` backfills (see [jobs](jobs-and-scheduler.md)).

### Email (`Email/*` controllers, `SendCampaignEmailJob`, `SendAutomationEmailJob`)
- A company can store its own SES or SMTP settings (`email_configurations`); only one is active. The platform default mailer is used otherwise.
- Campaigns queue one job per recipient. Opens use a 1x1 pixel, clicks redirect through the API, unsubscribe is a public link.
- Monthly quota per plan is counted in `companies.monthly_email_count` and reset on the 1st; the automation email job stops at the limit (a limit of -1 means unlimited).
- `MailSentListener` records every outgoing email.

### Notifications
- In-app feed in `lead_notifications`. Banners are notifications of type banner; `GET /notifications?banner=1` returns only unread banners.
- Push: users can have several devices (`user_devices`); falls back to the single `users.fcm_token`. Only mobile logins save tokens. Push defaults on; email defaults off for new-lead and meeting-booked events.
- Sending is by `FcmService` using the Firebase service account file.

### Billing (`SubscriptionController`, `PaymentController`)
- Upgrade: `create-order` (Razorpay) then `verify` (signature check). A verified payment sets the company to **Temporary Active** and plan **pro**, and a **Super Admin approval** (`POST /admin/payments/{id}/approve`) makes it fully Active. Renewal adds a month on top of the current expiry if still valid, otherwise from today.
- Coupons can be fixed or percentage, with usage limits and expiry. Minimum payment is a platform setting (default 999).
- Lead payments (`/payments`) are a separate feature: money the customer collects from their own leads.
- Invoices are generated for each purchase.

### Analytics and dashboard
`DashboardController::stats` returns counts, a 12-month trend (two grouped queries) and recent activity. `AnalyticsController` powers the Analytics page; `PaymentController::revenueAnalytics` powers revenue.

### Agency and Super Admin
- `AgencyController`: onboard client (creates owner user, company with `parent_id`, default stages), renew (+30 days), delete client, stats, impersonate (`agency-impersonation` token).
- `SuperAdminController` and `Admin/*`: companies, users, plans (renaming a plan cascades to companies), coupons, broadcasts (`SendPlatformBroadcastJob`), client health scoring (`ClientHealthService`), tester requests.
- `Finance/*`: the operator's own books. See [platform administration](platform-admin.md).

### Copilot (`app/Modules/Copilot`)
Chat endpoint that calls an OpenAI-compatible LLM (defaults to Groq, model `llama-3.3-70b-versatile`; configurable with `COPILOT_API_KEY`, `COPILOT_BASE_URL`, `COPILOT_MODEL`). The model can call tools registered in `CopilotToolRegistry`: create lead, search leads, get CRM stats, update lead stage, create booking. Every tool runs as the signed-in user.

### Errors and logs
`ErrorLogController` receives frontend errors (`POST /errors/log`) and shows them to the Super Admin. Requests that log must exclude secrets; log files are cleaned after 30 days.

## Conventions for contributors
- Always scope by `company_id`.
- Validate with `$request->validate()` or Form Requests.
- Never log passwords, tokens or full request bodies; use `$request->except([...])`.
- Wrap external HTTP in a service and handle failures without breaking the user's action.
- New scheduled work goes in `routes/console.php` with `withoutOverlapping()`.
- Add a feature test in `tests/Feature/`. The suite runs on SQLite (`php artisan test`).
- Before editing a controller or service, check it is live: the codebase contains some duplicate or dead implementations (see [known issues](security-and-known-issues.md)).
