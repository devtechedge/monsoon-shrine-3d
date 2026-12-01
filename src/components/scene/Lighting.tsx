"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useThree } from "@react-three/fiber";
import { PALETTE, type EnvironmentMode } from "@/lib/sceneConfig";

type LightingConfig = {
  sunPosition: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambient: number;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  background: string;
  envIntensity: number;
};

const MODES: Record<EnvironmentMode, LightingConfig> = {
  "monsoon-morning": {
    sunPosition: [8, 11, 7],
    sunColor: "#fff2dd",
    sunIntensity: 1.5,
    hemiSky: "#d3dbd5",
    hemiGround: "#6b5a44",
    hemiIntensity: 0.55,
    ambient: 0.28,
    fogColor: "#c4cec8",
    fogNear: 14,
    fogFar: 46,
    background: "#cdd6d2",
    envIntensity: 0.5,
  },
  "golden-hour": {
    sunPosition: [12, 5, 6],
    sunColor: "#ffd9a0",
    sunIntensity: 1.9,
    hemiSky: "#f3e2c4",
    hemiGround: "#6b4a32",
    hemiIntensity: 0.5,
    ambient: 0.24,
    fogColor: "#e6d6bd",
    fogNear: 13,
    fogFar: 44,
    background: "#e9dcc4",
    envIntensity: 0.55,
  },
  dusk: {
    sunPosition: [-9, 4, -6],
    sunColor: "#9fb3c9",
    sunIntensity: 0.6,
    hemiSky: "#4a5a6a",
    hemiGround: "#2a241d",
    hemiIntensity: 0.4,
    ambient: 0.18,
    fogColor: "#6a7480",
    fogNear: 12,
    fogFar: 40,
    background: "#5a6573",
    envIntensity: 0.35,
  },
};

// Carefully positioned directional light + hemisphere + ambient + warm fills,
// procedural image-based lighting (no external HDR), selective shadows,
// atmospheric haze, warm/cool contrast, time-of-day modes.
export default function Lighting({ mode, lanterns }: { mode: EnvironmentMode; lanterns: boolean }) {
  const { gl, scene } = useThree();
  const cfg = MODES[mode];

  const envMap = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    return env;
  }, [gl]);

  // apply environment + background + fog
  useEffect(() => {
    /* eslint-disable react-hooks/immutability */
    scene.environment = envMap;
    scene.environmentIntensity = cfg.envIntensity;
    scene.background = new THREE.Color(cfg.background);
    scene.fog = new THREE.Fog(cfg.fogColor, cfg.fogNear, cfg.fogFar);
    gl.setClearColor(cfg.background, 1);
    /* eslint-enable react-hooks/immutability */
  }, [scene, gl, envMap, cfg.background, cfg.fogColor, cfg.fogNear, cfg.fogFar, cfg.envIntensity]);

  return (
    <group>
      <ambientLight intensity={cfg.ambient} color="#e8e2d6" />
      <hemisphereLight args={[cfg.hemiSky, cfg.hemiGround, cfg.hemiIntensity]} />
      <directionalLight
        position={cfg.sunPosition}
        intensity={cfg.sunIntensity}
        color={cfg.sunColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      {/* warm fill from temple side when lanterns on */}
      <pointLight
        position={[0, 2.2, 2.2]}
        color={PALETTE.sanctumGlow}
        intensity={lanterns ? 1.4 : 0.25}
        distance={7}
        decay={2}
      />
      {/* cool rim to separate temple from background */}
      <directionalLight position={[-6, 4, -8]} intensity={0.25} color="#cfe0ea" />
    </group>
  );
}
