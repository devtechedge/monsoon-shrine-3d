# Procedural assets

No external 3D asset downloads; no copyrighted commercial assets; no paid backend; no required environment variables. All core geometry and textures are generated in code at runtime.

## Geometry (`src/lib/geometry.ts`)

`LatheGeometry` for turned columns, shafts, kalasha vessels, bells. `ExtrudeGeometry` for carved panels, arches, stars, recessed frames. `ShapeGeometry`/custom `BufferGeometry` for hip roof. `TubeGeometry` + curves for chains, aerial roots, branches. `InstancedMesh` for roof tiles, paving, leaves, flutes, rain, small stones. Merged perimeter blocks. Parametric arches.

## Textures (`src/lib/proceduralTextures.ts`)

Canvas-generated, deterministic (seeded PRNG): laterite stone (blocks, joints, weathering, moss), weathered timber (grain, knots), terracotta (per-tile variation, scorch), moss, wet surface, weathered metal (patina), paving stone, leaf, petal, sky gradient. sRGB color space for color maps; `anisotropy`. Created client-side, memoized.

## Variation

Per-instance color/scale/rotation jitter on repeated elements (roof tiles, paving, leaves, stones, petals, tiles). Slightly irregular edges; subtle erosion; moss in joints.

## Performance

Instanced repeated elements; moderate resolution; capped `dpr`; selective shadows; no expensive real-time reflections everywhere (simple shader water, env-map IBL).
