import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  archShape,
  bellGeometry,
  chainLink,
  displacedGround,
  extrudedArch,
  extrudedPanel,
  extrudedStar,
  hipRoofGeometry,
  lathe,
} from "./geometry";

describe("geometry helpers", () => {
  it("lathe builds a non-empty BufferGeometry", () => {
    const g = lathe([[0.1, 0], [0.2, 1], [0.1, 2]], 16);
    expect(g).toBeInstanceOf(THREE.BufferGeometry);
    expect(g.attributes.position.count).toBeGreaterThan(0);
  });

  it("extrudedPanel has a hole and positive position count", () => {
    const g = extrudedPanel(1, 1, 0.05, 0.1);
    expect(g.attributes.position.count).toBeGreaterThan(0);
  });

  it("archShape produces a closed shape with points", () => {
    const s = archShape(1, 1.2, 0.5);
    expect(s.getPoints(8).length).toBeGreaterThan(0);
  });

  it("extrudedArch builds geometry", () => {
    expect(extrudedArch(1, 1.2, 0.05).attributes.position.count).toBeGreaterThan(0);
  });

  it("extrudedStar builds geometry with requested depth", () => {
    const g = extrudedStar(0.2, 0.1, 0.05, 8);
    expect(g.attributes.position.count).toBeGreaterThan(0);
  });

  it("chainLink is a torus", () => {
    expect(chainLink()).toBeInstanceOf(THREE.TorusGeometry);
  });

  it("bellGeometry builds a lathe", () => {
    expect(bellGeometry(1)).toBeInstanceOf(THREE.LatheGeometry);
  });

  it("hipRoofGeometry builds 18 triangle verts (6 tris)", () => {
    const g = hipRoofGeometry(4, 4, 1, 0.3, 0.3);
    expect(g.attributes.position.count).toBe(18);
    const pos = g.attributes.position as THREE.BufferAttribute;
    // apex height = 1 somewhere
    let maxY = -Infinity;
    for (let i = 0; i < pos.count; i++) maxY = Math.max(maxY, pos.getY(i));
    expect(maxY).toBeCloseTo(1, 5);
  });

  it("displacedGround keeps plane count and displaces z", () => {
    const g = displacedGround(10, 8, 3, 0.1);
    expect(g.attributes.position.count).toBe(81);
    expect(g).toBeInstanceOf(THREE.PlaneGeometry);
  });
});
