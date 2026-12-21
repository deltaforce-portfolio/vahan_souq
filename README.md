# Vahan Souq — Frontend (Next.js)

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · TanStack Query · React Hook Form + Zod · Zustand.

## Run locally (frontend-only mode)

The NestJS backend is archived in `../_archive/backend`. The frontend runs on its own: every API call
is answered in the browser by `src/lib/mock/api.ts` using demo data from `src/lib/mock/data.ts`
(the same data as the backend's seed scripts). Changes you make in the demo (enquiries, approvals,
sign-ups) are saved in the browser's localStorage under `vs-demo-db-v2`; clear it to reset.

```bash
npm install
npm run dev                                                # http://localhost:3000
```

Demo logins (Password tab, or tap the buttons on the login page):

| Role     | Login           | Password    |
|----------|-----------------|-------------|
| Admin    | +919999999999   | Admin123    |
| Dealer   | +919000000100   | Dealer123   |
| Engineer | +919000000200   | Engineer123 |

Any mobile number works with OTP `123456` and signs in as a customer.

To reconnect the real API: move the backend back, copy the original client back from `../_archive/frontend-api-client` (see its README) and
re-add the `/api/v1` rewrite in `next.config.ts`.

The browser calls `/api/v1/*` on the Next origin, and Next proxies those calls to `API_URL`. The HttpOnly refresh-token
cookie therefore stays first-party. The access token lives in memory only, and the session is restored from the cookie on load.


## Screens built

| Area | Screens |
|---|---|
| Public | Home (search, featured, certified, brands, testimonials) · Car listing (filters kept in the URL, sort, pagination, mobile filter drawer) · Car detail (server-rendered with SEO metadata and JSON-LD, gallery, specs, inspection summary and PDF, EMI calculator, enquiry / call / WhatsApp / test drive) |
| Common | Login (mobile OTP or password, admin 2FA step) · Dealer sign-up with OTP |
| Dashboard | Admin: KPIs, dealer KYC approvals with plan, car approval queue · Dealer: KPIs, plan usage, lead inbox (masked phone with View, status moves), inventory · Engineer: KPIs, jobs with accept/decline and navigation |

## Next build steps

- Dealer: 5-step add-car wizard with direct-to-R2 photo upload, KYC upload, bulk upload, Kanban view, test-drive calendar.
- Engineer: offline-first inspection checklist (service worker + IndexedDB/Dexie + `/inspections/:id/sync`).
- Admin: engineer dispatch, inspection review, leads, masters, plans, CMS, sub-admins, reports, audit log, settings, 2FA setup.
- Compare cars, dealer public profile, PWA manifest.
