"use client";

import {
  ENVIRONMENT_MODES,
  type CameraPresetId,
  type EnvironmentMode,
  type SceneToggles,
} from "@/lib/sceneConfig";
import CameraPresets from "./CameraPresets";

export default function SceneControls({
  preset,
  onPreset,
  onReset,
  toggles,
  onToggle,
  mode,
  onMode,
}: {
  preset: CameraPresetId;
  onPreset: (id: CameraPresetId) => void;
  onReset: () => void;
  toggles: SceneToggles;
  onToggle: (key: keyof SceneToggles) => void;
  mode: EnvironmentMode;
  onMode: (m: EnvironmentMode) => void;
}) {
  return (
    <section className="controls-panel" aria-label="Scene controls">
      <div className="controls-head">
        <h2>Explore</h2>
        <button type="button" className="reset-btn" onClick={onReset} aria-label="Reset view">
          Reset view
        </button>
      </div>

      <div className="controls-group">
        <h3>Camera</h3>
        <CameraPresets current={preset} onSelect={onPreset} />
        <label className="toggle">
          <input type="checkbox" checked={toggles.autoRotate} onChange={() => onToggle("autoRotate")} />
          <span>Slow auto-rotation</span>
        </label>
        <p className="hint">Drag to orbit · scroll to zoom · right-drag to pan</p>
      </div>

      <div className="controls-group">
        <h3>Environment</h3>
        <label className="toggle">
          <input type="checkbox" checked={toggles.rain} onChange={() => onToggle("rain")} />
          <span>Animated rainfall</span>
        </label>
        <label className="toggle">
          <input type="checkbox" checked={toggles.lanterns} onChange={() => onToggle("lanterns")} />
          <span>Temple lantern lighting</span>
        </label>
        <div className="mode-group" role="group" aria-label="Atmospheric lighting">
          <span className="mode-label">Atmospheric lighting</span>
          {ENVIRONMENT_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`mode-btn ${mode === m.id ? "is-active" : ""}`}
              aria-pressed={mode === m.id}
              onClick={() => onMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
