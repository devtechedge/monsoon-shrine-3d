"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { stoneMaterial } from "@/lib/materials";
import { PALETTE } from "@/lib/sceneConfig";

// Small ornamental courtyard pond: stone edging, natural-looking water with
// subtle reflections + gentle ripples (custom shader), floating leaves.
const waterVertex = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float ripple = sin(pos.x * 6.0 + uTime * 1.5) * 0.004 + cos(pos.y * 5.0 + uTime * 1.2) * 0.004;
    pos.z += ripple;
    vec4 world = modelMatrix * vec4(pos, 1.0);
    vWorldPos = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const waterFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uDeep;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    // gentle animated micro-normals for sparkle, no external texture
    float n = sin(vUv.x * 40.0 + uTime * 2.0) * sin(vUv.y * 40.0 - uTime * 1.7);
    float sparkle = smoothstep(0.85, 1.0, n) * 0.15;
    // simple fresnel-ish edge brightening
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(viewDir, vec3(0.0, 1.0, 0.0)), 0.0), 2.0);
    vec3 col = mix(uDeep, uColor, 0.5 + 0.2 * sin(uTime * 0.5 + vUv.x * 3.0));
    col += sparkle;
    col = mix(col, vec3(0.75, 0.82, 0.8), fresnel * 0.35);
    gl_FragColor = vec4(col, 0.92);
  }
`;

export default function WaterFeature({ position = [4.4, 0.12, 3.6] as [number, number, number], radius = 1.1 }) {
  const waterRef = useRef<THREE.ShaderMaterial>(null);
  const stone = useMemo(() => stoneMaterial(PALETTE.stoneWet, 0.85), []);
  const stoneDark = useMemo(() => stoneMaterial(PALETTE.stone, 0.9), []);
  const leafMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.leafDark, roughness: 0.8, side: THREE.DoubleSide }), []);

  const waterMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: waterVertex,
      fragmentShader: waterFragment,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(PALETTE.water) },
        uDeep: { value: new THREE.Color(PALETTE.waterDeep) },
      },
      transparent: true,
    });
  }, []);

  useFrame((_, dt) => {
    if (waterRef.current) waterRef.current.uniforms.uTime.value += dt;
  });

  // stone edging blocks
  const edging = useMemo(() => {
    const count = 28;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return { x: Math.cos(a) * (radius + 0.12), z: Math.sin(a) * (radius + 0.12), rot: a };
    });
  }, [radius]);

  return (
    <group position={position}>
      {/* basin */}
      <mesh position={[0, -0.12, 0]} receiveShadow castShadow material={stoneDark}>
        <cylinderGeometry args={[radius + 0.22, radius + 0.28, 0.24, 32]} />
      </mesh>
      {/* inner dark pool floor */}
      <mesh position={[0, -0.12, 0]} material={new THREE.MeshStandardMaterial({ color: "#2a3a34", roughness: 0.9 })}>
        <cylinderGeometry args={[radius - 0.02, radius - 0.02, 0.02, 32]} />
      </mesh>
      {/* stone edging */}
      {edging.map((e, i) => (
        <mesh key={i} position={[e.x, 0.02, e.z]} rotation={[0, -e.rot, 0]} castShadow material={stone}>
          <boxGeometry args={[0.16, 0.1, 0.22]} />
        </mesh>
      ))}
      {/* water surface */}
      <mesh position={[0, 0.0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={waterMat} ref={(m) => {
        if (m) waterRef.current = m.material as THREE.ShaderMaterial;
      }}>
        <circleGeometry args={[radius - 0.05, 48]} />
      </mesh>
      {/* floating leaves */}
      <mesh position={[radius * 0.4, 0.01, radius * 0.3]} rotation={[-Math.PI / 2, 0, 0.6]} material={leafMat}>
        <planeGeometry args={[0.16, 0.16]} />
      </mesh>
      <mesh position={[-radius * 0.3, 0.01, -radius * 0.4]} rotation={[-Math.PI / 2, 0, 2.1]} material={leafMat}>
        <planeGeometry args={[0.13, 0.13]} />
      </mesh>
      <mesh position={[-radius * 0.5, 0.01, radius * 0.2]} rotation={[-Math.PI / 2, 0, 1.1]} material={leafMat}>
        <planeGeometry args={[0.11, 0.11]} />
      </mesh>
    </group>
  );
}
