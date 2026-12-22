---
name: vahan-frontend-development
description: Next.js frontend implementation workflow. Use when relevant to Vahan Souq implementation, review or design.
---

# Vahan Souq frontend development skill

1. Inspect route groups, feature folders, design tokens, component library and API client.
2. Identify user role and authorization boundary; server remains authoritative.
3. Prefer Server Components and server-side data access where appropriate.
4. Use Client Components only for interactions that need browser state/APIs.
5. Keep components cohesive and typed; separate feature logic from generic UI primitives.
6. Implement loading, empty, error, success, offline/retry and permission states.
7. Ensure keyboard access, semantic markup, labels, focus and contrast.
8. Test mobile-first layouts and realistic slow-network conditions.
9. Add unit/component tests and Playwright coverage for critical journeys.
10. Run lint, TypeScript checks and production build.

Do not expose credentials, duplicate API contracts, invent tokens, overuse effects or introduce dependencies without a clear reason.
