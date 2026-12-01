// Procedural canvas textures. Browser-only; call from client components / effects.
// Returns THREE.CanvasTexture with sensible wrapping and color space.

import * as THREE from "three";

type Ctx = CanvasRenderingContext2D;

function makeCanvas(size: number): { canvas: HTMLCanvasElement; ctx: Ctx } {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  return { canvas, ctx };
}

// Deterministic PRNG so textures are stable across renders/sessions.
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function speckle(
  ctx: Ctx,
  size: number,
  count: number,
  rng: () => number,
  color: string,
  alpha: number,
  maxR = 1.6,
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = rng() * maxR + 0.2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function finish(canvas: HTMLCanvasElement, repeat = 1, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function makeLateriteStone(seed = 11, size = 512): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size);
  const rng = mulberry32(seed);
  // Base warm laterite.
  ctx.fillStyle = "#8a4b32";
  ctx.fillRect(0, 0, size, size);
  // Block variation + joints.
  const blocks = 6;
  const bw = size / blocks;
  for (let by = 0; by < blocks; by++) {
    for (let bx = 0; bx < blocks; bx++) {
      const shade = 0.85 + rng() * 0.3;
      ctx.fillStyle = `rgb(${Math.round(138 * shade)}, ${Math.round(75 * shade)}, ${Math.round(50 * shade)})`;
      ctx.fillRect(bx * bw + 1.5, by * bw + 1.5, bw - 3, bw - 3);
      // slightly irregular edge
      if (rng() > 0.5) {
        ctx.fillStyle = "#6f3a27";
        ctx.fillRect(bx * bw + 1.5, by * bw + 1.5, bw - 3, 2);
      }
    }
  }
  // Joints between blocks.
  ctx.strokeStyle = "#5e3322";
  ctx.lineWidth = 2;
  for (let i = 0; i <= blocks; i++) {
    ctx.beginPath();
    ctx.moveTo(i * bw, 0);
    ctx.lineTo(i * bw, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * bw);
    ctx.lineTo(size, i * bw);
    ctx.stroke();
  }
  // Weathering + erosion speckle.
  speckle(ctx, size, 1400, rng, "#5a3222", 0.25, 1.4);
  speckle(ctx, size, 700, rng, "#a0623f", 0.18, 1.2);
  // Moss in selected joints.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = "#5b6b3a";
  for (let i = 0; i < 60; i++) {
    const edge = rng();
    const pos = Math.floor(rng() * blocks) * bw;
    const along = rng() * size;
    const x = edge > 0.5 ? pos + rng() * 3 : along;
    const y = edge > 0.5 ? along : pos + rng() * 3;
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + rng() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return finish(canvas, 1);
}

export function makeWeatheredTimber(seed = 23, size = 512): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size);
  const rng = mulberry32(seed);
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(0, 0, size, size);
  // Grain lines.
  for (let i = 0; i < 220; i++) {
    const y = rng() * size;
    const amp = 4 + rng() * 10;
    ctx.strokeStyle = rng() > 0.5 ? "#5a3d27" : "#7a5435";
    ctx.globalAlpha = 0.25 + rng() * 0.3;
    ctx.lineWidth = 0.6 + rng() * 1.4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= size; x += 16) {
      ctx.lineTo(x, y + Math.sin(x / 40 + i) * amp * 0.2 + (rng() - 0.5) * 3);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Knots.
  for (let i = 0; i < 6; i++) {
    const kx = rng() * size;
    const ky = rng() * size;
    const kr = 4 + rng() * 8;
    ctx.strokeStyle = "#4a3320";
    ctx.lineWidth = 1.4;
    for (let r = kr; r > 1; r -= 2.5) {
      ctx.beginPath();
      ctx.ellipse(kx, ky, r, r * 0.7, rng() * 0.4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Weathering speckle + slight silvering.
  speckle(ctx, size, 500, rng, "#4a3320", 0.2, 1.2);
  speckle(ctx, size, 300, rng, "#8a6a45", 0.15, 1.0);
  return finish(canvas, 1);
}

export function makeTerracotta(seed = 37, size = 512): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size);
  const rng = mulberry32(seed);
  ctx.fillStyle = "#b5532f";
  ctx.fillRect(0, 0, size, size);
  // Per-tile variation.
  const tiles = 4;
  const tw = size / tiles;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const shade = 0.82 + rng() * 0.32;
      ctx.fillStyle = `rgb(${Math.round(181 * shade)}, ${Math.round(83 * shade)}, ${Math.round(47 * shade)})`;
      ctx.fillRect(tx * tw + 2, ty * tw + 2, tw - 4, tw - 4);
    }
  }
  // Glaze speckle + scorch.
  speckle(ctx, size, 900, rng, "#8f3f24", 0.22, 1.3);
  speckle(ctx, size, 400, rng, "#c66a3f", 0.16, 1.1);
  speckle(ctx, size, 200, rng, "#6b2f1c", 0.2, 1.0);
  return finish(canvas, 1);
}

export function makeMoss(seed = 41, size = 256): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size);
  const rng = mulberry32(seed);
  ctx.fillStyle = "#5b6b3a";
  ctx.fillRect(0, 0, size, size);
  speckle(ctx, size, 1200, rng, "#3f4d2a", 0.4, 2.2);
  speckle(ctx, size, 800, rng, "#6f8a44", 0.35, 1.8);
  speckle(ctx, size, 300, rng, "#4a3320", 0.2, 1.0);
  return finish(canvas, 1);
}

export function makeWetSurface(seed = 53, size = 512): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size);
  const rng = mulberry32(seed);
  // Neutral base; used as roughness/albedo variation on stone.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = "#000000";
  // Puddle-like darker patches.
  for (let i = 0; i < 24; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 12 + rng() * 40;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "#000000");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return finish(canvas, 1, false);
}

export function makeWeatheredMetal(seed = 67, size = 256): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size);
  const rng = mulberry32(seed);
  ctx.fillStyle = "#4a443c";
  ctx.fillRect(0, 0, size, size);
  speckle(ctx, size, 600, rng, "#2f2b26", 0.3, 1.2);
  speckle(ctx, size, 300, rng, "#6a6258", 0.25, 1.0);
  // Rust specks on weathered metal.
  speckle(ctx, size, 120, rng, "#7a4a2a", 0.25, 1.4);
  return finish(canvas, 1);
}

export function makePavingStone(seed = 71, size = 256): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size);
  const rng = mulberry32(seed);
  ctx.fillStyle = "#9a8f7e";
  ctx.fillRect(0, 0, size, size);
  const shade = 0.9 + rng() * 0.2;
  ctx.fillStyle = `rgb(${Math.round(154 * shade)}, ${Math.round(143 * shade)}, ${Math.round(126 * shade)})`;
  ctx.fillRect(3, 3, size - 6, size - 6);
  // joint
  ctx.strokeStyle = "#6f675a";
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, size - 3, size - 3);
  speckle(ctx, size, 260, rng, "#7d7466", 0.25, 1.1);
  speckle(ctx, size, 160, rng, "#8a4b32", 0.1, 1.0);
  // moss in corner
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = "#5b6b3a";
  ctx.beginPath();
  ctx.arc(rng() * size, rng() * size, 6 + rng() * 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return finish(canvas, 1);
}

export function makeLeaf(seed = 83, size = 128): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size);
  const rng = mulberry32(seed);
  ctx.clearRect(0, 0, size, size);
  const base = rng() > 0.5 ? "#3f6b34" : "#4a7a3c";
  ctx.fillStyle = base;
  // Simple leaf silhouette.
  ctx.beginPath();
  ctx.moveTo(size / 2, 4);
  ctx.quadraticCurveTo(size - 8, size * 0.4, size / 2, size - 4);
  ctx.quadraticCurveTo(8, size * 0.4, size / 2, 4);
  ctx.fill();
  // midrib
  ctx.strokeStyle = "#2c4d24";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(size / 2, 4);
  ctx.lineTo(size / 2, size - 4);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function makePetal(seed = 97, size = 64): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size);
  const rng = mulberry32(seed);
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = rng() > 0.5 ? "#e8c9c0" : "#e0b64a";
  ctx.beginPath();
  ctx.moveTo(size / 2, 2);
  ctx.quadraticCurveTo(size - 4, size / 2, size / 2, size - 2);
  ctx.quadraticCurveTo(4, size / 2, size / 2, 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Small generated environment cubemap substitute: a soft vertical gradient is
// applied as scene background; IBL is provided separately via RoomEnvironment.
export function makeSkyGradient(size = 256): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size);
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, "#b9c6c0");
  g.addColorStop(0.55, "#d3dbd5");
  g.addColorStop(1, "#e7e3d8");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
