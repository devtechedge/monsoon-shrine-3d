"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { lathe, extrudedStar } from "@/lib/geometry";
import { timberMaterial, brassMaterial } from "@/lib/materials";
import { PALETTE } from "@/lib/sceneConfig";

// A single carved wooden pillar: distinct base, turned fluted shaft with
// ornamental rings, decorative capital and carved brackets. Not a plain cylinder.
export default function Pillar({ height = 2.2, radius = 0.13 }: { height?: number; radius?: number }) {
  const shaft = useMemo(() => {
    // Classical entasis: slightly swelled middle, tapered top. Shaft radius ~radius.
    const r = radius;
    const h = height;
    const profile: [number, number][] = [
      [r * 1.05, 0.0],
      [r * 1.02, h * 0.08],
      [r * 0.98, h * 0.22],
      [r * 1.04, h * 0.4],
      [r * 1.02, h * 0.6],
      [r * 0.98, h * 0.78],
      [r * 0.92, h * 0.9],
      [r * 0.88, h * 0.97],
      [r * 0.86, h],
    ];
    return lathe(profile, 28);
  }, [height, radius]);

  const flutes = useMemo(() => {
    // 16 shallow flutes placed around the shaft (instanced).
    const count = 16;
    const fluteRadius = radius * 1.0;
    const dummy = new THREE.Object3D();
    const geom = new THREE.BoxGeometry(radius * 0.14, height * 0.62, radius * 0.14);
    const arr: THREE.Matrix4[] = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * fluteRadius, 0.26 + height * 0.5, Math.sin(a) * fluteRadius);
      dummy.rotation.set(0, -a, 0);
      dummy.updateMatrix();
      arr.push(dummy.matrix.clone());
    }
    return { geom, arr };
  }, [height, radius]);

  const ring = useMemo(() => new THREE.TorusGeometry(radius * 1.02, radius * 0.12, 8, 24), [radius]);
  const capitalStar = useMemo(() => extrudedStar(radius * 1.5, radius * 0.7, radius * 0.5, 8), [radius]);

  const wood = useMemo(() => timberMaterial(PALETTE.timber), []);
  const woodDark = useMemo(() => timberMaterial(PALETTE.timberDark), []);
  const brass = useMemo(() => brassMaterial(), []);

  return (
    <group>
      {/* distinct pillar base */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow material={woodDark}>
        <boxGeometry args={[radius * 3.2, 0.08, radius * 3.2]} />
      </mesh>
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow material={wood}>
        <boxGeometry args={[radius * 2.4, 0.1, radius * 2.4]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow material={woodDark}>
        <cylinderGeometry args={[radius * 1.15, radius * 1.25, 0.1, 16]} />
      </mesh>

      {/* turned shaft */}
      <mesh geometry={shaft} position={[0, 0.26, 0]} castShadow receiveShadow material={wood} />

      {/* shallow flutes */}
      <instancedMesh
        args={[flutes.geom, woodDark, flutes.arr.length]}
        castShadow={false}
        receiveShadow={false}
        ref={(m) => {
          if (!m) return;
          flutes.arr.forEach((mat, i) => m.setMatrixAt(i, mat));
          m.instanceMatrix.needsUpdate = true;
        }}
      />

      {/* ornamental rings */}
      <mesh geometry={ring} position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]} material={woodDark} />
      <mesh geometry={ring} position={[0, height * 0.5, 0]} rotation={[Math.PI / 2, 0, 0]} material={woodDark} />
      <mesh geometry={ring} position={[0, height + 0.18, 0]} rotation={[Math.PI / 2, 0, 0]} material={woodDark} />

      {/* capital */}
      <mesh position={[0, height + 0.26, 0]} castShadow material={wood}>
        <cylinderGeometry args={[radius * 1.3, radius * 0.9, 0.12, 16]} />
      </mesh>
      <mesh position={[0, height + 0.34, 0]} castShadow material={woodDark}>
        <boxGeometry args={[radius * 2.4, 0.08, radius * 2.4]} />
      </mesh>
      {/* carved star on capital */}
      <mesh geometry={capitalStar} position={[0, height + 0.38, 0]} rotation={[Math.PI / 2, 0, 0]} material={woodDark} />
      {/* tiny brass finial accent */}
      <mesh position={[0, height + 0.46, 0]} material={brass}>
        <sphereGeometry args={[radius * 0.22, 10, 8]} />
      </mesh>

      {/* carved wooden brackets under capital (4 sides) */}
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((a, i) => (
        <group key={i} rotation={[0, a, 0]} position={[0, height + 0.14, 0]}>
          <mesh position={[radius * 1.2, -0.04, 0]} castShadow material={woodDark}>
            <boxGeometry args={[radius * 1.1, 0.06, radius * 0.5]} />
          </mesh>
          <mesh position={[radius * 1.5, -0.1, 0]} castShadow material={woodDark}>
            <boxGeometry args={[radius * 0.5, 0.08, radius * 0.4]} />
          </mesh>
          {/* small carved notch */}
          <mesh position={[radius * 1.7, -0.06, 0]} material={wood}>
            <boxGeometry args={[radius * 0.18, 0.05, radius * 0.3]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
