import { describe, expect, it } from "vitest";
import { enumerateNativePhysicalCandidatePairs } from "../src/game/nativeAiPhysicalCandidates";

const scoreInput = {
  actorWord48: 20, actorWord4A: 8, targetWord48: 5,
  targetWord4A: 10, targetWord40: 8, targetByte8: 1,
  helper1DEBEResult: 0 as const
};

describe("native physical candidate pair enumeration", () => {
  it("preserves destination order and target record order", () => {
    const pairs = enumerateNativePhysicalCandidatePairs([
      { destination: { x: 1, y: 2 }, targetIndices: [4, 1] },
      { destination: { x: 0, y: 3 }, targetIndices: [2] }
    ], () => scoreInput);
    expect(pairs.map(p => [p.destinationX, p.destinationY, p.targetIndex])).toEqual([
      [1, 2, 4], [1, 2, 1], [0, 3, 2]
    ]);
  });

  it("returns an empty candidate list when no destination has a legal target", () => {
    expect(enumerateNativePhysicalCandidatePairs([
      { destination: { x: 0, y: 0 }, targetIndices: [] }
    ], () => scoreInput)).toEqual([]);
  });

  it("rejects invalid raw byte coordinates and target indices", () => {
    expect(() => enumerateNativePhysicalCandidatePairs([
      { destination: { x: 256, y: 0 }, targetIndices: [] }
    ], () => scoreInput)).toThrow();
    expect(() => enumerateNativePhysicalCandidatePairs([
      { destination: { x: 0, y: 0 }, targetIndices: [256] }
    ], () => scoreInput)).toThrow();
  });
});
