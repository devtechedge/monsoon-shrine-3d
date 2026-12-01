import { ImageResponse } from "next/og";

export const size = { width: 1280, height: 640 };
export const contentType = "image/png";
export const alt = "MONSOON SHRINE, an imagined architectural sanctuary in the Western Ghats";

// Procedural OpenGraph image (no external assets). Public text: no em dashes.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(160deg, #2a241d 0%, #4a3f33 55%, #6b5a44 100%)",
          color: "#ece4d4",
          padding: "72px",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 28, letterSpacing: 4, color: "#c79a4b" }}>MONSOON SHRINE</div>
          <div style={{ fontSize: 64, fontWeight: 600, marginTop: 18, lineHeight: 1.1 }}>An imagined architectural sanctuary</div>
          <div style={{ fontSize: 30, marginTop: 14, color: "#d3dbd5" }}>in the Western Ghats</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 24, color: "#d3dbd5" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div>Fully procedural interactive 3D diorama</div>
            <div style={{ marginTop: 8 }}>Post-monsoon Konkan landscape</div>
          </div>
          <div style={{ color: "#c79a4b" }}>Next.js + Three.js</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
