"use client";

import { Html } from "@react-three/drei";
import { HOTSPOTS } from "@/lib/sceneConfig";

// Architectural hotspots: small labels; selecting reveals a concise description.
export default function ArchitectureHotspots({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <group>
      {HOTSPOTS.map((hs) => {
        const isSelected = selected === hs.id;
        return (
          <group key={hs.id} position={hs.position}>
            {/* marker */}
            <mesh
              renderOrder={11}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(isSelected ? null : hs.id);
              }}
            >
              <sphereGeometry args={[0.07, 12, 10]} />
              <meshBasicMaterial color={isSelected ? "#ffd9a0" : "#fff2dd"} />
            </mesh>
            <mesh renderOrder={11}>
              <sphereGeometry args={[0.11, 12, 10]} />
              <meshBasicMaterial color="#c79a4b" transparent opacity={0.35} />
            </mesh>
            <Html distanceFactor={8} zIndexRange={[100, 0]} style={{ pointerEvents: "auto" }}>
              <div className={`hotspot ${isSelected ? "hotspot-selected" : ""}`}>
                <button
                  type="button"
                  className="hotspot-btn"
                  aria-expanded={isSelected}
                  onClick={() => onSelect(isSelected ? null : hs.id)}
                >
                  <span className="hotspot-dot" aria-hidden="true" />
                  {hs.label}
                </button>
                {isSelected && (
                  <div className="hotspot-card" role="note">
                    <p>{hs.description}</p>
                    <button type="button" className="hotspot-close" onClick={() => onSelect(null)} aria-label="Close">
                      Close
                    </button>
                  </div>
                )}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}
