# MONSOON SHRINE

An imagined architectural sanctuary in the Western Ghats, rendered as a fully procedural interactive 3D diorama.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?logo=vercel)](https://monsoon-shrine-3d-i2ai3rcgj-devtechedge1.vercel.app)
[![CI](https://github.com/devtechedge/monsoon-shrine-3d/actions/workflows/ci.yml/badge.svg)](https://github.com/devtechedge/monsoon-shrine-3d/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## Live Demo

**https://monsoon-shrine-3d-i2ai3rcgj-devtechedge1.vercel.app**

> Status: production-ready static-style deploy. Everything is generated procedurally in code; no external 3D assets, no backend, no required environment variables. WebGL2 is required; a graceful fallback is shown when unavailable.

---

## Screenshots

| Overview | Front entrance |
|----------|----------------|
| ![Overview](docs/screenshots/01-overview.jpg) | ![Front entrance](docs/screenshots/02-front-entrance.jpg) |

| Courtyard and pond |
|--------------------|
| ![Courtyard and pond](docs/screenshots/03-courtyard-pond.jpg) |

---

## Features

- Original fictional coastal Western Indian vernacular temple, not a reconstruction of any real temple.
- Stepped laterite-stone foundation with individual blocks, joints, weathering, moss, entrance staircase and carved threshold.
- Open pillared mandapa with eight carved wooden pillars, fluting, ornamental rings, capitals, brackets, beams, rafters and ceiling.
- Enclosed sanctum with thick stone walls, ornamental double doors, recessed panels, brass hinges, carved framing, small windows, warm interior glow and metal finial.
- Broad sloping terracotta hip roof with individually instanced tiles, colour variation, imperfections, overhanging eaves, visible rafters, ridge details, proper intersections and metal finials.
- Curated microdetails: hanging brass bells on chains, brass oil lamps, carved panels, stone relief, wall niches, tiny pots, stone water vessel, courtyard lamp, scattered petals.
- Lush Konkan tropical setting: large banyan with trunk, branches, hanging aerial roots and dense instanced leaves, smaller trees, ferns, banana, moss, ground cover, small flowers, irregular wet paving, soil, fallen leaves.
- Ornamental courtyard pond with stone edging, gentle ripples, subtle reflections and floating leaves.
- Post-monsoon atmosphere: cloudy sky, soft morning light, haze, wet surfaces, puddle-style darkening, warm interior light against cool environment, optional animated rainfall.
- Cinematic physically based materials, procedural canvas textures, image-based lighting, selective soft shadows, ACES tone mapping, contact shadows, warm/cool balance.
- Orbit controls with smooth damping, zoom, pan, reset, slow auto-rotation, smooth camera transitions, five predefined views, rain toggle, lantern toggle, time-of-day toggle, architectural hotspots.
- Premium editorial UI, responsive desktop and mobile, reduced-motion support, keyboard-accessible controls, loading screen, WebGL fallback.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| UI | React 19 |
| Language | TypeScript (strict) |
| 3D | Three.js + React Three Fiber + React Three Drei |
| Modelling | Fully procedural geometry (lathe, extrude, arch, star, bell, hip roof, custom buffers, instanced meshes, merged geometry) |
| Textures | Procedural canvas textures generated at runtime |
| Styling | CSS (no runtime UI framework) |
| Hosting | Vercel |
| CI | GitHub Actions |

---

## Architecture

```
src/
  app/                Next.js App Router shell, globals, page
  components/scene/   Temple scene: foundation, mandapa, sanctum, roof, pillar, banyan, courtyard, water, rain, lighting, environment
  components/ui/      Controls, camera presets, hotspots, loading
  lib/                sceneConfig, proceduralTextures, geometry, materials
```

The scene is composed in `src/components/scene/TempleScene.tsx`. See `docs/ARCHITECTURE.md`. The original brief is `monsoon_shrine.txt`.

---

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:3000.

---

## Development

```bash
npm run dev        # start dev server
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm run build      # production build
npm run verify     # lint + typecheck + build
```

---

## Production Build

```bash
npm run build
npm run start
```

---

## Vercel Deployment

1. Push to GitHub.
2. Import the repository in Vercel; framework preset `nextjs`; Node 22; no required environment variables.
3. Ensure Vercel Authentication (SSO protection) is disabled for a public demo; confirm `ssoProtection` is null.
4. Confirm the production alias is READY and returns HTTP 200.

See `docs/DEPLOYMENT.md`. Suitable for static-style Vercel deployment; no paid backend; no required environment variables; no external 3D asset downloads.

---

## License

MIT. See [LICENSE](LICENSE).
