# Workflows and automation

Workflows (Automations page) replace the old fixed automations and sequences. A workflow is a trigger, optional conditions and delays, and a list of actions.

## Triggers
Lead created, stage changed, appointment status (booked, rescheduled, cancelled, completed, no-show), no reply after a set time, manual enrolment, Facebook lead, website form, webhook received, WhatsApp message with a keyword, email opened, email clicked, email unsubscribed. Triggers can be filtered by stage, source, form, event type or channel.

## Actions
- Send WhatsApp (Cloud template, PayPerWA template or device text) and send email.
- Change stage; assign a lead (including round robin); notify a team member.
- Create a task; add or remove a tag; add a note; update a lead field (temperature, deal value, city, profession, company).
- Call a webhook.
- Wait (minutes, hours, days, or relative to a meeting) and branch with if/else.

Full detail, limits and troubleshooting: [workflow engine](../internal/workflow-engine.md).

## Ready-made workflows
The Send WhatsApp step, when sent from a linked (device) number, takes an optional attachment: upload a file or paste a secure link. Limits: image 5 MB, video/audio/document 16 MB; the message is the caption. See [conversations and WhatsApp](conversations-and-whatsapp.md).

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
