import { describe, expect, it } from "vitest";
import { findReachableTiles, isReachableTile } from "../src/game/pathfinding";

describe("grid movement range", () => {
  const open = () => true;

  it("finds tiles by shortest four-directional path within movement range", () => {
    const tiles = findReachableTiles(5, 5, { x: 2, y: 2 }, 2, open);
    expect(tiles).toHaveLength(12);
    expect(isReachableTile(tiles, { x: 2, y: 0 })).toBe(true);
    expect(isReachableTile(tiles, { x: 0, y: 0 })).toBe(false);
  });

  it("does not cross water or occupied tiles", () => {
    const tiles = findReachableTiles(5, 3, { x: 0, y: 1 }, 4, (x, y) => !(x === 1 && y === 1));
    expect(isReachableTile(tiles, { x: 2, y: 1 })).toBe(false);
    expect(isReachableTile(tiles, { x: 1, y: 0 })).toBe(true);
  });

  it("allows a route around an obstacle when movement range permits", () => {
    const tiles = findReachableTiles(5, 3, { x: 0, y: 1 }, 4, (x, y) => !(x === 1 && y === 1));
    expect(isReachableTile(tiles, { x: 2, y: 1 })).toBe(true);
  });

  it("excludes the starting tile and validates its inputs", () => {
    const tiles = findReachableTiles(2, 2, { x: 0, y: 0 }, 0, open);
    expect(tiles).toEqual([]);
    expect(() => findReachableTiles(2, 2, { x: 2, y: 0 }, 1, open)).toThrow();
    expect(() => findReachableTiles(2, 2, { x: 0, y: 0 }, -1, open)).toThrow();
  });
});
