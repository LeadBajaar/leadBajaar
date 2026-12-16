# Development and testing

## Web app
```bash
npm install
npm run dev        # http://localhost:3000
npx tsc --noEmit   # type check
npx jest           # unit tests
```
Playwright is available for browser checks; reports go to `playwright-report/` and `test-results/` (git-ignored).

## Backend
```bash
composer install
cp .env.example .env && php artisan key:generate
php artisan migrate
php artisan serve          # http://localhost:8000
php artisan test           # uses SQLite in memory
php artisan queue:work     # workflows and jobs
php artisan schedule:work  # scheduled jobs
```
Tests that depend on MySQL fulltext are skipped on SQLite by migration guard.

## Conventions
- Branch from `main`, keep commits focused, run type check and tests before pushing.
- Do not log request bodies that may hold passwords or tokens; use `$request->except([...])`.
- New migrations get a dated prefix; add indexes for new `company_id` filters.

## Mobile app
`npm install`, then `npx react-native run-android` or `run-ios`; branch `app-update` holds the latest work pending a decision on merging.

## Marketing site
`npm install && npm run dev` in `leadbajaar-website`.
