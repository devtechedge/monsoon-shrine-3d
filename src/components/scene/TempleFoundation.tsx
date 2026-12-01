"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { PALETTE, TEMPLE } from "@/lib/sceneConfig";
import { makeLateriteStone } from "@/lib/proceduralTextures";
// Stepped laterite foundation: stacked levels, individual perimeter blocks with
// visible joints + worn edges, entrance staircase, carved threshold, moss.
export default function TempleFoundation() {
  const blockGeom = useMemo(() => new THREE.BoxGeometry(0.42, 0.16, 0.24), []);
  const perimeter = useMemo(() => {
    const w = TEMPLE.plinthWidth;
    const d = TEMPLE.plinthDepth;
    const dummy = new THREE.Object3D();
    const mats: THREE.Matrix4[] = [];
    const blockW = 0.44;
    const blockD = 0.3;
    const y = TEMPLE.plinthHeight - 0.08;
    // Front + back rows.
    const frontCount = Math.floor((w - 0.6) / blockW);
    for (let i = 0; i < frontCount; i++) {
      const x = -w / 2 + 0.3 + blockW / 2 + i * blockW;
      for (const z of [d / 2 - blockD / 2, -d / 2 + blockD / 2]) {
        const jitter = (Math.sin(i * 12.9 + z * 3.7) * 0.5 + 0.5) * 0.01;
        dummy.position.set(x + jitter, y, z);
        dummy.rotation.set(0, (Math.sin(i * 4.1 + z) * 0.02), 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mats.push(dummy.matrix.clone());
      }
    }
    // Side rows.
    const sideCount = Math.floor((d - 0.6) / blockW);
    for (let i = 0; i < sideCount; i++) {
      const z = -d / 2 + 0.3 + blockW / 2 + i * blockW;
      for (const x of [w / 2 - blockD / 2, -w / 2 + blockD / 2]) {
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, Math.PI / 2 + Math.sin(i * 3.3 + x) * 0.02, 0);
        dummy.updateMatrix();
        mats.push(dummy.matrix.clone());
      }
    }
    return mats;
  }, []);

  const lateriteTex = useMemo(() => (typeof document !== "undefined" ? makeLateriteStone(11) : null), []);
  const stoneMat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: PALETTE.laterite, roughness: 0.9, metalness: 0.0 });
    if (lateriteTex) {
      const t = lateriteTex.clone();
      t.repeat.set(3, 3);
      m.map = t;
    }
    return m;
  }, [lateriteTex]);
  const stoneDark = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.lateriteDark, roughness: 0.92 }), []);
  const mossMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.moss, roughness: 0.95 }), []);

  const w = TEMPLE.plinthWidth;
  const d = TEMPLE.plinthDepth;
  const ph = TEMPLE.plinthHeight;

  return (
    <group>
      {/* stepped plinth levels */}
      <mesh position={[0, 0.18, 0]} receiveShadow castShadow material={stoneDark}>
        <boxGeometry args={[w + 0.8, 0.36, d + 0.8]} />
      </mesh>
      <mesh position={[0, 0.45, 0]} receiveShadow castShadow material={stoneMat}>
        <boxGeometry args={[w + 0.3, 0.3, d + 0.3]} />
      </mesh>
      <mesh position={[0, ph - 0.12, 0]} receiveShadow castShadow material={stoneMat}>
        <boxGeometry args={[w, 0.24, d]} />
      </mesh>

      {/* individual perimeter stone blocks with joints */}
      <instancedMesh
        args={[blockGeom, stoneDark, perimeter.length]}
        castShadow
        receiveShadow
        ref={(m) => {
          if (!m) return;
          perimeter.forEach((mat, i) => m.setMatrixAt(i, mat));
          m.instanceMatrix.needsUpdate = true;
        }}
      />

      {/* supporting walls at base of temple (low side walls) */}
      <mesh position={[-w / 2 + 0.25, ph * 0.5, 0]} receiveShadow castShadow material={stoneMat}>
        <boxGeometry args={[0.5, ph, d - 0.4]} />
      </mesh>
      <mesh position={[w / 2 - 0.25, ph * 0.5, 0]} receiveShadow castShadow material={stoneMat}>
        <boxGeometry args={[0.5, ph, d - 0.4]} />
      </mesh>
      <mesh position={[0, ph * 0.5, -d / 2 + 0.25]} receiveShadow castShadow material={stoneMat}>
        <boxGeometry args={[w - 0.4, ph, 0.5]} />
      </mesh>

      {/* entrance staircase at front (+z) */}
      <EntranceStaircase width={2.4} steps={4} z={d / 2} ph={ph} mat={stoneDark} accent={stoneMat} />

      {/* carved entrance threshold */}
      <mesh position={[0, ph + 0.02, d / 2 - 0.1]} receiveShadow castShadow material={stoneDark}>
        <boxGeometry args={[1.5, 0.06, 0.4]} />
      </mesh>
      <mesh position={[0, ph + 0.02, d / 2 - 0.1]} material={stoneMat}>
        <boxGeometry args={[1.2, 0.07, 0.28]} />
      </mesh>

      {/* moss in selected joints */}
      <MossDots mat={mossMat} w={w} d={d} y={ph - 0.02} />
    </group>
  );
}

function EntranceStaircase({
  width,
  steps,
  z,
  ph,
  mat,
  accent,
}: {
  width: number;
  steps: number;
  z: number;
  ph: number;
  mat: THREE.Material;
  accent: THREE.Material;
}) {
  const items = [];
  const stepH = ph / steps;
  const stepD = 0.28;
  for (let i = 0; i < steps; i++) {
    const y = stepH * (i + 0.5);
    const zpos = z + (steps - i) * stepD + stepD / 2;
    items.push(
      <mesh key={`s${i}`} position={[0, y, zpos]} castShadow receiveShadow material={i % 2 ? mat : accent}>
        <boxGeometry args={[width, stepH + 0.01, stepD + 0.02]} />
      </mesh>,
    );
    // side cheeks
    items.push(
      <mesh key={`l${i}`} position={[-width / 2 - 0.05, y, zpos]} castShadow material={mat}>
        <boxGeometry args={[0.1, stepH + 0.02, stepD + 0.02]} />
      </mesh>,
    );
    items.push(
      <mesh key={`r${i}`} position={[width / 2 + 0.05, y, zpos]} castShadow material={mat}>
        <boxGeometry args={[0.1, stepH + 0.02, stepD + 0.02]} />
      </mesh>,
    );
  }
  return <group>{items}</group>;
}

function MossDots({ mat, w, d, y }: { mat: THREE.Material; w: number; d: number; y: number }) {
  const dots = useMemo(() => {
    const arr: [number, number, number, number][] = [];
    const n = 36;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const side = i % 4;
      const along = (Math.sin(i * 12.3) * 0.5 + 0.5) * (side % 2 ? d : w);
      let x = 0;
      let z = 0;
      if (side === 0) {
        x = -w / 2 + along;
        z = d / 2 - 0.15;
      } else if (side === 1) {
        x = w / 2 - 0.15;
        z = -d / 2 + along;
      } else if (side === 2) {
        x = -w / 2 + along;
        z = -d / 2 + 0.15;
      } else {
        x = -w / 2 + 0.15;
        z = -d / 2 + along;
      }
      arr.push([x, z, 0.02 + (Math.sin(i * 5.1) * 0.5 + 0.5) * 0.015, 0.03 + (Math.sin(i * 9.2) * 0.5 + 0.5) * 0.04]);
      void t;
    }
    return arr;
  }, [w, d]);
  return (
    <group>
      {dots.map((dot, i) => (
        <mesh key={i} position={[dot[0], y + 0.01, dot[1]]} material={mat}>
          <sphereGeometry args={[dot[3], 5, 4]} />
        </mesh>
      ))}
    </group>
  );
}
