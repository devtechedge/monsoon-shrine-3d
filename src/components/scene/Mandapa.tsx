"use client";

import { useMemo } from "react";
import * as THREE from "three";
import Pillar from "./Pillar";
import { extrudedPanel } from "@/lib/geometry";
import { timberMaterial, stoneMaterial } from "@/lib/materials";
import { PALETTE, TEMPLE } from "@/lib/sceneConfig";

// Open pillared hall in front of the sanctum: 8 carved pillars (4x2), distinct
// bases, connecting beams, ceiling rafters, carved panels, visible depth.
export default function Mandapa() {
  const w = TEMPLE.mandapaWidth;
  const d = TEMPLE.mandapaDepth;
  const h = TEMPLE.mandapaHeight;

  const wood = useMemo(() => timberMaterial(PALETTE.timber), []);
  const woodDark = useMemo(() => timberMaterial(PALETTE.timberDark), []);
  const stone = useMemo(() => stoneMaterial(PALETTE.stoneWet, 0.9), []);
  const panelGeom = useMemo(() => extrudedPanel(0.5, 0.7, 0.04, 0.06), []);

  // 4 columns along x, 2 rows along z (front + back) = 8 pillars.
  const pillarPositions: [number, number][] = useMemo(() => {
    const xs = [-w / 2 + 0.5, -w / 6, w / 6, w / 2 - 0.5];
    const zs = [d / 2 - 0.45, -d / 2 + 0.45];
    const out: [number, number][] = [];
    for (const z of zs) for (const x of xs) out.push([x, z]);
    return out;
  }, [w, d]);

  const rafters = useMemo(() => {
    const count = Math.max(6, Math.floor(w / 0.5));
    return Array.from({ length: count }, (_, i) => -w / 2 + 0.3 + (i * (w - 0.6)) / (count - 1));
  }, [w]);

  return (
    <group>
      {/* mandapa platform */}
      <mesh position={[0, 0.06, 0]} receiveShadow castShadow material={stone}>
        <boxGeometry args={[w + 0.3, 0.12, d + 0.3]} />
      </mesh>

      {/* 8 pillars */}
      {pillarPositions.map(([x, z], i) => (
        <group key={i} position={[x, 0.12, z]}>
          <Pillar height={h - 0.12} radius={0.15} />
        </group>
      ))}

      {/* connecting structural beams */}
      {/* front + back tie beams */}
      <mesh position={[0, h - 0.12, d / 2 - 0.45]} castShadow material={woodDark}>
        <boxGeometry args={[w - 0.6, 0.12, 0.14]} />
      </mesh>
      <mesh position={[0, h - 0.12, -d / 2 + 0.45]} castShadow material={woodDark}>
        <boxGeometry args={[w - 0.6, 0.12, 0.14]} />
      </mesh>
      {/* side beams */}
      {[-w / 2 + 0.5, w / 2 - 0.5].map((x, i) => (
        <mesh key={i} position={[x, h - 0.12, 0]} castShadow material={woodDark}>
          <boxGeometry args={[0.14, 0.12, d - 0.7]} />
        </mesh>
      ))}
      {/* central spine beam */}
      <mesh position={[0, h - 0.06, 0]} castShadow material={wood}>
        <boxGeometry args={[w - 0.4, 0.1, 0.16]} />
      </mesh>

      {/* ceiling rafters (along z) */}
      {rafters.map((x, i) => (
        <mesh key={i} position={[x, h - 0.02, 0]} castShadow material={wood}>
          <boxGeometry args={[0.07, 0.07, d - 0.2]} />
        </mesh>
      ))}
      {/* ceiling boards */}
      <mesh position={[0, h + 0.02, 0]} receiveShadow material={woodDark}>
        <boxGeometry args={[w - 0.3, 0.05, d - 0.2]} />
      </mesh>

      {/* carved decorative panels on inner faces of front pillars */}
      {pillarPositions
        .filter(([, z]) => z > 0)
        .map(([x, z], i) => (
          <mesh
            key={`panel${i}`}
            geometry={panelGeom}
            position={[x, h * 0.45, z - 0.16]}
            material={woodDark}
          />
        ))}

      {/* carved wooden panels on back wall area */}
      <mesh position={[0, h * 0.5, -d / 2 + 0.02]} material={woodDark}>
        <boxGeometry args={[w - 0.8, h * 0.55, 0.04]} />
      </mesh>
    </group>
  );
}
