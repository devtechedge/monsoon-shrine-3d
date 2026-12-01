"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { foliageMaterial } from "@/lib/materials";
import { makeLeaf } from "@/lib/proceduralTextures";
import { PALETTE } from "@/lib/sceneConfig";

function hash(n: number): number {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

// Visually impressive large banyan: textured trunk, spreading branches, hanging
// aerial roots (TubeGeometry curves), dense clusters of leaves (instanced).
export default function BanyanTree({ scale = 1 }: { scale?: number }) {
  const bark = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.bark, roughness: 0.95 }), []);
  const leafMat = useMemo(() => {
    const m = foliageMaterial(PALETTE.leaf);
    if (typeof document !== "undefined") {
      m.map = makeLeaf(83);
      m.alphaTest = 0.4;
      m.transparent = false;
    }
    return m;
  }, []);

  // Trunk with slight flare + noise via lathe.
  const trunk = useMemo(() => {
    const profile: [number, number][] = [];
    const segments = 14;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const y = t * 3.4;
      const baseR = 0.42 * (1 - t * 0.25);
      const flare = i < 3 ? 0.42 * (1 - i / 3) + baseR : baseR;
      const noise = (hash(i * 5.1) - 0.5) * 0.04;
      profile.push([flare + noise, y]);
    }
    const geom = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(Math.max(0.001, x), y)), 18);
    return geom;
  }, []);

  // Branches: curved tubes.
  const branches = useMemo(() => {
    const out: THREE.TubeGeometry[] = [];
    const defs: { start: THREE.Vector3; end: THREE.Vector3; mid: THREE.Vector3; r: number }[] = [
      { start: new THREE.Vector3(0, 3.0, 0), end: new THREE.Vector3(2.6, 4.2, 0.4), mid: new THREE.Vector3(1.4, 3.6, 0.2), r: 0.13 },
      { start: new THREE.Vector3(0, 3.0, 0), end: new THREE.Vector3(-2.4, 4.0, 0.6), mid: new THREE.Vector3(-1.2, 3.7, 0.3), r: 0.12 },
      { start: new THREE.Vector3(0, 2.8, 0), end: new THREE.Vector3(0.8, 4.4, -2.0), mid: new THREE.Vector3(0.4, 3.6, -1.0), r: 0.11 },
      { start: new THREE.Vector3(0, 2.8, 0), end: new THREE.Vector3(-0.6, 4.3, 1.8), mid: new THREE.Vector3(-0.3, 3.6, 0.9), r: 0.11 },
      { start: new THREE.Vector3(0, 3.4, 0), end: new THREE.Vector3(1.6, 4.8, -1.2), mid: new THREE.Vector3(0.8, 4.2, -0.6), r: 0.09 },
    ];
    for (const d of defs) {
      const curve = new THREE.QuadraticBezierCurve3(d.start, d.mid, d.end);
      out.push(new THREE.TubeGeometry(curve, 16, d.r, 8, false));
    }
    return out;
  }, []);

  // Aerial roots hanging from branches.
  const aerialRoots = useMemo(() => {
    const out: THREE.TubeGeometry[] = [];
    const anchors = [
      new THREE.Vector3(1.8, 4.0, 0.3),
      new THREE.Vector3(-1.6, 3.9, 0.4),
      new THREE.Vector3(0.6, 4.2, -1.4),
      new THREE.Vector3(-0.5, 4.1, 1.2),
      new THREE.Vector3(1.2, 4.4, -0.8),
      new THREE.Vector3(0.9, 3.2, 0.9),
    ];
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      const len = 0.8 + hash(i * 3.3) * 1.6;
      const sway = (hash(i * 7.1) - 0.5) * 0.3;
      const pts = [
        a.clone(),
        new THREE.Vector3(a.x + sway * 0.4, a.y - len * 0.5, a.z + sway * 0.4),
        new THREE.Vector3(a.x + sway, a.y - len, a.z + sway),
      ];
      const curve = new THREE.CatmullRomCurve3(pts);
      out.push(new THREE.TubeGeometry(curve, 12, 0.02 + hash(i) * 0.01, 5, false));
    }
    return out;
  }, []);

  // Dense leaf clusters (instanced quads).
  const leafClusters = useMemo(() => {
    const count = 520;
    const geom = new THREE.PlaneGeometry(0.22, 0.22);
    const mats: THREE.Matrix4[] = [];
    const colors: THREE.Color[] = [];
    const dummy = new THREE.Object3D();
    const centers = [
      new THREE.Vector3(1.8, 4.4, 0.3),
      new THREE.Vector3(-1.7, 4.3, 0.4),
      new THREE.Vector3(0.7, 4.7, -1.3),
      new THREE.Vector3(-0.5, 4.6, 1.2),
      new THREE.Vector3(1.3, 4.9, -0.7),
      new THREE.Vector3(0, 4.8, 0.2),
      new THREE.Vector3(2.2, 4.6, -0.5),
      new THREE.Vector3(-2.0, 4.5, -0.6),
    ];
    for (let i = 0; i < count; i++) {
      const c = centers[i % centers.length];
      const r = 0.5 + hash(i * 2.1) * 0.7;
      const theta = hash(i * 4.3) * Math.PI * 2;
      const phi = hash(i * 6.7) * Math.PI;
      dummy.position.set(
        c.x + Math.sin(phi) * Math.cos(theta) * r,
        c.y + Math.cos(phi) * r * 0.6,
        c.z + Math.sin(phi) * Math.sin(theta) * r,
      );
      dummy.rotation.set(hash(i * 9.1) * Math.PI, hash(i * 11.3) * Math.PI, hash(i * 13.7) * Math.PI);
      const s = 0.6 + hash(i * 8.9) * 0.8;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      mats.push(dummy.matrix.clone());
      const col = new THREE.Color(hash(i * 5.5) > 0.5 ? PALETTE.leaf : PALETTE.leafLight);
      col.multiplyScalar(0.7 + hash(i * 7.7) * 0.5);
      colors.push(col);
    }
    return { geom, mats, colors };
  }, []);

  return (
    <group scale={scale}>
      <mesh geometry={trunk} castShadow receiveShadow material={bark} />
      {branches.map((g, i) => (
        <mesh key={`b${i}`} geometry={g} castShadow material={bark} />
      ))}
      {aerialRoots.map((g, i) => (
        <mesh key={`r${i}`} geometry={g} material={bark} />
      ))}
      <instancedMesh
        args={[leafClusters.geom, leafMat, leafClusters.mats.length]}
        castShadow
        ref={(m) => {
          if (!m) return;
          leafClusters.mats.forEach((mat, i) => m.setMatrixAt(i, mat));
          const arr = new Float32Array(leafClusters.colors.length * 3);
          leafClusters.colors.forEach((c, i) => {
            arr[i * 3] = c.r;
            arr[i * 3 + 1] = c.g;
            arr[i * 3 + 2] = c.b;
          });
          m.instanceColor = new THREE.InstancedBufferAttribute(arr, 3);
          m.instanceMatrix.needsUpdate = true;
        }}
      />
    </group>
  );
}
