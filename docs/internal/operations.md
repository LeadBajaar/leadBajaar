# Release and operations

## Release checklist
1. `main` up to date; web `tsc` and `jest` pass; backend `php artisan test` passes.
2. Deploy backend, then run `php artisan migrate` (the latest speed-index migration is `2026_12_16_000001_add_speed_indexes`).
3. Deploy web with correct `.env.production` (see [environments](environments.md)).
4. Confirm the queue worker and scheduler are running (see below).
5. Smoke test: sign in, dashboard, lead create, WhatsApp inbox, booking page.

## Processes that must run in production
| Process | Command | Why |
|---|---|---|
| Queue worker | `php artisan queue:work` | Workflows, emails, webhooks |
| Scheduler | cron `* * * * * php artisan schedule:run` | Lead sync, reminders, digests |
| Websockets | `php artisan reverb:start` | Live chat and notifications |

## Scheduled jobs
Lead sync (15 min, hourly, daily, weekly), health monitor, meeting reminders/follow-ups (5 min), inactivity check (daily), expiring subscriptions (daily), weekly digest (Monday), monthly email-quota reset, log clean-up.

## Troubleshooting
| Symptom | Check |
|---|---|
| Leads from Facebook missing | Token expiry (`meta:check-tokens`), `leads:monitor` output, webhook subscription |
| Workflows not firing | Queue worker and scheduler running; workflow enabled |
| Live chat not updating | Reverb running; host/port/scheme in `.env.production` |
| Slow pages | Run migrations (indexes); check `/dashboard/stats` query count; cached UI shows last data first |
| WhatsApp not sending | Cloud API token/template approval, or Evolution instance connection |

Useful commands: `leads:auto-sync --dry-run`, `leads:show-config`, `leads:show-todays`, `leads:merge-duplicates`, `leads:normalize-phone-numbers`.

## Open items
Production `.env` review (debug off), CORS domain list, `.env.production` domains, mobile launcher icon regeneration, deciding the app branch merge.
