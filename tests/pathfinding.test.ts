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

  it("does not cross a complete wall of blocked tiles", () => {
    const tiles = findReachableTiles(5, 3, { x: 0, y: 1 }, 4, x => x !== 1);
    expect(isReachableTile(tiles, { x: 2, y: 1 })).toBe(false);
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

describe("shortest tactical routes", () => {
  it("routes around blocked cells and returns the first step", async () => {
    const { findShortestPath } = await import("../src/game/pathfinding");
    const path=findShortestPath(5,3,{x:0,y:1},p=>p.x===4&&p.y===1,(x,y)=>!(x===1&&y===1));
    expect(path?.[0]).toEqual({x:0,y:0});
    expect(path?.at(-1)).toEqual({x:4,y:1});
    expect(path).toHaveLength(6);
  });
  it("returns null when every route is blocked", async () => {
    const { findShortestPath } = await import("../src/game/pathfinding");
    expect(findShortestPath(3,3,{x:0,y:1},p=>p.x===2&&p.y===1,x=>x!==1)).toBeNull();
  });
});
