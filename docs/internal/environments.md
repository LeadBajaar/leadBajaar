# Environments and configuration

## Web app API address
One file controls it: **`src/lib/config.ts`**.
- Production builds always call `https://api.leadbajaar.com/api`.
- Development calls `http://localhost:8000/api`, or the value of `NEXT_PUBLIC_API_URL` in `.env.local` if set (a trailing `/api` is handled).
- `PUBLIC_API_BASE_URL` is always the production address; it is used for webhook URLs shown to customers and the Pixel snippet customers paste on their sites.
To change a domain, edit the two constants at the top of `config.ts` and run `npx jest src/lib/config.test.ts`.

## Env files (never commit)
| File | Purpose | Check |
|---|---|---|
| `.env.local` | Local overrides | If `NEXT_PUBLIC_API_URL` points to production, dev actions change real data |
| `.env.production` | Build-time values | `NEXTAUTH_URL` and Reverb host/port/scheme must be public production values |

Unused variables from older versions: `NEXT_PUBLIC_BACKEND_URL`, `NEXT_PUBLIC_LARAVEL_API_URL`, `API_URL`.

## Backend `.env` (key groups)
Database, `APP_URL`, Sanctum/CORS, mail (SES/SMTP), Meta app id/secret, WhatsApp/Evolution, Google OAuth, Reverb, R2 storage, FCM. In production set `APP_DEBUG=false` and a non-debug `LOG_LEVEL`.

## Parallel dev servers
`NEXT_DIST_DIR=.next-check npx next dev -p 3100` runs a second server without touching `.next`.
