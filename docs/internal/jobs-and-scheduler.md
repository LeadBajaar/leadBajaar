# Jobs, scheduler and background work

## In plain words

Some things happen when a person clicks a button. Many more happen on their own: new leads are pulled from Facebook every 15 minutes, a reminder goes out 30 minutes before a meeting, the "no reply after two days" follow-up fires at the right moment. These run in the background through two always-on helpers: the **scheduler** (a clock that starts tasks at set times) and the **queue worker** (a worker that does tasks one by one). If either stops, those features stop silently, so they are the first things to check when "automation is not working".

## The three processes

| Process | Command | What it does | If it stops |
|---|---|---|---|
| Scheduler | Cron every minute: `php artisan schedule:run` (or `schedule:work` locally) | Starts the timed commands below | No syncs, reminders, digests or workflow wake-ups |
| Queue worker | `php artisan queue:work` | Runs queued jobs: emails, push, WhatsApp sends, workflow steps, campaign emails | Messages and automations pile up in the `jobs` table |
| Websocket server | `php artisan reverb:start` | Live chat and live notifications | Screens still work but need refresh |

The queue, cache and sessions use the **database** (`QUEUE_CONNECTION=database`). Failed jobs are kept in `failed_jobs`; retry with `php artisan queue:retry all`. Restart the worker after every deploy (`php artisan queue:restart`) so it loads new code.

## Scheduled commands

Defined in `routes/console.php` (and two finance tasks in `bootstrap/app.php`). Output goes to files under `storage/logs/`.

| When | Command | Purpose |
|---|---|---|
| Every minute | `workflows:run` | Wake waiting workflow runs; start timed triggers (no reply) |
| Every 5 min | `meetings:send-reminders` | Email hosts about meetings within 35 minutes; remind leads when the company turned that on |
| Every 5 min | `meta:retry-failed-leads` | Retry Facebook leads that failed to save |
| Every 15 min | `leads:auto-sync --hours=2 --strategies=recent` | Pull recent leads from Facebook |
| Every 15 min | `meta:poll-leads` | Poll tracked page forms |
| Hourly | `leads:auto-sync --hours=24 --strategies=gap_fill` | Fill gaps in the last 24 hours |
| Hourly | `leads:monitor --hours=24 --alert-threshold=10` | Sync health check |
| Daily 00:01 | `finance:detect-churn` | Mark churned subscriptions |
| Daily 00:05 | `finance:process-recurring` | Create recurring expenses |
| Daily 02:00 | `leads:auto-sync --hours=24 --strategies=recent,gap_fill,comprehensive` | Full day re-sync |
| Daily 04:00 | `logs:clear --days=30` | Delete old logs |
| Daily 08:00 | `subscriptions:check-expiring` | Expiry reminder emails (5, 2, 1 days before) |
| Daily 10:00 | `leads:check-inactivity` | Flag leads with no activity in 7 days |
| Sunday 03:00 | `leads:auto-sync --hours=168 --strategies=...,full_history` | Deep weekly recovery |
| Monday 08:00 | `users:send-weekly-digest` | Weekly performance email |
| 1st of month 00:00 | `companies:reset-email-counts` | Reset email quotas |

Manual-only commands: `leads:merge-duplicates`, `leads:normalize-phone-numbers`, `leads:find-old-reactivations`, `leads:update-reactivation-dates`, `meta:check-tokens` (checks Meta token expiry and notifies users; not scheduled, so run it periodically or add it), `leads:show-config`, `leads:show-todays`, `leads:auto-sync --dry-run`.

`withoutOverlapping()` stops a slow run from being started again on top of itself.

## Queued jobs (`app/Jobs`, `app/Modules/Evolution/Jobs`)

| Job | Purpose |
|---|---|
| `AdvanceWorkflowRun` | Run the next step of a workflow run |
| `SendWhatsAppMessage` | Send one WhatsApp Cloud message (templates to leads) |
| `SendMeetingMessage` | Send meeting notifications |
| `SendLeadCapiEvent` | Send one CRM event (Lead, LeadQualified, Purchase, stage) to Meta's Conversions API; 5 tries with backoff, drops events older than about 6 days |
| `SendAutomationEmailJob` | Send a workflow email; enforces the monthly quota |
| `SendCampaignEmailJob` | Send one campaign email to one recipient |
| `SendPushNotificationJob` | Send push to a user's devices |
| `SendPlatformBroadcastJob` | Fan out a Super Admin announcement |
| `UpdateAccountStatusJob` | Refresh account status |
| `ProcessEvolutionWebhookJob` | Store device WhatsApp messages and events |
| `ProcessEvolutionChatbotJob` | Run the device chatbot for an incoming message |
| `SendEvolutionMessageJob` | Deliver a device message |
| `MarkEvolutionMessagesAsReadJob` | Mark device messages read |

## Observers (run inside the request when a record is saved)

| Observer | On | Does |
|---|---|---|
| `LeadObserver` | Lead | Notifications and side effects of new or changed leads |
| `WorkflowLeadObserver` | Lead | Fires `lead_created` and `stage_changed` |
| `WorkflowBookingObserver` | Booking | Fires `appointment_status` for booked, rescheduled, cancelled and outcomes |
| `MeetingMessageObserver` | Booking | Meeting notifications |
| `UserObserver` | User | New-user setup |

## Events (websockets)
`WhatsAppMessageEvent`, `MessageSent`, `PlatformAnnouncementEvent`, and the Evolution events `EvolutionMessageCreated` and `ConversationUpdated`. The channel `chat.{id}` is private (only user `id` may listen).

## Operating guide

| Question | Answer |
|---|---|
| Is the scheduler alive? | Run `php artisan schedule:list` and check `storage/logs/*sync*.log` timestamps |
| Is the queue backing up? | `SELECT COUNT(*) FROM jobs` should hover near zero |
| Something failed once | `failed_jobs` table or `php artisan queue:failed` |
| Run a sync now | `php artisan leads:auto-sync --hours=24 --strategies=recent` (or "Sync now" in the app) |
| Test without sending | `leads:auto-sync --dry-run` |
| After deploy | `php artisan migrate --force`, `queue:restart`, clear config cache |
