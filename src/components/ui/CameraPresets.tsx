"use client";

import { CAMERA_PRESETS, type CameraPresetId } from "@/lib/sceneConfig";

export default function CameraPresets({
  current,
  onSelect,
}: {
  current: CameraPresetId;
  onSelect: (id: CameraPresetId) => void;
}) {
  return (
    <div className="camera-presets" role="group" aria-label="Camera presets">
      {CAMERA_PRESETS.map((p) => (
        <button
          key={p.id}
          type="button"
          className={`preset-btn ${current === p.id ? "is-active" : ""}`}
          aria-pressed={current === p.id}
          onClick={() => onSelect(p.id)}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
