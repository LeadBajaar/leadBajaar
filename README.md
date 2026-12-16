# LeadBajaar Web App

CRM, lead capture and WhatsApp automation for sales teams and agencies. Next.js 15, TypeScript, Tailwind, shadcn/ui. It talks to the Laravel API in `leadbajar-backend`.

## Quick start
```bash
npm install
npm run dev          # http://localhost:3000
npx tsc --noEmit
npx jest
```
The API address is set in `src/lib/config.ts` (development defaults to `http://localhost:8000/api`; production builds use `https://api.leadbajaar.com/api`).

## Documentation
Start at **[docs/README.md](docs/README.md)**:
- Sales and product: overview, getting started, features, use cases, plans, competitor comparison, playbook, FAQ.
- Internal: architecture, environments, development, operations, platform admin.

Also: [DESIGN.md](DESIGN.md) design system, [ai-context/](ai-context/) developer knowledge base.
