import type { GridPoint } from "./pathfinding";
import type { NativePhysicalCandidate, NativePhysicalScoreInput } from "./nativeAiPhysicalScore";

export interface NativePhysicalTargetList {
  destination: GridPoint;
  targetIndices: number[];
}

/**
 * Materializes the already-filtered output of the native 0x14818 geometry
 * stage. The caller must supply destinations in native Y-then-X order and
 * each target list in runtime-record order; this function deliberately does
 * not infer geometry, camps, range, or terrain from normalized game units.
 */
export function enumerateNativePhysicalCandidatePairs(
  orderedTargets: NativePhysicalTargetList[],
  resolveScoreInput: (destination: GridPoint, targetIndex: number) => NativePhysicalScoreInput
): NativePhysicalCandidate[] {
  if (typeof resolveScoreInput !== "function") throw new Error("Native score-input resolver is required");
  const candidates: NativePhysicalCandidate[] = [];
  for (const entry of orderedTargets) {
    const { x, y } = entry.destination;
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x > 255 || y < 0 || y > 255) {
      throw new Error("Native destination must contain byte-sized integer coordinates");
    }
    for (const targetIndex of entry.targetIndices) {
      if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex > 255) {
        throw new Error("Native target index must be a byte-sized integer");
      }
      candidates.push({
        destinationX: x,
        destinationY: y,
        targetIndex,
        input: resolveScoreInput(entry.destination, targetIndex)
      });
    }
  }
  return candidates;
}
