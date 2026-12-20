# Database

The backend uses MySQL in production and SQLite in tests. Laravel migrations in `database/migrations/` are the source of truth. This page is generated from the migrated schema (`?` after a column means it may be empty).

## Plain-words overview

- A **company** is a customer's workspace. Almost everything belongs to a company through a `company_id` column.
- **Users** belong to a company and have a role (Admin, Manager, Agent).
- A **lead** is a contact. It sits in a **stage**, can have notes, tags, tasks, payments and meetings (**bookings**), and receives messages.
- **Workflows** automate follow-up; each time a lead enters one, a **workflow run** records progress.
- **Integrations** store connections to WhatsApp, Facebook and other services.

## Tenancy rule (important)

There is no database-level tenant isolation. Every query on tenant data must filter by `company_id` (some older tables filter by `user_id`; see [security and known issues](security-and-known-issues.md)). A query without the filter leaks data across customers.

## Core relationships

```
Company 1──* User
Company 1──* Lead *──1 Stage (by name string)
Lead 1──* LeadNote / LeadTag / LeadTask / Payment / LeadActivity
Lead 1──* Booking *──1 EventType
Company 1──* Workflow 1──* WorkflowVersion 1──* WorkflowRun *──1 Lead
Company 1──* Integration (whatsapp / facebook / webhook / capi / forms)
Company(agency) 1──* Company(client)   via parent_id
```

Stages are stored on the lead as the stage **name** (text), not an id. Renaming a stage updates every lead; deleting one moves its leads to "New".

## Status values

- **Company.status:** Active, Temporary Active (paid, waiting for Super Admin approval), Suspended. Expiry is `expires_at`.
- **User.role:** Super Admin, Admin, Manager, Agent. **User.status:** Active, Invited, Suspended. **User.user_type:** individual, agency, super_admin.
- **Workflow.status:** draft, published, off. **WorkflowRun.status:** waiting, running, completed, cancelled, failed.

## Key tables in detail

### `companies`

The workspace (tenant). Holds plan, status, expiry, parent agency, email quota.

| Column | Type |
|---|---|
| `id` | integer |
| `name` | varchar |
| `owner_id` | integer (nullable) |
| `plan` | varchar |
| `status` | varchar |
| `settings` | text (nullable) |
| `created_at` | datetime (nullable) |
| `updated_at` | datetime (nullable) |
| `parent_id` | integer (nullable) |
| `type` | varchar |
| `expires_at` | datetime (nullable) |
| `subscription_started_at` | datetime (nullable) |
| `monthly_email_count` | integer |
| `is_email_enabled` | tinyint |
| `custom_setup_fee` | numeric (nullable) |
| `custom_renewal_fee` | numeric (nullable) |

### `users`

People who log in. Belong to one company; have a role and user_type.

| Column | Type |
|---|---|
| `id` | integer |
| `name` | varchar (nullable) |
| `email` | varchar |
| `email_verified_at` | datetime (nullable) |
| `password` | varchar |
| `remember_token` | varchar (nullable) |
| `created_at` | datetime (nullable) |
| `updated_at` | datetime (nullable) |
| `fcm_token` | varchar (nullable) |
| `company_id` | integer (nullable) |
| `role` | varchar |
| `status` | varchar |
| `invitation_token` | varchar (nullable) |
| `last_active_at` | datetime (nullable) |
| `notification_settings` | text (nullable) |
| `user_type` | varchar |
| `avatar_url` | varchar (nullable) |
| `company_name` | varchar (nullable) |
| `phone` | varchar (nullable) |
| `bio` | text (nullable) |
| `tags` | text (nullable) |

### `leads`

The central CRM record: a person or company that may buy.

| Column | Type |
|---|---|
| `id` | integer |
| `user_id` | integer |
| `name` | varchar |
| `email` | varchar (nullable) |
| `phone` | varchar (nullable) |
| `company` | varchar (nullable) |
| `city` | varchar (nullable) |
| `profession` | varchar (nullable) |
| `stage` | varchar (nullable) |
| `status` | varchar (nullable) |
| `source` | varchar (nullable) |
| `last_contact` | date (nullable) |
| `created_at` | datetime (nullable) |
| `updated_at` | datetime (nullable) |
| `deleted_at` | datetime (nullable) |
| `reactivation_date` | date (nullable) |
| `reactivation_source` | varchar (nullable) |
| `notes` | text (nullable) |
| `deal_value` | numeric (nullable) |
| `closed_at` | datetime (nullable) |
| `paid_amount` | numeric |
| `fb_lead_id` | varchar (nullable) |
| `fb_form_id` | varchar (nullable) |
| `fb_page_id` | varchar (nullable) |
| `fb_created_time` | datetime (nullable) |
| `fb_lead_data` | text (nullable) |
| `meta_fbc`, `meta_fbp`, `meta_ip`, `meta_user_agent` | ad click and browser details for web leads (nullable) |
| `landing_url`, `lead_event_id` | page the lead came from and the id Meta uses to de-duplicate (nullable) |
| `fb_ad_id` | varchar (nullable) |
| `fb_adset_id` | varchar (nullable) |
| `fb_campaign_id` | varchar (nullable) |
| `fb_campaign_name` | varchar (nullable) |
| `pixel_id` | varchar (nullable) |
| `utm_source` | varchar (nullable) |
| `utm_medium` | varchar (nullable) |
| `utm_campaign` | varchar (nullable) |
| `utm_content` | varchar (nullable) |
| `utm_term` | varchar (nullable) |
| `fbcl_id` | varchar (nullable) |
| `company_id` | integer (nullable) |
| `is_incomplete` | tinyint |
| `expected_close` | date (nullable) |

### `stages`

Pipeline stages per company, with order and colour.

| Column | Type |
|---|---|
| `id` | integer |
| `company_id` | integer |
| `name` | varchar |
| `color` | varchar (nullable) |
| `icon` | varchar (nullable) |
| `order` | integer |
| `created_at` | datetime (nullable) |
| `updated_at` | datetime (nullable) |

### `bookings`

A scheduled meeting.

| Column | Type |
|---|---|
| `id` | integer |
| `event_type_id` | integer |
| `user_id` | integer (nullable) |
| `lead_id` | integer (nullable) |
| `start_time` | datetime |
| `end_time` | datetime |
| `status` | varchar |
| `answers` | text |
| `timezone` | varchar |
| `calendar_link` | text (nullable) |
| `meeting_link` | text (nullable) |
| `cancellation_reason` | text (nullable) |
| `created_at` | datetime (nullable) |
| `updated_at` | datetime (nullable) |
| `deleted_at` | datetime (nullable) |
| `company_id` | integer (nullable) |
| `reminder_sent` | tinyint |
| `followup_sent` | tinyint |
| `notes` | text (nullable) |
| `outcome` | text (nullable) |
| `group_slot_id` | integer (nullable) |

### `event_types`

Bookable meeting templates (slug, duration, availability rules).

| Column | Type |
|---|---|
| `id` | integer |
| `user_id` | integer |
| `title` | varchar |
| `description` | text (nullable) |
| `duration` | integer |
| `slug` | varchar |
| `location` | varchar |
| `video_platform` | varchar (nullable) |
| `location_details` | text (nullable) |
| `questions` | text (nullable) |
| `scheduling` | text (nullable) |
| `active` | tinyint |
| `color` | varchar |
| `timezone` | varchar |
| `buffer_before` | integer |
| `buffer_after` | integer |
| `minimum_notice_time` | integer |
| `date_range_booking` | integer |
| `daily_meeting_limit` | integer (nullable) |
| `weekly_meeting_limit` | integer (nullable) |
| `team_members` | text (nullable) |
| `created_at` | datetime (nullable) |
| `updated_at` | datetime (nullable) |
| `deleted_at` | datetime (nullable) |
| `company_id` | integer (nullable) |
| `slot_interval` | integer |
| `redirect_url` | varchar (nullable) |
| `type` | varchar |
| `max_invitees` | integer (nullable) |
| `max_bookings_per_invitee` | integer (nullable) |
| `invitee_booking_limit_timeframe` | varchar |

### `payments`

Money collected from a lead.

| Column | Type |
|---|---|
| `id` | integer |
| `lead_id` | integer |
| `user_id` | integer |
| `amount` | numeric |
| `payment_method` | varchar (nullable) |
| `payment_date` | datetime |
| `status` | varchar |
| `notes` | text (nullable) |
| `created_at` | datetime (nullable) |
| `updated_at` | datetime (nullable) |
| `company_id` | integer (nullable) |

### `workflows`

A workflow (name, status, draft and published version pointers).

| Column | Type |
|---|---|
| `id` | integer |
| `company_id` | integer |
| `user_id` | integer (nullable) |
| `name` | varchar |
| `status` | varchar |
| `trigger_type` | varchar (nullable) |
| `draft_definition` | text (nullable) |
| `published_version_id` | integer (nullable) |
| `created_at` | datetime (nullable) |
| `updated_at` | datetime (nullable) |

### `workflow_runs`

One lead moving through one workflow.

| Column | Type |
|---|---|
| `id` | integer |
| `workflow_id` | integer |
| `workflow_version_id` | integer |
| `company_id` | integer |
| `lead_id` | integer |
| `status` | varchar |
| `current_node_id` | varchar (nullable) |
| `wake_at` | datetime (nullable) |
| `context` | text (nullable) |
| `active_key` | varchar (nullable) |
| `finished_at` | datetime (nullable) |
| `created_at` | datetime (nullable) |
| `updated_at` | datetime (nullable) |
| `dedupe_key` | varchar (nullable) |

### `integrations`

Connected services per company (WhatsApp, Facebook, webhooks, CAPI, forms). Credentials live in config.

| Column | Type |
|---|---|
| `id` | integer |
| `user_id` | integer |
| `type` | varchar |
| `config` | text (nullable) |
| `metadata` | text (nullable) |
| `is_active` | tinyint |
| `environment` | varchar |
| `webhook_url` | varchar (nullable) |
| `webhook_secret` | varchar (nullable) |
| `created_at` | datetime (nullable) |
| `updated_at` | datetime (nullable) |
| `uuid` | varchar (nullable) |
| `company_id` | integer (nullable) |

### `subscription_histories`

Every purchase, renewal or change of a company subscription, with invoice data.

| Column | Type |
|---|---|
| `id` | integer |
| `company_id` | integer |
| `plan_name` | varchar |
| `amount` | numeric |
| `type` | varchar |
| `previous_expiry` | datetime (nullable) |
| `new_expiry` | datetime (nullable) |
| `processed_by` | integer (nullable) |
| `created_at` | datetime (nullable) |
| `updated_at` | datetime (nullable) |
| `notes` | text (nullable) |
| `status` | varchar |
| `coupon_code` | varchar (nullable) |
| `discount_amount` | numeric (nullable) |
| `invoice_number` | varchar (nullable) |
| `line_items` | text (nullable) |
| `payment_method` | varchar (nullable) |
| `transaction_id` | varchar (nullable) |

### `lb_forms`

Forms built in LB Forms.

| Column | Type |
|---|---|
| `id` | integer |
| `user_id` | integer |
| `company_id` | integer |
| `title` | varchar |
| `description` | text (nullable) |
| `slug` | varchar |
| `fields` | text (nullable) |
| `theme_color` | varchar (nullable) |
| `active` | tinyint |
| `auto_create_lead` | tinyint |
| `redirect_url` | varchar (nullable) |
| `created_at` | datetime (nullable) |
| `updated_at` | datetime (nullable) |
| `deleted_at` | datetime (nullable) |

### `chat_histories`

WhatsApp Cloud messages in and out.

| Column | Type |
|---|---|
| `id` | integer |
| `integration_id` | integer |
| `user_id` | integer (nullable) |
| `sender_id` | varchar |
| `receiver_id` | varchar |
| `message_id` | varchar (nullable) |
| `direction` | varchar |
| `type` | varchar |
| `content` | text |
| `metadata` | text (nullable) |
| `attachments` | text (nullable) |
| `status` | varchar |
| `error_message` | text (nullable) |
| `flow_data` | text (nullable) |
| `message_timestamp` | datetime (nullable) |
| `created_at` | datetime (nullable) |
| `updated_at` | datetime (nullable) |

### `evolution_accounts`

A device-linked WhatsApp connection (one per user).

| Column | Type |
|---|---|
| `id` | integer |
| `user_id` | integer (nullable) |
| `instance_name` | varchar |
| `instance_token` | text |
| `status` | varchar |
| `phone_number` | varchar (nullable) |
| `qr_code` | text (nullable) |
| `created_at` | datetime (nullable) |
| `updated_at` | datetime (nullable) |
| `name` | varchar (nullable) |
| `profile_name` | varchar (nullable) |
| `profile_picture` | varchar (nullable) |
| `webhook_url` | varchar (nullable) |
| `settings` | text (nullable) |
| `connected_at` | datetime (nullable) |
| `last_seen_at` | datetime (nullable) |

## All tables

| Table | Purpose |
|---|---|
| `ai_chatbot_logs` | Log of AI chatbot replies. |
| `ai_knowledge_base` | Company facts the AI chatbot answers from. |
| `automation_enrollments` | OLD sequence enrolments (legacy). |
| `automation_sequences` | OLD drip sequences (legacy, no longer created). |
| `automation_steps` | OLD sequence steps (legacy). |
| `bookings` | A scheduled meeting. |
| `broadcasts` | Announcements the platform sends to all users. |
| `cache` | Cache store (database driver). |
| `cache_locks` | Cache locks. |
| `calendar_credentials` | Calendar connection data. |
| `chat_histories` | WhatsApp Cloud messages in and out. |
| `chatbot_flows` | Chatbot flow graphs (nodes and edges). |
| `churn_log` | Churned subscriptions. |
| `companies` | The workspace (tenant). Holds plan, status, expiry, parent agency, email quota. |
| `coupons` | Discount codes. |
| `email_campaigns` | Email campaigns. |
| `email_configurations` | A company's own SES or SMTP settings. |
| `email_events` | Opens, clicks and bounces. |
| `email_logs` | Every email sent. |
| `email_templates` | Reusable email templates. |
| `email_unsubscribes` | Addresses that opted out. |
| `employees` | Platform staff. |
| `event_type_user` | Which team members host an event type. |
| `event_types` | Bookable meeting templates (slug, duration, availability rules). |
| `evolution_accounts` | A device-linked WhatsApp connection (one per user). |
| `evolution_chatbot_templates` | Starter chatbot templates. |
| `evolution_contacts` | Contacts seen on the device. |
| `evolution_conversations` | Conversations on the device. |
| `evolution_messages` | Messages on the device. |
| `evolution_webhook_logs` | Raw incoming device webhooks for audit. |
| `expense_categories` | Expense categories. |
| `expenses` | Platform expenses. |
| `face_conversion_logs` | Log of Conversions API sends. |
| `failed_jobs` | Jobs that failed after retries. |
| `failed_webhook_leads` | Facebook leads that failed to save and await retry. |
| `finance_alerts` | Finance alert rules. |
| `finance_audit_log` | Audit trail of finance actions. |
| `google_accounts` | Connected Google account (refresh token, scopes). |
| `google_contact_mappings` | Links CRM leads to Google contacts. |
| `group_slots` | Fixed time slots for group events. |
| `integration_logs` | Activity log per integration. |
| `integrations` | Connected services per company (WhatsApp, Facebook, webhooks, CAPI, forms). Credentials live in config. |
| `job_batches` | Batched jobs bookkeeping. |
| `jobs` | Queue of background jobs (database driver). |
| `lb_form_submissions` | Every submission of a form. |
| `lb_forms` | Forms built in LB Forms. |
| `lead_activities` | Timeline of what happened to a lead. |
| `lead_notes` | Notes on a lead (with the stage the lead was in when written). |
| `lead_notifications` | In-app notifications feed (also used as the sync history log). |
| `lead_tags` | Tags on a lead. |
| `lead_tasks` | To-dos on a lead. |
| `leads` | The central CRM record: a person or company that may buy. |
| `meta_ad_accounts` | Ad accounts. |
| `meta_ad_insights` | Performance numbers. |
| `meta_ads` | Ads. |
| `meta_adsets` | Ad sets. |
| `meta_automation_rules` | Ad rules. |
| `meta_businesses` | Connected Meta Business Managers. |
| `meta_campaign_templates` | Reusable campaign setups. |
| `meta_campaigns` | Campaigns synced from Meta. |
| `meta_conversions` | Conversions attributed to leads. |
| `meta_crm_events` | History of CRM events sent to Meta's Conversions API (name, stage, dataset, sent or failed, test or live). Also what keeps Lead and LeadQualified to one send per lead. |
| `meta_events` | Browser/server events received. |
| `meta_integrations` | Meta OAuth connection and tokens. |
| `meta_lead_forms` | Lead forms on a page. |
| `meta_pages` | Facebook pages. |
| `meta_pixels` | Pixels. |
| `meta_tracked_forms` | Forms the company chose to track. |
| `migrations` | Which migrations have run. |
| `password_reset_tokens` | Forgot-password tokens. |
| `payments` | Money collected from a lead. |
| `personal_access_tokens` | Login tokens (Sanctum). Impersonation tokens have special names. |
| `plan_pricing_history` | Audit trail of price changes. |
| `plans` | Subscription plans, price, billing cycle and feature permissions. |
| `revenue_adjustments` | Discounts, credits and one-off charges. |
| `revenue_targets` | Monthly revenue goals. |
| `salary_payouts` | Monthly payroll lines. |
| `salary_revisions` | Salary changes. |
| `sessions` | Laravel sessions (database driver). |
| `settings` | Platform-wide key/value settings (for example minimum payment amount). |
| `stages` | Pipeline stages per company, with order and colour. |
| `subscription_histories` | Every purchase, renewal or change of a company subscription, with invoice data. |
| `tester_requests` | Beta access requests. |
| `tutorials` | Help videos. |
| `user_devices` | Mobile devices with push tokens. |
| `users` | People who log in. Belong to one company; have a role and user_type. |
| `whatsapp_templates` | Approved WhatsApp Cloud message templates. |
| `workflow_run_logs` | Step-by-step log of a run. |
| `workflow_runs` | One lead moving through one workflow. |
| `workflow_versions` | Immutable published versions of a workflow definition. |
| `workflows` | A workflow (name, status, draft and published version pointers). |
