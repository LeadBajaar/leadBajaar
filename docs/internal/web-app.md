# Web app (Next.js)

Repository: `leadbajaar1.0`. Next.js 15 (App Router), React 18, TypeScript, Tailwind CSS with CSS-variable design tokens, shadcn/ui components, React Hook Form, Axios, React Query (Leads), Sonner toasts, Lucide icons, Laravel Echo for websockets.

## In plain words

The web app is what customers see in the browser. It holds no business data of its own: every page asks the backend for what it needs and shows it. It decides what each person is allowed to see (an Agent does not see Billing), remembers the last thing it showed so pages open instantly, and keeps the look consistent through a shared design system.

## Folder map

```
src/
  app/                       routes (each folder is a URL)
    signin, register, forgot-password, reset-password, setup-account   public auth pages
    onboarding/              first-run questionnaire
    book/, [username]/       public booking pages
    (dashboard)/             everything after login, with the sidebar layout
      dashboard, leads, meetings, live-chat, evolution/, chatbot, automations, analytics,
      ads, integrations/, lb-forms, team, agency, plans, settings, tutorials, developer,
      pixels-capi, admin/ (Super Admin: docs, emails, errors, finance, payments, chatbot-templates)
    api/                     small server routes (bookings, calendar, chat, chatbot, event-types)
  components/                shared UI: sidebar/, page-header/, ui/ (shadcn), auth/, notification-bell/ ...
  contexts/                  UserContext (who is logged in), ErrorContext
  lib/
    config.ts                the one place that sets the API address
    api/                     one file per backend area (leads.api.ts, bookings.api.ts, ...), plus types/
    auth.ts, onboarding.ts, fetchCache.ts, ...
  hooks/                     use-debounce, use-media-query, Echo setup
  styles/globals.css         design tokens (colours, sidebar gradient) for light and dark
docs/                        these documents (bundled into /admin/docs)
ai-context/                  generated developer knowledge base
design/                      design assets
tests/                       Playwright end-to-end tests
```

## Concepts

### API address and client
`src/lib/config.ts` computes `API_BASE_URL` (production `https://api.leadbajaar.com/api`; development `http://localhost:8000/api`, overridable with `NEXT_PUBLIC_API_URL`). `src/lib/api/client.ts` creates the Axios instance: it adds `Authorization: Bearer <token>` from `localStorage`, parses errors into one shape, logs server errors, and on **401** clears the session and sends the user to sign-in. 402 (expired subscription) is handled by the UI so the Subscription Guard can show the renewal screen.

### Domain API modules
One module per backend area (`leads.api.ts`, `workflows.api.ts`, `integrations.api.ts` ...) with typed request and response models in `src/lib/api/types/`. **Rule:** components never call Axios directly and new code does not use `any`.

### Login state
`UserContext` loads `/user`, exposes `user`, `hasRole()`, `hasType()`, `hasPlan()` and `hasFeature(key)`. Super Admins pass every feature check. Otherwise `hasFeature` reads the plan's `features.permissions` (feature key to allowed roles).
A cached copy of the user (`lb_user_cache_v1`, tied to the token) paints the UI immediately while `/user` refreshes in the background; logout (`clearSession`) removes it, along with `lb_dashboard_cache_v1` and the in-memory list caches.

### Access control in the UI
`components/sidebar/nav-config.ts` is the single list of sidebar entries with `roles`, `types` and a plan `feature`. `RoleGuard` wraps a page and redirects to `/unauthorized` or `/signin` when the user does not qualify. The backend enforces independently; the UI check is for experience, not security.

### Data loading and speed
- **Leads** use React Query with keys bound to filters and paging.
- **Dashboard** reads `lb_dashboard_cache_v1` first, then refreshes.
- **Lists** (Team, Event types, LB Forms) use `useCachedList(key, fetcher)`: shows the last result at once, refreshes silently, and keeps one in-memory copy per key.
- **Copilot** widget is loaded lazily (`next/dynamic`).
- **Notifications** banner polling asks only for unread banners (`?banner=1`).

### Real-time
`src/hooks/echo.js` (and a second copy in `src/app/echo.js`) sets up Laravel Echo against Reverb, using `NEXT_PUBLIC_REVERB_APP_KEY`, `_HOST`, `_PORT` and `_SCHEME` from `.env.production`. Live Chat uses the Cloud channel; the device inbox polls.

### Onboarding
`/onboarding` has five steps (about you, business, leads, process, first goal) plus welcome, building and ready screens. Answers are saved to `localStorage.lb_onboarding` and to company settings (`onboarding_profile`). `lib/onboarding.ts` turns them into up to three "Recommended for you" cards on the dashboard.

### Design system
Defined in [DESIGN.md](../../DESIGN.md) and `src/styles/globals.css`: dark shell `#1C1830` with a plum-to-graphite gradient, primary button coral `#D42A2F`, brand coral `#FE4548`, IBM Plex Sans, light and dark themes by CSS variables (`--crm-*`). Do not restyle existing screens without a request.

### Public pages
`/book/[eventTypeId]` and `/[username]/[eventSlug]` are public booking pages; `/lb-f/[slug]` public forms render from the backend form definition. They must work without login and tolerate any timezone.

## Commands

```bash
npm run dev          # builds docs bundle then starts Next with Turbopack on :3000
npm run build        # builds docs bundle then production build
npm run docs:build   # regenerate src/lib/docs.generated.ts from /docs
npm test             # docs bundle + Jest
npx tsc --noEmit     # type check
npm run test:e2e     # Playwright
```

If Turbopack fails on Google fonts, run `NEXT_DIST_DIR=.next-check npx next dev -p 3100` (webpack mode, separate folder).

## Environment variables

| Variable | Used for |
|---|---|
| `NEXT_PUBLIC_API_URL` | Dev-only override of the API address (production ignores it) |
| `NEXT_PUBLIC_REVERB_*` | Websocket host, port, scheme and key |
| `NEXTAUTH_URL`, `NEXTAUTH_SECRET` | next-auth helper routes (Google calendar helpers); must be real values in production |
| `NEXT_DIST_DIR` | Alternate build folder for a parallel dev server |

## Adding a feature (checklist)
1. Add or extend an API module in `src/lib/api/` with types.
2. Create the page under `(dashboard)/<feature>/page.tsx`; keep it thin, move logic to `hooks/`.
3. Add a nav entry (roles, types, feature key) in `nav-config.ts`.
4. Wrap the page with `RoleGuard`.
5. Reuse `PageHeader`, `ui/*` components and tokens.
6. Add a `.test.ts` for any new pure helper.
7. Document it in `docs/` (the Docs page picks it up on restart).
