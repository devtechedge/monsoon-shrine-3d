"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import LoadingScreen, { WebGLFallback } from "@/components/ui/LoadingScreen";
import SceneControls from "@/components/ui/SceneControls";
import {
  DEFAULT_PRESET,
  DEFAULT_TOGGLES,
  SCENE_LABELS,
  type CameraPresetId,
  type EnvironmentMode,
  type SceneToggles,
} from "@/lib/sceneConfig";

// Lazy-load the 3D experience; no layout shift; graceful WebGL fallback.
const TempleScene = dynamic(() => import("@/components/scene/TempleScene"), {
  ssr: false,
  loading: () => <LoadingScreen show />,
});

function supportsWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function Page() {
  const [preset, setPreset] = useState<CameraPresetId>(DEFAULT_PRESET);
  const [presetNonce, setPresetNonce] = useState(0);
  const [toggles, setToggles] = useState<SceneToggles>(DEFAULT_TOGGLES);
  const [mode, setMode] = useState<EnvironmentMode>("monsoon-morning");
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWebgl(supportsWebGL());
    setReducedMotion(prefersReducedMotion());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const goPreset = useCallback((id: CameraPresetId) => {
    setPreset(id);
    setPresetNonce((n) => n + 1);
  }, []);

  const resetView = useCallback(() => {
    setPreset(DEFAULT_PRESET);
    setPresetNonce((n) => n + 1);
  }, []);

  const toggle = useCallback((key: keyof SceneToggles) => {
    setToggles((t) => ({ ...t, [key]: !t[key] }));
  }, []);

  const onReady = useCallback(() => setReady(true), []);

  const hotspot = useMemo(() => selectedHotspot, [selectedHotspot]);

  if (!webgl) return <WebGLFallback />;

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <h1 className="title">{SCENE_LABELS.title}</h1>
          <p className="subtitle">{SCENE_LABELS.subtitle}</p>
        </div>
        <nav className="topnav" aria-label="Primary">
          <button type="button" className="nav-link" onClick={() => setInfoOpen((v) => !v)} aria-expanded={infoOpen}>
            {SCENE_LABELS.infoTitle}
          </button>
          <span className="descriptor">{SCENE_LABELS.descriptor}</span>
        </nav>
      </header>

      <div className="stage">
        <TempleScene
          preset={preset}
          presetNonce={presetNonce}
          autoRotate={toggles.autoRotate}
          rain={toggles.rain}
          lanterns={toggles.lanterns}
          mode={mode}
          reducedMotion={reducedMotion}
          selectedHotspot={hotspot}
          onSelectHotspot={setSelectedHotspot}
          onReady={onReady}
        />
        <LoadingScreen show={!ready} />

        <div className="controls-floating">
          <SceneControls
            preset={preset}
            onPreset={goPreset}
            onReset={resetView}
            toggles={toggles}
            onToggle={toggle}
            mode={mode}
            onMode={setMode}
          />
        </div>

        {infoOpen && (
          <aside className="info-panel" aria-label={SCENE_LABELS.infoTitle}>
            <div className="info-head">
              <h2>{SCENE_LABELS.infoTitle}</h2>
              <button type="button" onClick={() => setInfoOpen(false)} aria-label="Close">
                Close
              </button>
            </div>
            <p>{SCENE_LABELS.infoBody}</p>
          </aside>
        )}
      </div>
    </main>
  );
}
