# How LeadBajaar works, in plain language

This page is for anyone who is not an engineer: sales, support, onboarding, founders. It explains what happens behind the screens, using everyday words, so you can answer customer questions with confidence.

## The big picture

Think of LeadBajaar as a **sales office that never sleeps**.

- **The front desk** takes in enquiries from everywhere: Facebook ads, website forms, WhatsApp, phone-book imports.
- **The filing cabinet** keeps one neat card for each person (a *lead*) with their details, notes, meetings and payments.
- **The assistant** follows up for you: sends the first WhatsApp message, reminds people about meetings, nudges those who go quiet.
- **The calendar** lets people book a time with you without calls back and forth.
- **The scoreboard** shows how many leads came in, from where, and how many turned into sales.
- **The ad feedback loop** tells Facebook which leads actually bought, so your ads find more people like them.

Customers use it on the **website** (`app.leadbajaar.com`) and the **phone app**. Both are just windows into the same office.

## A day in the life of one lead (example)

1. **Priya sees your Facebook ad** and fills in the lead form.
2. **Facebook tells LeadBajaar** within seconds. (If that message is ever lost, LeadBajaar re-checks Facebook every 15 minutes and again hourly, daily and weekly, so Priya is never missed.)
3. LeadBajaar **creates Priya's card**, in the first stage of your pipeline, and checks she is not already in the system (same phone number means the same person).
4. The **owner gets a notification** on the phone: "New lead: Priya".
5. A **workflow** you switched on sends Priya a WhatsApp welcome with a link to book a call.
6. Priya **books a time**. The meeting appears on the calendar (and on your Google Calendar). Her card moves to "Appointment Booked".
7. **Thirty minutes before the meeting** the host is reminded.
8. After the call the agent **moves her to "Qualified"** and later "Deal Closed", enters the **deal value**, and records the **payment**.
9. LeadBajaar tells **Facebook** a sale happened for Priya's click, so the ad system learns what a good lead looks like.
10. The **dashboard** now counts one more closed deal from "Facebook" this month.

If Priya had gone quiet after step 5, a "no reply after 2 days" workflow could have sent a gentle follow-up and alerted the owner, without anyone remembering to do it.

## Who can see and do what

- **Admin:** everything in their company, including billing and connections.
- **Manager:** works with all leads and reports; limited setup.
- **Agent:** only the leads assigned to them, plus chat.
- **Agency owner:** manages several client companies and can step into a client's account to help.
- **Platform team (Super Admin):** looks after all customers, plans, announcements and the company's own finances. Customers never see this part.

Every customer's data is kept separate. People in one company can never see another company's leads.

## The three ways to use WhatsApp

| Option | Think of it as | Good for |
|---|---|---|
| **WhatsApp Cloud API** | The official business line approved by Meta | Serious volume, message templates, safety |
| **Linked phone (QR code)** | Your normal WhatsApp number connected like WhatsApp Web | Getting started quickly |
| **PayPerWA** | A partner service for template messages | Customers already using that provider |

The official line is safest for sending many messages. The linked phone is easiest to start but is not an official channel, so WhatsApp can restrict it if misused.

## What runs automatically, and why it matters

Several helpers work in the background. If they stop, customers notice quickly, so the technical team watches them:

- **The clock (scheduler)** starts jobs on time: lead re-checks, meeting reminders, the weekly summary email, expiry warnings.
- **The worker (queue)** does the heavy lifting: sending messages and emails, running automation steps.
- **The live line (websockets)** makes new chat messages appear without refreshing.

When a customer says "my automation did not run" or "new leads are late", the first questions are: is the clock running, is the worker running, and is the connection (Facebook, WhatsApp) still valid?

## Plans and what happens when they end

Each customer has a **plan** and an **expiry date**. When a plan expires the account shows a "renew" screen instead of the CRM (their data is kept). When a customer pays online, the account is turned on straight away in a **temporary** state, and the platform team confirms it to make it permanent. Agencies can renew their clients; the platform team can renew anyone.

## Safety and privacy in simple terms

- Personal details sent to Facebook for ad tracking are **scrambled** (hashed) first, so Facebook cannot read them directly.
- Connection keys to Facebook and WhatsApp are **never shown back** in the screens.
- Messages we send to a customer's own systems are **signed**, so their system can check they really came from us.
- People sign in with a password; invited team members set their own password from an email link.

## Things we are careful not to promise

- Unlimited WhatsApp sending on a linked phone.
- Offline mode or fingerprint login on the phone app (not available).
- Phone calls or call recording (not available).
- A landing-page or funnel builder (forms only).
- Exact plan limits on lead counts until the team confirms how they are enforced.

## Where to find more

| If you need | Read |
|---|---|
| What each feature does | [Features](features/README.md) |
| A customer's first week | [Getting started](getting-started.md) |
| Words explained | [FAQ and glossary](faq-and-glossary.md) |
| The technical detail | [Architecture](internal/architecture.md) |
