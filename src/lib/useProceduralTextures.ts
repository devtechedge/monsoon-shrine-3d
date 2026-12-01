"use client";

import { useMemo } from "react";
import * as THREE from "three";
import {
  makeLateriteStone,
  makeMoss,
  makePavingStone,
  makeTerracotta,
  makeWeatheredMetal,
  makeWeatheredTimber,
} from "./proceduralTextures";

// Memoized procedural textures (client-only; null during SSR).
export function useProceduralTextures() {
  return useMemo(() => {
    if (typeof document === "undefined") {
      return {
        laterite: null,
        moss: null,
        timber: null,
        terracotta: null,
        metal: null,
        paving: null,
      };
    }
    return {
      laterite: makeLateriteStone(11),
      moss: makeMoss(41),
      timber: makeWeatheredTimber(23),
      terracotta: makeTerracotta(37),
      metal: makeWeatheredMetal(67),
      paving: makePavingStone(71),
    };
  }, []);
}

export type ProceduralTextures = ReturnType<typeof useProceduralTextures>;

export function withMap(mat: THREE.MeshStandardMaterial, map: THREE.Texture | null, repeat = 1): THREE.MeshStandardMaterial {
  if (map) {
    const m = map.clone();
    m.repeat.set(repeat, repeat);
    m.needsUpdate = true;
    mat.map = m;
    mat.needsUpdate = true;
  }
  return mat;
}
