# UI/UX Guidelines

## Multi-Portal & Role Scope
Specific portal names, counts, and business workflows evolve with confirmed product requirements. Design reusable UX patterns that work consistently across:
- **Public & end-user portals** (discovery, self-service flows, progress tracking, viewing artifacts).
- **Mobile & field portals** (guided multi-step forms, media capture, draft/resume, bright/outdoor readability, unreliable networks).
- **Internal & operator portals** (configuration, triage, assignment, review, operational oversight).

## Principles
- Mobile-first, responsive, accessible (WCAG 2.2 AA).
- Clear visual hierarchy and plain language.
- Consistent spacing, typography, color, and component states.
- Keep high-frequency tasks short and predictable.
- Show clear progress and saved/unsaved/syncing state.
- Prevent destructive mistakes and support recovery.
- Use inline validation close to the field.
- Provide useful loading, empty, error, offline, and permission-denied states with next actions.

## Multi-Step Forms & Media Capture
- Break long forms into navigable sections showing completion progress.
- Preserve draft input locally where appropriate; clearly distinguish local draft from server-confirmed state.
- Media uploads must show progress, failure state, and retry/resume controls.
- Never silently drop user input when connectivity drops.
- Use outdoor-readable contrast and comfortable touch targets (`>= 44x44px` recommended on mobile/field screens).

## Accessibility
- Semantic structure and landmarks.
- Keyboard-operable controls.
- Accessible names and error associations.
- Visible focus indicators.
- Sufficient contrast.
- Do not communicate status by color alone.
