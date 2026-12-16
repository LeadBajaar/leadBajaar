# Security and known issues

Status as of **16 December 2026**. Items come from reading the code in all four repositories. "Verified" means checked in the current code; "audit" means reported by the July 2026 code audit in `leadbajar-backend/ai-context/known-issues/` and not re-tested.

## In plain words

This page is the honest list of weak spots: things that could expose customer data, things that are broken, and things that look duplicated and confusing. None of it stops the product working day to day, but the first section should be handled before anything else, because it concerns secrets.

## 1. Fix first (security)

| # | Issue | Status | Why it matters | What to do |
|---|---|---|---|---|
| S1 | **A Firebase service-account key file (`firebase-service-account.json`) is committed to the backend repository**, and `google-services.json` too | Verified (tracked since commit `25caa03`) | Anyone with repo access, now or from history, can send push notifications as the company and read Firebase project data | Revoke and rotate the key in Google Cloud / Firebase, remove the file from git and `.gitignore` it, store the new key only on the server (path in `FIREBASE_SERVICE_ACCOUNT`). Removing it from history needs a history rewrite; rotating is the essential step |
| S2 | **The mobile app saves email and password in plain text** on the phone (`saved_logins`) | Verified | Device theft, backups or malware can read passwords | Stop saving passwords; keep only the email (the web app already does this) |
| S3 | **Webhook verification tokens are fixed strings in code** (`123abc` for WhatsApp Cloud and Facebook lead forms) | Verified | Anyone who knows the token can subscribe to or spoof the verify step | Read tokens from `.env` and set strong values (`WHATSAPP_VERIFY_TOKEN`, `FACEBOOK_WEBHOOK_VERIFY_TOKEN`), then update them in Meta |
| S4 | **Webhook endpoints are not rate limited or signature-checked** (Meta, WhatsApp, Evolution, generic) | Audit | Floods or forged payloads | Verify Meta's `X-Hub-Signature-256` header, add throttling |
| S5 | **CORS allows every origin** (`allowed_origins = ['*']`) | Verified | Any website can call the API from a browser if it has a token; widens attack surface | Decide the list of real origins (app, website, customers' embedded forms and booking pages) and tighten |
| S6 | **No database-level tenant isolation** | By design | One missing `company_id` filter leaks another customer's data | Keep the scoping rule in code review; consider a global scope on tenant models |
| S7 | **No central authorization layer** | Verified | Role checks are copied into about 11 controllers and can drift | Introduce Laravel Policies or one shared helper |
| S8 | Access tokens never expire | Verified | A stolen token works until logout | Set a Sanctum expiry and refresh flow |
| S9 | Secrets in logs | Fixed for passwords and tokens in login and four controllers (Dec 2026); re-check any new `Log::info($request->all())` | Credentials in log files | Always use `$request->except([...])` |
| S10 | `.env.production` in the web app has `localhost` values (`NEXTAUTH_URL`, Reverb host/port/scheme) | Verified | Wrong URLs in production builds | Set real public domains |
| S11 | `.env.local` points development at the **production** API | Verified | Dev actions change real data | Point to `http://localhost:8000/api` |
| S12 | Debug mode and log level in the production `.env` not yet reviewed | Open | Debug pages leak internals | Confirm `APP_DEBUG=false` |

Good practice already in place: PII is SHA-256 hashed before it is stored or sent to Meta; webhooks are HMAC-signed outbound; Facebook and device tokens are encrypted or stripped from API responses (`has_token` flag instead of the token); release keystores are git-ignored in the app repo; the tracking-pixel and error-log endpoints are rate limited.

## 2. Confirmed bugs and broken paths

| Issue | Status | Impact |
|---|---|---|
| `finance:detect-churn` (scheduled daily) imports `App\Models\ChurnLog`, but the model lives in `App\Models\Finance\ChurnLog` | Verified | The command fails every night; churn is only detected through the manual button/route |
| `CheckSubscription` recognises only the `super-admin-impersonation` token name, not `agency-impersonation` | Verified | An agency logging in as a client whose plan expired is blocked |
| `meta:poll-leads` (every 15 minutes) | Audit says it does little | Facebook leads rely on the webhook and `leads:auto-sync` |
| No queued job sets retries (`$tries`) or a `failed()` handler (only the Evolution chatbot job does) | Verified | Failures can be silent or retried with defaults; automation emails mark `sent` before the send is attempted (audit) |
| Rate-limit retry settings for the Meta API are read but not used | Audit | Rate-limited calls fail instead of waiting |
| `PUT /automated-sync/configuration` validates but does not save | Audit | The setting screen has no effect |
| Mobile chat polls instead of using websockets | Verified | Delay and battery cost |
| Web: `/live-chat` real-time listener is disabled; the device inbox polls | Audit | Chat may need refresh |
| Plan limits (leads per month) | Not found in lead creation code | The Plans page lists limits; the code enforces only the monthly **email** quota and the subscription state. Confirm the intended enforcement before promising limits in sales conversations |
| Lead stage is stored as text | By design | Renaming a stage updates all leads; typos create phantom stages |
| Technical debt in time zones | By design | A cutover date (`app.timezone_cutover`) makes older bookings convert differently |

## 3. Duplicate or dead code (confirm traffic before deleting)

- `FacebookWebhookController` (route commented out) vs the live `LeadformWebhookController`; `Meta\MetaWebhookController` also overlaps. Confirm which URL Meta actually calls.
- `CalendarController` Google/Outlook refresh stubs (the live path is `GoogleIntegrationController`).
- `LegacyBookingService`: marked for deletion after July 2026.
- Old drip-sequence tables (`automation_*`): replaced by Workflows.
- Web: `/ads/campaigns` and `/ads/performance` routed but not linked in some navigations; dead folders under `src/components/leads`, `chat` and `automated-sync`.
- A leftover debug file written by the Facebook webhook (`leadFormResponses.txt`).
- Untracked developer scripts in the backend root (`check_flows.php`, `test_*.php`, `fix_*.php`, `scratch_*.php`, `routes.json`, `routes.txt`): keep out of production and out of git.

## 4. Operational risks

| Risk | Mitigation |
|---|---|
| Scheduler or queue worker not running | Monitor them (see [jobs](jobs-and-scheduler.md)); alert on a growing `jobs` table |
| The `database` queue is slow at scale | Move to Redis when volume grows |
| Meta token expiry | Run `meta:check-tokens` on a schedule; tell customers to reconnect when notified |
| Unofficial WhatsApp device linking (Evolution) | Offer the Cloud API for high volume |
| Facebook/Meta calls run inside user requests | A slow Meta response slows the user; queue them over time |
| iOS app has the template bundle id | Not shippable to the App Store until set |
| Deployed backend and web must change together | Deploy API first, then web |

## 5. Suggested order of work

1. Rotate the Firebase key and remove it from git (S1).
2. Remove password saving in the mobile app (S2).
3. Move webhook tokens to `.env` and verify Meta signatures (S3, S4).
4. Fix production `.env` values (S10, S12) and decide the CORS list (S5).
5. Fix the churn command and agency impersonation.
6. Add job retries and failure handlers.
7. Decide and enforce plan limits.
8. Clean duplicates.
