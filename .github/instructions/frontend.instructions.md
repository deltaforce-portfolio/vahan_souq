---
applyTo: "apps/web/**/*.{ts,tsx,js,jsx,css}"
---

# Next.js and frontend rules

- Follow the installed Next.js version and repository configuration.
- Use Server Components by default; add `"use client"` only when required.
- Never expose server secrets or privileged credentials to browser bundles.
- Validate and authorize sensitive operations on the server; UI visibility is not authorization.
- Use shared design tokens and existing UI primitives before creating new components.
- Components should have a clear responsibility and typed props.
- Keep data fetching and mutations in established server/service boundaries.
- Avoid duplicated API types; prefer generated or shared contracts where configured.
- Handle loading, empty, error, offline, and permission states.
- Use semantic HTML, keyboard navigation, accessible names, contrast, and focus states.
- Use responsive mobile-first layouts and test realistic viewport sizes.
- Avoid unnecessary effects, global state, client-side fetching, and large dependencies.
- Add tests for non-trivial behavior and Playwright coverage for critical journeys.
