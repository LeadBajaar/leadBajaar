# API reference

Base URL: see [environments](environments.md). All paths below are relative to `/api`. Responses are JSON.

**Authentication.** Send `Authorization: Bearer <token>` (Laravel Sanctum). Get a token from `POST /login`. "Public" routes need no token. Every authenticated request also passes the subscription check (see [backend](backend.md#subscription-gate)).

**Generated.** This file is built from the live route table (`php artisan route:list`). If routes change, regenerate it.

## Authentication and account

| Method | Path | Purpose | Access |
|---|---|---|---|
| GET | `/user` | Current user | Login |
| POST | `/login` | Log in | Public |
| POST | `/logout` | Log out | Login |
| POST | `/register` | Register | Public |
| POST | `/forgot-password` | Forgot password | Public |
| POST | `/reset-password` | Reset password | Public |
| POST | `/setup-account` | Accept invite and set password | Public |
| POST | `/change-password` | Change password | Login |
| POST | `/save-fcm-token` | Save push token | Login |
| POST | `/send-message` | Send a Live Chat message | Login |

## Platform administration (Super Admin only)

Companies, users, plans, coupons, payments approval, broadcasts, client health, tester requests, platform stats.

43 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/admin/billing` | SuperAdminController@billing | Login |
| POST | `/admin/broadcast` | SuperAdminController@sendBroadcast | Login |
| GET | `/admin/broadcast/history` | SuperAdminController@getBroadcastHistory | Login |
| DELETE | `/admin/broadcast/{id}` | SuperAdminController@deleteBroadcast | Login |
| POST | `/admin/broadcast/{id}/toggle-status` | SuperAdminController@toggleBroadcastStatus | Login |
| GET | `/admin/client-health/charts/activity-trend` | ClientHealthController@chartActivityTrend | Login |
| GET | `/admin/client-health/charts/at-risk` | ClientHealthController@chartAtRisk | Login |
| GET | `/admin/client-health/charts/broken-integrations` | ClientHealthController@chartBrokenIntegrations | Login |
| GET | `/admin/client-health/charts/lead-sources` | ClientHealthController@chartLeadSources | Login |
| GET | `/admin/client-health/charts/leads-today` | ClientHealthController@chartLeadsToday | Login |
| GET | `/admin/client-health/charts/subscription-health` | ClientHealthController@chartSubscriptionHealth | Login |
| GET | `/admin/client-health/clients` | ClientHealthController@clients | Login |
| GET | `/admin/client-health/export` | ClientHealthController@export | Login |
| POST | `/admin/client-health/refresh` | ClientHealthController@refresh | Login |
| GET | `/admin/client-health/summary` | ClientHealthController@summary | Login |
| GET | `/admin/companies` | SuperAdminController@companies | Login |
| PATCH | `/admin/companies/{id}` | SuperAdminController@updateCompany | Login |
| DELETE | `/admin/companies/{id}` | SuperAdminController@deleteCompany | Login |
| POST | `/admin/companies/{id}/custom-invoice` | SuperAdminController@createCustomInvoice | Login |
| GET | `/admin/companies/{id}/history` | SuperAdminController@history | Login |
| POST | `/admin/companies/{id}/renew` | SuperAdminController@renewCompany | Login |
| POST | `/admin/companies/{id}/toggle-email` | SuperAdminController@toggleCompanyEmail | Login |
| GET | `/admin/email-stats` | SuperAdminController@getEmailStats | Login |
| GET | `/admin/payments/coupons` | SuperAdminController@getCoupons | Login |
| POST | `/admin/payments/coupons` | SuperAdminController@storeCoupon | Login |
| PATCH | `/admin/payments/coupons/{id}` | SuperAdminController@updateCoupon | Login |
| DELETE | `/admin/payments/coupons/{id}` | SuperAdminController@deleteCoupon | Login |
| GET | `/admin/payments/pending` | SuperAdminController@pendingPayments | Login |
| GET | `/admin/payments/settings` | SuperAdminController@getSettings | Login |
| POST | `/admin/payments/settings` | SuperAdminController@updateSettings | Login |
| POST | `/admin/payments/{id}/approve` | SuperAdminController@approvePayment | Login |
| GET | `/admin/plans` | SuperAdminController@getPlans | Login |
| POST | `/admin/plans` | SuperAdminController@storePlan | Login |
| PATCH | `/admin/plans/{id}` | SuperAdminController@updatePlan | Login |
| GET | `/admin/stats` | SuperAdminController@stats | Login |
| GET | `/admin/tags` | SuperAdminController@getTags | Login |
| GET | `/admin/tester-requests` | SuperAdminController@getTesterRequests | Login |
| POST | `/admin/tester-requests/{id}/status` | SuperAdminController@updateTesterRequestStatus | Login |
| GET | `/admin/users` | SuperAdminController@users | Login |
| PATCH | `/admin/users/{id}` | SuperAdminController@updateUser | Login |
| DELETE | `/admin/users/{id}` | SuperAdminController@deleteUser | Login |
| POST | `/admin/users/{id}/login` | SuperAdminController@loginAsAnyUser | Login |
| POST | `/admin/users/{id}/toggle-notification` | SuperAdminController@toggleUserNotification | Login |

## Agency client management

An agency company manages its client companies: onboard, renew, impersonate, delete, stats.

7 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/agency/clients` | AgencyController@clients | Login |
| DELETE | `/agency/clients/{id}` | AgencyController@destroy | Login |
| GET | `/agency/clients/{id}/history` | AgencyController@history | Login |
| POST | `/agency/clients/{id}/login` | AgencyController@loginAsClient | Login |
| POST | `/agency/clients/{id}/renew` | AgencyController@renew | Login |
| POST | `/agency/onboard` | AgencyController@onboard | Login |
| GET | `/agency/stats` | AgencyController@stats | Login |

## Analytics

Aggregated reporting for the Analytics page.

1 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/analytics` | AnalyticsController@index | Login |

## Google OAuth callback

Redirect target after a user grants Google access.

1 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/auth/google/callback` | GoogleIntegrationController@callback | Public |

## Automated Facebook lead sync

Status, manual trigger, history and configuration of the lead re-sync engine.

5 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/automated-sync/configuration` | AutomatedSyncController@getConfiguration | Login |
| POST | `/automated-sync/configuration` | AutomatedSyncController@updateConfiguration | Login |
| GET | `/automated-sync/history` | AutomatedSyncController@getHistory | Login |
| GET | `/automated-sync/status` | AutomatedSyncController@getStatus | Login |
| POST | `/automated-sync/trigger` | AutomatedSyncController@triggerSync | Login |

## Bookings (meetings)

Create, update, reschedule and cancel meetings. Creation is public so guests can book.

5 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/bookings` | BookingController@index | Login |
| POST | `/bookings` | BookingController@store | Public |
| DELETE | `/bookings/{id}` | BookingController@destroy | Login |
| PUT | `/bookings/{id}` | BookingController@update | Login |
| PATCH | `/bookings/{id}/reschedule` | BookingController@reschedule | Login |

## Realtime channel authorisation

Laravel Echo / Reverb private-channel handshake.

1 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET|POST|HEAD | `/broadcasting/auth` | BroadcastController@authenticate | Login |

## Calendar availability

Free/busy lookups.

1 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/calendar/availability` | CalendarController@checkAvailability | Login |

## Calendar preferences

Which calendars are used for conflicts and bookings.

2 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/calendars` | CalendarController@index | Login |
| PATCH | `/calendars` | CalendarController@update | Login |

## Chat history (WhatsApp Cloud)

Conversation list and messages for the Cloud API inbox.

4 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/chat-history` | ChatHistoryController@index | Login |
| GET | `/chat-history/analytics/summary` | ChatHistoryController@analytics | Login |
| POST | `/chat-history/status` | ChatHistoryController@updateStatus | Login |
| GET | `/chat-history/{senderId}` | ChatHistoryController@show | Login |

## Chatbot flows

Flow builder storage and toggling for Cloud and device chatbots, plus device chatbot templates.

11 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/chatbot/evolution-templates` | EvolutionChatbotTemplateController@index | Login |
| POST | `/chatbot/evolution-templates` | EvolutionChatbotTemplateController@store | Login |
| GET | `/chatbot/evolution-templates/{evolution_template}` | EvolutionChatbotTemplateController@show | Login |
| PUT/PATCH | `/chatbot/evolution-templates/{evolution_template}` | EvolutionChatbotTemplateController@update | Login |
| DELETE | `/chatbot/evolution-templates/{evolution_template}` | EvolutionChatbotTemplateController@destroy | Login |
| GET | `/chatbot/flows` | ChatbotFlowController@index | Login |
| POST | `/chatbot/flows` | ChatbotFlowController@store | Login |
| GET | `/chatbot/flows/{flow}` | ChatbotFlowController@show | Login |
| PUT | `/chatbot/flows/{flow}` | ChatbotFlowController@update | Login |
| DELETE | `/chatbot/flows/{flow}` | ChatbotFlowController@destroy | Login |
| PATCH | `/chatbot/flows/{flow}/toggle` | ChatbotFlowController@toggle | Login |

## Company settings

Workspace settings, including the stored onboarding profile.

2 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/company/settings` | CompanyController@getSettings | Login |
| PATCH | `/company/settings` | CompanyController@updateSettings | Login |

## Conversations (Live Chat)

Conversation list and messages for Live Chat.

2 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/conversations` | LiveChatController@getConversations | Login |
| GET | `/conversations/{id}/messages` | LiveChatController@getConversationMessages | Login |

## AI Copilot

Assistant chat and suggested prompts.

2 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| POST | `/copilot/chat` | CopilotController@chat | Login |
| GET | `/copilot/suggestions` | CopilotController@suggestions | Login |

## Dashboard

The numbers on the dashboard.

1 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/dashboard/stats` | DashboardController@stats | Login |

## Email marketing

Campaigns, templates, per-company sending configuration, open/click tracking and unsubscribe.

21 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/email/campaigns` | EmailCampaignController@index | Login |
| POST | `/email/campaigns` | EmailCampaignController@store | Login |
| GET | `/email/campaigns/{campaign}` | EmailCampaignController@show | Login |
| PUT/PATCH | `/email/campaigns/{campaign}` | EmailCampaignController@update | Login |
| DELETE | `/email/campaigns/{campaign}` | EmailCampaignController@destroy | Login |
| POST | `/email/campaigns/{id}/send` | EmailCampaignController@send | Login |
| GET | `/email/campaigns/{id}/stats` | EmailCampaignController@stats | Login |
| GET | `/email/configurations` | EmailConfigurationController@index | Login |
| POST | `/email/configurations` | EmailConfigurationController@store | Login |
| POST | `/email/configurations/test` | EmailConfigurationController@testEmail | Login |
| GET | `/email/configurations/{configuration}` | EmailConfigurationController@show | Login |
| PUT/PATCH | `/email/configurations/{configuration}` | EmailConfigurationController@update | Login |
| DELETE | `/email/configurations/{configuration}` | EmailConfigurationController@destroy | Login |
| GET | `/email/templates` | EmailTemplateController@index | Login |
| POST | `/email/templates` | EmailTemplateController@store | Login |
| GET | `/email/templates/{template}` | EmailTemplateController@show | Login |
| PUT/PATCH | `/email/templates/{template}` | EmailTemplateController@update | Login |
| DELETE | `/email/templates/{template}` | EmailTemplateController@destroy | Login |
| GET | `/email/track/click/{id}` | EmailTrackingController@click | Public |
| GET | `/email/track/open/{id}` | EmailTrackingController@open | Public |
| GET | `/email/unsubscribe/{id}` | EmailTrackingController@unsubscribe | Public |

## Error logging

Client and server error log viewer and intake.

4 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/errors` | ErrorLogController@index | Login |
| DELETE | `/errors/clear` | ErrorLogController@clear | Login |
| POST | `/errors/log` | closure | Public |
| GET | `/errors/stats` | ErrorLogController@stats | Login |

## Event types

Bookable meeting templates and their availability. Reads are public.

6 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/event-types` | EventTypeController@index | Login |
| POST | `/event-types` | EventTypeController@store | Login |
| PUT | `/event-types/{id}` | EventTypeController@update | Login |
| DELETE | `/event-types/{id}` | EventTypeController@destroy | Login |
| GET | `/event-types/{id}` | EventTypeController@show | Public |
| GET | `/event-types/{id}/availability` | EventTypeController@availability | Public |

## WhatsApp device (Evolution)

Account/QR connection, inbox, AI knowledge base and settings, and the incoming webhook.

23 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/evolution/accounts` | EvolutionAccountController@index | Login |
| POST | `/evolution/accounts` | EvolutionAccountController@store | Login |
| PATCH | `/evolution/accounts/{instanceName}` | EvolutionAccountController@update | Login |
| DELETE | `/evolution/accounts/{instanceName}` | EvolutionAccountController@destroy | Login |
| POST | `/evolution/accounts/{instanceName}/connect` | EvolutionAccountController@connect | Login |
| POST | `/evolution/accounts/{instanceName}/disconnect` | EvolutionAccountController@disconnect | Login |
| GET | `/evolution/accounts/{instanceName}/qrcode` | EvolutionAccountController@qrcode | Login |
| GET | `/evolution/accounts/{instanceName}/status` | EvolutionAccountController@status | Login |
| GET | `/evolution/ai/knowledge-base` | KnowledgeBaseController@index | Login |
| POST | `/evolution/ai/knowledge-base` | KnowledgeBaseController@store | Login |
| GET | `/evolution/ai/knowledge-base/{knowledge_base}` | KnowledgeBaseController@show | Login |
| PUT/PATCH | `/evolution/ai/knowledge-base/{knowledge_base}` | KnowledgeBaseController@update | Login |
| DELETE | `/evolution/ai/knowledge-base/{knowledge_base}` | KnowledgeBaseController@destroy | Login |
| GET | `/evolution/ai/logs` | AiChatbotLogController@index | Login |
| GET | `/evolution/ai/settings` | AiSettingsController@getSettings | Login |
| POST | `/evolution/ai/settings` | AiSettingsController@updateSettings | Login |
| GET | `/evolution/inbox/conversations` | EvolutionInboxController@getConversations | Login |
| DELETE | `/evolution/inbox/conversations/{id}` | EvolutionInboxController@destroy | Login |
| GET | `/evolution/inbox/conversations/{id}/messages` | EvolutionInboxController@getMessages | Login |
| POST | `/evolution/inbox/conversations/{id}/toggle-bot` | EvolutionInboxController@toggleBot | Login |
| POST | `/evolution/inbox/messages/send` | EvolutionInboxController@sendMessage | Login |
| POST | `/evolution/inbox/session/clear` | EvolutionInboxController@clearSession | Login |
| POST | `/evolution/webhook` | EvolutionWebhookController@handle | Public |

## Facebook / Meta OAuth, services and Conversions API

Connecting Facebook, listing connected assets, and sending server-side events.

15 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/facebook/conversion-api/configuration` | FacebookConversionApiController@getConfiguration | Login |
| POST | `/facebook/conversion-api/configuration` | FacebookConversionApiController@updateConfiguration | Login |
| GET | `/facebook/conversion-api/event-types` | FacebookConversionApiController@getEventTypes | Login |
| POST | `/facebook/conversion-api/status` | FacebookConversionApiController@setStatus | Login |
| DELETE | `/facebook/conversion-api/connections/{id}` | FacebookConversionApiController@destroyConnection | Login |
| GET | `/meta/crm-events` | Meta\CrmEventsController@overview | Login |
| POST | `/meta/crm-events/settings` | Meta\CrmEventsController@settings | Login (admin) |
| POST | `/meta/crm-events/test` | Meta\CrmEventsController@test | Login (admin) |
| POST | `/facebook/conversion-api/send-batch-events` | FacebookConversionApiController@sendBatchEvents | Login |
| POST | `/facebook/conversion-api/send-event` | FacebookConversionApiController@sendEvent | Login |
| POST | `/facebook/conversion-api/send-test-event` | FacebookConversionApiController@sendTestEvent | Login |
| ANY | `/facebook/oauth/auth-url` | RedirectController | Login |
| ANY | `/facebook/oauth/callback` | RedirectController | Login |
| ANY | `/facebook/oauth/connected-services` | RedirectController | Login |
| ANY | `/facebook/oauth/refresh-token` | RedirectController | Login |
| GET | `/facebook/services/analytics` | FacebookServicesController@getServiceAnalytics | Login |
| GET | `/facebook/services/connected` | FacebookServicesController@getConnectedServices | Login |
| GET | `/facebook/services/pages/insights` | FacebookServicesController@getPagesWithInsights | Login |
| POST | `/facebook/services/sync` | FacebookServicesController@syncServices | Login |
| GET | `/facebook/services/whatsapp/details` | FacebookServicesController@getWhatsAppAccountsWithDetails | Login |

## Facebook lead form listing

Lists lead forms for the connected page.

1 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/facebook-lead-forms` | LeadController@getFacebookLeadForms | Login |

## Facebook lead retrieval

Fetch a specific lead from Meta.

1 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| POST | `/facebook-lead-retrieval` | LeadController@retrieveFacebookLeads | Login |

## Google connection

Connect, status and disconnect for Google (Calendar, Contacts).

3 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/google/connect` | GoogleIntegrationController@connect | Login |
| DELETE | `/google/disconnect` | GoogleIntegrationController@disconnect | Login |
| GET | `/google/status` | GoogleIntegrationController@status | Login |

## Inbox send

Send a message from the inbox.

1 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| POST | `/inbox/messages/send` | EvolutionInboxController@sendMessage | Login |

## Integrations hub

Create, list, log and manage integrations; WhatsApp account and template management; webhook payload helpers.

26 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/integrations` | IntegrationController@index | Login |
| POST | `/integrations` | IntegrationController@store | Login |
| GET | `/integrations/connected` | IntegrationController@show | Login |
| GET | `/integrations/payperwa/accounts` | IntegrationController@getPayperwaAccounts | Login |
| GET | `/integrations/payperwa/{accountId}/details` | IntegrationController@getPayperwaDetails | Login |
| GET | `/integrations/webhooks/lead-payload/{leadId}` | IntegrationController@webhookLeadPayload | Login |
| GET | `/integrations/webhooks/leads` | IntegrationController@webhookLeads | Login |
| GET | `/integrations/whatsapp/accounts` | IntegrationController@getWhatsAppAccounts | Login |
| GET | `/integrations/whatsapp/profiles` | IntegrationController@getWhatsAppProfiles | Login |
| POST | `/integrations/whatsapp/{accountId}/media/upload` | IntegrationController@uploadWhatsAppMedia | Login |
| POST | `/integrations/whatsapp/{accountId}/reauth` | IntegrationController@markReauthenticated | Login |
| GET | `/integrations/whatsapp/{accountId}/status` | IntegrationController@checkIntegrationStatus | Login |
| GET | `/integrations/whatsapp/{accountId}/template-library` | IntegrationController@getWhatsAppTemplateLibrary | Login |
| GET | `/integrations/whatsapp/{accountId}/templates` | IntegrationController@getWhatsAppTemplates | Login |
| POST | `/integrations/whatsapp/{accountId}/templates` | IntegrationController@createWhatsAppTemplate | Login |
| POST | `/integrations/whatsapp/{accountId}/templates/sync` | IntegrationController@syncWhatsAppTemplates | Login |
| PUT | `/integrations/whatsapp/{accountId}/templates/{templateId}` | IntegrationController@updateWhatsAppTemplate | Login |
| DELETE | `/integrations/whatsapp/{accountId}/templates/{templateId}` | IntegrationController@deleteWhatsAppTemplate | Login |
| GET | `/integrations/whatsapp/{accountId}/templates/{templateId}/compare` | IntegrationController@compareWhatsAppTemplates | Login |
| GET | `/integrations/whatsapp/{accountId}/templates/{templateId}/details` | IntegrationController@getWhatsAppTemplateDetails | Login |
| POST | `/integrations/whatsapp/{accountId}/update-token` | IntegrationController@updateAccessToken | Login |
| PUT | `/integrations/{id}` | IntegrationController@update | Login |
| DELETE | `/integrations/{id}` | IntegrationController@destroy | Login |
| GET | `/integrations/{id}/latest-log` | IntegrationController@latestLog | Login |
| GET | `/integrations/{id}/logs` | IntegrationController@logs | Login |
| PATCH | `/integrations/{id}/status` | IntegrationController@updateStatus | Login |

## Internal AI context

Token-protected endpoint for internal tooling.

1 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| POST | `/internal/ai/context` | AiContextController@getContext | Public |

## Invoices

Download a subscription invoice.

1 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/invoices/{history_id}/download` | SubscriptionController@downloadInvoice | Login |

## LB Forms

Form builder CRUD, submissions, and the public render/submit endpoints.

8 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/lb-forms` | LBFormController@index | Login |
| POST | `/lb-forms` | LBFormController@store | Login |
| GET | `/lb-forms/{form}/submissions` | LBFormSubmissionController@index | Login |
| GET | `/lb-forms/{lb_form}` | LBFormController@show | Login |
| PUT/PATCH | `/lb-forms/{lb_form}` | LBFormController@update | Login |
| DELETE | `/lb-forms/{lb_form}` | LBFormController@destroy | Login |
| GET | `/lb-forms/{slug}/public` | LBFormController@publicShow | Public |
| POST | `/lb-forms/{slug}/submit` | LBFormController@publicSubmit | Public |

## Leads

List, create, edit, import/export, bulk actions, notes, tags, tasks, stage changes, activity.

23 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/leads` | LeadController@index | Login |
| POST | `/leads` | LeadController@store | Login |
| POST | `/leads/bulk-destroy` | LeadController@bulkDestroy | Login |
| POST | `/leads/bulk-update-stage` | LeadController@bulkUpdateStage | Login |
| POST | `/leads/bulk-update-status` | LeadController@bulkUpdateStatus | Login |
| POST | `/leads/export` | LeadController@export | Login |
| POST | `/leads/import` | LeadController@import | Login |
| POST | `/leads/send-template` | LeadController@sendTemplateMessageToMultiple | Login |
| GET | `/leads/stats` | LeadController@stats | Login |
| GET | `/leads/{lead}` | LeadController@show | Login |
| PUT/PATCH | `/leads/{lead}` | LeadController@update | Login |
| DELETE | `/leads/{lead}` | LeadController@destroy | Login |
| POST | `/leads/{lead}/activity` | LeadDetailController@logActivity | Login |
| GET | `/leads/{lead}/detail` | LeadDetailController@show | Login |
| PATCH | `/leads/{lead}/expected-close` | LeadDetailController@updateExpectedClose | Login |
| GET | `/leads/{lead}/notes` | LeadDetailController@indexNotes | Login |
| PATCH | `/leads/{lead}/notes` | LeadController@updateNotes | Login |
| POST | `/leads/{lead}/notes` | LeadDetailController@storeNote | Login |
| DELETE | `/leads/{lead}/notes/{note}` | LeadDetailController@destroyNote | Login |
| PATCH | `/leads/{lead}/stage` | LeadController@updateStage | Login |
| POST | `/leads/{lead}/tags` | LeadDetailController@storeTag | Login |
| DELETE | `/leads/{lead}/tags/{tag}` | LeadDetailController@destroyTag | Login |
| POST | `/leads/{lead}/tasks` | LeadDetailController@storeTask | Login |
| PATCH | `/leads/{lead}/tasks/{task}` | LeadDetailController@updateTask | Login |
| DELETE | `/leads/{lead}/tasks/{task}` | LeadDetailController@destroyTask | Login |

## Meeting message settings

Templates for meeting notifications.

2 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/meeting-messages` | MeetingMessageController@show | Login |
| PATCH | `/meeting-messages` | MeetingMessageController@update | Login |

## Meta (Facebook) platform

Business connection, pages and lead forms, pixels, Ads Manager objects, audiences, rules, compliance callbacks.

68 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/meta/accounts` | MetaAdsController@getAdAccounts | Login |
| GET | `/meta/ads/adaccounts` | MetaAdsController@getAdAccounts | Login |
| GET | `/meta/ads/adaccounts/{adAccountId}/adcreatives` | MetaAdsController@getAdCreatives | Login |
| POST | `/meta/ads/adaccounts/{adAccountId}/adcreatives` | MetaAdsController@createCreativeStandalone | Login |
| POST | `/meta/ads/adaccounts/{adAccountId}/adimages` | MetaAdsController@uploadAdImage | Login |
| GET | `/meta/ads/adaccounts/{adAccountId}/adrules` | MetaAdsController@getAutomatedRules | Login |
| POST | `/meta/ads/adaccounts/{adAccountId}/adrules` | MetaAdsController@createAutomatedRule | Login |
| POST | `/meta/ads/adaccounts/{adAccountId}/ads` | MetaAdsController@createAd | Login |
| GET | `/meta/ads/adaccounts/{adAccountId}/ads` | MetaAdsController@getAccountAds | Login |
| POST | `/meta/ads/adaccounts/{adAccountId}/adsets` | MetaAdsController@createAdSet | Login |
| POST | `/meta/ads/adaccounts/{adAccountId}/advideos` | MetaAdsController@uploadAdVideo | Login |
| GET | `/meta/ads/adaccounts/{adAccountId}/campaigns` | MetaAdsController@getCampaigns | Login |
| POST | `/meta/ads/adaccounts/{adAccountId}/campaigns` | MetaAdsController@createCampaign | Login |
| POST | `/meta/ads/adaccounts/{adAccountId}/customaudiences` | MetaAdsController@createCustomAudience | Login |
| GET | `/meta/ads/adaccounts/{adAccountId}/delivery-estimate` | MetaAdsController@getDeliveryEstimate | Login |
| GET | `/meta/ads/adaccounts/{adAccountId}/insights` | MetaAdsController@getInsights | Login |
| POST | `/meta/ads/adaccounts/{adAccountId}/launch-template` | MetaAdsController@launchFromTemplate | Login |
| POST | `/meta/ads/adaccounts/{adAccountId}/lookalike-audiences` | MetaAdsController@createLookalikeAudience | Login |
| POST | `/meta/ads/adaccounts/{adAccountId}/sync` | MetaAdsController@syncSingleAccount | Login |
| DELETE | `/meta/ads/adrules/{ruleId}` | MetaAdsController@deleteAutomatedRule | Login |
| POST | `/meta/ads/ads/{adId}` | MetaAdsController@updateAd | Login |
| POST | `/meta/ads/adsets/{adSetId}` | MetaAdsController@updateAdSet | Login |
| GET | `/meta/ads/adsets/{adSetId}/ads` | MetaAdsController@getAds | Login |
| GET | `/meta/ads/businesses/{businessId}/adaccounts` | MetaAdsController@getBusinessAdAccounts | Login |
| POST | `/meta/ads/campaigns/{campaignId}` | MetaAdsController@updateCampaign | Login |
| GET | `/meta/ads/campaigns/{campaignId}/ads` | MetaAdsController@getCampaignAds | Login |
| GET | `/meta/ads/campaigns/{campaignId}/adsets` | MetaAdsController@getAdSets | Login |
| POST | `/meta/ads/campaigns/{campaignId}/duplicate` | MetaAdsController@duplicateCampaign | Login |
| POST | `/meta/ads/offline-event-sets/{businessId}` | MetaAdsController@createOfflineEventSet | Login |
| GET | `/meta/ads/offline-event-sets/{objectId}` | MetaAdsController@getOfflineEventSets | Login |
| GET | `/meta/ads/previews/{objectId}` | MetaAdsController@getAdPreview | Login |
| POST | `/meta/ads/sync` | MetaAdsController@syncAssets | Login |
| GET | `/meta/ads/templates` | MetaAdsController@getTemplates | Login |
| DELETE | `/meta/ads/{objectId}` | MetaAdsController@deleteObject | Login |
| POST | `/meta/ads/{objectId}/status` | MetaAdsController@updateStatus | Login |
| GET | `/meta/business/{businessId}/assets` | MetaAuthController@getBusinessAssets | Login |
| GET | `/meta/callback` | MetaAuthController@handleMetaCallback | Public |
| GET | `/meta/connect` | MetaAuthController@redirectToMeta | Login |
| GET|POST|HEAD | `/meta/data-deletion` | MetaAuthController@handleDataDeletion | Public |
| GET|POST|HEAD | `/meta/deauthorize` | MetaAuthController@handleDeauthorize | Public |
| GET | `/meta/debug/lead/{leadId}` | MetaAuthController@testLeadRetrieval | Login |
| GET | `/meta/deletion-requests` | MetaAuthController@getPendingDeletions | Login |
| GET | `/meta/deletion-status` | MetaAuthController@deletionStatus | Public |
| GET | `/meta/forms/{formId}` | MetaAuthController@getFormDetails | Login |
| POST | `/meta/forms/{formId}/status` | MetaAuthController@updateFormStatus | Login |
| POST | `/meta/forms/{formId}/sync-leads` | MetaAuthController@syncLeads | Login |
| GET | `/meta/pages` | MetaAuthController@getPages | Login |
| GET | `/meta/pages/{pageId}/forms` | MetaAuthController@getPageForms | Login |
| POST | `/meta/pages/{pageId}/forms` | MetaAuthController@createForm | Login |
| POST | `/meta/pages/{pageId}/forms/track` | MetaAuthController@trackForm | Login |
| GET | `/meta/pages/{pageId}/forms/tracked` | MetaAuthController@getTrackedForms | Login |
| POST | `/meta/pages/{pageId}/subscribe` | MetaAuthController@subscribePage | Login |
| GET | `/meta/pages/{pageId}/subscription-status` | MetaAuthController@getSubscriptionStatus | Login |
| GET | `/meta/pages/{pageId}/webhook-checklist` | MetaAuthController@getWebhookChecklist | Login |
| GET | `/meta/pixels` | MetaPixelController@index | Login |
| POST | `/meta/pixels/create` | MetaPixelController@create | Login |
| GET | `/meta/pixels/roi-summary` | ConversionDashboardController@summary | Login |
| POST | `/meta/pixels/send-event` | FacebookConversionApiController@sendEvent | Login |
| POST | `/meta/pixels/sync` | MetaPixelController@sync | Login |
| POST | `/meta/pixels/test-event` | FacebookConversionApiController@sendTestEvent | Login |
| PATCH | `/meta/pixels/{id}` | MetaPixelController@update | Login |
| DELETE | `/meta/pixels/{id}` | MetaPixelController@destroy | Login |
| GET | `/meta/pixels/{pixelId}/diagnostics` | MetaPixelController@getDiagnostics | Login |
| POST | `/meta/refresh-token` | MetaAuthController@refreshToken | Login |
| GET | `/meta/status` | MetaAuthController@getMetaStatus | Login |
| POST | `/meta/tokens/manual` | MetaAuthController@verifyManualTokenAndFetchForms | Login |
| GET | `/meta/webhook` | MetaWebhookController@verify | Public |
| POST | `/meta/webhook` | MetaWebhookController@handle | Public |

## Notifications

In-app notification feed, read state, settings and test push.

10 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/notifications` | NotificationController@index | Login |
| DELETE | `/notifications/clear-all` | NotificationController@clearAll | Login |
| POST | `/notifications/mark-all-read` | NotificationController@markAllAsRead | Login |
| POST | `/notifications/mark-read` | NotificationController@markAsRead | Login |
| GET | `/notifications/settings` | NotificationController@getSettings | Login |
| POST | `/notifications/settings` | NotificationController@updateSettings | Login |
| POST | `/notifications/test-push` | NotificationController@testPush | Login |
| GET | `/notifications/unread-count` | NotificationController@unreadCount | Login |
| DELETE | `/notifications/{id}` | NotificationController@delete | Login |
| POST | `/notifications/{id}/snooze` | NotificationController@snooze | Login |

## Lead payments

Payments recorded against leads and revenue analytics.

6 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/payments` | PaymentController@index | Login |
| POST | `/payments` | PaymentController@store | Login |
| GET | `/payments/analytics` | PaymentController@revenueAnalytics | Login |
| GET | `/payments/{payment}` | PaymentController@show | Login |
| PUT/PATCH | `/payments/{payment}` | PaymentController@update | Login |
| DELETE | `/payments/{payment}` | PaymentController@destroy | Login |

## PayPerWA webhook

Inbound webhook from the PayPerWA WhatsApp provider.

2 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| POST | `/payperwa/webhook` | PayperwaWebhookController@handle | Public |
| GET | `/payperwa/webhook` | PayperwaWebhookController@handle | Public |

## Pipeline stages

Stage list, create, rename, reorder, reset to defaults.

7 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/stages` | StageController@index | Login |
| POST | `/stages` | StageController@store | Login |
| POST | `/stages/initialize-default` | StageController@initializeDefault | Login |
| POST | `/stages/reorder` | StageController@reorder | Login |
| GET | `/stages/{stage}` | StageController@show | Login |
| PUT/PATCH | `/stages/{stage}` | StageController@update | Login |
| DELETE | `/stages/{stage}` | StageController@destroy | Login |

## File storage (Cloudflare R2)

Image, video and media upload and delete.

4 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| DELETE | `/storage/r2/delete` | FileUploadController@deleteFile | Login |
| POST | `/storage/r2/upload-image` | FileUploadController@uploadImage | Login |
| POST | `/storage/r2/upload-media` | FileUploadController@uploadMedia | Login |
| POST | `/storage/r2/upload-video` | FileUploadController@uploadVideo | Login |

## Subscription checkout

Create order, verify payment, validate coupon, invoices.

5 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| POST | `/subscription/create-order` | SubscriptionController@createOrder | Login |
| GET | `/subscription/invoices` | SubscriptionController@getInvoices | Login |
| GET | `/subscription/settings` | SubscriptionController@getSettings | Login |
| POST | `/subscription/validate-coupon` | SubscriptionController@validateCoupon | Login |
| POST | `/subscription/verify` | SubscriptionController@verifyPayment | Login |

## Super Admin finance module

Revenue, MRR, expenses, employees, payroll, churn and reports for the platform operator.

52 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/super-admin/finance/audit-log` | AuditLogController@index | Login |
| GET | `/super-admin/finance/categories` | ExpenseCategoryController@index | Login |
| POST | `/super-admin/finance/categories` | ExpenseCategoryController@store | Login |
| PUT | `/super-admin/finance/categories/{id}` | ExpenseCategoryController@update | Login |
| DELETE | `/super-admin/finance/categories/{id}` | ExpenseCategoryController@destroy | Login |
| GET | `/super-admin/finance/categories/{id}/expenses` | ExpenseCategoryController@expenses | Login |
| GET | `/super-admin/finance/churn` | ChurnController@index | Login |
| POST | `/super-admin/finance/churn/detect` | ChurnController@detect | Login |
| POST | `/super-admin/finance/churn/{id}/reason` | ChurnController@tagReason | Login |
| GET | `/super-admin/finance/dashboard` | FinanceDashboardController@summary | Login |
| GET | `/super-admin/finance/employees` | EmployeeController@index | Login |
| POST | `/super-admin/finance/employees` | EmployeeController@store | Login |
| GET | `/super-admin/finance/employees/{id}` | EmployeeController@show | Login |
| PUT | `/super-admin/finance/employees/{id}` | EmployeeController@update | Login |
| DELETE | `/super-admin/finance/employees/{id}` | EmployeeController@destroy | Login |
| GET | `/super-admin/finance/employees/{id}/revisions` | EmployeeController@revisions | Login |
| POST | `/super-admin/finance/employees/{id}/revisions` | EmployeeController@addRevision | Login |
| GET | `/super-admin/finance/employees/{id}/salary-history` | EmployeeController@salaryHistory | Login |
| POST | `/super-admin/finance/employees/{id}/toggle-active` | EmployeeController@toggleActive | Login |
| GET | `/super-admin/finance/expenses` | ExpenseController@index | Login |
| POST | `/super-admin/finance/expenses` | ExpenseController@store | Login |
| GET | `/super-admin/finance/expenses/daily/{date}` | ExpenseController@daily | Login |
| GET | `/super-admin/finance/expenses/monthly/{month}/{year}` | ExpenseController@monthly | Login |
| GET | `/super-admin/finance/expenses/recurring` | ExpenseController@recurring | Login |
| GET | `/super-admin/finance/expenses/{id}` | ExpenseController@show | Login |
| PUT | `/super-admin/finance/expenses/{id}` | ExpenseController@update | Login |
| DELETE | `/super-admin/finance/expenses/{id}` | ExpenseController@destroy | Login |
| POST | `/super-admin/finance/expenses/{id}/upload-receipt` | ExpenseController@uploadReceipt | Login |
| GET | `/super-admin/finance/payroll/cycle/{month}/{year}` | PayrollController@getCycle | Login |
| POST | `/super-admin/finance/payroll/generate/{month}/{year}` | PayrollController@generate | Login |
| GET | `/super-admin/finance/payroll/summary/{year}` | PayrollController@annualSummary | Login |
| PUT | `/super-admin/finance/payroll/{payout_id}/mark-paid` | PayrollController@markPaid | Login |
| GET | `/super-admin/finance/payroll/{payout_id}/payslip` | PayrollController@getPayslip | Login |
| PUT | `/super-admin/finance/payroll/{payout_id}/status` | PayrollController@updateStatus | Login |
| POST | `/super-admin/finance/payroll/{payout_id}/upload-proof` | PayrollController@uploadProof | Login |
| GET | `/super-admin/finance/plans` | PlanController@index | Login |
| PUT | `/super-admin/finance/plans/pricing` | PlanController@updatePrice | Login |
| GET | `/super-admin/finance/plans/pricing/history` | PlanController@priceHistory | Login |
| GET | `/super-admin/finance/reports/annual/{year}` | FinanceReportController@annualSummary | Login |
| GET | `/super-admin/finance/reports/gst/{month}/{year}` | FinanceReportController@gstReport | Login |
| GET | `/super-admin/finance/reports/payroll/{year}` | FinanceReportController@payrollReport | Login |
| GET | `/super-admin/finance/reports/pl/{month}/{year}` | FinanceReportController@monthlyPl | Login |
| GET | `/super-admin/finance/revenue/adjustments` | RevenueController@adjustments | Login |
| POST | `/super-admin/finance/revenue/adjustments` | RevenueController@storeAdjustment | Login |
| GET | `/super-admin/finance/revenue/companies` | RevenueController@companies | Login |
| GET | `/super-admin/finance/revenue/mrr` | RevenueController@mrrBreakdown | Login |
| GET | `/super-admin/finance/revenue/mrr/history` | RevenueController@mrrHistory | Login |
| POST | `/super-admin/finance/revenue/renewals` | RevenueController@manualRenewal | Login |
| GET | `/super-admin/finance/revenue/subscriptions` | RevenueController@subscriptions | Login |
| POST | `/super-admin/finance/revenue/targets` | RevenueController@setTarget | Login |
| GET | `/super-admin/finance/revenue/targets/{month}/{year}` | RevenueController@getTarget | Login |
| GET | `/super-admin/finance/revenue/upgrade-log` | RevenueController@upgradeLog | Login |

## Team

List, invite, resend invite, change role, remove.

5 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/team` | TeamController@index | Login |
| POST | `/team/invite` | TeamController@invite | Login |
| DELETE | `/team/{id}` | TeamController@destroy | Login |
| POST | `/team/{id}/resend-invite` | TeamController@resendInvite | Login |
| PATCH | `/team/{id}/role` | TeamController@updateRole | Login |

## Tutorials

Help videos shown in the app.

5 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/tutorials` | TutorialController@index | Login |
| POST | `/tutorials` | TutorialController@store | Login |
| GET | `/tutorials/{tutorial}` | TutorialController@show | Login |
| PUT/PATCH | `/tutorials/{tutorial}` | TutorialController@update | Login |
| DELETE | `/tutorials/{tutorial}` | TutorialController@destroy | Login |

## Users

Read and update user profiles.

3 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/users` | UserController@index | Login |
| GET | `/users/{user}` | UserController@show | Login |
| PUT/PATCH | `/users/{user}` | UserController@update | Login |

## Incoming webhooks

Public receivers: WhatsApp Cloud, Facebook lead forms, and generic typed webhooks.

5 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/webhook/leadform` | LeadformWebhookController@verify | Public |
| POST | `/webhook/leadform` | LeadformWebhookController@handle | Public |
| GET | `/webhook/whatsapp` | WhatsAppWebhookController@verify | Public |
| POST | `/webhook/whatsapp` | WhatsAppWebhookController@handle | Public |
| POST | `/webhook/{type}` | IntegrationController@handleWebhook | Login |

## Incoming webhook (per integration)

Public receiver identified by an integration UUID; maps the payload to a lead.

1 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| POST | `/webhooks/incoming/{uuid}` | IncomingWebhookController@receive | Public |

## Workflows

Builder storage, publish/off, test, enrol leads, runs and logs.

13 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| GET | `/workflows` | WorkflowController@index | Login |
| POST | `/workflows` | WorkflowController@store | Login |
| GET | `/workflows/options` | WorkflowController@options | Login |
| GET | `/workflows/{workflow}` | WorkflowController@show | Login |
| PUT/PATCH | `/workflows/{workflow}` | WorkflowController@update | Login |
| DELETE | `/workflows/{workflow}` | WorkflowController@destroy | Login |
| POST | `/workflows/{workflow}/enroll` | WorkflowController@enroll | Login |
| GET | `/workflows/{workflow}/logs` | WorkflowController@logs | Login |
| POST | `/workflows/{workflow}/off` | WorkflowController@off | Login |
| POST | `/workflows/{workflow}/publish` | WorkflowController@publish | Login |
| GET | `/workflows/{workflow}/runs` | WorkflowController@runs | Login |
| GET | `/workflows/{workflow}/runs/{run}` | WorkflowController@run | Login |
| POST | `/workflows/{workflow}/test` | WorkflowController@test | Login |

## Pixel event intake

Public endpoint that receives browser pixel events (rate limited).

1 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| POST | `/tracking/event` | TrackingController@track | Public |

## Tester access request

Public form to request beta access.

1 routes.

| Method | Path | Handler | Access |
|---|---|---|---|
| POST | `/tester-requests` | UserController@submitTesterRequest | Login |

## Notes

- Many `meta/*` and `facebook/*` routes proxy Meta's Graph API; errors from Meta are passed through in the response message.
- Public routes (webhooks, booking, form submit, pixel intake) are intentionally unauthenticated; they are validated by tokens, UUIDs or slugs instead.
- Responses for blocked accounts: `402 SUBSCRIPTION_EXPIRED`, `403 ACCOUNT_SUSPENDED`, `403 NO_COMPANY` (field `error_code`).
