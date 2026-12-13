# LeadBajaar automation catalog

Every trigger and action found by reading the code. Nothing was changed, no migration was run and no outside service was called.

## Changes since this audit

The tables below show the code as audited, before these changes. Details are in [CHANGES.md](CHANGES.md). All are on the `workflows` branch, not yet released.

- Now offered in Workflows: assign a lead (including round robin), notify a team member, create a task, add or remove a tag, call a webhook, add a note, update a lead field (temperature, deal value, city, profession, company).
- Old sequences (SEQ) are removed.
- Problems 1 to 6 under "Problems found along the way" are fixed. The WhatsApp Bot has since been removed from the CRM; its service still has to be switched off.
- Also in Workflows: before and after a meeting triggers, and emails written in the step.
- The automatic messages to leads (meeting confirmation, reminder, follow-up, stage change email, welcome and meeting WhatsApp) are removed; ready-made workflows replace them.

## Read this first

- **Workflows exists only on the `workflows` branch** (web and backend). It is not pushed or merged, so `main` and production do not have it. It also needs its migration, `queue:work` and `schedule:work`.
- **LIVE means traced in code** from the builder to the line that does the work, on that branch. Nothing was tried against real WhatsApp, Meta, Google or email accounts.

## Summary count

| Status | Triggers | Actions | Total |
|---|---|---|---|
| LIVE | 17 | 11 | 28 |
| UI ONLY | 1 | 7 | 8 |
| HIDDEN | 3 | 27 | 30 |
| MISSING | 19 | 10 | 29 |
| UNVERIFIED | 1 | 2 | 3 |
| **All** | **41** | **57** | **98** |

| Group | LIVE | UI ONLY | HIDDEN | MISSING | UNVERIFIED | Total |
|---|---|---|---|---|---|---|
| Lead / Contact | 2 | 0 | 3 | 4 | 0 | 9 |
| Conversations | 12 | 8 | 5 | 2 | 1 | 28 |
| Forms | 2 | 0 | 0 | 3 | 0 | 5 |
| Meetings | 4 | 0 | 4 | 2 | 0 | 10 |
| Tasks | 0 | 0 | 1 | 2 | 0 | 3 |
| Pipeline | 3 | 0 | 1 | 3 | 0 | 7 |
| Marketing and Ads | 0 | 0 | 6 | 1 | 1 | 8 |
| Email | 4 | 0 | 3 | 1 | 0 | 8 |
| Payments | 0 | 0 | 1 | 2 | 0 | 3 |
| Team | 0 | 0 | 3 | 3 | 0 | 6 |
| Integrations | 1 | 0 | 2 | 2 | 1 | 6 |
| Time-based | 0 | 0 | 1 | 4 | 0 | 5 |

HIDDEN includes things that already run by themselves (for example the stage-change email) but that no screen lets you choose or change.

## Key

| Short | Meaning |
|---|---|
| T / A | Trigger / Action |
| WF | Workflows builder (`workflows` branch) |
| SEQ | Old automation sequences (no create screen on this branch; `main` still has one) |
| SW | "Instant messages" switches on the Automations page |
| CB | WhatsApp Cloud chatbot builder |
| EB | WhatsApp device (Evolution) chatbot builder |
| PB | Personal WhatsApp bot builder |
| API | API route only, no screen |
| none | No builder |
| BE/ | `leadbajar-backend/` |
| FE/ | `leadbajaar1.0/src/` |
| Effort | Work needed to offer it in Workflows: **S** about a day or less, **M** a few days, **L** a week or more. "-" means already offered. These are estimates. |

## Lead / Contact

| T/A | Name | Status | Builders | Data it gives or needs | Proof | Effort |
|---|---|---|---|---|---|---|
| T | Lead created | LIVE | WF, SEQ | lead, source. Imports and syncs are skipped unless "include imported" is on | BE/app/Observers/WorkflowLeadObserver.php; BE/app/Services/Workflows/WorkflowEngine.php; BE/app/Observers/LeadObserver.php | - |
| T | Lead added to a workflow by hand | LIVE | WF | chosen lead | BE/app/Http/Controllers/WorkflowController.php (enroll) | - |
| T | Lead field updated (other than stage) | MISSING | none | lead, field, old and new value | only stage changes are watched, BE/app/Observers/WorkflowLeadObserver.php | M |
| T | Tag added or removed | MISSING | none | lead, tag | tags are saved in BE/app/Http/Controllers/LeadDetailController.php with no event | M |
| T | Note added | MISSING | none | lead, note | BE/app/Http/Controllers/LeadDetailController.php | S |
| A | Create a lead | HIDDEN | API (Copilot assistant) | name, phone, email | BE/app/Modules/Copilot/Services/CopilotToolRegistry.php | S |
| A | Update a lead field | MISSING | none | lead, field, value | no step in BE/app/Services/Workflows/Steps/ | S |
| A | Add or remove a tag | HIDDEN | none (lead screen, by hand) | lead, tag | BE/app/Http/Controllers/LeadDetailController.php; FE/lib/api/lead-detail.api.ts | S |
| A | Add a note | HIDDEN | none (lead screen, by hand) | lead, text | BE/app/Http/Controllers/LeadDetailController.php | S |

## Conversations

| T/A | Name | Status | Builders | Data it gives or needs | Proof | Effort |
|---|---|---|---|---|---|---|
| T | WhatsApp message with a chosen word (device) | LIVE | WF | lead, message text, channel. Only messages under 5 minutes old | BE/app/Modules/Evolution/Jobs/ProcessEvolutionWebhookJob.php | - |
| T | WhatsApp message with a chosen word (Cloud API) | LIVE | WF | same. Only for numbers that already are leads (last 10 digits). No test covers this hook | BE/app/Http/Controllers/WhatsAppWebhookController.php (startWorkflows) | - |
| T | Any reply from a lead / wait for reply | MISSING | none | lead, message. The word is required today | BE/app/Services/Workflows/Definition.php | M |
| T | Cloud chatbot: message equals keyword, or `*` | LIVE | CB | contact number, text. Whole message must match | BE/app/Http/Controllers/WhatsAppWebhookController.php (processChatbotResponse) | - |
| T | Device chatbot: message equals keyword, or `*` | LIVE | EB | contact number, text. `*` fires once per contact | BE/app/Modules/Evolution/Jobs/ProcessEvolutionChatbotJob.php | - |
| T | Cloud chatbot: button reply | LIVE | CB | button id or button text. Only inside a running flow | BE/app/Http/Controllers/WhatsAppWebhookController.php | - |
| T | Cloud chatbot start types: exact match, button, API, schedule, event, regex, intent | UI ONLY | CB | saved as "type:value", which never matches | FE/components/chatbot/flow-builder.tsx (TRIGGER_TYPES) | M |
| T | Personal bot keyword | UNVERIFIED | PB | keyword, match type, state. The bot service is not in these repositories | FE/app/(dashboard)/whatsapp-bot/builder/page.tsx | - |
| T | WhatsApp message delivered or read | HIDDEN | none | message id, status. Recorded only | BE/app/Http/Controllers/WhatsAppWebhookController.php (handleStatusUpdate) | M |
| T | PayPerWA message received | MISSING | none | webhook only writes a log | BE/app/Http/Controllers/PayperwaWebhookController.php | M |
| A | Send WhatsApp: device, Cloud template, PayPerWA template, personal bot | LIVE | WF, SEQ | phone; `{{name}}`, `{{first_name}}`, `{{stage}}`, `{{meeting_time}}`. Personal bot depends on the outside service | BE/app/Services/Workflows/Steps/SendWhatsApp.php | - |
| A | Instant welcome WhatsApp | LIVE | SW | phone, `{{name}}`. Only for leads added by hand, leadform webhook and incoming webhook | BE/app/Services/AutomationService.php (sendWelcomeAutomation) | - |
| A | Chatbot welcome to a new lead (`@leadform` flow) | LIVE | CB | phone, name | BE/app/Services/ChatbotWelcomeService.php | M |
| A | Bot sends text, template or buttons | LIVE | CB | `{{name}}`, `[a\|b]` spin text | BE/app/Http/Controllers/WhatsAppWebhookController.php | - |
| A | Bot sends a link button (URL) | LIVE | CB | label, URL | BE/app/Http/Controllers/WhatsAppWebhookController.php | - |
| A | Bot sends text or media (image, video, audio, document) | LIVE | EB | text, file. Media is not offered in Workflows | BE/app/Modules/Evolution/Jobs/ProcessEvolutionChatbotJob.php | M |
| A | Buttons that branch in the device bot | UI ONLY | EB | sent as a numbered list; every reply takes the first path | BE/app/Modules/Evolution/Jobs/ProcessEvolutionChatbotJob.php | M |
| A | AI agent answers, then moves on or hands to a person | LIVE | EB | system prompt, knowledge base, fallback text | BE/app/Services/AiChatbotService.php; ProcessEvolutionChatbotJob.php (executeNode) | M |
| A | AI fallback when no flow matches (account setting) | HIDDEN | API | account AI settings. No screen calls it | BE/app/Modules/Evolution/Jobs/ProcessEvolutionChatbotJob.php; FE/lib/api/evolution.api.ts (getAiSettings) | S |
| A | Apply the stage the AI suggests | HIDDEN | none | intent and stage are only logged | BE/app/Modules/Evolution/Jobs/ProcessEvolutionChatbotJob.php | S |
| A | Cloud bot: AI step | UI ONLY | CB | - | only `message` steps run, BE/app/Http/Controllers/WhatsAppWebhookController.php | M |
| A | Cloud bot: ask a question and save the answer (input) | UI ONLY | CB | - | same | M |
| A | Cloud bot: condition | UI ONLY | CB | - | same | M |
| A | Cloud bot: call an API | UI ONLY | CB | - | same | M |
| A | Cloud bot: save name / email / phone / custom function | UI ONLY | CB | - | FE/components/chatbot/flow-builder.tsx (PREDEFINED_FUNCTIONS) | M |
| A | Device bot: condition | UI ONLY | EB | - | executeNode handles only message and AI | M |
| A | Stop the bot for one chat | HIDDEN | none (inbox, and when an agent replies) | chat | BE/app/Http/Controllers/EvolutionInboxController.php | S |
| A | Bulk or manual WhatsApp send | HIDDEN | none (leads and live chat screens) | leads, text | BE/app/Jobs/SendWhatsAppMessage.php | M |

## Forms

| T/A | Name | Status | Builders | Data it gives or needs | Proof | Effort |
|---|---|---|---|---|---|---|
| T | Website form (LB Forms) submitted | LIVE | WF | form id, lead. Only if the form creates a lead and has email or phone | BE/app/Http/Controllers/LBFormController.php (publicSubmit) | - |
| T | Facebook lead form submitted | LIVE | WF | form id, lead. No dedicated test | BE/app/Http/Controllers/Meta/MetaWebhookController.php; BE/app/Http/Controllers/LeadformWebhookController.php | - |
| T | Form submitted without creating a lead | MISSING | none | answers. Workflows need a lead | BE/app/Http/Controllers/LBFormController.php | M |
| T | A particular form answer was given | MISSING | none | question, answer | no answer filter in BE/app/Services/Workflows/Definition.php | M |
| A | Send a form link | MISSING | none | form, lead. A link can be typed into a message by hand | no step in BE/app/Services/Workflows/Steps/ | S |

## Meetings

| T/A | Name | Status | Builders | Data it gives or needs | Proof | Effort |
|---|---|---|---|---|---|---|
| T | Meeting booked | LIVE | WF | booking id, event type, lead | BE/app/Observers/WorkflowBookingObserver.php | - |
| T | Meeting rescheduled | LIVE | WF | same | BE/app/Observers/WorkflowBookingObserver.php | - |
| T | Meeting cancelled | LIVE | WF | same | BE/app/Observers/WorkflowBookingObserver.php | - |
| T | Meeting completed or no-show | MISSING | none | booking, outcome | only booked, rescheduled, cancelled in BE/app/Services/Workflows/Definition.php | M |
| A | Instant meeting WhatsApp | LIVE | SW | phone, `{{name}}`, `{{time}}`. Only public bookings | BE/app/Services/AutomationService.php (sendMeetingAutomation) | - |
| A | Confirmation email to lead and host | HIDDEN | none | booking | BE/app/Http/Controllers/BookingController.php (store) | M |
| A | Reminder email about 30 minutes before (fixed time) | HIDDEN | none | booking | BE/app/Console/Commands/SendMeetingReminders.php | M |
| A | Follow-up email 2 to 3 hours after (fixed time) | HIDDEN | none | booking | BE/app/Console/Commands/SendMeetingFollowups.php | M |
| A | Create or cancel a meeting | HIDDEN | API (Copilot assistant creates) | lead, event type, time | BE/app/Modules/Copilot/Services/CopilotToolRegistry.php | M |
| A | Make a real video meeting link | MISSING | none | a fixed example Google Meet link is saved today | BE/app/Http/Controllers/BookingController.php | L |

## Tasks

| T/A | Name | Status | Builders | Data it gives or needs | Proof | Effort |
|---|---|---|---|---|---|---|
| T | Task created or completed | MISSING | none | task, lead | BE/app/Http/Controllers/LeadDetailController.php raises no event | S |
| T | Task due or overdue | MISSING | none | task, due date. No reminder job exists | BE/routes/console.php | M |
| A | Create a task | HIDDEN | none (lead screen, by hand) | lead, title, due date, person | BE/app/Http/Controllers/LeadDetailController.php; FE/lib/api/lead-detail.api.ts | S |

## Pipeline

| T/A | Name | Status | Builders | Data it gives or needs | Proof | Effort |
|---|---|---|---|---|---|---|
| T | Stage changed (single or bulk) | LIVE | WF, SEQ | lead, new stage | BE/app/Observers/WorkflowLeadObserver.php; BE/app/Http/Controllers/LeadController.php (bulkUpdateStage) | - |
| T | Deal stuck in a stage for some days | MISSING | none | lead, stage, days | nothing in BE/routes/console.php | M |
| A | Change stage | LIVE | WF | lead, stage | BE/app/Services/Workflows/Steps/ChangeStage.php | - |
| A | Wait (minutes, hours, days) | LIVE | WF | amount, unit. Skipped in test runs | BE/app/Services/Workflows/Steps/Wait.php; BE/app/Jobs/AdvanceWorkflowRun.php | - |
| A | If / else branch | MISSING | none | a condition on the lead or event. Steps are one straight line | BE/app/Services/Workflows/Definition.php (validate) | L |
| A | Stop when the lead replies or converts | MISSING | none | run, event | BE/app/Services/Workflows/WorkflowEngine.php | M |
| A | Set deal value or expected close date | HIDDEN | none (lead screen) | lead, value, date | BE/app/Http/Controllers/LeadDetailController.php | S |

## Marketing and Ads

| T/A | Name | Status | Builders | Data it gives or needs | Proof | Effort |
|---|---|---|---|---|---|---|
| A | Send Meta conversion "Lead" on new lead | HIDDEN | none (automatic) | pixel or Facebook click id | BE/app/Observers/LeadObserver.php | M |
| A | Send Meta Purchase, LeadQualified or Schedule by stage name | HIDDEN | none (automatic) | stage name from a fixed list | BE/app/Observers/LeadObserver.php; BE/app/Services/FacebookConversionApiService.php | M |
| A | Send Meta CompleteRegistration on new user | HIDDEN | none (automatic) | user | BE/app/Observers/UserObserver.php | S |
| A | Send Meta ViewContent on email click | HIDDEN | none (automatic) | lead | BE/app/Http/Controllers/Email/EmailTrackingController.php | S |
| A | Meta ads automated rules (create, list, delete) | HIDDEN | API | ad account, rule. No page calls it | BE/app/Http/Controllers/Meta/MetaAdsController.php; FE/lib/api/ads.api.ts | M |
| T | Website pixel event | HIDDEN | none | event, hashed visitor data. Not linked to leads | BE/app/Http/Controllers/TrackingController.php | L |
| T | Ad spend or cost per lead crosses a limit | MISSING | none | ad data | none found | L |
| A | Add a lead to a Meta audience | UNVERIFIED | none | audiences page exists; no automatic add was traced | FE/app/(dashboard)/developer/audiences/ | L |

## Email

| T/A | Name | Status | Builders | Data it gives or needs | Proof | Effort |
|---|---|---|---|---|---|---|
| T | Email opened (first time) | LIVE | WF | lead | BE/app/Http/Controllers/Email/EmailTrackingController.php | - |
| T | Email link clicked (first time) | LIVE | WF | lead, URL filter | BE/app/Http/Controllers/Email/EmailTrackingController.php | - |
| T | Unsubscribed from email | LIVE | WF | lead | BE/app/Http/Controllers/Email/EmailTrackingController.php | - |
| T | Email bounced or lead replied by email | MISSING | none | lead, reason | no inbound email handling found | L |
| A | Send email | LIVE | WF, SEQ | lead email, subject, body. Company email must be on | BE/app/Services/Workflows/Steps/SendEmail.php; BE/app/Jobs/SendAutomationEmailJob.php | - |
| A | Email the lead on every stage change | HIDDEN | none (cannot be turned off per stage) | lead email | BE/app/Observers/LeadObserver.php (updated) | M |
| A | Send a campaign to chosen people now | HIDDEN | none (Email Marketing screen) | template, recipients | BE/app/Http/Controllers/Email/EmailCampaignController.php (send); BE/app/Jobs/SendCampaignEmailJob.php | M |
| A | Send a campaign at a later time | HIDDEN | API | `scheduled_at` is stored but nothing reads it, and the dialog does not offer it | BE/app/Http/Controllers/Email/EmailCampaignController.php; FE/components/email/CreateCampaignDialog.tsx | M |

## Payments

| T/A | Name | Status | Builders | Data it gives or needs | Proof | Effort |
|---|---|---|---|---|---|---|
| T | Lead paid / payment failed | MISSING | none | payments here are the platform's own billing | BE/app/Http/Controllers/PaymentController.php | L |
| A | Send a payment link or invoice | MISSING | none | amount, lead | none found | L |
| A | Email before the platform subscription expires (5, 2, 1 days) | HIDDEN | none (automatic) | company subscription | BE/app/Console/Commands/CheckExpiringSubscriptions.php | - |

## Team

| T/A | Name | Status | Builders | Data it gives or needs | Proof | Effort |
|---|---|---|---|---|---|---|
| T | Lead assigned to a person | MISSING | none | lead, user | no watcher for the owner field, BE/app/Observers/WorkflowLeadObserver.php | S |
| A | Assign a lead to a person | MISSING | none | lead, user. Only manual today | no step in BE/app/Services/Workflows/Steps/ | S |
| A | Share leads in turn (round robin) | MISSING | none | list of users | none found | M |
| A | Notify a team member (in app and push) | HIDDEN | none (automatic for some events) | user, title, text, user settings | BE/app/Jobs/SendPushNotificationJob.php; BE/app/Models/LeadNotification.php | S |
| A | Email the owner about a new lead | HIDDEN | none (user setting) | owner email | BE/app/Observers/LeadObserver.php (created) | S |
| A | Weekly summary email (Monday) | HIDDEN | none (automatic) | user | BE/app/Console/Commands/SendWeeklyDigest.php | - |

## Integrations

| T/A | Name | Status | Builders | Data it gives or needs | Proof | Effort |
|---|---|---|---|---|---|---|
| T | Incoming webhook received | LIVE | WF | integration id, lead made from the request | BE/app/Http/Controllers/Webhook/IncomingWebhookController.php | - |
| A | Call a webhook (send data out) | HIDDEN | none. A sender exists but nothing calls it | URL, signed lead data | BE/app/Services/WebhookDispatchService.php | S |
| A | Connect a Google account | HIDDEN | none. The card is not placed on any page | Google sign-in | BE/app/Http/Controllers/GoogleIntegrationController.php; FE/components/integrations/GoogleAccountCard.tsx | M |
| A | Save a lead to Google Contacts | MISSING | none | only an unused table model exists | BE/app/Models/GoogleContactMapping.php | L |
| A | Add to Google or Outlook calendar, or block busy times | UNVERIFIED | API | list and free/busy calls exist, but no code saves calendar logins | BE/app/Http/Controllers/CalendarController.php | L |
| A | Add a row to Google Sheets, post to Slack and similar | MISSING | none | (an outgoing webhook would cover many of these) | none found | M |

## Time-based

| T/A | Name | Status | Builders | Data it gives or needs | Proof | Effort |
|---|---|---|---|---|---|---|
| T | Run on a date or repeating schedule | MISSING | none | date, lead filter | BE/app/Services/Workflows/Definition.php has no time trigger | M |
| T | Before or after a meeting by a chosen time | MISSING | none | booking, offset | only fixed times in SendMeetingReminders.php and SendMeetingFollowups.php | M |
| T | No reply or no activity for N days | MISSING | none | lead, days | none in Workflows | M |
| T | Birthday or other date on a lead | MISSING | none | lead date field | none found | M |
| T | Lead untouched for 7 days (fixed) | HIDDEN | none (emails the user) | leads with status "active" | BE/app/Console/Commands/CheckInactiveLeads.php | M |

## Scheduled jobs (for reference)

From BE/routes/console.php and BE/bootstrap/app.php:

- Lead sync from Meta: every 15 minutes, hourly gap fill, daily at 02:00, weekly. `meta:poll-leads` is scheduled but its sync call is commented out.
- `workflows:run` and `automation:process`: every minute.
- Meeting reminders and follow-ups, and retry of failed Meta leads: every 5 minutes.
- Lead monitor hourly; subscription check 08:00; inactivity check 10:00; weekly digest Monday 08:00; email counter reset monthly; finance churn and recurring billing.
- Written but not scheduled: find old reactivations, update reactivation dates, merge duplicate leads, normalise phone numbers, refresh Meta token.

## Connected apps

| App | Can start a workflow | Can do in a workflow | Also does outside Workflows | Proof |
|---|---|---|---|---|
| WhatsApp Cloud API | Message with a word | Send approved template | Cloud chatbot, live chat, instant switches | BE/app/Http/Controllers/WhatsAppWebhookController.php |
| WhatsApp device (Evolution) | Message with a word | Send message | Device chatbot, inbox, AI agent | BE/app/Modules/Evolution/ |
| Personal WhatsApp bot (outside service) | Nothing | Send message (UNVERIFIED end to end) | Keyword bot, campaigns, groups | BE/app/Services/WhatsAppService.php; FE/components/whatsapp-bot/ |
| PayPerWA | Nothing | Send template | Instant switches; incoming messages only logged | BE/app/Services/PayperwaService.php |
| Meta / Facebook | Lead form submitted | Nothing selectable | Lead sync, conversion events, ads management | BE/app/Http/Controllers/Meta/ |
| Incoming webhooks | Webhook received | - | Creates the lead | BE/app/Http/Controllers/Webhook/IncomingWebhookController.php |
| Outgoing webhooks | - | Nothing | Sender written, never called | BE/app/Services/WebhookDispatchService.php |
| LB Forms | Form submitted | Nothing | Form builder and submissions | BE/app/Http/Controllers/LBFormController.php |
| Email (SMTP) | Opened, clicked, unsubscribed | Send email | Templates, campaigns, system emails | BE/app/Http/Controllers/Email/ |
| Google | Nothing | Nothing | Connect and calendar code, not reachable from screens | BE/app/Http/Controllers/GoogleIntegrationController.php |
| Outlook calendar | Nothing | Nothing | List and free/busy code only (UNVERIFIED) | BE/app/Http/Controllers/CalendarController.php |
| Push notifications (FCM) | Nothing | Nothing selectable | Alerts to users' devices | BE/app/Services/FcmService.php |
| AI providers | Nothing | Nothing in Workflows | Device chatbot AI, Copilot assistant | BE/app/Services/AiChatbotService.php |

## Duplicated logic across builders

1. **Three engines react to the same lead or booking**: Workflows, old sequences and instant switches, plus the chatbot welcome and fixed emails. One new lead can get several welcome messages; one booking can get a switch message, emails and a workflow message.
2. **WhatsApp sending is written many times**: AutomationService.php, ProcessAutomationSequences.php with its jobs, Workflows/Steps/SendWhatsApp.php, ChatbotWelcomeService.php, AutomatedLeadSyncService.php (its own welcome) and several places inside WhatsAppWebhookController.php.
3. **Message placeholders differ**: `{{meeting_time}}` in Workflows, `{{time}}` in instant switches, `{{name}}` only in the chatbots, numbered `{{1}}` in templates.
4. **Bot text handling** (spin text and name) is copied in WhatsAppWebhookController.php and ProcessEvolutionChatbotJob.php.
5. **Two Evolution service classes**: BE/app/Services/EvolutionService.php and BE/app/Modules/Evolution/Services/EvolutionService.php.
6. **Three chatbot builders** (Cloud, device, personal) with different step types and different runtimes.
7. **Booking and lead emails** are sent from controllers, observers and commands, each on its own.
8. **The Automations menu entry is defined twice** with different names ("Rules" in FE/components/ds/shell/nav.ts, "Automations" in FE/components/sidebar/nav-config.ts).

## Problems found along the way

These are outside the catalog but should be looked at. Nothing was fixed.

1. **Turning a Cloud chatbot off does not stop it.** The runtime does not check `is_active` (WhatsAppWebhookController.php).
2. **Every stage change emails the lead** when company email is on, with no screen to control it (LeadObserver.php).
3. **Automation emails do not check the unsubscribe list** (SendAutomationEmailJob.php, used by Workflows and sequences). Campaigns do check it.
4. **A WhatsApp bot secret is used in browser code** (`NEXT_PUBLIC_WHATSAPP_SECRET`, FE/app/(dashboard)/whatsapp-bot/ and FE/components/whatsapp-bot/), so any visitor to those screens can read it. It should move to the server and be changed.
5. **Public bookings save an example meeting link** for video events (BookingController.php).
6. **The Email Marketing screen still lists old sequences** that can no longer be created on the `workflows` branch.

## 10 most useful missing or hidden items

Ordered by likely value to a sales team compared with the work needed. This is a judgement, not something measured.

| # | Item | Today | Effort | Why it matters |
|---|---|---|---|---|
| 1 | Assign the lead to a person, including round robin | MISSING | S to M | The first thing teams automate on a new lead |
| 2 | Notify a team member | HIDDEN | S | Push and in-app alerts already exist |
| 3 | Create a task | HIDDEN | S | Tasks already exist on the lead |
| 4 | Call a webhook | HIDDEN | S | The sender is written; it connects to almost any other tool |
| 5 | Add or remove a tag | HIDDEN | S | Tags already exist |
| 6 | If / else branch | MISSING | L | Without it every lead gets the same path |
| 7 | Any reply received, and stop on reply | MISSING | M | Stops follow-ups being sent to people who already answered |
| 8 | No reply or no activity for N days | MISSING | M | Catches forgotten leads |
| 9 | Time before or after a meeting | MISSING | M | Replaces the fixed reminder and follow-up emails with editable ones |
| 10 | Update a lead field | MISSING | S | Needed to record results of the other steps |
