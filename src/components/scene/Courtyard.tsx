"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { bellGeometry, chainLink, lathe } from "@/lib/geometry";
import { brassMaterial, timberMaterial, stoneMaterial } from "@/lib/materials";
import { makeLeaf, makePetal, makePavingStone } from "@/lib/proceduralTextures";
import { PALETTE } from "@/lib/sceneConfig";

function hash(n: number): number {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

// Courtyard ground + microdetails. Irregular wet stone paving (instanced),
// soil, small stones, fallen leaves, petals, moss, ferns, banana, tiny pots,
// courtyard lamp, stone water vessel, hanging bells + chains, oil lamps.
export default function Courtyard() {
  const pavingTex = useMemo(() => (typeof document !== "undefined" ? makePavingStone(71) : null), []);
  const pavingMat = useMemo(() => {
    const m = stoneMaterial(PALETTE.stoneWet, 0.55); // wet stone
    if (pavingTex) m.map = pavingTex;
    return m;
  }, [pavingTex]);
  const soilMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.soil, roughness: 0.95 }), []);
  const stoneSmallMat = useMemo(() => stoneMaterial(PALETTE.stone, 0.9), []);
  const leafMat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: PALETTE.leafDark, roughness: 0.85, side: THREE.DoubleSide });
    if (typeof document !== "undefined") {
      m.map = makeLeaf(83);
      m.alphaTest = 0.4;
      m.color = new THREE.Color("#ffffff");
    }
    return m;
  }, []);
  const petalMat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide, transparent: true });
    if (typeof document !== "undefined") m.map = makePetal(97);
    m.color = new THREE.Color("#ffffff");
    m.alphaTest = 0.3;
    return m;
  }, []);
  const brass = useMemo(() => brassMaterial(), []);
  const wood = useMemo(() => timberMaterial(PALETTE.timberDark), []);
  const stoneDark = useMemo(() => stoneMaterial(PALETTE.stoneWet, 0.9), []);

  // Irregular stone paving tiles.
  const paving = useMemo(() => {
    const geom = new THREE.BoxGeometry(0.42, 0.05, 0.42);
    const mats: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    const radius = 13;
    const cell = 0.46;
    let id = 0;
    for (let x = -radius; x <= radius; x += cell) {
      for (let z = -radius; z <= radius; z += cell) {
        const r = Math.hypot(x, z);
        if (r < 4.6) continue; // temple courtyard area separate
        if (r > radius) continue;
        const jx = (hash(id * 3.1) - 0.5) * 0.06;
        const jz = (hash(id * 5.7) - 0.5) * 0.06;
        const jy = (hash(id * 7.3) - 0.5) * 0.02;
        dummy.position.set(x + jx, -0.02 + jy, z + jz);
        dummy.rotation.set(0, (hash(id * 9.1) - 0.5) * 0.12, 0);
        const s = 0.85 + hash(id * 11.3) * 0.25;
        dummy.scale.set(s, 1, s);
        dummy.updateMatrix();
        mats.push(dummy.matrix.clone());
        id++;
      }
    }
    return { geom, mats };
  }, []);

  // Small stones scattered.
  const smallStones = useMemo(() => {
    const geom = new THREE.DodecahedronGeometry(0.05, 0);
    const mats: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 140; i++) {
      const a = hash(i * 2.3) * Math.PI * 2;
      const r = 4.8 + hash(i * 4.1) * 8;
      dummy.position.set(Math.cos(a) * r, -0.01, Math.sin(a) * r);
      dummy.rotation.set(hash(i) * 3, hash(i * 3) * 3, hash(i * 5) * 3);
      const s = 0.5 + hash(i * 7) * 1.2;
      dummy.scale.set(s, s * 0.6, s);
      dummy.updateMatrix();
      mats.push(dummy.matrix.clone());
    }
    return { geom, mats };
  }, []);

  // Fallen leaves.
  const leaves = useMemo(() => {
    const geom = new THREE.PlaneGeometry(0.12, 0.12);
    const mats: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 160; i++) {
      const a = hash(i * 2.7) * Math.PI * 2;
      const r = 4.4 + hash(i * 4.9) * 9;
      dummy.position.set(Math.cos(a) * r, 0.005, Math.sin(a) * r);
      dummy.rotation.set(-Math.PI / 2 + (hash(i * 3.1) - 0.5) * 0.3, 0, hash(i * 5.1) * Math.PI * 2);
      const s = 0.7 + hash(i * 6.1) * 0.8;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      mats.push(dummy.matrix.clone());
    }
    return { geom, mats };
  }, []);

  // Scattered flower petals on wet stone.
  const petals = useMemo(() => {
    const geom = new THREE.PlaneGeometry(0.07, 0.07);
    const mats: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 90; i++) {
      const a = hash(i * 3.3) * Math.PI * 2;
      const r = 4.4 + hash(i * 5.3) * 5;
      dummy.position.set(Math.cos(a) * r, 0.01, Math.sin(a) * r);
      dummy.rotation.set(-Math.PI / 2, 0, hash(i * 7.3) * Math.PI * 2);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mats.push(dummy.matrix.clone());
    }
    return { geom, mats };
  }, []);

  return (
    <group>
      {/* soil ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow material={soilMat}>
        <circleGeometry args={[40, 64]} />
      </mesh>

      {/* irregular wet stone paving */}
      <instancedMesh
        args={[paving.geom, pavingMat, paving.mats.length]}
        receiveShadow
        castShadow={false}
        ref={(m) => {
          if (!m) return;
          paving.mats.forEach((mat, i) => m.setMatrixAt(i, mat));
          m.instanceMatrix.needsUpdate = true;
        }}
      />

      {/* courtyard inner paved area */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow material={pavingMat}>
        <ringGeometry args={[4.4, 4.7, 48]} />
      </mesh>

      {/* small stones */}
      <instancedMesh
        args={[smallStones.geom, stoneSmallMat, smallStones.mats.length]}
        castShadow={false}
        receiveShadow
        ref={(m) => {
          if (!m) return;
          smallStones.mats.forEach((mat, i) => m.setMatrixAt(i, mat));
          m.instanceMatrix.needsUpdate = true;
        }}
      />

      {/* fallen leaves */}
      <instancedMesh
        args={[leaves.geom, leafMat, leaves.mats.length]}
        ref={(m) => {
          if (!m) return;
          leaves.mats.forEach((mat, i) => m.setMatrixAt(i, mat));
          m.instanceMatrix.needsUpdate = true;
        }}
      />

      {/* petals */}
      <instancedMesh
        args={[petals.geom, petalMat, petals.mats.length]}
        ref={(m) => {
          if (!m) return;
          petals.mats.forEach((mat, i) => m.setMatrixAt(i, mat));
          m.instanceMatrix.needsUpdate = true;
        }}
      />

      {/* moss-covered stones + ferns + banana + ground cover + flowers */}
      <MossStone position={[5.5, 0, -3.5]} />
      <MossStone position={[-5.8, 0, 4.2]} />
      <MossStone position={[-7.2, 0, -5.0]} />
      <MossStone position={[6.8, 0, 4.8]} />
      <Fern position={[4.8, 0, 4.6]} />
      <Fern position={[-4.9, 0, 4.4]} />
      <Fern position={[5.2, 0, -4.8]} />
      <Fern position={[-5.4, 0, -4.2]} />
      <Fern position={[3.2, 0, -3.2]} scale={0.7} />
      <BananaPlant position={[7.4, 0, -3.2]} />
      <BananaPlant position={[-7.6, 0, 3.0]} scale={0.85} />
      <GroundCover />
      <SmallFlowers />

      {/* tiny pots containing tropical plants */}
      <TinyPot position={[3.4, 0.5, 3.4]} />
      <TinyPot position={[-3.4, 0.5, 3.6]} />
      <TinyPot position={[4.6, 0, 1.2]} />

      {/* stone water vessel (kalasha) */}
      <StoneVessel position={[4.4, 0, 4.4]} />

      {/* traditional courtyard lamp */}
      <CourtyardLamp position={[-4.2, 0, 3.8]} brass={brass} stone={stoneDark} />

      {/* small brass oil lamps */}
      <OilLamp position={[3.9, 0.5, -3.0]} brass={brass} />
      <OilLamp position={[-3.9, 0.5, -2.8]} brass={brass} />

      {/* hanging brass bells suspended from chains */}
      <HangingBell position={[-2.0, 2.4, 2.2]} brass={brass} />
      <HangingBell position={[2.0, 2.4, 2.2]} brass={brass} />
      <HangingBell position={[0, 2.5, -1.0]} brass={brass} />

      {/* hanging decorative elements */}
      <mesh position={[0, 2.3, 3.2]} material={wood}>
        <boxGeometry args={[0.04, 0.5, 0.04]} />
      </mesh>
    </group>
  );
}

function MossStone({ position }: { position: [number, number, number] }) {
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.stone, roughness: 0.9 }), []);
  const moss = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.moss, roughness: 0.95 }), []);
  return (
    <group position={position}>
      <mesh castShadow receiveShadow material={stone}>
        <dodecahedronGeometry args={[0.35, 1]} />
      </mesh>
      <mesh position={[0.05, 0.18, 0.05]} material={moss}>
        <sphereGeometry args={[0.18, 8, 6]} />
      </mesh>
    </group>
  );
}

function Fern({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.leafDark, roughness: 0.85, side: THREE.DoubleSide }), []);
  const blades = useMemo(() => Array.from({ length: 9 }, (_, i) => i), []);
  return (
    <group position={position} scale={scale}>
      {blades.map((i) => {
        const a = (i / blades.length) * Math.PI * 2;
        return (
          <mesh key={i} rotation={[0.5, a, 0]} position={[Math.cos(a) * 0.04, 0.05, Math.sin(a) * 0.04]} material={mat}>
            <planeGeometry args={[0.04, 0.22]} />
          </mesh>
        );
      })}
    </group>
  );
}

function BananaPlant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const stem = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a8a4a", roughness: 0.85 }), []);
  const leaf = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.leaf, roughness: 0.85, side: THREE.DoubleSide }), []);
  const leaves = useMemo(() => Array.from({ length: 7 }, (_, i) => i), []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.5, 0]} castShadow material={stem}>
        <cylinderGeometry args={[0.06, 0.1, 1.0, 8]} />
      </mesh>
      {leaves.map((i) => {
        const a = (i / leaves.length) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.05, 0.85 + (i % 3) * 0.08, Math.sin(a) * 0.05]}
            rotation={[0.7, a, 0.2]}
            castShadow
            material={leaf}
          >
            <planeGeometry args={[0.18, 0.7]} />
          </mesh>
        );
      })}
    </group>
  );
}

function GroundCover() {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.leafDark, roughness: 0.9, side: THREE.DoubleSide }), []);
  const items = useMemo(() => {
    const arr: [number, number, number][] = [];
    for (let i = 0; i < 60; i++) {
      const a = hash(i * 3.7) * Math.PI * 2;
      const r = 4.5 + hash(i * 5.9) * 8;
      arr.push([Math.cos(a) * r, 0.02, Math.sin(a) * r]);
    }
    return arr;
  }, []);
  return (
    <group>
      {items.map((p, i) => (
        <mesh key={i} position={p} rotation={[-Math.PI / 2 + 0.2, 0, hash(i) * 6]} material={mat}>
          <planeGeometry args={[0.1, 0.1]} />
        </mesh>
      ))}
    </group>
  );
}

function SmallFlowers() {
  const petal = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.petal, roughness: 0.8 }), []);
  const yellow = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.flowerYellow, roughness: 0.8 }), []);
  const center = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c98a3a", roughness: 0.8 }), []);
  const items = useMemo(() => {
    const arr: { p: [number, number, number]; c: THREE.Material }[] = [];
    for (let i = 0; i < 24; i++) {
      const a = hash(i * 4.3) * Math.PI * 2;
      const r = 4.6 + hash(i * 6.1) * 7;
      arr.push({ p: [Math.cos(a) * r, 0.04, Math.sin(a) * r], c: hash(i * 8.3) > 0.5 ? petal : yellow });
    }
    return arr;
  }, [petal, yellow]);
  return (
    <group>
      {items.map((it, i) => (
        <group key={i} position={it.p}>
          <mesh position={[0, 0.04, 0]} material={center}>
            <sphereGeometry args={[0.02, 6, 5]} />
          </mesh>
          {[0, 1, 2, 3].map((k) => (
            <mesh key={k} position={[Math.cos(k * 1.57) * 0.03, 0.04, Math.sin(k * 1.57) * 0.03]} rotation={[0, k * 1.57, 0.3]} material={it.c}>
              <planeGeometry args={[0.04, 0.05]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function TinyPot({ position }: { position: [number, number, number] }) {
  const pot = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.terracottaDark, roughness: 0.85 }), []);
  const plant = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.leaf, roughness: 0.85, side: THREE.DoubleSide }), []);
  return (
    <group position={position}>
      <mesh position={[0, -0.05, 0]} castShadow material={pot}>
        <cylinderGeometry args={[0.07, 0.05, 0.1, 10]} />
      </mesh>
      <mesh position={[0, 0.02, 0]} material={plant}>
        <sphereGeometry args={[0.07, 8, 6]} />
      </mesh>
    </group>
  );
}

function StoneVessel({ position }: { position: [number, number, number] }) {
  const stone = useMemo(() => stoneMaterial(PALETTE.stoneWet, 0.85), []);
  const kalasha = useMemo(() => {
    const profile: [number, number][] = [
      [0.0, 0.0], [0.06, 0.01], [0.09, 0.05], [0.11, 0.12], [0.105, 0.18], [0.06, 0.23], [0.04, 0.25], [0.05, 0.27], [0.0, 0.28],
    ];
    return lathe(profile, 16);
  }, []);
  return (
    <mesh geometry={kalasha} position={position} castShadow receiveShadow material={stone} />
  );
}

function CourtyardLamp({
  position,
  brass,
  stone,
}: {
  position: [number, number, number];
  brass: THREE.Material;
  stone: THREE.Material;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.05, 0]} castShadow material={stone}>
        <cylinderGeometry args={[0.14, 0.18, 0.1, 12]} />
      </mesh>
      <mesh position={[0, 0.55, 0]} castShadow material={stone}>
        <cylinderGeometry args={[0.04, 0.05, 0.9, 10]} />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow material={stone}>
        <boxGeometry args={[0.22, 0.08, 0.22]} />
      </mesh>
      <mesh position={[0, 1.13, 0]} material={new THREE.MeshBasicMaterial({ color: PALETTE.sanctumGlow })}>
        <sphereGeometry args={[0.05, 10, 8]} />
      </mesh>
      <mesh position={[0, 1.24, 0]} castShadow material={brass}>
        <coneGeometry args={[0.13, 0.1, 4]} />
      </mesh>
      <mesh position={[0, 1.32, 0]} material={brass}>
        <sphereGeometry args={[0.025, 8, 6]} />
      </mesh>
      <pointLight position={[0, 1.1, 0]} color={PALETTE.sanctumGlow} intensity={0.5} distance={3} decay={2} />
    </group>
  );
}

function OilLamp({ position, brass }: { position: [number, number, number]; brass: THREE.Material }) {
  return (
    <group position={position}>
      <mesh castShadow material={brass}>
        <cylinderGeometry args={[0.06, 0.08, 0.03, 12]} />
      </mesh>
      <mesh position={[0, 0.03, 0]} material={brass}>
        <cylinderGeometry args={[0.015, 0.02, 0.06, 8]} />
      </mesh>
      <mesh position={[0, 0.07, 0]} material={new THREE.MeshBasicMaterial({ color: PALETTE.sanctumGlow })}>
        <sphereGeometry args={[0.02, 8, 6]} />
      </mesh>
    </group>
  );
}

function HangingBell({ position, brass }: { position: [number, number, number]; brass: THREE.Material }) {
  const chain = useMemo(() => chainLink(), []);
  const bell = useMemo(() => bellGeometry(1.4), []);
  const links = 5;
  return (
    <group position={position}>
      {/* chain */}
      {Array.from({ length: links }, (_, i) => (
        <mesh key={i} geometry={chain} position={[0, -i * 0.04, 0]} rotation={[0, i % 2 ? Math.PI / 2 : 0, 0]} material={brass} />
      ))}
      {/* bell */}
      <mesh geometry={bell} position={[0, -links * 0.04 - 0.02, 0]} castShadow material={brass} />
      {/* clapper */}
      <mesh position={[0, -links * 0.04 - 0.08, 0]} material={brass}>
        <sphereGeometry args={[0.012, 6, 5]} />
      </mesh>
    </group>
  );
}
