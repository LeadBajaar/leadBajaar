# UI redesign: change log

Short record, newest first. Design rules live in [DESIGN.md](DESIGN.md).

## 2026-12-13 · branch `design-tokens`

**Copilot meeting booking**
- Asking for a meeting opens the booking link's form in the chat: meeting type, date, free times and all active questions. It saves like a normal booking.
- Backend: the Copilot no longer creates bookings itself (that code could not work); also works without an API key.
- Fixed: the "View in Bookings" button opened a page that does not exist.

**Meetings page** (`/meetings`)
- New list with search and filters; next meeting and booking links at the side. Count boxes removed.
- Booking links tab and meeting popup restyled; error state with retry added.
- Split into small files; `Panel` is now a shared component.
- Tabs sit in the middle of the header; a "New meeting" button on the right opens the booking form (shared with the Copilot).
- Shorter top: title and tabs on one row, no subtitle or repeated box title; avatars removed; host highlighted.
- The meeting box stays in place and only its list scrolls; colour by status; round call and WhatsApp buttons with the WhatsApp icon.
- Fixed: saving from the popup could blank the meeting's notes and outcome.
- Backend: the meeting list now returns notes and outcome. No new migration.
- Backend: rescheduling now reads the time in the meeting's timezone (it was saved as UTC and showed hours off); past times and group bookings are refused; reminders are sent again for the new time.
- Backend: follow-up emails are now marked as sent; saving, cancelling or rescheduling returns times in the same form as the list.
- Backend: confirmation and reminder emails and the meeting WhatsApp message now show the booking's local time, not UTC.

**Foundations**
- DESIGN.md colours (light and dark), flat `#1C1830` shell, 2px focus ring, radius 6/10.
- IBM Plex Sans + Devanagari via `next/font`; old font imports removed.
- New tokens: `selected`, `whatsapp`, `coral-50…700`. Existing names kept.
- `text-primary` / `text-brand` use a readable red per theme.

**Controls**
- Default and `brand` buttons are solid `#D42A2F`.
- Checkbox, toggle, radio, date, page number and filter chip use `selected`.
- Gradients removed; AI Copilot is neutral.
- Red fills with white text use the main button red.
- No text below 12px.

**Shared components and new shell** (preview only, at `/design-system`, Super Admin)
- One version of each component with its states in `src/components/ds/`.
- New menu, header and phone bottom bar in `src/components/ds/shell/`.
- Light, dark and 390px views with made-up data. No existing page uses them yet.

**Pending**
- Apply the new shell and components to real pages.
- Decide where `/evolution/settings` and `/integrations/payperwa` sit in the menu.
- List, lead detail and empty/loading/error states on real pages.
- 16px inputs on phones; `bg-success text-white` contrast in dark.
- Old navy tokens (`crm-navy`, `lb-navy`).

**Clients page (`/agency`)**
- Header is one compact row, the same component and height as Meetings: title, summary in the middle, "Add client" on the right.
- Rebuilt with the new components: "Needs attention", next renewals, filters, leads by client, clients by plan.
- Real loading, error and first-client states. "Active chats" relabelled "chat messages" (it counts messages).
- Large stat cards removed; the totals are one line in the header.

**Leads fixes** (current screen kept; a redesigned version was tried and removed)
- Editing a lead no longer reassigns it; "Unassign" unassigns (backend, needs deploy).
- "Edit lead" saves deal value and paid amount.
- Saving a deal value alone no longer moves the lead to "Deal Closed".
- Board loads up to 500 leads; "Last Contact" shows; `?id=`, `?leadId=`, `?search=` links work.
- Bulk "Change stage" applies to all selected rows; recolouring a stage keeps its colour.
- `next dev` uses the API address in `.env.local`; production builds use the live API.

## Earlier, same day (not on a commit yet)

- Dashboard pipeline uses real stages and total; expired plans show "Expired".
- Backend (`leadbajar-backend`): security fixes, WhatsApp group handling. Not deployed.

## To do later: compact header on other pages

Done on Meetings and Clients (`/agency`). Component: `PageBar` in `src/components/ds/display.tsx`.

```tsx
<PageBar icon={Users} title="Team" action={<Button>Add member</Button>}>
  {/* middle: <Tabs className="border-b-0" /> or a short summary, or nothing */}
</PageBar>
```

- Change one page at a time; keep every existing feature; check desktop and phone.
- One filled button per view. Long descriptions, filters and extra buttons move into the page body or a menu.
- Summary text classes: see `src/app/(dashboard)/agency/page.tsx`.
- For the same title position, the page needs the same outer wrapper as the Clients page. Turn that wrapper into a shared component first.
- Do not remove `PageHeader` until no page imports it.

Pages still on `PageHeader` (paths under `src/app/(dashboard)/`, each `page.tsx`):

- [ ] team
- [ ] settings
- [ ] tutorials
- [ ] analytics
- [ ] chatbot
- [ ] lb-forms
- [ ] meetings/event-types
- [ ] ads/campaigns
- [ ] ads/campaigns/new
- [ ] ads/performance
- [ ] integrations/whatsapp
- [ ] integrations/webhooks
- [ ] integrations/evolution
- [ ] integrations/facebook-lead-forms
- [ ] integrations/meta-capi
- [ ] admin/emails
- [ ] admin/errors
- [ ] admin/payments
- [ ] admin/finance/dashboard
- [ ] admin/finance/revenue
- [ ] admin/finance/plans
- [ ] admin/finance/reports
- [ ] admin/finance/payroll
- [ ] admin/finance/expenses
- [ ] admin/finance/employees
- [ ] admin/finance/churn

## Workflows (replacing Automations)

Branch `workflows` in both repos. Not pushed or deployed.

- [x] Step 1, backend: tables, engine, triggers (new lead, stage changed, appointment status, manual), steps (WhatsApp, email, change stage, wait), API under `/workflows`, tests. Needs `php artisan migrate`.
- [x] Step 2, web app at `/automations`: workflow list with templates, builder, publish, test run, add a lead, run logs. Editor has a zoomable canvas with minimap, several triggers per workflow, undo/redo, and Builder, Settings, Enrollment history and Execution logs tabs; sidebar and topbar unchanged. Triggers and steps are picked and set up in a large centred box (list first, then settings), which can be shrunk to dock beside the canvas. Triggers have a name, filters and Save or Cancel; "Appointment status" (booked, rescheduled, cancelled) replaced "Meeting booked". To add a trigger: one entry in `workflows.ts`, its name in the backend `Definition`, and a `fire()` call. The old switches are under "Instant messages" until step 3. The trigger box has an Apps grid: Facebook Lead Ads, WhatsApp, website forms, webhooks and email, each with its own triggers (`APPS` and `TRIGGERS` in `workflows.ts`). Test workflow plays the run on the canvas, one action step at a time, from the server's real results (needs `queue:work`). Code in `src/app/(dashboard)/automations/`.
- [ ] Step 3: remove the old automation sequences, and the welcome and meeting confirmation switches (they become templates). Email Marketing page reads `/automations` and needs updating. No user data to convert (old automations are unused).
- [ ] Later: if/else, wait for reply, quiet hours, more steps, AI helper.
- "New lead" workflows skip file imports and form history unless "Include imported leads" is on. Automatic lead sync counts as new.
