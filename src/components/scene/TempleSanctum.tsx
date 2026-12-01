"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { extrudedPanel, extrudedStar, lathe } from "@/lib/geometry";
import { stoneMaterial, timberMaterial, brassMaterial, ironMaterial } from "@/lib/materials";
import { PALETTE, TEMPLE } from "@/lib/sceneConfig";

// Substantial enclosed sanctum: thick stone walls, ornamental double doors,
// recessed panels, brass hinges, carved framing, small windows, warm interior.
export default function TempleSanctum({ lanterns = true }: { lanterns?: boolean }) {
  const w = TEMPLE.sanctumWidth;
  const d = TEMPLE.sanctumDepth;
  const h = TEMPLE.sanctumHeight;
  const wallT = 0.32;

  const stone = useMemo(() => stoneMaterial(PALETTE.stoneWet, 0.88), []);
  const stoneDark = useMemo(() => stoneMaterial(PALETTE.stone, 0.9), []);
  const wood = useMemo(() => timberMaterial(PALETTE.timberDark), []);
  const brass = useMemo(() => brassMaterial(), []);
  const iron = useMemo(() => ironMaterial(), []);
  const inner = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a2c1d", roughness: 0.9 }), []);

  const panel = useMemo(() => extrudedPanel(0.34, 0.5, 0.03, 0.05), []);
  const star = useMemo(() => extrudedStar(0.12, 0.055, 0.03, 8), []);
  const kalasha = useMemo(() => {
    const profile: [number, number][] = [
      [0.0, 0.0], [0.05, 0.01], [0.07, 0.05], [0.09, 0.11], [0.085, 0.16], [0.05, 0.2], [0.03, 0.22], [0.04, 0.24], [0.0, 0.25],
    ];
    return lathe(profile, 16);
  }, []);

  const doorW = 0.62;
  const doorH = 1.5;

  return (
    <group>
      {/* interior (slightly recessed dark volume) */}
      <mesh position={[0, h / 2, 0]} material={inner}>
        <boxGeometry args={[w - wallT * 2, h, d - wallT * 2]} />
      </mesh>

      {/* thick stone walls (4 sides as boxes, front has doorway opening built by omission) */}
      {/* back */}
      <mesh position={[0, h / 2, -d / 2 + wallT / 2]} castShadow receiveShadow material={stone}>
        <boxGeometry args={[w, h, wallT]} />
      </mesh>
      {/* sides */}
      <mesh position={[-w / 2 + wallT / 2, h / 2, 0]} castShadow receiveShadow material={stone}>
        <boxGeometry args={[wallT, h, d]} />
      </mesh>
      <mesh position={[w / 2 - wallT / 2, h / 2, 0]} castShadow receiveShadow material={stone}>
        <boxGeometry args={[wallT, h, d]} />
      </mesh>
      {/* front wall split around doorway */}
      <mesh position={[-(w / 2 + doorW / 2) / 2 - 0.0, h / 2, d / 2 - wallT / 2]} castShadow receiveShadow material={stone}>
        <boxGeometry args={[(w - doorW) / 2, h, wallT]} />
      </mesh>
      <mesh position={[(w / 2 + doorW / 2) / 2, h / 2, d / 2 - wallT / 2]} castShadow receiveShadow material={stone}>
        <boxGeometry args={[(w - doorW) / 2, h, wallT]} />
      </mesh>
      <mesh position={[0, (h + doorH) / 2, d / 2 - wallT / 2]} castShadow receiveShadow material={stone}>
        <boxGeometry args={[doorW, h - doorH, wallT]} />
      </mesh>

      {/* carved entrance framing */}
      <mesh position={[0, doorH / 2, d / 2 + 0.01]} castShadow material={stoneDark}>
        <boxGeometry args={[doorW + 0.24, doorH + 0.24, 0.06]} />
      </mesh>
      <mesh geometry={star} position={[0, doorH + 0.12, d / 2 + 0.05]} material={stoneDark} />

      {/* ornamental double doors */}
      <SanctumDoors width={doorW} height={doorH} z={d / 2 - wallT + 0.02} wood={wood} brass={brass} panel={panel} />

      {/* small architectural windows on sides */}
      <Window x={-w / 2 - 0.01} z={0} h={h} stone={stoneDark} side="left" />
      <Window x={w / 2 + 0.01} z={0} h={h} stone={stoneDark} side="right" />

      {/* stone relief panels on side walls */}
      <mesh position={[-w / 2 - 0.01, h * 0.55, 0]} rotation={[0, Math.PI / 2, 0]} material={stoneDark}>
        <boxGeometry args={[0.5, 0.7, 0.02]} />
      </mesh>
      <mesh position={[w / 2 + 0.01, h * 0.55, 0]} rotation={[0, Math.PI / 2, 0]} material={stoneDark}>
        <boxGeometry args={[0.5, 0.7, 0.02]} />
      </mesh>

      {/* small wall niche inside back */}
      <mesh position={[0, h * 0.45, -d / 2 + wallT + 0.02]} material={inner}>
        <boxGeometry args={[0.4, 0.55, 0.1]} />
      </mesh>

      {/* interior altar / kalasha (stone water vessel motif inside, no religious figure) */}
      <mesh geometry={kalasha} position={[0, 0.18, -d / 2 + wallT + 0.25]} castShadow material={stoneDark} />

      {/* warm interior glow */}
      <mesh position={[0, h * 0.55, -d / 2 + wallT + 0.1]} material={new THREE.MeshBasicMaterial({ color: PALETTE.sanctumGlow })}>
        <planeGeometry args={[w - wallT * 2, h * 0.5]} />
      </mesh>
      <pointLight
        position={[0, h * 0.6, 0]}
        color={PALETTE.sanctumGlow}
        intensity={lanterns ? 3.2 : 0.8}
        distance={8}
        decay={2}
        castShadow={false}
      />

      {/* interior lamp */}
      <group position={[0, h - 0.35, 0]}>
        <mesh material={brass}>
          <cylinderGeometry args={[0.05, 0.08, 0.04, 12]} />
        </mesh>
        <mesh position={[0, -0.05, 0]} material={new THREE.MeshBasicMaterial({ color: PALETTE.sanctumGlow })}>
          <sphereGeometry args={[0.04, 10, 8]} />
        </mesh>
      </group>

      {/* sill / iron trim */}
      <mesh position={[0, 0.02, d / 2 + 0.02]} material={iron}>
        <boxGeometry args={[doorW + 0.2, 0.04, 0.05]} />
      </mesh>
    </group>
  );
}

function SanctumDoors({
  width,
  height,
  z,
  wood,
  brass,
  panel,
}: {
  width: number;
  height: number;
  z: number;
  wood: THREE.Material;
  brass: THREE.Material;
  panel: THREE.BufferGeometry;
}) {
  const half = width / 2;
  return (
    <group position={[0, 0, z]}>
      {[1, -1].map((side, i) => (
        <group key={i} position={[(side * half) / 2, 0, 0]}>
          {/* door slab */}
          <mesh position={[0, height / 2, 0]} castShadow material={wood}>
            <boxGeometry args={[half - 0.01, height, 0.04]} />
          </mesh>
          {/* recessed panels */}
          <mesh geometry={panel} position={[0, height * 0.7, 0.03]} material={wood} />
          <mesh geometry={panel} position={[0, height * 0.32, 0.03]} material={wood} />
          {/* carved border lines */}
          <mesh position={[0, height / 2, 0.025]} material={wood}>
            <boxGeometry args={[half - 0.08, height - 0.1, 0.01]} />
          </mesh>
          {/* brass hinges */}
          {[height * 0.2, height * 0.8].map((hy, hi) => (
            <mesh key={hi} position={[-side * (half / 2 - 0.01), hy, 0.03]} material={brass}>
              <boxGeometry args={[0.02, 0.1, 0.03]} />
            </mesh>
          ))}
          {/* intricate handle on inner edge */}
          <group position={[-side * (half - 0.08), height * 0.45, 0.05]}>
            <mesh material={brass}>
              <torusGeometry args={[0.035, 0.008, 6, 12, Math.PI]} />
            </mesh>
            <mesh position={[0, -0.03, 0.01]} material={brass}>
              <cylinderGeometry args={[0.008, 0.008, 0.05, 6]} />
            </mesh>
          </group>
        </group>
      ))}
      {/* center seam */}
      <mesh position={[0, height / 2, 0.03]} material={wood}>
        <boxGeometry args={[0.01, height, 0.01]} />
      </mesh>
    </group>
  );
}

function Window({
  x,
  z,
  h,
  stone,
  side,
}: {
  x: number;
  z: number;
  h: number;
  stone: THREE.Material;
  side: "left" | "right";
}) {
  const rotY = side === "left" ? Math.PI / 2 : -Math.PI / 2;
  const sign = side === "left" ? -1 : 1;
  return (
    <group position={[x, h * 0.55, z]} rotation={[0, rotY, 0]}>
      {/* stone frame */}
      <mesh position={[0, 0, sign * 0.01]} material={stone}>
        <boxGeometry args={[0.34, 0.5, 0.04]} />
      </mesh>
      {/* dark recess */}
      <mesh position={[0, 0, sign * 0.02]} material={new THREE.MeshStandardMaterial({ color: "#2a2218", roughness: 0.9 })}>
        <boxGeometry args={[0.22, 0.36, 0.02]} />
      </mesh>
      {/* small grid */}
      <mesh position={[0, 0, sign * 0.03]} material={stone}>
        <boxGeometry args={[0.02, 0.36, 0.01]} />
      </mesh>
      <mesh position={[0, 0, sign * 0.03]} material={stone}>
        <boxGeometry args={[0.22, 0.02, 0.01]} />
      </mesh>
    </group>
  );
}
