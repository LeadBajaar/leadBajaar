# LeadBajaar Documentation

LeadBajaar is a CRM, lead-capture and WhatsApp-automation platform for sales teams and agencies. These docs are written for two audiences.

## For sales and customer-facing teams
| Doc | Read it to… |
|---|---|
| [Product overview](product-overview.md) | Explain what LeadBajaar is and who it is for |
| [Getting started](getting-started.md) | Take a new customer from sign-up to first closed deal |
| [Features](features/README.md) | Know every module in depth |
| [Use cases](use-cases.md) | Match the product to a customer's industry |
| [Plans and roles](plans-and-roles.md) | Quote plans, limits and permissions |
| [Competitor comparison](competitor-comparison.md) | Position against other CRMs and funnel builders |
| [Sales playbook](sales-playbook.md) | Pitch, demo script and objection handling |
| [FAQ and glossary](faq-and-glossary.md) | Answer common questions |
| [How it works](how-it-works.md) | Explain the product in plain language |

## For everyone (plain language)
| Doc | Read it to… |
|---|---|
| [How LeadBajaar works](how-it-works.md) | Understand the product and what runs behind it, without technical terms |

## For the internal team (engineering, support, operations)
Each page starts with a plain-words summary, then the detail.

| Doc | Read it to… |
|---|---|
| [Architecture](internal/architecture.md) | See the four repositories and how they connect |
| [Backend (Laravel API)](internal/backend.md) | Understand request flow, tenancy, roles, and every feature area |
| [API reference](internal/api-reference.md) | Look up any of the ~420 endpoints |
| [Database](internal/database.md) | Understand tables, relationships and status values |
| [Workflow engine](internal/workflow-engine.md) | Triggers, steps, run lifecycle, troubleshooting |
| [Integrations](internal/integrations.md) | Meta, WhatsApp (three ways), Google, email, payments, storage, push |
| [Jobs and scheduler](internal/jobs-and-scheduler.md) | Background processes, schedules and how to check them |
| [Web app](internal/web-app.md) | Next.js structure, caching, access control, design system |
| [Mobile app](internal/mobile-app-dev.md) | React Native app: structure, config, build and release |
| [Environments and configuration](internal/environments.md) | Which file controls which address or key |
| [Development and testing](internal/development.md) | Run, test and contribute |
| [Release and operations](internal/operations.md) | Deploy and troubleshoot |
| [Platform administration](internal/platform-admin.md) | Super Admin, finance and agency tools |
| [Security and known issues](internal/security-and-known-issues.md) | Risks, bugs and a fix-first list |

Other references in the repo (per-file detail for the backend is in `leadbajar-backend/ai-context/`): [DESIGN.md](../DESIGN.md) (design system), [ai-context/](../ai-context/) (per-file developer knowledge base), and `public/docs/` (Meta/Facebook setup guides linked from the in-app Developer Hub).

> **Accuracy note.** Feature statements come from the code. Items marked **(to confirm)** are business decisions or numbers (prices, limits, SLAs) that code alone cannot prove. Competitor details change often, so verify before quoting.
