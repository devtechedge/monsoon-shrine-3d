// Shared material factory. Materials are created once per component via useMemo.
// Procedural textures are applied by callers; this returns PBR base settings.

import * as THREE from "three";
import { PALETTE } from "./sceneConfig";

export function stoneMaterial(color: string = PALETTE.stone, roughness = 0.85): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02 });
}

export function lateriteMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: PALETTE.laterite, roughness: 0.9, metalness: 0.0 });
}

export function timberMaterial(color: string = PALETTE.timber): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.0 });
}

export function terracottaMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: PALETTE.terracotta, roughness: 0.78, metalness: 0.0 });
}

export function brassMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: PALETTE.brass, roughness: 0.35, metalness: 0.85 });
}

export function ironMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: PALETTE.iron, roughness: 0.55, metalness: 0.7 });
}

export function foliageMaterial(color: string = PALETTE.leaf): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.85,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
}

export function soilMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: PALETTE.soil, roughness: 0.95, metalness: 0.0 });
}
