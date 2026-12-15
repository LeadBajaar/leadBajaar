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

Branch `workflows` in both repos. Not pushed or deployed. What existed before this work: [AUTOMATION_CATALOG.md](AUTOMATION_CATALOG.md).

- [x] Step 1, backend: tables, engine, triggers (new lead, stage changed, appointment status, manual), steps (WhatsApp, email, change stage, wait), API under `/workflows`, tests.
- [x] Step 2, web app at `/automations`: list with templates, builder (zoomable canvas, several triggers, undo/redo), publish, test run played on the canvas, add a lead, run logs. Apps grid for triggers: Facebook Lead Ads, WhatsApp, website forms, webhooks, email. Sidebar and topbar unchanged.
- [x] Step 3: old automation sequences removed (code, routes, schedule; database tables left in place). The Email Marketing "Drip Automations" tab is now "Email Workflows".
- [x] Step 4: five more actions (table below).
- [x] Step 5: "Stop when the lead replies" switch in a workflow's Settings tab. A WhatsApp message (own number or Cloud API) ends that lead's run, but only after the workflow has sent them something. Off by default; on in the "Follow up after no reply" template. Numbers match on the last ten digits. Email and PayPerWA replies are not detected.
- [x] Step 6: two more actions, "Add note" (author shown as the workflow's maker) and "Update lead field" (temperature, deal value, city, profession, company only; name, phone and email cannot be changed, stage and owner have their own steps).
- [x] Loops: workflows that set each other off stop after three in a chain. "Call webhook" also refuses the CRM's own host (`APP_URL`), because a call coming back in would not be counted. A second domain pointing at the same server, or a relay through another service, is not caught.
- [x] Fixed: a message on the company's own WhatsApp number made a second lead when the saved number was written differently (`+91 …`, spaces, brackets) or the lead belonged to a teammate, so "New lead" workflows could welcome them again. It now searches the whole company by the last ten digits; a teammate's lead stays theirs. Duplicates already in the database are not merged.
- [x] Step 7, trigger fixes (tests in backend `tests/Feature/WorkflowTriggerTest.php` and web `automations/search.test.ts`):
  - A Facebook lead submitted more than 24 hours ago is history: it starts neither "New lead" (unless imports are included) nor "Facebook lead form submitted", on webhooks and every sync path. A recent one found by a sync starts both once.
  - The automatic sync and "retrieve from Facebook" now save the company and Facebook details. Leads they saved before this have no company and stay hidden.
  - One event starts a workflow once: repeat deliveries (Facebook, WhatsApp) and two triggers matching the same event. The database enforces it (`dedupe_key`).
  - A file import starts "Stage changed" only with "Include imported leads".
  - Picker search covers every trigger from both tabs; lead, contact and customer are the same, as are meeting, appointment, booking and calendar.
- [x] Fixed (both still happen on `main` until release): the automatic Facebook sync sent the chatbot lead form welcome on every run; it now welcomes only a lead it has just saved and that was submitted in the last 24 hours. No sync moves an existing lead back to stage "Lead" any more. A new form submission arriving by webhook still does.
- [ ] Known, not fixed: each sync still writes the form's name, email and city over the lead's (the history sync also company, profession and notes), undoing edits made in the CRM.
- [x] Step 8: "Before a meeting" and "After a meeting" triggers (minutes, hours or days; checked every minute). Each meeting time starts a workflow once. Moving or cancelling a meeting stops what was timed before it. A meeting booked after the moment has passed gets no late message.
- [x] Step 9: "Send email" can carry its own subject and message, with `{{meeting_title}}`, `{{meeting_time}}`, `{{meeting_location}}` and the calendar invite. Email templates take the same placeholders. Official and PayPerWA WhatsApp templates get the meeting time as their second value.
- [x] Step 10: ready-made workflows (table below) and removal of the automatic messages to leads.
- [x] Step 11: "No reply from lead" trigger. Counts from the last WhatsApp message sent to the lead (Evolution inbox or official API; PayPerWA is not seen). Fires once until the lead writes again. A silence more than an hour past its time is left alone, so publishing does not message old leads. Template "Chase a quiet lead" creates a task.
- [x] Step 12: "If / else" step on temperature, stage, source, city, deal value or a tag. The Yes and No paths do not meet again and cannot hold another If / else. Removing it keeps the Yes steps; on a phone, which has no Undo, it asks first when No has steps.
- [x] Step 13: the WhatsApp Bot is removed from the web app and backend (pages, menu, API, sending, tests); it was not working. "Send WhatsApp" now offers Evolution, the official API and PayPerWA, each marked Connected or Not connected. Evolution shows "Some team members" when the owner's number is not connected. Old mockups and `ai-context/` notes still mention the bot.
- [x] Step 14: meeting triggers are set up by booking event and "When": booked, rescheduled, cancelled, marked completed, marked no-show. Completed and no-show are marked in the meeting window, once it has started, by those who manage the meeting (Agents: their own). Each starts a workflow once per meeting. Undo stops what has not been sent; it cannot recall a sent message.
- [x] Step 16: "Wait" can run until before the meeting starts or after it ends (every trigger must be a meeting trigger). A passed time, or a run woken more than 60 minutes late, skips the messages up to the next wait and the run goes on; `{{time_left}}` says how long is left. A rescheduled meeting is reminded again in the same run, without repeating stage, tag, task, note or webhook steps. A cancelled meeting stops every run it started (the "Meeting cancelled" ones then start); a no-show gets no "after the meeting" message. A lead's meetings each have their own run. Run history lists every skipped message with its reason.
- [x] Step 15: "Notify team" can also send email and WhatsApp (Evolution), both optional. WhatsApp goes to the phone number in each person's profile (with country code), from the owner's connected number. A message to or from a teammate's number no longer creates a lead.
- [x] Step 17: the standard meeting messages need no workflow. Settings → Notifications has "Meeting messages to your leads" (admins): booked, rescheduled and cancelled, each by email (on) and WhatsApp (off), with editable text or an approved template. Hosts hear of changes if "Meeting Notifications" email is on, and can switch off their 30-minute reminder. The builder lists each meeting trigger on its own and has "Meeting reminder" and "Meeting follow-up" actions; it warns when a workflow would repeat a standard message. "Notify team" can use an approved template on the official API, and on meeting workflows can tell the meeting host or the booking link's team. A message that cannot be sent no longer stops the rest of a run. The "Meeting confirmation" template is removed.
- [x] Step 18: data for actions. Message boxes have "Insert data", listing what the workflow's triggers provide (lead, meeting, what the lead wrote, the clicked link). Publishing refuses other or misspelled `{{...}}`. A step with missing data is skipped with the reason instead of being sent blank. "Test workflow" and "Add a lead" use the lead's next (or last) meeting. Approved templates let you choose what fills each value. "Call webhook" also sends the meeting and trigger details. Website and Facebook form answers are not available yet.
- [x] Step 19: "Save chats to the inbox" switch for a connected number (Integrations → WhatsApp (Evolution)), on by default. Off: nothing from a chat is saved, unknown numbers do not become leads, the chatbot and AI do not reply, and "No reply" ignores the number. Old chats stay. An existing lead's message still stops and starts workflows (a started run keeps its text). What someone types inside the inbox is still saved. No migration. The connect page is now two panels (number, chat setting); the setting can be chosen before linking.
- [ ] After release: quiet hours, send a form link, AI helper.

**Automatic messages replaced by workflows (step 10)**

Nothing is created or switched on for anyone. A company that wants one of these creates it from the template and publishes it.

| Was automatic | Ready-made workflow |
|---|---|
| Meeting confirmation email and meeting WhatsApp | Settings → Notifications (no workflow) |
| Reminder email to the lead, 30 minutes before | Meeting reminder (1 day and 30 minutes) |
| Follow-up email, 2 hours after | Meeting follow-up (2 hours after the meeting is marked completed) |
| Welcome WhatsApp | Welcome new leads |
| Stage change email | Stage change email (one stage per workflow) |

- Meetings already booked when a reminder workflow is published get no reminder: only new bookings start it. The old 30-minute reminder to the lead stops at release, so remind those leads another way.
- No follow-up is sent unless someone marks the meeting completed.
- A reminder run that has already finished is not restarted by a later reschedule.
- Bookings made before 16 June 2026 are read at their real time; nothing stored is changed. The meetings list's Upcoming/History split still compares the stored value.
- Lead emails for rescheduled and cancelled meetings are new, and on by default. They count toward the plan's monthly email limit and skip unsubscribed leads.
- Still automatic: the host's confirmation email (if they opted in) and reminder, team alerts, account emails, and the chatbot's lead form welcome.
- The chatbot welcome no longer has a fallback. With both the chatbot welcome and "Welcome new leads" on, a lead gets two messages.
- Workflow emails count toward the plan's monthly email limit and carry an unsubscribe link; the old meeting emails did neither.
- The old switches are still accepted by `/company/settings` but do nothing.
- The app creates no video link, so `{{meeting_location}}` says "Video call" for video meetings.
- The mobile app's booking link editor shows "Send Email Confirmation" and "Send WhatsApp Confirmation" switches that do nothing (not changed).
- A built-in chatbot template still tells the customer they will get a confirmation email and Google Meet link (not changed).

**Actions added in step 4**

| Action | What it does | Good to know |
|---|---|---|
| Assign lead | Gives the lead to a chosen person | Several people take turns |
| Notify team | In-app alert to the lead owner or chosen people | Push follows each person's new-lead push setting |
| Create task | Task for the lead owner, due in N days or no date | Title accepts `{{name}}`, `{{first_name}}` and the other placeholders |
| Add or remove tag | Changes one tag on the lead | |
| Call webhook | Sends the lead to another system | `https` public addresses only, not the CRM itself, no redirects, 10 seconds, no retry. With a secret, header `X-LeadBajaar-Signature` is the HMAC SHA-256 of the body |

**Decisions**

- Messages to leads are sent by workflows, the chatbot and the three standard meeting messages in Settings. No existing customers used the old automatic messages, so none were converted.
- No data conversion: the old automations were not in use.
- "New lead" workflows skip file imports and form history unless "Include imported leads" is on. Automatic lead sync counts as new.

**Where to add things**

- Trigger: one entry in `src/app/(dashboard)/automations/workflows.ts` (`APPS`, `TRIGGERS`), its name in the backend `app/Services/Workflows/Definition.php`, and a `fire()` call.
- Action: backend class in `app/Services/Workflows/Steps/` and `Definition::STEPS`; web `StepType` in `src/lib/api/workflows.api.ts`, `STEPS` in `workflows.ts`, its form in `StepPanel.tsx`, its group in `FlowCanvas.tsx`.
- Message placeholders: `app/Services/Workflows/Placeholders.php`.
- Triggers fired by time: `app/Services/Workflows/TimedTriggers.php` (run by `workflows:run`). Waits timed around a meeting: `MeetingTimer.php`.

## Security fixes

Branch `security-fixes` (from `main`), already merged into `workflows`. **The live site still has the first five problems until release.**

| Problem | Now | Effect to expect after release |
|---|---|---|
| WhatsApp bot secret was in browser code | The bot is removed from the CRM (step 13) | No WhatsApp Bot page. The bot service itself must be switched off |
| Switched-off Cloud chatbot still replied | Off means no replies, including chats in progress and the lead form welcome | Check flows marked Inactive that should be replying |
| Automation emails ignored unsubscribes | Unsubscribed leads are skipped; emails carry an unsubscribe link | A template containing the word "unsubscribe" without a link gets none |
| Every stage change emailed the lead | Only a workflow sends it now | These emails stop for every company |
| Bookings saved an example meeting link | No example link saved or shown | No field yet for the host's own video link. The app's Share uses `leadbajaar.com/m/<id>` (not checked) |
| Meta Conversions API: another company's `integration_id` could send events with their token | Only your own integration is accepted | None. Committed on backend `main` (not pushed) and in `workflows` |
| Meta access tokens were written to the log | Token travels in the request body; the setup screen no longer logs integrations | Tokens already in old log files stay there: clear them and consider reconnecting Meta |
| Public tracking address (`/api/tracking/event`) took any event name and logged visitors' details | Event names are checked, data is size-limited, events are limited per pixel as well as per address, errors log no visitor details | Anyone can still send a made-up event for a pixel ID they have seen: stopping that needs allowed domains per pixel and a signed website snippet |

**Still to do: switch off the WhatsApp bot service (separate code, not in these repos)**

- Removing the bot from the CRM does not stop the service. Until it is shut down, anyone who knows its address can still use it.
- Its old secret was public in the browser code, so do not reuse it anywhere.

## Release checklist (Workflows and security fixes together)

1. Deploy the backend, then the web app, from `main`.
2. Check `APP_URL` is the backend's public address: the webhook loop check uses it.
3. Backend: `php artisan migrate` (two new files: the workflow tables, and `dedupe_key` on workflow runs), `php artisan config:clear`, `php artisan queue:restart`.
4. Make sure `queue:work` and the scheduler are running. Waits and test runs need them.
5. Shut down the WhatsApp bot service, and remove the `WHATSAPP_BOT_*` and `NEXT_PUBLIC_WHATSAPP_SECRET` settings from the servers.

## Checks before release

- Backend: `php vendor/bin/phpunit --bootstrap tests/sqlite-bootstrap.php`. Last run 264 tests; the only 9 errors are older ones in `EvolutionChatbotRepetitionTest`.
- Web unit tests: `npx jest`.
- Web: `NODE_OPTIONS=--max-old-space-size=2048 npx tsc --noEmit`, no errors.
- The new actions, triggers, templates, email step and If / else were checked in the browser on desktop and phone widths with a stand-in API. Nothing was tried against real WhatsApp, email or webhook services.
