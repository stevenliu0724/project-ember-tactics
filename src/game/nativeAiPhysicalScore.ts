/**
 * Evidence-bounded port of the original physical-AI candidate ranking.
 *
 * These are raw-field names from the reference disassembly, not aliases for
 * the prototype's AP/DP/HP fields. Do not adapt Combatant values here until
 * their original record provenance is established.
 */
export interface NativePhysicalScoreInput {
  actorWord48: number;
  actorWord4A: number;
  targetWord48: number;
  targetWord4A: number;
  targetWord40: number;
  targetByte8: number;
  helper1DEBEResult: 0 | 1;
}

export interface NativePhysicalRank {
  priority: number;
  score: number;
}

export interface NativePhysicalCandidate {
  destinationX: number;
  destinationY: number;
  targetIndex: number;
  input: NativePhysicalScoreInput;
}

export interface NativePhysicalSelection {
  candidate: NativePhysicalCandidate;
  rank: NativePhysicalRank;
}

/** Signed integer division matching the native truncation-toward-zero rule. */
function mulThreeHalvesTowardZero(value: number): number {
  return Math.trunc(value * 3 / 2);
}

export function scoreNativePhysicalCandidate(input: NativePhysicalScoreInput): NativePhysicalRank {
  const words = [
    input.actorWord48, input.actorWord4A, input.targetWord48,
    input.targetWord4A, input.targetWord40
  ];
  if (words.some(value => !Number.isInteger(value) || value < 0 || value > 0xffff)) {
    throw new Error('Native physical score word is outside the unsigned 16-bit range');
  }
  if (!Number.isInteger(input.targetByte8) || input.targetByte8 < 0 || input.targetByte8 > 0xff) {
    throw new Error('Native physical target byte +8 is outside the byte range');
  }
  if (input.helper1DEBEResult !== 0 && input.helper1DEBEResult !== 1) {
    throw new Error('Native physical helper result must be 0 or 1');
  }

  let score = input.actorWord48 - input.targetWord4A;
  let priority = score > 2 ? 8 : 0;
  if (score > input.targetWord40) {
    score *= 2;
    priority = 18;
  }
  if (input.helper1DEBEResult === 1) score += input.actorWord4A - input.targetWord48;
  if (input.targetByte8 === 0) score = mulThreeHalvesTowardZero(score);
  return { priority, score };
}

/**
 * Native comparison starts at priority/score 0/0. Strict comparisons mean
 * non-positive priority-zero candidates are ignored and exact ties retain
 * the first candidate in enumeration order.
 */
export function selectNativePhysicalCandidate(
  candidates: NativePhysicalCandidate[]
): NativePhysicalSelection | undefined {
  let best: NativePhysicalSelection | undefined;
  let bestPriority = 0;
  let bestScore = 0;

  for (const candidate of candidates) {
    const rank = scoreNativePhysicalCandidate(candidate.input);
    if (rank.priority > bestPriority || (rank.priority === bestPriority && rank.score > bestScore)) {
      best = { candidate, rank };
      bestPriority = rank.priority;
      bestScore = rank.score;
    }
  }
  return best;
}
