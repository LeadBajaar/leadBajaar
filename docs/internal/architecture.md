# Architecture

Deep dives: [backend](backend.md), [web app](web-app.md), [mobile app](mobile-app-dev.md), [database](database.md), [integrations](integrations.md), [workflow engine](workflow-engine.md), [jobs and scheduler](jobs-and-scheduler.md), [security and known issues](security-and-known-issues.md).

## Repositories
| Repo | Stack | Role |
|---|---|---|
| `leadbajaar1.0` | Next.js 15 (App Router), TypeScript, Tailwind, shadcn/ui | Web app |
| `leadbajar-backend` | Laravel 11, PHP 8.2+, MySQL, Sanctum | REST API, jobs, webhooks |
| `leadbajaar-website` | Next.js | Marketing site (features, pricing, help) |
| `leadbajaarApp` | React Native | Mobile app |

External services: Meta (Graph, Marketing, Conversions APIs, WhatsApp Cloud), Evolution (device WhatsApp), Google (OAuth, Calendar), Amazon SES/SMTP, Cloudflare R2, Firebase Cloud Messaging, Laravel Reverb (websockets).

```
Browser / Mobile ──HTTPS──► Laravel API ──► MySQL
                                │   ├─► Queue worker + Scheduler (workflows, sync, reminders)
                                │   ├─► Reverb websockets (live chat, notifications)
                                │   └─► Meta / WhatsApp / Google / SES / R2 / FCM
Meta, WhatsApp, forms ──webhooks──► Laravel API
```

## Multi-tenancy
Each `Company` is a tenant; users, leads, integrations and settings carry `company_id`. Roles: Super Admin, Admin, Manager, Agent. Account types: individual, agency, super_admin. Agencies own child companies. Auth uses Sanctum bearer tokens; impersonation tokens are named `super-admin-impersonation`.

## Web app conventions
1. **Pages are composition only.** When a page passes ~200 lines, move logic into `hooks/` beside it (see `leads/`).
2. **Decompose components** over ~150-200 lines into a folder with a lean top file (see `components/sidebar/`).
3. **API layer:** one `.api.ts` per domain in `src/lib/api/` with matching types in `src/lib/api/types/`; no `any` in new code.
4. **Data fetching:** React Query for new server data. For simple lists, `useCachedList` (`src/lib/fetchCache.ts`) gives stale-while-revalidate behaviour.
5. **Dead code:** search before adding; remove orphans.
6. **Tests:** Jest, with a `.test.ts` next to any new pure utility.
7. **Design:** follow [DESIGN.md](../../DESIGN.md); do not redesign screens unasked.

## Caching and speed
- `UserContext` and the dashboard keep a token-scoped cache in localStorage (`lb_user_cache_v1`, `lb_dashboard_cache_v1`), cleared on logout (`clearSession`).
- Lazy-loaded Copilot widget, grouped dashboard queries, DB indexes on leads, notifications and bookings, 2-hour CORS preflight cache.

## Navigation and access
`src/components/sidebar/nav-config.ts` lists routes with `roles`, `types` and a plan `feature` key. `RoleGuard` and `hasFeature()` enforce them in the UI; the API enforces independently.

## Known issues to track
- `/live-chat` real-time transport vs polling on the Evolution inbox; verify after deploys.
- Two Google Calendar paths existed; the Integrations-based one is the working one.
- `/ads/campaigns` and `/ads/performance` are routed but not linked in some navigations.
- Developer Hub pages are static documentation.
- CORS `allowed_origins` is `*`; needs a decided domain list before tightening.
