// Procedural geometry helpers built on three.js primitives + custom buffers.
// No external models; everything is generated at runtime.

import * as THREE from "three";

export function lathe(profile: [number, number][], segments = 32): THREE.LatheGeometry {
  const pts = profile.map(([x, y]) => new THREE.Vector2(Math.max(0.0001, x), y));
  return new THREE.LatheGeometry(pts, segments);
}

// Carved relief panel: shallow extruded shape with a border.
export function extrudedPanel(
  width: number,
  height: number,
  depth: number,
  border = 0.04,
): THREE.ExtrudeGeometry {
  const w = width / 2;
  const h = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-w, -h);
  shape.lineTo(w, -h);
  shape.lineTo(w, h);
  shape.lineTo(-w, h);
  shape.lineTo(-w, -h);
  // inner recess hole
  const hole = new THREE.Path();
  const iw = w - border;
  const ih = h - border;
  hole.moveTo(-iw, -ih);
  hole.lineTo(iw, -ih);
  hole.lineTo(iw, ih);
  hole.lineTo(-iw, ih);
  hole.lineTo(-iw, -ih);
  shape.holes.push(hole);
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1 });
}

// Pointed/segmental arch outline for doorways and windows.
export function archShape(width: number, height: number, archRatio = 0.5): THREE.Shape {
  const w = width / 2;
  const straight = height - width * archRatio;
  const s = new THREE.Shape();
  s.moveTo(-w, 0);
  s.lineTo(-w, straight);
  s.quadraticCurveTo(-w, straight + width * archRatio, 0, straight + width * archRatio);
  s.quadraticCurveTo(w, straight + width * archRatio, w, straight);
  s.lineTo(w, 0);
  s.lineTo(-w, 0);
  return s;
}

export function extrudedArch(width: number, height: number, depth: number, archRatio = 0.5): THREE.ExtrudeGeometry {
  return new THREE.ExtrudeGeometry(archShape(width, height, archRatio), {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1,
  });
}

// A simple 8-point star extruded (carved capital / metal finial accents).
export function extrudedStar(outerR: number, innerR: number, depth: number, points = 8): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1 });
}

// Chain link ring (torus) used for hanging bells.
export function chainLink(): THREE.TorusGeometry {
  return new THREE.TorusGeometry(0.025, 0.006, 6, 10);
}

// Bell profile via lathe.
export function bellGeometry(scale = 1): THREE.LatheGeometry {
  const profile: [number, number][] = [
    [0.0, 0.0],
    [0.05 * scale, 0.01 * scale],
    [0.07 * scale, 0.03 * scale],
    [0.09 * scale, 0.09 * scale],
    [0.1 * scale, 0.13 * scale],
    [0.105 * scale, 0.16 * scale],
    [0.095 * scale, 0.17 * scale],
    [0.0 * scale, 0.175 * scale],
  ];
  return lathe(profile, 16);
}

// Hip roof surface (no tiles) for a rectangular footprint with overhang.
// Returns a single merged BufferGeometry: 4 slopes + 4 hips + base eave band.
export function hipRoofGeometry(
  width: number,
  depth: number,
  height: number,
  overhang: number,
  ridgeInset = 0.25,
): THREE.BufferGeometry {
  const w = width / 2 + overhang;
  const d = depth / 2 + overhang;
  const rw = Math.max(0.01, width / 2 - ridgeInset); // ridge half length (x)
  const y0 = 0;
  const y1 = height;
  // Eave corners.
  const e = [
    new THREE.Vector3(-w, y0, d),
    new THREE.Vector3(w, y0, d),
    new THREE.Vector3(w, y0, -d),
    new THREE.Vector3(-w, y0, -d),
  ];
  // Ridge ends (on +x/-x slopes meeting at ridge line along x).
  const r0 = new THREE.Vector3(-rw, y1, 0);
  const r1 = new THREE.Vector3(rw, y1, 0);

  const verts: number[] = [];
  const push = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    verts.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };

  // Front slope (+z): e0,e1,r1,r0
  push(e[0], e[1], r1);
  push(e[0], r1, r0);
  // Back slope (-z): e3,r0,r1,e2
  push(e[3], r0, r1);
  push(e[3], r1, e[2]);
  // Right hip slope (+x): e1,e2,r1
  push(e[1], e[2], r1);
  // Left hip slope (-x): e3,e0,r0
  push(e[3], e[0], r0);
  // Eave band (thin under-eave): outward face ring slightly below.
  const eb = e.map((v) => new THREE.Vector3(v.x, y0 - 0.04, v.z + (v.z > 0 ? 0.02 : -0.02)));
  // skip band to keep geometry simple; rafters added separately.
  void eb;

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  geom.computeVertexNormals();
  return geom;
}

// Displaced ground patch with gentle elevation variation (deterministic noise).
export function displacedGround(size: number, segments: number, seed = 1, amplitude = 0.12): THREE.PlaneGeometry {
  const geom = new THREE.PlaneGeometry(size, size, segments, segments);
  const pos = geom.attributes.position as THREE.BufferAttribute;
  const rng = (() => {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  })();
  // Pre-generate a coarse height grid and sample it.
  const grid = segments + 1;
  const heights: number[][] = [];
  for (let i = 0; i < grid; i++) {
    heights.push([]);
    for (let j = 0; j < grid; j++) heights[i].push((rng() - 0.5) * 2);
  }
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // plane is XY; we rotate -90 X later. map to grid.
    const gx = Math.round(((x + size / 2) / size) * (grid - 1));
    const gy = Math.round(((y + size / 2) / size) * (grid - 1));
    const h = heights[gx]?.[gy] ?? 0;
    pos.setZ(i, h * amplitude);
  }
  geom.computeVertexNormals();
  return geom;
}
