"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { lathe } from "@/lib/geometry";
import { brassMaterial, timberMaterial, terracottaMaterial } from "@/lib/materials";
import { makeTerracotta } from "@/lib/proceduralTextures";
import { PALETTE } from "@/lib/sceneConfig";

type Vec3 = [number, number, number];

// Broad sloping terracotta-tiled hip roof. Individually instanced tiles with
// colour variation + imperfections, overhanging eaves, visible rafters, ridge
// details, proper intersections, metal finial. Built per call.
export default function TempleRoof({
  width,
  depth,
  height,
  overhang = 0.45,
  baseY = 0,
  ridgeInset = 0.4,
  finial = true,
}: {
  width: number;
  depth: number;
  height: number;
  overhang?: number;
  baseY?: number;
  ridgeInset?: number;
  finial?: boolean;
}) {
  const W = width / 2 + overhang;
  const D = depth / 2 + overhang;
  const rw = Math.max(0.02, width / 2 - ridgeInset);
  const h = height;

  const terracottaTex = useMemo(() => (typeof document !== "undefined" ? makeTerracotta(37) : null), []);
  const tileMat = useMemo(() => {
    const m = terracottaMaterial();
    if (terracottaTex) m.map = terracottaTex;
    m.roughness = 0.72;
    return m;
  }, [terracottaTex]);
  const roofCoreMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.terracottaDark, roughness: 0.85 }), []);
  const wood = useMemo(() => timberMaterial(PALETTE.timberDark), []);
  const brass = useMemo(() => brassMaterial(), []);

  // Slope surfaces (solid core under tiles).
  const coreGeom = useMemo(() => buildHipCore(W, D, h, rw), [W, D, h, rw]);

  // Instanced tiles.
  const tileGeom = useMemo(() => new THREE.BoxGeometry(0.17, 0.035, 0.22), []);
  const tileTransforms = useMemo(() => buildTiles(W, D, h, rw), [W, D, h, rw]);

  // Per-instance color variation.
  const instanceColor = useMemo(() => {
    const arr = new Float32Array(tileTransforms.length * 3);
    const base = new THREE.Color(PALETTE.terracotta);
    for (let i = 0; i < tileTransforms.length; i++) {
      const c = base.clone();
      const k = 0.82 + hash(i * 1.7) * 0.36;
      c.multiplyScalar(k);
      c.offsetHSL((hash(i * 3.1) - 0.5) * 0.02, 0, (hash(i * 5.3) - 0.5) * 0.05);
      arr[i * 3] = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    }
    return arr;
  }, [tileTransforms.length]);

  // Rafters along eave under front + back slopes.
  const rafters = useMemo(() => {
    const count = Math.max(6, Math.floor((W * 2) / 0.5));
    return Array.from({ length: count }, (_, i) => -W + 0.25 + (i * (W * 2 - 0.5)) / (count - 1));
  }, [W]);

  // Ridge tiles along the ridge line.
  const ridgeTiles = useMemo(() => {
    const count = Math.max(4, Math.floor((rw * 2) / 0.18));
    return Array.from({ length: count }, (_, i) => -rw + 0.09 + (i * (rw * 2 - 0.18)) / (count - 1));
  }, [rw]);

  const kalasha = useMemo(() => {
    const profile: [number, number][] = [
      [0.0, 0.0], [0.04, 0.01], [0.06, 0.05], [0.075, 0.1], [0.07, 0.15], [0.04, 0.19], [0.025, 0.21], [0.035, 0.23], [0.0, 0.24],
    ];
    return lathe(profile, 14);
  }, []);

  return (
    <group position={[0, baseY, 0]}>
      {/* solid roof core */}
      <mesh geometry={coreGeom} material={roofCoreMat} castShadow receiveShadow />

      {/* instanced terracotta tiles */}
      <instancedMesh
        args={[tileGeom, tileMat, tileTransforms.length]}
        castShadow
        receiveShadow
        ref={(m) => {
          if (!m) return;
          tileTransforms.forEach((mat, i) => m.setMatrixAt(i, mat));
          m.instanceColor = new THREE.InstancedBufferAttribute(instanceColor, 3);
          m.instanceMatrix.needsUpdate = true;
        }}
      />

      {/* eave band (thin fascia) */}
      <EaveBand W={W} D={D} />

      {/* visible rafters under front + back eaves */}
      {rafters.map((x, i) => (
        <group key={`rf${i}`}>
          <mesh position={[x, -0.03, D - 0.05]} castShadow material={wood}>
            <boxGeometry args={[0.06, 0.06, 0.18]} />
          </mesh>
          <mesh position={[x, -0.03, -D + 0.05]} castShadow material={wood}>
            <boxGeometry args={[0.06, 0.06, 0.18]} />
          </mesh>
        </group>
      ))}

      {/* ridge details */}
      {ridgeTiles.map((x, i) => (
        <mesh key={`ridge${i}`} position={[x, h + 0.03, 0]} castShadow material={tileMat}>
          <boxGeometry args={[0.16, 0.05, 0.1]} />
        </mesh>
      ))}
      {/* ridge end caps */}
      <mesh position={[rw, h + 0.03, 0]} material={brass}>
        <boxGeometry args={[0.06, 0.07, 0.12]} />
      </mesh>
      <mesh position={[-rw, h + 0.03, 0]} material={brass}>
        <boxGeometry args={[0.06, 0.07, 0.12]} />
      </mesh>

      {/* metal finial */}
      {finial && (
        <group position={[0, h + 0.04, 0]}>
          <mesh geometry={kalasha} castShadow material={brass} />
          <mesh position={[0, 0.26, 0]} material={brass}>
            <cylinderGeometry args={[0.008, 0.008, 0.1, 8]} />
          </mesh>
          <mesh position={[0, 0.34, 0]} material={brass}>
            <sphereGeometry args={[0.022, 10, 8]} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function hash(n: number): number {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

function buildHipCore(W: number, D: number, h: number, rw: number): THREE.BufferGeometry {
  const e = [
    new THREE.Vector3(-W, 0, D),
    new THREE.Vector3(W, 0, D),
    new THREE.Vector3(W, 0, -D),
    new THREE.Vector3(-W, 0, -D),
  ];
  const r0 = new THREE.Vector3(-rw, h, 0);
  const r1 = new THREE.Vector3(rw, h, 0);
  const verts: number[] = [];
  const push = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    verts.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };
  push(e[0], e[1], r1);
  push(e[0], r1, r0);
  push(e[3], r0, r1);
  push(e[3], r1, e[2]);
  push(e[1], e[2], r1);
  push(e[3], e[0], r0);
  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  geom.computeVertexNormals();
  return geom;
}

function buildTiles(W: number, D: number, h: number, rw: number): THREE.Matrix4[] {
  const mats: THREE.Matrix4[] = [];
  const tileW = 0.17;
  const tileD = 0.22;
  const rows = 6;
  const eaveOverhangTuck = 0.02;

  const slopes: { eaveA: THREE.Vector3; eaveB: THREE.Vector3; ridgeA: THREE.Vector3; ridgeB: THREE.Vector3 }[] = [
    // front +z
    { eaveA: new THREE.Vector3(-W, 0, D), eaveB: new THREE.Vector3(W, 0, D), ridgeA: new THREE.Vector3(-rw, h, 0), ridgeB: new THREE.Vector3(rw, h, 0) },
    // back -z
    { eaveA: new THREE.Vector3(W, 0, -D), eaveB: new THREE.Vector3(-W, 0, -D), ridgeA: new THREE.Vector3(rw, h, 0), ridgeB: new THREE.Vector3(-rw, h, 0) },
    // right +x
    { eaveA: new THREE.Vector3(W, 0, D), eaveB: new THREE.Vector3(W, 0, -D), ridgeA: new THREE.Vector3(rw, h, 0), ridgeB: new THREE.Vector3(rw, h, 0) },
    // left -x
    { eaveA: new THREE.Vector3(-W, 0, -D), eaveB: new THREE.Vector3(-W, 0, D), ridgeA: new THREE.Vector3(-rw, h, 0), ridgeB: new THREE.Vector3(-rw, h, 0) },
  ];

  const dummy = new THREE.Object3D();

  for (const slope of slopes) {
    const eaveMid = slope.eaveA.clone().add(slope.eaveB).multiplyScalar(0.5);
    const ridgeMid = slope.ridgeA.clone().add(slope.ridgeB).multiplyScalar(0.5);
    const axisX = slope.eaveB.clone().sub(slope.eaveA);
    const eaveLen = axisX.length();
    axisX.normalize();
    const slopeVec = ridgeMid.clone().sub(eaveMid);
    const slopeLen = slopeVec.length();
    const axisY = slopeVec.clone().normalize(); // up-slope direction
    const normal = axisX.clone().cross(axisY).normalize(); // outward-ish

    const isTriangle = slope.ridgeA.distanceTo(slope.ridgeB) < 1e-4;
    const colsEave = Math.max(3, Math.round(eaveLen / tileW));

    for (let row = 0; row < rows; row++) {
      const v = (row + 0.5) / rows; // 0 eave -> 1 ridge
      // row scale narrowing toward ridge on triangles
      const rowScale = isTriangle ? 1 - v * 0.85 : 1;
      const cols = Math.max(2, Math.round(colsEave * rowScale));
      for (let col = 0; col < cols; col++) {
        const u = (col + 0.5) / cols;
        // bilinear position on slope
        const eavePoint = slope.eaveA.clone().lerp(slope.eaveB, u);
        const ridgePoint = slope.ridgeA.clone().lerp(slope.ridgeB, u);
        const p = eavePoint.lerp(ridgePoint, v);
        // nudge outward along normal + slight per-tile imperfection
        const jitter = (hash(row * 31.7 + col * 13.1 + eaveLen) - 0.5) * 0.012;
        p.add(normal.clone().multiplyScalar(0.018 + jitter));
        p.add(axisY.clone().multiplyScalar(-eaveOverhangTuck * (1 - v)));

        // orientation: tile lying on slope
        const m = new THREE.Matrix4();
        const basisX = axisX.clone();
        const basisY = axisY.clone();
        const basisZ = normal.clone();
        // re-orthonormalize
        basisX.crossVectors(basisY, basisZ).normalize();
        basisY.crossVectors(basisZ, basisX).normalize();
        m.makeBasis(basisX, basisY, basisZ);
        m.setPosition(p);
        // scale tile
        const s = new THREE.Matrix4().makeScale(tileW, 1, tileD * (slopeLen / rows) * 1.05);
        m.multiply(s);
        // small random tilt imperfection
        const tilt = (hash(row * 7.3 + col * 11.9) - 0.5) * 0.03;
        const tiltM = new THREE.Matrix4().makeRotationZ(tilt);
        m.multiply(tiltM);
        void tileD;
        mats.push(m.clone());
        dummy.position.set(0, 0, 0);
      }
    }
  }
  return mats;
}

function EaveBand({ W, D }: { W: number; D: number }) {
  const wood = useMemo(() => timberMaterial(PALETTE.timberDark), []);
  const t = 0.07;
  return (
    <group position={[0, -0.02, 0]}>
      {/* fascia ring */}
      <mesh position={[0, 0, D]} material={wood}>
        <boxGeometry args={[W * 2 + t, 0.08, t]} />
      </mesh>
      <mesh position={[0, 0, -D]} material={wood}>
        <boxGeometry args={[W * 2 + t, 0.08, t]} />
      </mesh>
      <mesh position={[W, 0, 0]} material={wood}>
        <boxGeometry args={[t, 0.08, D * 2 + t]} />
      </mesh>
      <mesh position={[-W, 0, 0]} material={wood}>
        <boxGeometry args={[t, 0.08, D * 2 + t]} />
      </mesh>
    </group>
  );
}
