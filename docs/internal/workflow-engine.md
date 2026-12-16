# Workflow engine

Code: `app/Services/Workflows/`, `app/Http/Controllers/WorkflowController.php`, observers `WorkflowLeadObserver` and `WorkflowBookingObserver`, job `AdvanceWorkflowRun`, command `workflows:run`.

## In plain words

A workflow is a recipe that says: **"When this happens to a lead, do these things, in this order."** For example: "When a new lead arrives from Facebook, send a WhatsApp welcome, wait one day, and if they have not replied, send a follow-up and tell the owner." The person who builds it uses a visual builder in the app. After that, LeadBajaar runs the recipe automatically for every matching lead, even at 3 a.m., and keeps a diary of every step so you can see what happened.

## Vocabulary

| Term | Meaning |
|---|---|
| **Trigger** | The event that starts the workflow for a lead. A workflow can have up to 10; any one starts it |
| **Step (node)** | One action or wait. Up to 50 per workflow |
| **Definition** | The workflow stored as JSON: `triggers`, `start`, `nodes`, optional `stop_on_reply` |
| **Version** | A frozen copy of a definition created each time you **publish** |
| **Run** | One lead travelling through one published version |
| **Run log** | One row per step of a run: ok, skipped or failed |

## Lifecycle of a workflow

1. **Draft.** The builder saves the definition (`PUT /workflows/{id}`). It can be incomplete.
2. **Test.** `POST /workflows/{id}/test` runs the draft for one chosen lead as a test run (no one-run-per-lead limit). Steps really execute.
3. **Publish.** `POST /workflows/{id}/publish` validates the whole definition and stores a new immutable version. The workflow becomes `published`.
4. **Off.** `POST /workflows/{id}/off` stops new runs. Runs in progress for old versions keep their saved version.
5. **Enrol by hand.** `POST /workflows/{id}/enroll` adds up to 500 chosen leads (trigger type "manual").

Editing after publishing never changes runs already in progress, because each run points at its own version.

## Triggers

| Trigger | Fires when | Useful settings |
|---|---|---|
| `lead_created` | A lead is saved for the first time | Source; "include imported" (imports and syncs are skipped by default) |
| `stage_changed` | A lead's stage changes | Stage (required) |
| `appointment_status` | A meeting becomes booked, rescheduled, cancelled, completed or no-show | Status (required), event type |
| `no_reply` | We wrote on WhatsApp and nothing came back for a set time | Amount and unit (minutes, hours, days), channel |
| `manual` | Someone enrols leads by hand | |
| `facebook_lead` | A Facebook lead-form lead arrives (not older than a day) | Form |
| `website_form` | An LB Form is submitted | Form |
| `webhook_received` | An incoming webhook creates a lead | Integration |
| `whatsapp_message` | An inbound WhatsApp message contains a keyword | Keyword (required), channel (cloud or device) |
| `email_opened`, `email_clicked`, `email_unsubscribed` | Email tracking events | |
| `contact_logged` | A team member calls, WhatsApps or emails a lead (logged from the lead page, live chat or the WhatsApp inbox) | `contact` (call / whatsapp / email), `stage` |

A trigger only fires when its settings match (`stage`, `source`, `event_type_id`, `status`, `form_id`, `integration_id`, `channel` must be equal when set). Older definitions that used `meeting_booked` are read as `appointment_status = booked`.

## Steps

| Step | What it does | Main settings |
|---|---|---|
| `send_whatsapp` | Sends a message on a chosen channel | Provider `cloud` (approved template), `payperwa` (template name) or `evolution` (free text); variables |
| `send_email` | Sends an email | Subject and body, or an email template; optionally attach a calendar invite |
| `change_stage` | Moves the lead to a stage | Stage name |
| `wait` | Pauses | Duration (minutes, hours, days) or a moment before or after the lead's meeting |
| `assign_lead` | Assigns the lead, rotating (round robin) among chosen people | 1 to 20 users |
| `notify_team` | Tells people inside the app, optionally by email or WhatsApp | Recipients (owner, host or chosen users), message |
| `create_task` | Adds a to-do to the lead | Title, due in N days |
| `update_tag` | Adds or removes a tag | Mode, name |
| `call_webhook` | Posts the lead and event to a URL, optionally signed with a secret | URL, secret |
| `add_note` | Adds a note to the lead | Text |
| `update_field` | Changes temperature, deal value, city, profession or company | Field, value |
| `if_else` | Branch: goes to `next` if the lead matches, to `else` if not | Field (temperature, stage, source, city, deal value, tag), operator, value |

Rules of the shape: an `if_else` splits the flow into two paths that never meet again, and a path cannot contain another `if_else`.

### Merge fields (placeholders)

Text can contain `{{name}}`, `{{first_name}}`, `{{phone}}`, `{{email}}`, `{{stage}}`, `{{source}}`, `{{city}}`, `{{company}}`. Meeting workflows add `{{meeting_title}}`, `{{meeting_time}}`, `{{meeting_location}}`, `{{meeting_link}}`, `{{host_name}}`. Keyword and click triggers add `{{message}}` and `{{link}}`. **Publishing is refused** if a step uses data its triggers cannot provide, so a lead never receives a blank or raw `{{code}}`. At run time, a step whose data is missing for that lead is skipped and logged.

## How a run executes

1. An **observer** or controller calls `WorkflowEngine::fire(trigger, lead, data)` after the event is saved. It never throws, so an automation fault can never stop a lead or booking from saving.
2. The engine finds published workflows for the lead's company whose triggers match and calls `start()`.
3. `start()` creates a `workflow_runs` row with status `waiting`, `current_node_id = start`, and dispatches `AdvanceWorkflowRun`.
4. `advance()` atomically **claims** the run (`waiting` to `running`; only one worker can win), looks up the current node, runs the step, writes a log row, and either moves to the next node, goes back to `waiting` with a `wake_at` time (a wait), or finishes.
5. The scheduler runs `workflows:run` every minute. It wakes runs whose `wake_at` has passed and starts timed triggers such as `no_reply`.
6. A run ends as `completed`, `failed` (it completed but at least one step failed), or `cancelled` (the lead was deleted).

### Safety mechanisms
- **One active run** per workflow per lead (and per meeting for meeting workflows), enforced by a unique `active_key`.
- **Event de-duplication.** `EventScope` gives each real-world event an id (for example `fb:<leadgen id>`); a unique `dedupe_key` makes sure a repeated webhook, or two triggers matching one event, start only one run.
- **Loop guard.** A workflow that starts another can chain at most 3 levels; a deeper chain is stopped and logged.
- **History is silent.** Facebook leads submitted more than a day ago do not start workflows (protects from mass messages after a re-sync).
- **Stop on reply.** If `stop_on_reply` is on, a message from the lead cancels runs that were waiting after a message step.
- **Stale sends.** Send steps are skipped if a meeting-relative wait has already passed (for example a "30 minutes before" reminder after the meeting started).
- **Rescheduled meetings.** Waits, branches and send steps repeat for the new time; other steps (like creating a task) are not repeated.

## Reading a run
`GET /workflows/{id}/runs` lists runs; `GET /workflows/{id}/runs/{run}` returns the log: each step with status (`ok`, `skipped`, `failed`), a human reason such as "Lead is not assigned to anyone", and times. Support should start here when a customer says "my automation did not fire".

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Nothing starts | Workflow not `published`; trigger setting does not match; lead was imported and "include imported" is off; no queue worker or scheduler running |
| Starts once then never again | Unique active run: the first run is still waiting |
| Steps stay "waiting" | `schedule:work` / cron not running |
| WhatsApp step fails | Template not approved, channel disconnected, or the lead has no phone |
| Step skipped "missing data" | The lead lacks a field the text uses (for example `{{city}}`) |

## Extending the engine
1. Add a class in `Steps/` implementing `Step` (`rules()` and `run()` returning a `StepResult`).
2. Register it in `Definition::STEPS`; list it in `SEND_STEPS` or `REPEATABLE_STEPS` if it messages people or should repeat.
3. For a trigger, add it to `Definition::TRIGGERS`, add validation rules, and call `fire()` from the place the event happens.
4. Add the matching builder UI in the web app and a feature test.

## Not implemented yet
Triggers for tag added, note added, field updated, payment received and time of day; steps for creating leads or changing meeting status; loops. These are the usual feature requests.
