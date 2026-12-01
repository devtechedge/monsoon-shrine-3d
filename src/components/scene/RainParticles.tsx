"use client";
/* eslint-disable react-hooks/immutability */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function hash(n: number): number {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

// GPU-efficient instanced rainfall. Subtle, attractive, performant.
export default function RainParticles({ count = 1400, area = 22, height = 9 }: { count?: number; area?: number; height?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const geom = useMemo(() => new THREE.CylinderGeometry(0.006, 0.006, 0.32, 4, 1), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#d3e0e6", transparent: true, opacity: 0.32, depthWrite: false }), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Deterministic initial field + per-drop speeds.
  const { initial, speeds } = useMemo(() => {
    const initial = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      initial[i * 3] = (hash(i * 2.3 + 1) - 0.5) * area;
      initial[i * 3 + 1] = hash(i * 4.1 + 2) * height;
      initial[i * 3 + 2] = (hash(i * 6.7 + 3) - 0.5) * area;
      speeds[i] = 7 + hash(i * 8.9 + 4) * 5;
    }
    return { initial, speeds };
  }, [count, area, height]);

  // Seed instance matrices once after mount.
  const seeded = useRef(false);
  useFrame((_, dt) => {
    const m = meshRef.current;
    if (!m) return;

    if (!seeded.current) {
      for (let i = 0; i < count; i++) {
        dummy.position.set(initial[i * 3], initial[i * 3 + 1], initial[i * 3 + 2]);
        dummy.rotation.set(0, 0, 0.06);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        m.setMatrixAt(i, dummy.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
      seeded.current = true;
    }

    const d = Math.min(dt, 0.05);
    for (let i = 0; i < count; i++) {
      m.getMatrixAt(i, dummy.matrix);
      dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);
      dummy.position.y -= speeds[i] * d;
      if (dummy.position.y < 0) {
        dummy.position.y = height;
        dummy.position.x = (hash(i * 3.3 + dummy.position.y) - 0.5) * area;
        dummy.position.z = (hash(i * 5.1 + dummy.position.x) - 0.5) * area;
      }
      dummy.rotation.set(0, 0, 0.06);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geom, mat, count]} frustumCulled={false} renderOrder={10} />;
}
