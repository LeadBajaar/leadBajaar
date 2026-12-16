# Workflows and automation

Workflows (Automations page) replace the old fixed automations and sequences. A workflow is a trigger, optional conditions and delays, and a list of actions.

## Triggers (live)
Lead created (imports excluded unless chosen), lead enrolled by hand, stage changed, form submitted, meeting booked / before / after meeting, inbound message and keyword events, and time-based steps. See the full audited list in the backend repository's automation notes.

## Actions (live)
- Send WhatsApp message or template; send email written in the step.
- Assign a lead (including round robin) and notify a team member.
- Create a task; add or remove a tag; add a note.
- Update a lead field (temperature, deal value, city, profession, company).
- Call a webhook.
- Wait (delay) and branch.

## Ready-made workflows
Welcome new lead, meeting confirmation, reminder, follow-up and stage-change email ship as templates instead of hidden automatic messages, so customers can see and edit them.

## Background jobs the platform runs
| Schedule | Job |
|---|---|
| Every minute | Process workflow steps |
| Every 5 min | Meeting reminders and follow-ups |
| Every 15 min / hourly / daily / weekly | Facebook lead sync (recent, gap fill, full, deep recovery) |
| Daily | Inactivity check, expiring-subscription notices, log clean-up |
| Monday | Weekly performance digest |
| Monthly | Reset email quotas |

## Requirements
Workflows need the queue worker and scheduler running in production (see [operations](../internal/operations.md)).

## Gaps (roadmap candidates)
Triggers on tag added, note added or field updated; payment and time-of-day triggers; richer team actions.
