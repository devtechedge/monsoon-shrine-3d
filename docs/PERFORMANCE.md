# Performance

- `InstancedMesh` for repeated roof tiles, paving, leaves, flutes, small stones, rain, petals, leaves.
- Merged / shared geometry; reused materials (`useMemo`); no per-frame React state updates inside `useFrame`.
- `dpr` capped `[1, 1.75]`; `antialias`; `powerPreference: "high-performance"`.
- Selective shadows: one directional shadow light (`2048`, `PCFShadowMap`, bias); not all meshes cast.
- Lazy-loaded 3D (`next/dynamic`, `ssr:false`); loading screen; no layout shift.
- No external runtime network requests; no external assets; fonts are system; no heavy libraries.
- Reduced-motion support; bounded rain count; reduced rain on smaller screens.
- Graceful WebGL failure; `dynamic` suspense fallback.

Honest note: real frame-rate varies by device; we verified smooth rendering on a desktop Chromium and did not run a hard numeric perf benchmark. No Lighthouse score is claimed without measurement.
