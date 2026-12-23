# Vahan Souq — Frontend (Next.js)

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · TanStack Query · React Hook Form + Zod · Zustand.

## Run locally (frontend-only mode)

The NestJS backend is archived in `../_archive/backend`. The frontend runs on its own: every API call
is answered in the browser by `src/lib/mock/api.ts` using demo data from `src/lib/mock/data.ts`
(the same data as the backend's seed scripts). Changes you make in the demo (enquiries, approvals,
sign-ups) are saved in the browser's localStorage under `vs-demo-db-v6`; clear it to reset.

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
| Landing (`/`) | Marketing page for the whole platform: 260-point PDI, IQ Certified marketplace, loans and insurance, sellers and dealers, FAQ, and a "request a call back" form (`POST /public/service-requests`). Copy lives in `src/components/landing/content.ts` |
| Loans & insurance | `/loans`: EMI "loan slip" calculator, process, documents, checks before signing, loan-only job card, FAQ · `/insurance`: number-plate start, cover matrix (third-party / comprehensive / own damage), add-ons, process, documents, insurance-only job card, FAQ. Copy lives in `src/components/finance/content.ts` |
| Public | Marketplace home at `/marketplace` (search, featured, certified, brands, testimonials) · Car listing (filters kept in the URL, sort, pagination, mobile filter drawer) · Car detail (server-rendered with SEO metadata and JSON-LD, gallery, specs, inspection summary and PDF, EMI calculator, enquiry / call / WhatsApp / test drive) |
| PDI and selling | `/book`: online PDI booking (car, location, date and a live slot from `GET /pdi/slots`), then a demo payment step and a status line (booked → paid → engineer assigned → on site → QC → report released) · `/sample-report`: a watermarked example of the 260-point report · `/sell`: valuation estimate, then sell with IQ Certification or list it yourself |
| Guides | `/guides` and five `/guides/[slug]` articles (documents checklist, RC transfer in Tamil Nadu, insurance transfer, test drive checklist, accident history). Copy lives in `src/components/guides/content.ts` |
| Common | Login (mobile OTP or password, admin 2FA step) · Dealer sign-up with OTP |
| Dashboard | Admin: KPIs, dealer KYC approvals with plan, car approval queue, PDI bookings with status moves, featured-placement requests · Dealer: KPIs, plan usage, lead inbox (masked phone with View, status moves, "waiting" flag on new leads over an hour old), inventory, per-car views and enquiries with "Ask to feature" · Engineer: KPIs, jobs with accept/decline and navigation · Customer: PDI bookings, my garage (insurance / PUC / service due-date reminders), saved searches with new-match counts |
| Buyer extras | Recently viewed cars (this browser), test-drive day and time picker, WhatsApp share on car and compare pages, "Get a loan for this car" (opens `/loans` with the price filled in), loan eligibility checker on `/loans`. The demo endpoints for these live in `src/lib/mock/extras.ts` |

## Services that open after launch

Only inspections are open at launch. Buying (`/marketplace`, `/used-cars/*`, `/compare`), selling (`/sell`), dealer sign-up
(`/become-dealer`), loans (`/loans`) and insurance (`/insurance`) are built but closed. Until then they show "Coming soon", and
links, call-back options and customer dashboard items that need them are hidden or labelled. The switch is
`NEXT_PUBLIC_ALL_SERVICES_LIVE`, read in `src/lib/config/launch.ts`:

- **To open them:** build with `NEXT_PUBLIC_ALL_SERVICES_LIVE=1`. For GitHub Pages, change it in `.github/workflows/build-pages.yml`;
  on another host, set it as an environment variable and rebuild.
- **To work on them now:** put it in `.env.local` and restart the dev server.
- Staff dashboards (admin, dealer, engineer) are not affected.

## Next build steps

- Dealer: 5-step add-car wizard with direct-to-R2 photo upload, KYC upload, bulk upload, Kanban view, test-drive calendar.
- Engineer: offline-first inspection checklist (service worker + IndexedDB/Dexie + `/inspections/:id/sync`).
- Admin: engineer dispatch, inspection review, leads, masters, plans, CMS, sub-admins, reports, audit log, settings, 2FA setup.
- Compare cars, dealer public profile, offline support (the web app manifest and icons are in place; there is no service worker yet).

## Checks and tests

```bash
npm run lint        # ESLint (Next core-web-vitals + TypeScript rules)
npm run typecheck   # tsc --noEmit, strict mode
npm test            # Vitest unit tests in tests/unit
npm run check       # all three
npm run report:pdf  # rebuild public/vahan-souq-sample-report.pdf from /sample-report (site running, Chrome installed)
```

Unit tests cover the price/EMI formatters, the plain-English search parser and the mock API's access rules
(role checks, lead ownership, phone masking, lead de-duplication). The mock API tests are the written-down contract the
real backend has to keep.

On Windows, run commands from a path with an upper-case drive letter (`C:\...`). If the terminal opened at `c:\...`,
Vitest loads itself twice and every test file fails with "failed to find the runner".

CI (`.github/workflows/ci.yml`) runs lint, type-check, tests, `npm audit` on production dependencies, and both production
builds (server mode and the GitHub Pages static export) on every pull request and push to `main`. Make the `verify`
job a required check in branch protection for `main`.

The demo is hosted on GitHub Pages at https://deltaforce-portfolio.github.io/vahan_souq/. Creating or pushing to a branch builds it
(`.github/workflows/build-pages.yml`) and then publishes it (`deploy-pages.yml`):

- `main` is the site itself.
- Any other branch gets a public preview at `/preview/<branch>/`. A name with capitals, slashes or other symbols is simplified and
  gets a short code, such as `feature/login` at `/preview/feature-login-<code>/`. Each "Deploy to GitHub Pages" run lists every
  address in its summary.
- Deleting a branch removes its preview. The 20 newest previews are kept, and a build expires after 90 days; to bring one
  back, use Actions > Build for GitHub Pages > Run workflow.
- A branch started before these workflows reached `main` gets a preview once `main` is merged into it.
- All previews share one browser storage with the main site, so a login or change made in one shows up in the others.

## Environment variables

See `.env.example`. All are optional in demo mode. `NEXT_PUBLIC_*` values are compiled into the browser bundle, so never
put secrets in them.

## Security status

The deployed site is a demo with no backend. Treat it that way:

- Authentication and authorization run in the browser (`src/lib/mock/api.ts`). Demo passwords ship in the JavaScript
  bundle, and anyone can edit localStorage to change their role. Nothing here protects real data, and nothing real
  should be stored in it.
- Real security depends on the archived NestJS API: server-side role checks, the HttpOnly refresh cookie, OTP rate limits.
  Before launch, the backend must enforce the same rules the mock API tests describe.
- On a Node host the site sends a Content Security Policy, `X-Frame-Options`, `nosniff`, a referrer and permissions policy, and
  HSTS when `NEXT_PUBLIC_SITE_URL` is https (`src/lib/config/security-headers.ts`). A new outside service (media CDN, API on
  another host, analytics, payments) must be added there or the browser blocks it. GitHub Pages can't set headers, so that
  build has none.

## Known limitations

- No end-to-end (browser) tests yet. Playwright is the planned next step: login per role, listing filters, enquiry.
- No error monitoring service is connected.
- Demo-only parts: the PDI payment step takes no money and asks for no card details; saved-search alerts show on the dashboard only (WhatsApp or email alerts need the live backend); listing view counts are per browser.
- Changes made in the demo exist only in that browser's localStorage. Server-rendered car pages don't see them.
