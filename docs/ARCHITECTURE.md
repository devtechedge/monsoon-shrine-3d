# Architecture

## Runtime

Next.js 16 App Router. The page `src/app/page.tsx` is a client component. The 3D experience is lazy-loaded with `next/dynamic` (`ssr: false`), a loading indicator, no layout shift, and a WebGL fallback.

## Scene composition

`src/components/scene/TempleScene.tsx` renders a `<Canvas>` (R3F) with shadows, `dpr` capped `[1, 1.75]`, ACES tone mapping, `PCFShadowMap`, `PMREMGenerator` + `RoomEnvironment` for procedural IBL, fog, background. It composes:

- `TempleFoundation` stepped laterite plinth, perimeter blocks, staircase, threshold, moss.
- `Mandapa` open pillared hall, eight `Pillar`, beams, rafters, ceiling, panels.
- `TempleSanctum` enclosed sanctum, walls, double doors, windows, interior glow.
- `TempleRoof` terracotta hip roof, instanced tiles, eaves, rafters, ridge, finial.
- `BanyanTree` trunk, branches, aerial roots, instanced leaves.
- `Courtyard` ground, microdetails, lamps, bells, vessel, ferns, banana, flowers.
- `WaterFeature` ornamental pond, stone edging, ripple shader, floating leaves.
- `RainParticles` instanced rainfall.
- `Lighting` directional + hemisphere + ambient + warm fill + IBL + time-of-day.
- `Environment` displaced landscape + procedural sky dome.
- `ArchitectureHotspots` 3D markers + DOM labels.

## Camera

`CameraController` + drei `OrbitControls` (damping, pan, zoom, `minDistance`/`maxDistance`, `maxPolarAngle`). Smooth `lerp` transitions to `CAMERA_PRESETS`. Reset + auto-rotate. `prefers-reduced-motion` disables auto-rotate and reduces rain.

## State

React state in `page.tsx`: preset, presetNonce, toggles (rain/lanterns/autoRotate), mode, hotspot. No per-frame React state; animation mutates three.js objects in `useFrame`. No external state library.

## Lib

`src/lib/sceneConfig.ts` palette/config. `proceduralTextures.ts` canvas textures. `geometry.ts` procedural geometry. `materials.ts` PBR factories. `useProceduralTextures.ts` memoized hook.
