# Vahan Souq: SEO plan

**Status:** December 2026. The items marked ✅ are already in the code. Everything else is still to do.

## Assumptions

None of these were given in the brief. Change any that are wrong and the plan still holds.

| Item | Assumption |
|---|---|
| Site | Vahan Souq, a marketplace for used cars listed by dealers. The demo runs on GitHub Pages; the production domain (assumed `vahansouq.com`) isn't live yet |
| Type | Classifieds and lead generation (cars are never sold online) |
| Audience | People in India buying a used car, mostly on phones, reading English. Many search in Tamil, Hindi or a mix of languages ("second hand car Coimbatore") |
| Goals | (1) Buyer enquiries: calls, WhatsApp, test-drive requests; (2) dealer sign-ups |
| Locations | Start in Coimbatore and the rest of Tamil Nadu, where the first dealer is based, then Chennai, Bengaluru, Hyderabad, Mumbai and Delhi |
| Competitors | Cars24, Spinny, CarDekho, CarWale, OLX Autos, Droom, Maruti True Value, Mahindra First Choice |
| What sets it apart | Engineer inspection report on certified cars, KYC-verified dealers, direct contact with the dealer |

---

## 1. Quick summary: the biggest opportunities

1. **The listings were nearly invisible to search engines.** `/used-cars` loads its results in the browser, and there were no city pages, robots.txt, sitemap, canonical tags or Open Graph tags. ✅ This is now fixed. Car pages and the new city pages are pre-rendered with full metadata and structured data.
2. **Long-tail city × model searches are winnable now.** Pages like "used Swift in Coimbatore" and "second hand cars in Coimbatore under 5 lakh" face weaker competition than national head terms such as "used cars". The big portals don't have deep local stock there.
3. **The inspection report is the advantage no one can copy.** It gives you unique content on every car page, a reason for other sites to link to you, and a clear "Experience" signal for E-E-A-T. Show it everywhere.
4. **Trust pages are missing.** The footer lists About, Contact, Privacy and Terms as plain text, but those pages don't exist. A marketplace that handles phone numbers and money decisions needs them before launch.
5. **The demo must never be indexed.** It contains made-up dealers, GST numbers and listings. ✅ It now carries `noindex` unless `NEXT_PUBLIC_ALLOW_INDEXING=1` is set. Launch SEO on the real domain only.

---

## 2. Prioritised action plan

### Critical (do first)
| # | Action | Status |
|---|---|---|
| C1 | Site URL, `metadataBase`, canonical tags, Open Graph and Twitter tags | ✅ `src/lib/config/site.ts`, `src/app/layout.tsx` |
| C2 | robots.txt and an XML sitemap (with image entries) | ✅ `src/app/robots.ts`, `src/app/sitemap.ts` |
| C3 | `noindex` on login, dashboard, compare and photo credits; whole-site `noindex` for the demo | ✅ |
| C4 | Server-rendered city landing pages `/used-cars/[city]`, linked from the home page, footer and car breadcrumbs | ✅ |
| C5 | Car page: keyword-first title, description, canonical, OG image, full `Car` + `Offer` + `BreadcrumbList` JSON-LD | ✅ |
| C6 | Organization + WebSite JSON-LD; FAQPage JSON-LD on the home and city pages | ✅ |
| C7 | Get the production domain on HTTPS, host on a Node server (not GitHub Pages), set `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_ALLOW_INDEXING=1` | To do |
| C8 | Build About, Contact, Privacy, Terms and "How we inspect" pages; turn the footer text into links | To do |
| C9 | Search Console and GA4 set up; sitemap submitted | To do |
| C10 | Google Business Profile for each physical location (inspection centre or office) | To do |

### Important (months 1–3)
- Brand and model hub pages: `/used-cars/brand/maruti-suzuki`, `/used-cars/coimbatore/maruti-suzuki-swift`. Publish each one only once it has at least 3 live cars (thin-page rule, §4).
- Budget, fuel and body-type landing pages for each city (§2.1 URL plan), built on the same server-rendered template as the city pages.
- ✅ `/used-cars` renders its first page of results on the server (`getListingFirstPage`), with client-side filters on top.
- Content cluster on used-car buying in India (§4).
- Sold or expired car pages: keep the URL live with a "Sold" badge and similar cars for 90 days, then 301 to the model-in-city page.
- ✅ Photos go through `next/image` (`src/components/common/photo.tsx`) with a width, height and `sizes`.
- ✅ Every page has a share image: `openGraph()` in `src/lib/config/site.ts` adds `/og.jpg` unless the page brings its own.

### Nice-to-have
- Tamil (`ta-IN`) versions of the city pages for Tamil Nadu (§2.5).
- Video walkarounds on certified cars (VideoObject schema).
- Dealer profile pages `/dealers/[slug]` with `AutoDealer` schema and reviews.
- Original research piece: a "Used Car Price Index" (§7).

---

## 3. Keyword and intent strategy

Intent: **T** = transactional, **C** = commercial, **I** = informational, **N** = navigational.
Volumes are deliberately not given. Pull them from Google Keyword Planner and Search Console for India before you commit content effort. Use the relative difficulty below to choose the order.

### 3.1 Keyword map

| Page | Primary keyword | Secondary and long-tail | Intent |
|---|---|---|---|
| `/` | inspected used cars India | certified used cars, second hand cars from verified dealers, buy used car online India, Vahan Souq | C / N |
| `/used-cars` | used cars for sale | second hand cars, pre-owned cars, used cars with inspection report, buy used car | T |
| `/used-cars/coimbatore` | used cars in Coimbatore | second hand cars Coimbatore, pre-owned cars Coimbatore, used car dealers Coimbatore, certified used cars Coimbatore | T (local) |
| `/used-cars/chennai` (same pattern for every city) | used cars in Chennai | second hand cars Chennai, used car showroom Chennai, certified used cars Chennai | T (local) |
| `/used-cars/coimbatore/maruti-suzuki-swift` *(planned)* | used Swift in Coimbatore | second hand Swift Coimbatore, Swift VXi used price, used Swift for sale | T |
| `/used-cars/coimbatore/under-5-lakh` *(planned)* | used cars under 5 lakh in Coimbatore | second hand cars below 5 lakh, cheap used cars Coimbatore, budget used cars | T |
| `/used-cars/brand/hyundai` *(planned)* | used Hyundai cars | second hand Hyundai, used Creta, used i20 for sale | C / T |
| Car page | used {year} {brand} {model} {variant} in {city} | {model} {variant} used price, {model} second hand {city} | T |
| `/become-dealer` | sell used cars online for dealers | used car dealer software, list used cars online, car dealer leads India | C |
| `/inspection` *(planned)* | used car inspection checklist | 140-point car inspection, how to inspect a used car, car inspection report | I |
| `/guides/*` *(planned)* | see the cluster in §4 | | I |

### 3.2 What to win first
Lower competition with clear intent to buy. Start with Coimbatore, where you have stock:
1. "used cars in Coimbatore", "second hand cars Coimbatore": a city page ✅
2. "used {model} in Coimbatore" for every model with 3 or more cars (Swift, Baleno, Nexon, Brezza, Innova Crysta)
3. "used cars under 5 lakh / 8 lakh in Coimbatore"
4. "certified used cars Coimbatore"
5. Neighbourhood and nearby-town long tail on the Coimbatore page: Peelamedu, Gandhipuram, Tiruppur, Pollachi
6. Informational searches with weak results: "used car inspection checklist India", "documents needed to buy a used car in Tamil Nadu", "RC transfer process Tamil Nadu"

Later: "used cars in {metro}", "used cars" (national), "used {model}" (national). Expect these to take 12 months or more against Cars24, Spinny and CarDekho.

### 3.3 Cannibalisation watch
- `/used-cars?citySlug=chennai` vs `/used-cars/chennai`: ✅ solved. The filtered URL canonicalises to `/used-cars`, and only the city page is in the sitemap.
- Home vs `/used-cars`: keep the home page on "inspected / certified used cars" and the brand. Keep `/used-cars` on "used cars for sale".
- City page vs model-in-city page: the city page targets "used cars in {city}" only. Model terms go to the model page. Don't put a model name in the city page's title.
- A guide like "best used SUVs under 10 lakh" vs the planned body-type landing page `/used-cars/{city}/suv-under-10-lakh`: the guide is informational and the landing page transactional. The guide links to the landing page, never the other way round in its title.
- Several cars of the same model and year in one city: the car slug ends in its ID, so there's no clash. Each page stays unique through its own photos, km, colour and inspection data.

---

## 4. Site structure and technical SEO

### 4.1 Architecture and URLs
Every key page is within 3 clicks of home: Home → City → Car, or Home → Used cars → Car.

```
/                                            home
/used-cars                                   all cars (search + filters)
/used-cars/{city}                            ✅ city hub        e.g. /used-cars/coimbatore
/used-cars/{city}/{brand}-{model}            planned            /used-cars/coimbatore/maruti-suzuki-swift
/used-cars/{city}/under-{n}-lakh             planned            /used-cars/coimbatore/under-5-lakh
/used-cars/{city}/{fuel|body}                planned            /used-cars/chennai/diesel, /used-cars/chennai/suv
/used-cars/{city}/{year-brand-model-variant}-{id}   ✅ car page
/used-cars/brand/{brand}                     planned (national brand hub)
/dealers/{dealer-slug}                       planned
/inspection                                  planned ("How we inspect", the E-E-A-T anchor)
/guides/{slug}                               planned (content cluster)
/about  /contact  /privacy  /terms           to build
/become-dealer                               ✅
```
Rules: lowercase, hyphens, no IDs except the trailing car ID, no dates, no query strings on indexable pages.
Note that `/used-cars/{city}/{x}` puts car slugs and planned filter slugs in the same segment. Car slugs always end in `-v{id}` and start with a year, so the routing can tell them apart. Reserve words such as `under-*`, `diesel` and `suv` for filters.

### 4.2 robots.txt (✅ generated in production)
```
User-Agent: *
Allow: /
Disallow: /dashboard
Disallow: /login

Sitemap: https://www.vahansouq.com/sitemap.xml
```
Don't block `/used-cars?…` filter URLs in robots.txt. Google needs to crawl them to see the canonical tag. If the crawl budget becomes a problem at scale, add `Disallow: /*?*page=` and `Disallow: /*?*sort=` then.

### 4.3 XML sitemap (✅ `src/app/sitemap.ts`)
It holds the home page, `/used-cars`, every city page, every live car page (with its image) and `/become-dealer`. When the real API replaces the mock data, read live cars from the API. Split into multiple sitemaps with `generateSitemaps` once there are more than about 10,000 cars. Remove a car's entry within 24 hours of it being sold or delisted.

### 4.4 Canonical, noindex and redirect rules
| Case | Rule |
|---|---|
| Every indexable page | Self-referencing absolute canonical ✅ |
| `/used-cars?anything` | Canonical → `/used-cars` ✅ |
| Compare, login, dashboard, photo credits | `noindex` ✅ (login and dashboard are `nofollow` too) |
| Demo or staging builds | Whole-site `noindex` unless `NEXT_PUBLIC_ALLOW_INDEXING=1` ✅ |
| Car sold | Keep it 200 with a "Sold" banner and similar cars for 90 days. Then 301 → `/used-cars/{city}/{brand}-{model}` (or the city page if there's no model page). Remove it from the sitemap at once |
| Car deleted as fraud or a duplicate | 410 Gone |
| Car moves city or its title changes | 301 old slug → new slug. Keep a slug history table in the API |
| City page with 0 cars | `noindex` plus a link to nearby cities. Don't 404 it, because the city will restock |
| `http://`, non-`www`, trailing slash | One 301 hop each to `https://www.` with the canonical slash style. Never chain redirects |
| `*.github.io/vahan_souq` demo | Stays `noindex`. After launch, add a banner linking to the real domain |

### 4.5 Health checks (run monthly; see §11)
HTTPS on every URL and no mixed content · no broken internal links (Screaming Frog or Ahrefs Site Audit) · no redirect chains or loops · no duplicate titles or descriptions · no orphan pages (every car is linked from its city page ✅; check that new page types are too) · sitemap URLs all return 200 and are indexable · Search Console › Pages report has no unexpected "Crawled – currently not indexed".

### 4.6 hreflang (when you add Tamil or Hindi pages)
Use sub-folders: `/ta/used-cars/coimbatore`. Every language version lists all versions, itself included, plus `x-default`:
```ts
// in generateMetadata
alternates: {
  canonical: "/used-cars/coimbatore",
  languages: { "en-IN": "/used-cars/coimbatore", "ta-IN": "/ta/used-cars/coimbatore", "x-default": "/used-cars/coimbatore" },
}
```
Translate the page properly, by a person or with careful review. Don't machine-translate the whole site.

---

## 5. On-page optimisation

✅ = in the code now. Title lengths include the ` | Vahan Souq` suffix the layout template adds.

### Home `/` ✅
- **Title:** `Inspected Used Cars for Sale in India | Vahan Souq` (50)
- **Meta description:** `Buy engineer-inspected used cars from KYC-verified dealers across India. See the inspection report, estimate your EMI and contact the dealer directly.` (151)
- **H1 (to do):** change the hero to "Inspected **used** cars from trusted dealers". At the moment the H1 doesn't contain "used cars".
- **Outline:** H2 Featured cars · H2 Certified cars · H2 Your next car in three steps · H2 Fresh arrivals · H2 Used cars near you ✅ · H2 Sell more cars with Vahan Souq · H2 Questions, answered
- **Opening line (add under the H1):** "Vahan Souq lists used cars from KYC-verified dealers, and certified cars come with a section-by-section engineer inspection report, so you know the condition before you visit."
- **Internal links:** city links ✅, "certified used cars" → `/used-cars?certified=true`, "how we inspect" → `/inspection`.

### All used cars `/used-cars` ✅
- **Title:** `Used Cars for Sale in India – Inspected & Certified | Vahan Souq` (62; the brand may be cut off, which is fine)
- **Description:** `Search used cars by budget, brand, city, fuel and transmission. Engineer-inspected cars from verified dealers, with EMI estimates and direct dealer contact.` (155)
- **H1:** currently "Find your car". Change it to "Used cars for sale" and keep "Find your car" as the eyebrow line.
- **Opening line:** "Browse {n} used cars from verified dealers. Filter by budget, brand, city and fuel, and look for the Certified badge for cars with an engineer inspection report."

### City page `/used-cars/{city}` ✅ (generated)
- **Title:** `Used Cars in Coimbatore – 7 Inspected Cars for Sale | Vahan Souq`
- **Description:** `Buy used cars in Coimbatore from ₹3.85 Lakh. 7 cars from verified dealers, 4 engineer-certified. Compare prices, check EMI and book a test drive.`
- **H1:** Used cars in {City}
- **Outline:** car grid → H2 Buying a used car in {City} → H3 ×3 city FAQs → H2 Used cars in other cities
- **Next step for this template:** add 150–300 words of genuinely local content to each city, written by a person. Name the inspection centre and dealer areas, cover RTO transfer for that state (e.g. TN RTO codes, the Parivahan process) and the popular body types locally. Don't copy the same text with the city name swapped.

### Car page ✅ (generated)
- **Title:** `Used 2021 Maruti Suzuki Swift VXi in Coimbatore – ₹5.85 Lakh | Vahan Souq`
- **Description:** `2021 Maruti Suzuki Swift VXi for sale in Coimbatore: 32,000 km, Petrol, Manual, 1st owner. Engineer-inspected with full report. Check EMI and contact the verified dealer today.`
- **H1:** {year brand model variant} (already in place)
- **Outline:** H2 Overview / specs · H2 Inspection report (certified cars) · H2 Price and EMI · H2 About the dealer · H2 Similar cars in {city}
- **Image file names:** `2021-maruti-suzuki-swift-vxi-coimbatore-front.webp`, `…-interior.webp`, `…-engine-bay.webp`. Rename them in the upload pipeline from the listing data.
- **Alt text:** `Front three-quarter view of a red 2021 Maruti Suzuki Swift VXi`. The gallery thumbnails currently have `alt=""` and should get "photo 2 of 8" style alt text.
- **Internal links:** breadcrumb city link → city page ✅. Still to add: "More used Swift in Coimbatore" → model-in-city page, and "Similar cars" → 4–8 car pages.
- **Dealer text:** each dealer must write a description for their own car. The current template line ("Well maintained … complete service history") repeated across cars is duplicate content. Show the inspection remarks prominently instead.

### Become a dealer `/become-dealer` ✅
- **Title:** `Sell Used Cars Online – Dealer Sign-up | Vahan Souq` (51)
- **Description:** `List your used car stock on Vahan Souq. Get engineer certification, verified buyer enquiries on phone and WhatsApp, and one dashboard for every lead.` (148)
- **H1:** "Sell to buyers who've already seen the inspection" (keep it). Add an H2 "Sell used cars online with Vahan Souq" plus plan pricing and an FAQ, so the page has content to rank with alongside the form.

### Model in city `/used-cars/{city}/{brand}-{model}` (planned)
- **Title:** `Used Maruti Suzuki Swift in Coimbatore – {n} Cars from ₹{min} | Vahan Souq`
- **Description:** `{n} used Swift cars for sale in Coimbatore from ₹{min}. Compare variants, km and owners, see inspection reports and contact verified dealers.`
- **H1:** Used Maruti Suzuki Swift in {City}
- **Opening line:** "There are {n} used Maruti Suzuki Swift cars for sale in {City} right now, priced from ₹{min} to ₹{max}, {c} of them engineer-certified."
- **Extra section:** "What to check on a used Swift", written by your inspection engineers. That's the original value no portal has.

---

## 6. Content

### 6.1 Topic cluster
**Pillar:** `/guides/buy-used-car-india`, "How to Buy a Used Car in India: The Complete 2027 Guide" (3,000–4,000 words, updated every year).

| Supporting page | Primary keyword | Format |
|---|---|---|
| `/inspection` | used car inspection checklist | Your real checklist, with photos from inspections |
| `/guides/used-car-documents-checklist` | documents required to buy a used car | Checklist + downloadable PDF |
| `/guides/rc-transfer-tamil-nadu` | RC transfer process Tamil Nadu | Step-by-step guide, fees table, Parivahan screenshots |
| `/guides/used-car-loan` | used car loan interest rate | Comparison table + embedded EMI calculator |
| `/guides/check-car-accident-history` | how to check if a car is accident free | Steps + photos of what engineers look for |
| `/guides/best-used-cars-under-5-lakh` | best used cars under 5 lakh | List built from inspection data, linking to live stock |
| `/guides/petrol-vs-diesel-vs-cng-used-car` | petrol vs diesel vs CNG used car | Comparison with running-cost calculator |
| `/guides/used-ev-buying-guide` | should I buy a used electric car | Battery-health section from your inspections |
| `/guides/test-drive-checklist` | used car test drive checklist | Printable checklist |
| `/guides/car-insurance-transfer` | car insurance transfer after purchase | Steps |

Linking rules: every supporting page links up to the pillar and across to 2 or 3 siblings. The pillar links down to all of them. Every guide links to the relevant transactional page, for example "under 5 lakh" → `/used-cars/coimbatore/under-5-lakh`.

### 6.2 How to beat the current top results
- **Use first-hand data.** "In our last 500 inspections, 23% of cars needed brake work" (use your real figures). No competitor article has this.
- **Show the proof.** Real photos from inspections: flood-damage signs, repainted panels, odometer tampering cues.
- **Name the people.** Each guide has an author byline: an inspection engineer with years of experience and the number of cars inspected. Add a reviewer and a "last updated" date.
- **Answer first.** Give the answer in the first 2 sentences, then the depth. Use tables for anything with numbers.

### 6.3 E-E-A-T checklist
- [ ] `/about`: company, founders, registered address, GSTIN, how the platform makes money
- [ ] `/contact`: phone, email, WhatsApp, address, hours, map
- [ ] `/inspection`: the checklist, engineer qualifications, sample report
- [ ] `/privacy`, `/terms`, a dealer verification policy, a "report a listing" policy (the report button already exists)
- [ ] Author pages for engineers and writers (`Person` schema)
- [ ] Real reviews (Google Business Profile, plus on-site reviews tied to completed purchases). Don't publish testimonials you can't verify.

---

## 7. Structured data

✅ Already in the code: `Organization` + `WebSite` (layout), `FAQPage` (home), `Car` + `Offer` + `AutoDealer` seller + `BreadcrumbList` (car page), `CollectionPage` + `ItemList` + `BreadcrumbList` + `FAQPage` (city page).

Before launch, fill in Organization (`src/app/layout.tsx`):
```json
{
  "@type": "Organization",
  "name": "Vahan Souq",
  "url": "https://www.vahansouq.com/",
  "logo": "https://www.vahansouq.com/logo-512.png",
  "contactPoint": { "@type": "ContactPoint", "telephone": "+91-XXXXXXXXXX", "contactType": "customer service", "areaServed": "IN", "availableLanguage": ["en", "ta", "hi"] },
  "sameAs": ["https://www.instagram.com/vahansouq", "https://www.youtube.com/@vahansouq", "https://www.linkedin.com/company/vahansouq", "https://www.facebook.com/vahansouq"]
}
```

Dealer profile page (planned), `AutoDealer`:
```json
{
  "@context": "https://schema.org",
  "@type": "AutoDealer",
  "name": "Kovai Premium Cars",
  "url": "https://www.vahansouq.com/dealers/kovai-premium-cars",
  "telephone": "+91-XXXXXXXXXX",
  "address": { "@type": "PostalAddress", "streetAddress": "112 Avinashi Road, Peelamedu", "addressLocality": "Coimbatore", "addressRegion": "Tamil Nadu", "postalCode": "641004", "addressCountry": "IN" },
  "geo": { "@type": "GeoCoordinates", "latitude": 11.0, "longitude": 77.0 },
  "aggregateRating": { "@type": "AggregateRating", "ratingValue": "4.6", "reviewCount": "38" }
}
```
Use `aggregateRating` only when the reviews are collected and shown on that same page.

Guide pages, `Article`:
```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "How to Buy a Used Car in India: The Complete 2027 Guide",
  "author": { "@type": "Person", "name": "<Engineer name>", "jobTitle": "Lead Inspection Engineer", "url": "https://www.vahansouq.com/authors/<slug>" },
  "publisher": { "@id": "https://www.vahansouq.com/#organization" },
  "datePublished": "2027-01-15",
  "dateModified": "2027-01-15",
  "image": "https://www.vahansouq.com/guides/buy-used-car-india/cover.webp"
}
```
Validate everything with the Rich Results Test and the Schema Markup Validator after each deploy.
Google now shows FAQ rich results only for authoritative government and health sites. The `FAQPage` markup is still valid and helps other engines and AI answers, but don't expect FAQ dropdowns in Google results. The car pages are best placed for rich results, as vehicle listings.

---

## 8. Page experience and speed (Core Web Vitals)

Targets at the 75th percentile, mobile: **LCP < 2.5 s, INP < 200 ms, CLS < 0.1.**

| Metric | Fix in this codebase |
|---|---|
| LCP | The hero car cut-out and the car page gallery's first image are the LCP elements. Serve them with `next/image` and `priority`, using AVIF or WebP at 2 sizes. The cut-outs and the `/public/cars/*.webp` covers are WebP already ✅. Preload the hero image. Keep the server response under 600 ms: the pre-rendered pages and a CDN take care of that |
| LCP | Home page car rails load their data in the browser through React Query. Server-render the first rail so its HTML arrives with the page |
| CLS | Give every `<img>` a `width`/`height` or `aspect-ratio`. Cards have `aspect-[16/11]` ✅; the hero cut-out and the dealer CTA image don't. Reserve space for the rails and the cookie or consent bar |
| INP | Filter changes in `ListingClient` run `router.replace` and re-render the whole list. Wrap them in `startTransition`, debounce the price slider and text search, and virtualise lists longer than 50 cards |
| JS | `lucide-react` icons already tree-shake. Lazy-load the EMI calculator, the compare tray and the gallery lightbox with `next/dynamic` |
| Fonts | Geist through `next/font` ✅ (self-hosted, `font-display: swap`) |
| Caching | Static assets `Cache-Control: public, max-age=31536000, immutable`, which Next does for `/_next/static`. Car photos on R2 or a CDN with long TTLs and versioned file names |
| CDN | Put the production domain behind Cloudflare or Vercel's edge, with Brotli on |
| Pop-ups | No interstitial on landing. Ask for the phone number only when someone acts (call, WhatsApp, test drive), as now ✅ |

---

## 9. Off-page SEO and authority

### 9.1 Assets people will want to link to
1. **"Vahan Souq Used Car Price Index"**: quarterly median prices by model and city, built from your listings and inspections. Pitch it to auto journalists.
2. **"State of Used Cars in Tamil Nadu"**: inspection data on the most common defects by model, flood-damage rates after the monsoon, odometer discrepancies.
3. **A free used-car inspection checklist PDF** that driving schools, RTO agents and bank loan pages can link to.
4. **An embeddable EMI calculator widget** for dealer and finance blogs, with an attribution link.

### 9.2 Digital PR and partnerships
- Regional press: The Hindu (Coimbatore/Chennai editions), Times of India city pages, DT Next, Dinamalar and Dinamani (Tamil). Pitch the price index and seasonal stories (monsoon flood cars, festive-season buying).
- Auto media: Autocar India, Team-BHP (take part genuinely; don't spam), Rushlane, MotorBeam. Offer your engineers as expert sources.
- Partners: banks and NBFCs for used-car loans, insurers, CODISSIA and local trade associations, automotive colleges for inspection internships. Each is a natural reason to link.
- Dealer badge: verified dealers embed a "Verified on Vahan Souq" badge that links to their dealer profile.

### 9.3 Citations and profiles (same name, address and phone everywhere)
Google Business Profile, Bing Places, Apple Business Connect, Justdial, Sulekha, IndiaMART, LinkedIn, Instagram, YouTube, Facebook, Crunchbase. Use the exact same business name, address and phone on each.

### 9.4 Not allowed
No bought links, PBNs, link exchanges, mass guest-post networks, or paid "do-follow" placements. Label sponsored content `rel="sponsored"` and user content `rel="ugc"`.

---

## 10. Local SEO

- **Google Business Profile:** one per real location (inspection centre or office). Primary category: *Used car dealer*. Secondary: *Car inspection station* (if you run one). Add services, hours, at least 10 real photos and weekly posts (new certified arrivals).
- **NAP:** the same name, address and phone on the site's `/contact` page, Business Profile and citations. Put it in `LocalBusiness` or `AutoDealer` schema on `/contact`.
- **Reviews:** after a test drive or purchase, send a WhatsApp message with the direct review link. Reply to every review within 48 hours. Never pay for reviews or reward only positive ones.
- **Location pages:** the city pages ✅. Add local content (§5) and the city's Business Profile map embed if there's an office there.
- **Dealers:** encourage partner dealers to link their own Business Profile website field to their Vahan Souq dealer page.

---

## 11. Winning more search space

- **Featured snippets:** answer in 40–60 words straight after a question-style H2 ("How much does RC transfer cost in Tamil Nadu?"). Use numbered lists for processes and tables for prices and fees.
- **People Also Ask:** answer the PAA questions shown for each target keyword in the city FAQ ✅ and the guides.
- **Images:** descriptive file names and alt text, the image sitemap ✅, original inspection photos (Google Images surfaces them for "flood damaged car signs").
- **Video:** a 60–90 s inspection walkaround for each certified car on YouTube, embedded with `VideoObject` schema. A YouTube series: "What our engineers found".
- **Brand search:** the Organization schema with `sameAs` ✅ (fill in the profiles), consistent profiles, Search Console verification, and an About page that uses the exact brand name. Vahan Souq should rank first for its own name within weeks of indexing. The main risk is the GitHub Pages demo competing with it, which is why the demo is `noindex` ✅.

---

## 12. Measurement and maintenance

### Setup
1. **Search Console:** a Domain property (DNS TXT record). Submit `https://www.vahansouq.com/sitemap.xml`.
2. **GA4:** add it with `@next/third-parties/google` (`<GoogleAnalytics gaId="G-…" />` in the layout) and a consent banner. Mark these events as **key events**: `enquiry_submit`, `call_click`, `whatsapp_click`, `test_drive_request`, `dealer_signup_complete`.
3. Link Search Console to GA4. Set up a Looker Studio dashboard.

### Metrics
Impressions, clicks, CTR, average position (Search Console, split by page type: city / car / guide) · indexed pages vs submitted · Core Web Vitals report · organic sessions → key events (conversion rate) · leads per city · brand vs non-brand clicks · referring domains.

### Monthly routine (about 2 hours)
- Search Console: coverage errors, new "not indexed" reasons, manual actions, CWV regressions
- Crawl the site: broken links, redirect chains, duplicate titles, orphan pages
- Queries ranked 5–20: improve those pages' titles, intros and internal links
- Pages with low CTR on high impressions: rewrite the title and description
- Check sitemap freshness (sold cars removed)

### Quarterly routine
- Full technical audit + Lighthouse on the 5 page templates
- Content refresh: update every guide's figures and "last updated" date, merge or redirect guides with little traffic
- Backlink review: new links, lost links, disavow only if there's a manual action
- Competitor gap: keywords Cars24, Spinny and CarDekho rank for in your cities that you don't
- Publish the Price Index update (link-building asset)

### Content refresh schedule
| Content | Frequency |
|---|---|
| City and model landing pages (counts, price ranges) | Automatic with each build or request |
| Price Index, "best cars under X" lists | Quarterly |
| RC transfer, documents, loan-rate guides | Every 6 months or when rules change |
| Pillar guide | Once a year (title year bump + full review) |

---

## 13. Checklist

**Done in code**
- [x] Site URL, `metadataBase`, canonicals, Open Graph, Twitter cards
- [x] robots.txt and XML sitemap with images (production build)
- [x] `noindex` on the demo, login, dashboard, compare and photo credits
- [x] Server-rendered city pages, linked from home, footer and breadcrumbs
- [x] Keyword-first titles and descriptions on home, listing, city, car and dealer pages
- [x] JSON-LD: Organization, WebSite, Car/Offer/AutoDealer, BreadcrumbList, ItemList, FAQPage

**Before launch**
- [ ] Production domain on HTTPS, Node hosting, `NEXT_PUBLIC_SITE_URL` + `NEXT_PUBLIC_ALLOW_INDEXING=1`
- [ ] 301 redirects: http → https, non-www → www
- [ ] About, Contact, Privacy, Terms, "How we inspect" pages; footer links
- [ ] Logo file + `sameAs` in the Organization schema
- [ ] Home H1 includes "used cars"; `/used-cars` H1 "Used cars for sale"
- [ ] Real, unique dealer descriptions (no template text)
- [ ] Search Console + GA4 with key events; sitemap submitted
- [ ] Google Business Profile(s)

**Months 1–3**
- [ ] Model-in-city, budget and body-type landing pages (≥3 cars each)
- [ ] Server-render the first page of `/used-cars` and the home rails
- [ ] `next/image` + WebP/AVIF, explicit image sizes
- [ ] Sold-car handling (90 days → 301)
- [ ] Pillar guide + 4 supporting guides + `/inspection`
- [ ] Citations (Justdial, Bing Places, Apple, Sulekha)

**Months 3–6**
- [ ] Price Index launch + PR outreach
- [ ] Dealer profile pages with reviews
- [ ] Remaining cluster guides; inspection videos
- [ ] Tamil city pages with hreflang (if the data supports it)

---

## 14. Timeline and expectations

| When | What to expect |
|---|---|
| Weeks 1–2 after launch | Pages crawled and indexed. Brand name ranks first. First impressions for long-tail car-page queries |
| Months 1–3 | Long-tail "used {model} in {city}" and car-page queries start getting clicks. Coimbatore city page enters the top 20 for "used cars in Coimbatore" |
| Months 3–6 | Coimbatore and other Tamil Nadu city and model pages compete for the top 10. Guides start ranking for informational queries. First earned links from PR |
| Months 6–12 | Steady leads from organic search in your launch cities. Metro city pages improving, but still behind the national portals |
| 12 months + | National head terms ("used cars") are possible only with real stock depth, links and brand demand |

**Nobody can guarantee a #1 ranking**, and anyone who promises one is selling something risky. The biggest drivers for a marketplace like this are **real inventory depth in each city** (pages with 2 cars won't beat pages with 2,000), **unique inspection content**, and **earned authority**. The technical base is now in place. From here, results depend on stock, content and links.
