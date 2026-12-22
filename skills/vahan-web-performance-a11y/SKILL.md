---
name: vahan-web-performance-a11y
description: >-
  Production web quality workflow for Vahan Souq Next.js PWA covering Core Web
  Vitals, rendering/caching strategy, bundle budgets, WCAG 2.2 AA accessibility,
  responsive mobile-first UX, and offline resilience for mobile/field users. Use
  when building, reviewing, or optimizing any frontend screen, layout, or feature.
---

# Vahan Souq — Web Performance, Accessibility & PWA Resilience

## 1. Next.js Rendering & Performance
- **Server Components by default**; push `"use client"` strictly to interactive leaves.
- **Explicit caching & revalidation**: decide per route/fetch whether data is dynamic (private/role-scoped), revalidated, or static. Never accidentally cache private or role-scoped data globally.
- **Streaming & Suspense**: wrap independent slow data boundaries in Suspense with non-shifting skeletons (prevent CLS).
- **Bundle discipline**: avoid heavy client-side libraries, duplicate API clients, or barrel-import bloat; dynamically import heavy non-initial widgets.
- **Media optimization**: explicit width/height/aspect-ratio, lazy-loading below the fold, responsive sizes, modern formats (`next/image` or approved loader).
- **Core Web Vitals targets**: protect LCP, INP, and CLS on mid-tier mobile devices over 4G. Measure with real builds / Lighthouse / Playwright before claiming improvements.

## 2. WCAG 2.2 AA Accessibility
- Semantic landmarks (`header`, `nav`, `main`, `footer`), proper heading order (`h1` -> `h2` -> `h3`).
- Full **keyboard navigation** (Tab, Enter, Space, Escape) with **visible focus indicators** and proper focus restoration in modals/drawers.
- Every form control has a programmatic `<label>`, clear error messaging (`aria-invalid` + `aria-describedby`), and polite live-region announcements (`aria-live`) for save/upload status.
- Color contrast meets AA (`>= 4.5:1` text, `>= 3:1` large text/UI controls); never convey state by color alone (pair color + icon/text).
- Touch targets >= 44x44px for mobile/outdoor touch workflows (WCAG 2.2 minimum 24x24px).
- Respect `prefers-reduced-motion` and `prefers-color-scheme` (when supported by design tokens).

## 3. State Completeness & Network Resilience
Every data-driven screen must explicitly design and test:
- `loading` (skeleton matching layout, zero CLS)
- `empty` (clear next action)
- `error` (recoverable retry action, non-technical copy)
- `success` (clear confirmation + saved timestamp/status)
- `validation` (field-level + summary guidance)
- `offline / degraded network` (clear indicator, draft preservation, queued/retryable actions for forms & media)
- `permission-denied` (honest UX; real enforcement stays on the server)

## 4. State Placement Rules (`apps/web/src/stores/` vs Server)
- Server state belongs in Server Components / server actions / dedicated query layer (`services/`).
- `stores/` is ONLY for ephemeral cross-component client UI state (e.g., modal/drawer/filter state) — never duplicate authorization or stale server truth.

## Related Skills
- `vahan-frontend-development`
- `vahan-ui-design-system`
- `vahan-testing-standards`
