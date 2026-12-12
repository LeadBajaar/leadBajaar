# LeadBajaar CRM: Product Audit (pre-redesign)

Scope: `leadbajaar1.0` (Next.js frontend). Laravel backend and mobile app were only glanced at. Counts come from grep over `src/` and are approximate. **[guess]** marks anything inferred, not confirmed in code.

---

## 1. Product

**What it is:** a multi-tenant lead-management CRM centred on WhatsApp, Meta (Facebook/Instagram) ads and lead forms. Leads flow in from forms, webhooks, Facebook Lead Ads and WhatsApp. Teams qualify them through a pipeline, chat with them, book meetings and automate follow-ups.

**Who it's for [guess]:** small sales teams and marketing agencies, mostly in South Asia (WhatsApp-first, Pakistan/India). The user types are `agency`, `individual` and `super_admin`. Roles are Super Admin, Admin, Manager and Agent. Agencies manage multiple client accounts ("Clients" page).

**Main user tasks**
1. Capture leads: LB Forms, Facebook Lead Forms, webhooks, WhatsApp, manual add or CSV import.
2. Work the pipeline: filter, assign an agent, change stage, add notes, tasks and tags (`leads`, `leads/[id]`, kanban).
3. Talk to leads: Live Chat (WhatsApp Cloud API) and Evolution Inbox (WhatsApp via the Evolution gateway).
4. Automate: visual chatbot builder, WhatsApp bot, rule automations, email marketing.
5. Book meetings: event types, public booking pages, availability.
6. Run ads and measure: Meta campaigns, performance, Conversion API/pixel, analytics.
7. Admin (Super Admin only): companies, plans, payments, coupons, finance module, error and email logs.

---

## 2. Tech stack

| Area | What's used |
|---|---|
| Framework | Next.js 15.1.11 (App Router, Turbopack dev), React 19, TypeScript. `next.config.ts` sets `ignoreBuildErrors` and `ignoreDuringBuilds`. |
| Styling | Tailwind CSS 3.4 plus a large CSS-variable token layer in `src/styles/globals.css` (about 1000 lines, including legacy `.sidebar`, `.toast` and `.crm-*` classes). `tailwindcss-animate`. |
| Component base | shadcn-style components in `src/components/ui/` on Radix primitives (dialog, select, tabs, tooltip and others), `class-variance-authority`, `tailwind-merge`. |
| Icons | `lucide-react` (194 files). `@tabler/icons-webfont` is still loaded globally but used in about 7 files. A hand-written `components/icons.tsx` holds brand logos. |
| Charts | recharts |
| Flow builders | `@xyflow/react` (chatbot, WhatsApp bot, templates) |
| Drag and drop | `@dnd-kit/*` **and** `@hello-pangea/dnd` (two libraries for one job) |
| Data | `@tanstack/react-query` (partial, mostly on Leads), axios, plain `useEffect` fetches elsewhere |
| Forms | react-hook-form (inconsistent use) |
| Toasts | `sonner` (root layout) plus Radix `toast` plus custom `crm-ui/Toast` |
| Realtime | `pusher-js`, `laravel-echo` (`services/websocket-service.ts`, live chat) |
| Auth | Token in `localStorage` (`lib/auth.ts`), no Next middleware, client-side redirect in `app/page.tsx`. `next-auth` is installed but `lib/auth.ts` rolls its own. |
| Theme | `next-themes`, class-based dark mode |
| Fonts | Google Fonts `@import` of 5 families (DM Sans, Inter, Plus Jakarta Sans, Figtree, Poppins) plus Fontshare Satoshi, all in one CSS `@import` |

---

## 3. Screens

Public (no sidebar): `/` (redirect), `/signin`, `/register`, `/forgot-password`, `/reset-password`, `/setup-account`, `/book/[eventTypeId]`, `/[username]/[eventSlug]` (public booking), `/lb-f/[slug]` (public lead form).

Dashboard shell: `(dashboard)/layout.tsx` with Header, Sidebar, banners, Copilot widget and `SubscriptionGuard`.

| Route | Purpose / main actions |
|---|---|
| `/dashboard` | KPI stat grid, pipeline, activity, meetings card, setup checklist |
| `/leads` | Table, kanban and mobile list. Filters, search, column toggle, bulk delete or stage change, import/export, add lead, assign agent |
| `/leads/[id]` | Lead summary, status stepper, tabs (Overview, Activities, Notes, Tasks), tags, integrations, WhatsApp, call and email shortcuts. Needs the unmigrated backend tables |
| `/meetings`, `/meetings/event-types[/id|/wizard]` | Calendar and bookings list, event-type CRUD, availability wizard |
| `/agency` | Agency client portfolio, manage or impersonate clients |
| `/live-chat` | WhatsApp Cloud inbox, templates, quick replies |
| `/evolution/inbox`, `/evolution/chatbot[/builder]`, `/evolution/settings` | Evolution inbox, chatbot and settings |
| `/chatbot[/builder/[flowId]]`, `/whatsapp-bot[/builder]`, `/automations` | Flow builders and rule automation |
| `/analytics` | Charts, agent performance, source breakdown |
| `/ads/campaigns[/new]`, `/ads/performance` | Meta ads campaigns and metrics |
| `/integrations` + `/whatsapp`, `/evolution`, `/facebook-lead-forms`, `/facebook-auth`, `/meta-capi`, `/webhooks`, `/email-marketing`, `/payperwa` | Connect and configure each channel. Some pages are huge (see Section 6) |
| `/lb-forms[/new|/[id]|/[id]/submissions]` | Form builder and submissions |
| `/pixels-capi` | Pixel and CAPI setup |
| `/team` | Users, roles, invites |
| `/settings` | Profile, company, billing, pipeline stages and more |
| `/plans`, `/tutorials`, `/unauthorized` | Pricing and upgrade, video tutorials, access denied |
| `/developer/*` (9 pages) | Developer hub: API guides, security, report, audiences, assets |
| `/admin/*` (about 14 pages) | Super Admin: companies/users, chatbot templates, emails, errors, payments, finance (dashboard, revenue, expenses, payroll, employees, churn, plans, reports) |

74 `page.tsx` files in total.

---

## 4. Key user flows (reconstructed from code, **[guess]** where noted)

**A. Sign up to first lead**
1. `/register` creates the account and `/setup-account` follows **[guess]**.
2. Land on `/dashboard`, where `SetupChecklist` guides connecting a channel.
3. `/integrations` → pick a source (LB Forms, Facebook Lead Forms or webhook), then connect.
4. The sidebar items for connected integrations appear (`useSidebarState` polls `getConnectedIntegrations`).
5. Leads arrive in `/leads`.

**B. Work a lead**
1. `/leads`: filter or search, then open the row.
2. `/leads/[id]`: check score, contacts and status.
3. Assign an agent, change stage with the stepper or Change select, and add notes or tasks.
4. WhatsApp or Call from the top bar (logs the touch), or open Live Chat.
5. Move to Won or Lost and record the paid amount.

**C. Reply to a customer and book a meeting**
1. `/live-chat` (or Evolution Inbox): select the conversation. The realtime feed comes via Pusher.
2. Reply with a quick reply or template.
3. Share the booking link (`/[username]/[eventSlug]`).
4. The customer books on the public page, and it appears in `/meetings` and on the dashboard Meetings card.

---

## 5. Current design

### Colors
- **Tokens:** `src/styles/globals.css` defines `--crm-*` variables (surfaces 1-4, text, borders, status colors, brand `--crm-primary`/`--crm-accent`, `--crm-ai-from/to`, shell colors). `tailwind.config.ts` maps them to `brand`, `success`/`warning`/`info`/`destructive`/`purple`/`cyan` (each with `-bg`/`-border`), `shell-*`, `text-secondary/tertiary`. Light and dark are both defined.
- **Brand:** `#FE4548` coral, with a coral → amber gradient (`--crm-ai-to: #ff8a3d`) on primary buttons (`button.tsx` default variant), banners, Copilot and AI buttons. Primary buttons are always gradient.
- **Dark shell:** sidebar and topbar use `--crm-shell-bg` (near-black), while the content area is light.
- **Inconsistencies:**
  - Stage and source colors in `leads/types.ts` are hard-coded Tailwind or hex.
  - Brand logo colors and the WhatsApp wallpaper are hex (intentional).
  - 21 to 45 files still carry `dark:` variants next to tokens.
  - About 49 files use raw `bg-[var(--crm-…)]` instead of token classes.
  - `ring` token resolves to `--crm-accent`, so focus rings differ between light and dark if accent differs.
  - Older tokens (`--primary`, `--crm-primary`, `--crm-accent`) overlap.

### Typography
- Default is `Plus Jakarta Sans` (`tailwind.config.ts` `fontFamily.sans`). Sidebar uses `DM Sans` via `--font-nav`.
- **Five or six families are loaded** (DM Sans, Inter, Plus Jakarta, Figtree, Poppins, Satoshi) from a render-blocking CSS `@import`. Poppins, Figtree and Satoshi look unused. This hurts load time.
- Named scale in Tailwind: `text-page-title` (26px), `text-caption`, `text-micro` and others. In practice most text uses arbitrary pixel sizes: `text-[10px]` ×647, `text-[11px]` ×390, `text-[13px]` ×141, `text-[12px]` ×117, `text-[9px]` ×96, `text-[8px]` ×19. Text below 11px is a legibility and accessibility problem.
- Uppercase labels with wide tracking: `tracking-widest` ×249, `tracking-wider` ×249, `tracking-[0.2em]` ×16, in 113 files. `tracking-tighter` ×33 is inconsistent with the rest.

### Spacing
- No spacing scale beyond Tailwind defaults. Page padding is set in `(dashboard)/layout.tsx` (`p-2 sm:p-3 lg:p-4 lg:px-10`) and then repeated inside many pages. Two nested rounded containers (shell `--r-shell` 24px, inner card `--r-sm`) create a frame-in-frame effect.

### Radius
- Tokens `--r-xs…--r-xl`, `--r-pill`, `--r-shell` exist but are rarely used by name. In use: `rounded-xl` ×815, `rounded-full` ×560, `rounded-lg` ×526, `rounded-2xl` ×373, `rounded-md` ×158, plus `rounded-[6px]` ×18 and `rounded-[var(--r-*)]` ×48. A recent sweep collapsed `rounded-3xl` to `2xl`. Cards use xl or 2xl at random.

### Shadows
- `shadow-card` and `shadow-card-md` tokens exist (dark-mode aware). Actual usage: `shadow-sm` ×482, `shadow-md` ×86, `shadow-xs` ×74, `shadow-lg` ×61, `shadow-xl` ×55, `shadow-2xl` ×52, plus arbitrary `shadow-[0_2px_12px_rgba(0,0,0,0.03)]`. The tokens are barely used.

### Animation
- Spinners `animate-spin` ×215, `animate-pulse` ×86, `animate-in` ×80 (tailwindcss-animate), toast keyframes in CSS, hover scales (`hover:scale-105/110/125` ×21). Large decorative blurs (`blur-[120px]`, `blur-3xl`) sit behind modal and hero areas. No `prefers-reduced-motion` handling beyond one block at about `globals.css:876`.

---

## 6. Components

**Reusable and healthy:** `ui/button` (cva variants), `ui/card`, `ui/panel` (tones), `ui/stat-card`, `ui/underline-tabs`, `ui/segmented-control`, `ui/multi-select-filter`, `ui/pagination-bar`, `ui/icon-action`, `ui/temperature-badge`, `page-header/PageHeader`, `state/EmptyState|ErrorState|SkeletonCard`, `lib/integrations.ts`.

**Duplicates to merge**
| Concern | Copies |
|---|---|
| Tabs | `ui/tabs.tsx`, `ui/underline-tabs.tsx`, `crm-ui/Tabs.tsx`, `ui/segmented-control.tsx` |
| Toast | `ui/sonner.tsx` (used), `ui/toast.tsx` + `use-toast.ts`, `crm-ui/Toast.tsx`, `.toast` CSS classes |
| Tooltip | `ui/tooltip.tsx`, `crm-ui/Tooltip.tsx` |
| Skeleton | `ui/skeleton.tsx`, `crm-ui/Skeleton.tsx`, `state/SkeletonCard.tsx`, `state/SkeletonDashboard.tsx`, `.skeleton` CSS |
| Confirm dialogs | `ui/alert-dialog.tsx`, `shared/ConfirmationModal.tsx`, `shared/DeleteConfirmationModal.tsx`, `ui/ErrorDialog.tsx` |
| Pagination | `ui/pagination.tsx`, `ui/pagination-bar.tsx`, `leads/components/PaginationControls.tsx` |
| Calendar | `ui/calendar.tsx`, `ui/custom-calendar.tsx`, `ui/date-range-picker.tsx` |
| Spinner | `ui/loading-spinner.tsx`, `app/loading.tsx`, inline `animate-spin` ×215 |
| Form controls | `ui/input|select|textarea` and `crm-ui/FormControls.tsx` |
| Stat tile | `StatCard` (shared), plus separate inline versions in `analytics/page.tsx`, `admin/page.tsx` (KPI cards) and finance pages |
| Sidebar CSS | `.sidebar*` legacy CSS in `globals.css` plus Tailwind in `components/sidebar/*` |
| Drag and drop | `@dnd-kit` and `@hello-pangea/dnd` |
| Icon sets | lucide plus tabler webfont plus `components/icons.tsx` |
| Notification bell | `notification-bell.tsx` and `notification-bell/` |

**Giant files (split before redesigning):** `admin/page.tsx` (4134 lines), `integrations/whatsapp/page.tsx` (3349), `components/facebook-oauth/FacebookDashboard.tsx` (3257), `meetings/page.tsx` (1874), `integrations/email-marketing/page.tsx` (1303). `leads/page.tsx` is also very large with over 40 state variables.

---

## 7. AI-slop signs

- **Gradient everywhere:** the coral → amber gradient is the default `Button` variant, used for every primary action. Also on subscription banner, broadcast header, MRR card, Copilot and AI buttons (`ui/button.tsx`, `globals.css:984+`, `admin/page.tsx`, `subscription-validity-banner.tsx`). One accent gradient is fine, but it should be the exception, not every button.
- **Identical KPI card grids:** icon chip + uppercase label + big number on `dashboard/StatGrid.tsx`, `admin/page.tsx`, `admin/finance/*`, `admin/errors`, `admin/emails`, `agency`, `analytics`. Every page opens with the same 4-up row whether or not those numbers matter.
- **Decorative icons:** `Sparkles/Wand2/Zap` in 60 files. Icons in colored rounded chips next to nearly every heading or label. Emoji or icons in empty states.
- **Uppercase micro-labels:** 113 files with `uppercase tracking-wider/widest` at 9–11px (section titles, table headers, badges, buttons). Reduces readability and makes everything look like a label.
- **Blurred background blobs:** `blur-[120px]`, `blur-3xl`, `animate-pulse` blobs in `SubscriptionGuard.tsx`, `admin/page.tsx` and `agency/page.tsx` KPI cards (hover glow).
- **Hover scale and glow:** `hover:scale-105/110/125` ×21 on buttons and avatars, with no purpose.
- **Vague or marketing copy:** "Unlock Automation" (`whatsapp-bot/page.tsx`), "AI-powered lead synchronization…" (`automated-sync/AutomatedSyncDashboard.tsx`), "Stay Ahead, Renew Now" (`SubscriptionGuard.tsx`), "Welcome back" (`signin`). Pages with a title plus a one-line description that restates the title.
- **Shadow and radius soup:** `shadow-2xl` ×52 and `rounded-2xl` on ordinary cards, plus nested cards (card inside card inside shell).
- **Unneeded labels:** badges like "Stable & Growing" and trend chips ("Stable") on KPIs with no comparison basis.

---

## 8. Usability problems

**Hierarchy**
- Every page has similar weight: stat row, then cards, then table. Primary action isn't distinguished from secondary ones because all buttons are gradient or bordered similarly.
- Text of 8–11px is used for important data (labels, badges, meta).
- `<h1>` exists on only 28 of 74 pages.

**Navigation**
- Sidebar has 7 groups and about 35 items, **9 of them under "Integrations"** (WhatsApp Cloud API, WhatsApp Evolution, Evolution Inbox, Evolution Chatbot, Chatbot, WhatsApp Bot…). Two WhatsApp stacks (Cloud API vs Evolution) with parallel inbox and chatbot pages are confusing.
- Items appear and disappear based on connected integrations, polled in the sidebar hook with 2 to 3 API calls.
- Page-level navigation is slow on client transitions because each page fetches on mount.
- Only 27 of 74 pages use the shared `PageHeader`.
- Auth gate is client-side only (`app/page.tsx`, `SubscriptionGuard`), so there's a loader flash and no server redirect.

**Mobile**
- Dedicated `LeadsMobileView` and a mobile bottom bar on lead details, but most pages (admin, finance, integrations, analytics) are desktop tables and grids with horizontal scroll **[guess: not tested on device]**.
- Tab rows were changed to wrap (no scroll) on lead details only.

**Accessibility**
- Only 72 `aria-label`s for about 194 files with icon-only buttons. 5 `<img>` without `alt`, 8 clickable `<div>`s.
- `outline-none` ×75, relying on a global focus rule. Check that focus is visible on every custom control (a global rule exists for inputs and selects).
- Colour contrast is unverified for `text-text-tertiary` at 9–11px on tinted backgrounds. Soft-tint badges (e.g. `text-warning` on `bg-warning-bg`) need a contrast check.
- Status is often colour-only (stage dots, temperature).
- No skip link. `aria-live` use is minimal (8 matches for live/status roles).
- 23 `alert()`/`confirm()` calls (blocking and not styled).
- Reduced-motion support is minimal.

**Missing states**
- `EmptyState`/`ErrorState` are used in only about 6 places. Many lists render an empty table or blank panel.
- Only two route-level `loading.tsx` files (root and `(dashboard)`). No `error.tsx` or `not-found.tsx` anywhere in `app/`.
- Many `catch { /* ignore */ }` blocks swallow errors silently (sidebar integration checks), and 22 `console.log`s remain.
- Lead details: if backend tables aren't migrated, it fails with a console error and a toast **[verify the UI shows an error state]**.

---

## 9. Constraints, what must not break

- **Role and plan gating:** `nav-config.ts` (roles, `types`, `feature`), `RoleGuard`, `SubscriptionGuard` (expired or suspended overlay, Super Admin bypass, admin impersonation via `admin_token`, `/settings` stays reachable when expired).
- **Impersonation banner** (`SidebarImpersonationBanner`) and "Back to admin" flow.
- **Realtime chat** (Pusher/Echo in `services/websocket-service.ts`, live-chat and evolution inbox). Keep DOM and state structure when restyling.
- **Public pages:** booking (`/[username]/[eventSlug]`, `/book/…`) and forms (`/lb-f/[slug]`) are customer-facing and may be embedded **[guess]**, as are any embed snippets in LB Forms.
- **Flow builders** (`@xyflow/react`): node colours and handle sizes are tied to the logic, and builders are `isFullHeightPage` cases in `(dashboard)/layout.tsx`.
- **Token architecture:** colours must keep flowing from CSS variables to `tailwind.config.ts`. Light and dark both must work. `crm-gradient-brand`, `crm-ai-button` and `crm-btn-*` class names are referenced in code.
- **Data-driven colours:** stage/source/event-type/category colours chosen by users or defined in `leads/types.ts`. Don't re-theme these.
- **Brand logos** (Facebook, WhatsApp, etc.) and the WhatsApp chat wallpaper.
- **API contracts:** `lib/api/*` types and the new lead-detail endpoints (`/leads/{id}/detail|notes|tasks|tags|activity|expected-close`). Backend migration `2026_12_12_000000_create_lead_detail_tables` is not yet run.
- **Mobile app and website** (`leadbajaarApp`, `leadbajaar-website`) may share branding **[guess]**.
- `ignoreBuildErrors: true` hides TypeScript errors in builds. A redesign should run `tsc --noEmit` (memory-heavy: use `NODE_OPTIONS=--max-old-space-size=2048`).
- There are no end-to-end or visual tests that I found, so regressions can only be caught by hand.

---

## 10. Questions for you

1. **Audience:** who are the real users (agency owners, in-house sales teams, or agents on phones)? Which country and language? Is RTL or Urdu/Hindi needed?
2. **Primary device:** do agents work mostly on mobile or desktop? Should the whole app be mobile-first, or only leads, chat and meetings?
3. **Top 3 tasks:** which tasks must feel fastest? (My guess: reply to chat, update lead stage, add a lead.)
4. **Two WhatsApp stacks:** are Cloud API and Evolution both staying? Can they be merged into one Inbox and one Chatbot in the UI?
5. **Which pages can be cut or hidden?** For example Developer Hub, Tutorials, Ads, Admin Finance payroll/employees. Which are used?
6. **Brand:** is `#FE4548` coral + amber gradient fixed? Is the dark sidebar and topbar a hard requirement? Do you have a logo, brand guide or reference products (you mentioned AiSensy)?
7. **Dark mode:** required, or can it be dropped to halve the design surface?
8. **Fonts:** can we standardise on one family (plus one mono if needed)?
9. **Copilot widget:** is the AI Copilot a core feature or an experiment? It sits on every page.
10. **Plans and gating:** should locked features be hidden, or shown with an upgrade prompt?
11. **Metrics:** do you have analytics or session recordings showing where users drop off or get lost?
12. **Release constraints:** can the redesign ship page by page, or does it need to be a single cut-over? Is there a staging environment?
13. **Localisation and currency:** are Rs/₹/$ and date formats meant to follow the company's settings?
14. **Accessibility target:** is WCAG AA a requirement?
