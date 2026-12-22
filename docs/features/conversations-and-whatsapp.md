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
- Welcome automation for new leads through the chatbot: an active flow with the trigger `@leadform` sends its first message to each new lead from a Facebook form or an inbound webhook. A Cloud API flow sends through the company's WhatsApp Business account; a flow built in the device (Evolution) builder sends its text from a connected Evolution number. If its own channel is not connected, a plain-text welcome uses the other one; a template needs the Cloud API. A lead who returns after 30 quiet days is welcomed again. A device-builder message, and the "Send WhatsApp" step of a workflow when sent from a linked number, can carry a picture, video, audio or document (upload it or paste a secure link): images up to 5 MB (JPG, PNG, WebP), video up to 16 MB (MP4, 3GP), audio up to 16 MB, documents up to 16 MB (PDF, Word, Excel, PowerPoint, TXT). The text becomes the caption (up to 1,024 characters; longer text follows as a separate message). If the file cannot be sent the text still goes. Cloud API flows carry media in the template header instead. Welcomes for other lead sources, and anything with conditions or waits, are built as workflows.
- Platform admin can publish chatbot templates for customers to start from.

## AI replies on the device-linked number: controls
Open **Integrations → Evolution WhatsApp → AI replies**. The rules apply to every chat on the number.
- **Send automatically or draft for approval.** In draft mode the AI writes the reply and it waits above the message box in Live Chat. Edit it if you like, then Send or Discard. A newer draft replaces an older unsent one.
- **Ignore groups** (on by default) and a **never-answer list** of phone numbers.
- **Replies per chat per day** cap (0 = no limit).
- **Business hours** with days and time zone. Outside them the AI stays quiet, or sends an optional away message at most once every 12 hours per chat.
- These apply to the AI branch only. Chatbot flows you build run as before.
- The AI itself runs through an n8n webhook (`N8N_AI_WEBHOOK_URL`); with none set, the AI does nothing.

## Known gaps
- The code audit flagged that chatbot save/toggle/duplicate used a mismatched service on one path (the API address work since centralised the service). Re-test the builder before demos.
- The old personal WhatsApp bot was removed from the CRM.
