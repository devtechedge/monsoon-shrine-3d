"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import TempleFoundation from "./TempleFoundation";
import Mandapa from "./Mandapa";
import TempleSanctum from "./TempleSanctum";
import TempleRoof from "./TempleRoof";
import BanyanTree from "./BanyanTree";
import Courtyard from "./Courtyard";
import WaterFeature from "./WaterFeature";
import RainParticles from "./RainParticles";
import Lighting from "./Lighting";
import Environment from "./Environment";
import ArchitectureHotspots from "@/components/ui/ArchitectureHotspots";
import {
  CAMERA_PRESETS,
  DEFAULT_PRESET,
  TEMPLE,
  type CameraPreset,
  type CameraPresetId,
  type EnvironmentMode,
} from "@/lib/sceneConfig";

export type TempleSceneProps = {
  preset: CameraPresetId;
  presetNonce: number;
  autoRotate: boolean;
  rain: boolean;
  lanterns: boolean;
  mode: EnvironmentMode;
  reducedMotion: boolean;
  selectedHotspot: string | null;
  onSelectHotspot: (id: string | null) => void;
  onReady?: () => void;
  children?: ReactNode;
};

// The full procedural scene. Canvas + composition + camera + controls.
export default function TempleScene(props: TempleSceneProps) {
  return (
    <Canvas
      className="scene-canvas"
      shadows
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: false }}
      camera={{ position: CAMERA_PRESETS.find((p) => p.id === DEFAULT_PRESET)!.position, fov: 42, near: 0.1, far: 200 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.shadowMap.type = THREE.PCFShadowMap;
      }}
    >
      <SceneContents {...props} />
    </Canvas>
  );
}

function SceneContents({
  preset,
  presetNonce,
  autoRotate,
  rain,
  lanterns,
  mode,
  reducedMotion,
  selectedHotspot,
  onSelectHotspot,
  onReady,
}: TempleSceneProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const activePreset = useMemo<CameraPreset>(() => {
    return CAMERA_PRESETS.find((p) => p.id === preset) ?? CAMERA_PRESETS[0];
  }, [preset]);

  return (
    <group>
      <Lighting mode={mode} lanterns={lanterns} />
      <Environment />

      <Courtyard />

      {/* temple group on raised plinth */}
      <group position={[0, TEMPLE.plinthHeight, 0]}>
        <TempleFoundation />

        {/* sanctum behind, offset back */}
        <group position={[0, 0, -1.2]}>
          <TempleSanctum lanterns={lanterns} />
          <TempleRoof
            width={TEMPLE.sanctumWidth}
            depth={TEMPLE.sanctumDepth}
            height={1.5}
            overhang={0.4}
            baseY={TEMPLE.sanctumHeight}
            ridgeInset={0.3}
          />
        </group>

        {/* open pillared mandapa in front */}
        <group position={[0, 0, 1.5]}>
          <Mandapa />
          <TempleRoof
            width={TEMPLE.mandapaWidth}
            depth={TEMPLE.mandapaDepth}
            height={1.25}
            overhang={0.45}
            baseY={TEMPLE.mandapaHeight}
            ridgeInset={0.5}
            finial={false}
          />
        </group>

      </group>

      {/* large banyan tree */}
      <group position={[-6.4, 0, -3.4]}>
        <BanyanTree scale={1.05} />
      </group>
      {/* smaller tropical trees */}
      <SmallTree position={[7.2, 0, -4.6]} />
      <SmallTree position={[-7.8, 0, 4.8]} scale={0.8} />

      {/* ornamental courtyard pond */}
      <WaterFeature position={[4.4, TEMPLE.plinthHeight * 0.5 + 0.05, 3.6]} />

      {/* architectural hotspots (world space) */}
      <ArchitectureHotspots selected={selectedHotspot} onSelect={onSelectHotspot} />

      {rain && <RainParticles count={reducedMotion ? 500 : 1400} />}

      <CameraController
        controlsRef={controlsRef}
        preset={activePreset}
        presetNonce={presetNonce}
        autoRotate={autoRotate && !reducedMotion}
      />

      <ReadyProbe onReady={onReady} />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan
        screenSpacePanning={false}
        minDistance={2.5}
        maxDistance={30}
        maxPolarAngle={Math.PI * 0.49}
        target={[0, 1.4, 0]}
      />
    </group>
  );
}

function CameraController({
  controlsRef,
  preset,
  presetNonce,
  autoRotate,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  preset: CameraPreset;
  presetNonce: number;
  autoRotate: boolean;
}) {
  const { camera } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(...preset.position), [preset.position]);
  const targetLook = useMemo(() => new THREE.Vector3(...preset.target), [preset.target]);
  const animating = useRef(false);

  // trigger animation when preset changes / reset pressed
  useEffect(() => {
    animating.current = true;
  }, [preset.id, presetNonce]);

  useFrame((_, dt) => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.5;

    if (animating.current) {
      const k = 1 - Math.pow(0.001, Math.min(dt, 0.05)); // smooth damping
      camera.position.lerp(targetPos, k);
      controls.target.lerp(targetLook, k);
      controls.update();
      if (camera.position.distanceTo(targetPos) < 0.02 && controls.target.distanceTo(targetLook) < 0.02) {
        animating.current = false;
      }
    }
  });

  return null;
}

function ReadyProbe({ onReady }: { onReady?: () => void }) {
  const fired = useRef(false);
  useFrame(() => {
    if (!fired.current) {
      fired.current = true;
      onReady?.();
    }
  });
  return null;
}

function SmallTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const bark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a4632", roughness: 0.95 }), []);
  const leaf = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a7a3c", roughness: 0.85 }), []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.8, 0]} castShadow material={bark}>
        <cylinderGeometry args={[0.09, 0.14, 1.6, 10]} />
      </mesh>
      <mesh position={[0, 1.8, 0]} castShadow material={leaf}>
        <sphereGeometry args={[0.55, 12, 10]} />
      </mesh>
      <mesh position={[0.25, 2.0, 0.1]} castShadow material={leaf}>
        <sphereGeometry args={[0.35, 10, 8]} />
      </mesh>
      <mesh position={[-0.22, 1.95, -0.1]} castShadow material={leaf}>
        <sphereGeometry args={[0.32, 10, 8]} />
      </mesh>
    </group>
  );
}
