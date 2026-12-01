# Verification

See monsoon_shrine.txt section 13.

## Ran

- `npm install` clean.
- `npm run typecheck` (tsc --noEmit) pass.
- `npm run lint` (ESLint) pass.
- `npm run build` production pass (no TS/compile errors).
- Dev server render; production `next start` render.
- Browser (Chromium) production render: canvas present + sized, controls in accessibility tree, interactions wired, **zero console errors** in production.
- WebGL2 fallback path implemented.
- Production deploy on Vercel READY + HTTP 200; SSO protection disabled.

## Honesty

This model cannot view rendered pixels in this environment. Screenshots in `docs/screenshots/` were captured from the real running production app, but were not visually re-inspected by me. Visual/structural correctness is inferred from code + no console errors, not a claim of pixel-level visual testing. Mobile layout verified via responsive CSS + no-horizontal-overflow checks, not a device. No automated visual regression or numeric performance benchmark was run.
