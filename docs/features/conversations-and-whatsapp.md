# Conversations and WhatsApp

## Channels
| Channel | How it connects | Best for |
|---|---|---|
| **WhatsApp Cloud API** | Official Meta API, connected from Integrations | Templates, scale, compliance |
| **WhatsApp device (Evolution)** | Scan a QR code | Quick start, existing number |
| **PayPerWA** | Partner WhatsApp provider, template messages | Customers already on that provider |
| **Email** | Amazon SES or custom SMTP | Campaigns and notifications |

## Live Chat
- Shared team inbox: assign conversations, see history next to the lead.
- Real-time updates over websockets (Reverb/Echo); the Evolution inbox also polls.
- Message templates for Cloud API (create, submit and track approval).

## Chatbot flow builder
- Visual builder for flows: messages, questions, buttons, branching, keyword triggers, hand-off to a human.
- Separate builders for Cloud API and device-linked WhatsApp.
- Welcome automation for new leads through the chatbot.
- Platform admin can publish chatbot templates for customers to start from.

## Known gaps
- The code audit flagged that chatbot save/toggle/duplicate used a mismatched service on one path (the API address work since centralised the service). Re-test the builder before demos.
- The old personal WhatsApp bot was removed from the CRM.
