import { describe, expect, it } from 'vitest';
import { findReachableTiles, findShortestPath, isReachableTile } from './pathfinding';

describe('grid movement', () => {
  it('finds only passable tiles within the movement budget', () => {
    const tiles = findReachableTiles(4, 3, { x: 0, y: 1 }, 2, (x, y) => !(x === 1 && y === 1));
    expect(isReachableTile(tiles, { x: 2, y: 1 })).toBe(false);
    expect(isReachableTile(tiles, { x: 0, y: 0 })).toBe(true);
    expect(tiles.every(tile => tile.distance <= 2)).toBe(true);
  });

  it('returns a shortest route around blocked terrain', () => {
    const path = findShortestPath(4, 3, { x: 0, y: 1 }, point => point.x === 3 && point.y === 1,
      (x, y) => !(x === 1 && y === 1));
    expect(path).not.toBeNull();
    expect(path).toHaveLength(5);
    expect(path?.[path.length - 1]).toEqual({ x: 3, y: 1 });
    expect(path?.some(point => point.x === 1 && point.y === 1)).toBe(false);
  });

  it('returns null when no route reaches the goal', () => {
    const path = findShortestPath(3, 3, { x: 0, y: 1 }, point => point.x === 2 && point.y === 1,
      (x, y) => !(x === 1));
    expect(path).toBeNull();
  });
});
