import { describe, expect, it } from "vitest";
import {
  CAMERA_PRESETS,
  DEFAULT_PRESET,
  DEFAULT_TOGGLES,
  ENVIRONMENT_MODES,
  HOTSPOTS,
  PALETTE,
  SCENE_LABELS,
  TEMPLE,
} from "./sceneConfig";

describe("sceneConfig", () => {
  it("has 5 camera presets with valid vectors and unique ids", () => {
    expect(CAMERA_PRESETS).toHaveLength(5);
    const ids = CAMERA_PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(5);
    for (const p of CAMERA_PRESETS) {
      expect(p.position).toHaveLength(3);
      expect(p.target).toHaveLength(3);
      expect(p.label.length).toBeGreaterThan(0);
    }
    expect(CAMERA_PRESETS.map((p) => p.id)).toContain(DEFAULT_PRESET);
    expect(CAMERA_PRESETS.map((p) => p.label)).toEqual(
      expect.arrayContaining(["Overview", "Front entrance", "Temple side", "Roof and architectural detail", "Courtyard and pond"]),
    );
  });

  it("has 6 hotspots with descriptions", () => {
    expect(HOTSPOTS).toHaveLength(6);
    for (const h of HOTSPOTS) {
      expect(h.label.length).toBeGreaterThan(0);
      expect(h.description.length).toBeGreaterThan(10);
      expect(h.position).toHaveLength(3);
    }
    expect(HOTSPOTS.map((h) => h.label)).toEqual(
      expect.arrayContaining([
        "Carved Mandapa Pillars",
        "Laterite Stone Foundation",
        "Terracotta Roof",
        "Ornamental Sanctum Doors",
        "Courtyard Water Feature",
        "Ancient Banyan Tree",
      ]),
    );
  });

  it("has environment modes and defaults", () => {
    expect(ENVIRONMENT_MODES.length).toBeGreaterThanOrEqual(3);
    expect(DEFAULT_TOGGLES).toEqual({ rain: false, lanterns: true, autoRotate: false });
  });

  it("has temple dimensions + earthy palette + labels", () => {
    expect(TEMPLE.pillarCount).toBe(8);
    expect(TEMPLE.sanctumWidth).toBeGreaterThan(0);
    expect(PALETTE.laterite).toMatch(/^#/);
    expect(SCENE_LABELS.title).toBe("MONSOON SHRINE");
    expect(SCENE_LABELS.subtitle).toBe("An imagined architectural sanctuary in the Western Ghats.");
  });
});
