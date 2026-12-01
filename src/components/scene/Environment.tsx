"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { displacedGround } from "@/lib/geometry";

// Broader landscape: displaced ground far away, gentle background mist,
// a cloudy post-monsoon sky dome (procedural gradient, no external assets).
export default function Environment() {
  const groundGeom = useMemo(() => displacedGround(120, 48, 7, 0.18), []);
  const groundMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a5246", roughness: 0.98 }), []);
  return (
    <group>
      {/* far landscape */}
      <mesh geometry={groundGeom} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow={false} material={groundMat} />
      <SkyDome />
    </group>
  );
}

function SkyDome() {
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color("#aeb9b3") },
        bottomColor: { value: new THREE.Color("#e7e3d8") },
        offset: { value: 18 },
        exponent: { value: 0.6 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPosition;
        void main() {
          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorldPosition = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition + vec3(0.0, offset, 0.0)).y;
          float t = pow(max(h, 0.0), exponent);
          gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
        }
      `,
    });
  }, []);
  return (
    <mesh material={mat} renderOrder={-1}>
      <sphereGeometry args={[90, 32, 16]} />
    </mesh>
  );
}
