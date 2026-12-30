import { expect, it } from "vitest";
import { treemap } from "../../src/lib/treemap";

it("fills the box, with areas in proportion", () => {
  const values = [8, 5, 3, 1, 1, 1];
  const tiles = treemap(values, (v) => v, 0, 0, 100, 60);
  expect(tiles).toHaveLength(6);
  for (const t of tiles) {
    expect(t.w * t.h).toBeCloseTo((t.item / 19) * 6000, 5);
    expect(t.x).toBeGreaterThanOrEqual(-1e-9);
    expect(t.x + t.w).toBeLessThanOrEqual(100 + 1e-9);
    expect(t.y + t.h).toBeLessThanOrEqual(60 + 1e-9);
  }
});

it("skips empty values", () => {
  expect(treemap([0, 2], (v) => v, 0, 0, 10, 10)).toHaveLength(1);
  expect(treemap([], (v: number) => v, 0, 0, 10, 10)).toEqual([]);
});
