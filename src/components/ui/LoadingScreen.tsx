"use client";

// Initial loading indicator + WebGL fallback. No layout shift.
export default function LoadingScreen({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="loading-mark" aria-hidden="true">
        <span className="loading-ring" />
      </div>
      <p className="loading-title">MONSOON SHRINE</p>
      <p className="loading-sub">Preparing the sanctuary…</p>
    </div>
  );
}

export function WebGLFallback() {
  return (
    <div className="webgl-fallback" role="alert">
      <h1>MONSOON SHRINE</h1>
      <p>This experience needs a browser with WebGL2 support.</p>
      <p>Please try a recent version of Chrome, Edge, Firefox or Safari, or enable hardware acceleration.</p>
    </div>
  );
}
