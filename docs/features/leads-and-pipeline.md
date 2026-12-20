# Leads and pipeline

**Who uses it:** everyone. Agents see only leads assigned to them.

## Capabilities
- Lead list with search, filters, saved views, bulk actions.
- Lead detail: contact info, source, stage, temperature, city, profession, company, deal value, notes, tags, activity history, payments.
- Kanban pipeline with configurable stages; stage changes are logged and can trigger workflows.
- Assignment: manual, bulk, or round robin through workflows.
- Notes and tags on each lead; global tags managed by the platform admin.
- Deal value modal and payment recording (initial and later payments).
- Import and export in CSV and Excel (web and mobile).
- Duplicate handling: matching by phone/email, and a merge command for duplicates; phone normalisation.
- Reactivation detection: old leads that re-engage are flagged.
- Inactivity check flags leads with no recent activity (daily job).

## Typical use
An agent opens Leads, filters "my leads, new, today", works through them from the list, moves each to the next stage after the call, and records the deal value when it closes.

## Notes
- The list uses cached data for fast repeat visits and refreshes in the background.
- **Edit in the table.** Click a lead's stage to change it (won and lost stages still ask for their details). Click the notes cell to read the lead's notes grouped by the stage they were written in, with author and time, and to add a note. The row keeps its height: the newest note shows on two lines with an ellipsis.
- **Bulk actions.** Select leads to get a bar with Move to stage, Temperature, Broadcast, Export and Delete (with a confirmation). The selection clears when the page, filters or view change; "select all" covers the current page.

## Pipeline: stage types, history, deals and lost reasons

- **Stages are yours to manage.** Each stage has a type: *Open*, *Won* (a sale) or *Lost*. Won and lost behaviour follows the type, not the stage name. "Add recommended sales stages" adds Contacted, In Discussion, Appointment Completed, Proposal / Negotiation, Deal Won and Deal Lost without touching your existing stages.
- **Lost needs a reason.** Moving a lead to a lost stage (singly or in bulk) asks for a reason such as price, competitor or no response. Moving it back out of a lost stage reopens it and clears the loss.
- **Stage history.** Every move is recorded with who or what did it (person, workflow, booking, import) and when. It shows on the lead.
- **Deals.** A lead can hold several deals, each with a value, proposal link, sent and expiry dates, and a won or lost outcome. A won deal updates the lead's deal value.
- **View from the desktop.** In the Leads table, the eye icon (or the lead's name) opens a right-hand panel with the full clickable pipeline, deals, meetings, payments, stage history, notes, tasks and activity.
- **Analytics.** The Analytics page has a Pipeline section: funnel with conversion per stage, win rate, revenue, average days to close, lost reasons, results by owner and source, overdue follow-ups and meetings.
- **Overdue follow-ups** notify the owner every morning at 09:00.
- Zcal, Pabbly and payment gateways are optional integrations and are not required for any of this.

