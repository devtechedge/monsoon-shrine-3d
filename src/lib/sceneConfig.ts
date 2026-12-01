// Scene-wide constants: palette, camera presets, hotspots, environment modes.
// No external assets; everything here is consumed by procedural builders.

export type Vec3 = [number, number, number];

// Earthy monsoon palette (sRGB hex).
export const PALETTE = {
  laterite: "#8a4b32",
  lateriteDark: "#6f3a27",
  lateriteLight: "#a0623f",
  stone: "#9a8f7e",
  stoneWet: "#7d7466",
  moss: "#5b6b3a",
  mossDeep: "#3f4d2a",
  timber: "#6b4a2f",
  timberDark: "#4a3320",
  timberWarm: "#8a5a34",
  terracotta: "#b5532f",
  terracottaDark: "#8f3f24",
  terracottaLight: "#c66a3f",
  brass: "#c79a4b",
  brassDark: "#8a6a2f",
  iron: "#4a443c",
  ironDark: "#2f2b26",
  soil: "#4a3b2c",
  leaf: "#3f6b34",
  leafDark: "#2c4d24",
  leafLight: "#5c8a44",
  foliage: "#4a7a3c",
  bark: "#5a4632",
  water: "#3d5a52",
  waterDeep: "#2a4038",
  petal: "#e8c9c0",
  flowerYellow: "#e0b64a",
  sky: "#cdd6d2",
  fog: "#c4cec8",
  sanctumGlow: "#ffb866",
  cream: "#ece4d4",
  ink: "#2a241d",
} as const;

export const TEMPLE = {
  // Footprint (metres in scene units).
  sanctumWidth: 4.4,
  sanctumDepth: 4.0,
  sanctumHeight: 3.2,
  mandapaWidth: 6.4,
  mandapaDepth: 4.2,
  mandapaHeight: 2.6,
  plinthHeight: 0.9,
  plinthWidth: 9.0,
  plinthDepth: 8.0,
  mandapaFrontGap: 0.0, // mandapa sits in front of sanctum
  pillarCount: 8,
} as const;

export type CameraPresetId =
  | "overview"
  | "front-entrance"
  | "temple-side"
  | "roof-detail"
  | "courtyard-pond";

export type CameraPreset = {
  id: CameraPresetId;
  label: string;
  position: Vec3;
  target: Vec3;
};

export const CAMERA_PRESETS: CameraPreset[] = [
  { id: "overview", label: "Overview", position: [11, 9, 13], target: [0, 1.4, 0] },
  { id: "front-entrance", label: "Front entrance", position: [0, 2.4, 9.5], target: [0, 1.6, 1.0] },
  { id: "temple-side", label: "Temple side", position: [10.5, 3.2, 0.5], target: [0, 1.6, 0] },
  { id: "roof-detail", label: "Roof and architectural detail", position: [5.5, 6.5, 5.5], target: [0, 3.2, 0] },
  { id: "courtyard-pond", label: "Courtyard and pond", position: [0, 3.4, -0.5], target: [4.2, 0.3, 3.4] },
];

export const DEFAULT_PRESET: CameraPresetId = "overview";

export type HotspotId =
  | "pillars"
  | "foundation"
  | "roof"
  | "doors"
  | "pond"
  | "banyan";

export type Hotspot = {
  id: HotspotId;
  label: string;
  description: string;
  position: Vec3;
};

export const HOTSPOTS: Hotspot[] = [
  {
    id: "pillars",
    label: "Carved Mandapa Pillars",
    description:
      "Eight turned wooden pillars with fluting, ornamental rings, carved capitals and brackets carry the open hall roof.",
    position: [-2.2, 1.9, 3.0],
  },
  {
    id: "foundation",
    label: "Laterite Stone Foundation",
    description:
      "A raised, stepped plinth of individual laterite blocks with visible joints, worn edges, moss in the seams and a carved entrance threshold.",
    position: [0, 0.95, 5.0],
  },
  {
    id: "roof",
    label: "Terracotta Roof",
    description:
      "Broad sloping hip roofs of individually laid terracotta tiles with colour variation, overhanging eaves, visible rafters and ridge finials.",
    position: [0, 4.3, 3.0],
  },
  {
    id: "doors",
    label: "Ornamental Sanctum Doors",
    description:
      "Carved double wooden doors with recessed panels, stone framing, brass hinges, an intricate handle and a warm glow from the sanctum inside.",
    position: [0, 2.4, 0.9],
  },
  {
    id: "pond",
    label: "Courtyard Water Feature",
    description:
      "A small ornamental stone-edged pond with gentle ripples, subtle reflections, floating leaves and a stone water vessel at the rim.",
    position: [4.4, 0.55, 3.6],
  },
  {
    id: "banyan",
    label: "Ancient Banyan Tree",
    description:
      "A large banyan with a deeply textured trunk, spreading branches, hanging aerial roots and dense clusters of leaves sheltering one side of the courtyard.",
    position: [-6.4, 2.6, -3.4],
  },
];

export type EnvironmentMode = "monsoon-morning" | "golden-hour" | "dusk";

export const ENVIRONMENT_MODES: { id: EnvironmentMode; label: string }[] = [
  { id: "monsoon-morning", label: "Monsoon morning" },
  { id: "golden-hour", label: "Golden hour" },
  { id: "dusk", label: "Dusk" },
];

export type SceneToggles = {
  rain: boolean;
  lanterns: boolean;
  autoRotate: boolean;
};

export const DEFAULT_TOGGLES: SceneToggles = {
  rain: false,
  lanterns: true,
  autoRotate: false,
};

export const SCENE_LABELS = {
  title: "MONSOON SHRINE",
  subtitle: "An imagined architectural sanctuary in the Western Ghats.",
  descriptor: "Post-monsoon · Konkan coast · fictional temple, procedurally modelled",
  infoTitle: "About this exhibition",
  infoBody:
    "Monsoon Shrine is an original, fully procedural architectural diorama. Every stone, tile, beam and leaf is generated in code at runtime; no external 3D assets are used. It is a fictional sanctuary inspired by traditional coastal Western Indian vernacular architecture and is not a reconstruction of any real temple.",
} as const;
