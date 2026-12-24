import { describe, expect, it } from 'vitest';
import {
  scoreNativePhysicalCandidate,
  selectNativePhysicalCandidate,
  type NativePhysicalCandidate
} from '../src/game/nativeAiPhysicalScore';

const input = (overrides: Partial<NativePhysicalCandidate['input']> = {}): NativePhysicalCandidate['input'] => ({
  actorWord48: 20,
  actorWord4A: 8,
  targetWord48: 5,
  targetWord4A: 10,
  targetWord40: 8,
  targetByte8: 1,
  helper1DEBEResult: 0,
  ...overrides
});

const candidate = (targetIndex: number, scoreInput = input()): NativePhysicalCandidate => ({
  destinationX: 4, destinationY: 3, targetIndex, input: scoreInput
});

describe('native physical AI candidate ranking', () => {
  it('applies the strict threshold, doubles score, and raises priority', () => {
    expect(scoreNativePhysicalCandidate(input())).toEqual({ priority: 18, score: 20 });
  });

  it('adds the helper contribution before applying the target-byte multiplier', () => {
    expect(scoreNativePhysicalCandidate(input({
      actorWord48: 20, actorWord4A: 12, targetWord48: 10,
      targetWord4A: 5, targetWord40: 0, helper1DEBEResult: 1,
      targetByte8: 0
    }))).toEqual({ priority: 18, score: 48 });
  });

  it('uses priority before score and preserves the first exact tie', () => {
    const first = candidate(1, input({ targetWord4A: 10 }));
    const tied = candidate(2, input({ targetWord4A: 10 }));
    const lowerPriorityButHigherRawScore = candidate(3, input({
      actorWord48: 3, actorWord4A: 8, targetWord48: 0,
      targetWord4A: 1, targetWord40: 0, targetByte8: 1
    }));
    const selected = selectNativePhysicalCandidate([first, tied, lowerPriorityButHigherRawScore]);
    expect(selected?.candidate.targetIndex).toBe(1);
  });

  it('does not select priority-zero candidates unless score strictly exceeds zero', () => {
    expect(selectNativePhysicalCandidate([
      candidate(0, input({ actorWord48: 10, targetWord4A: 9, targetWord40: 20 }))
    ])).toBeUndefined();
  });

  it('rejects malformed raw words and bytes', () => {
    expect(() => scoreNativePhysicalCandidate(input({ actorWord48: 65536 }))).toThrow();
    expect(() => scoreNativePhysicalCandidate(input({ targetByte8: 256 }))).toThrow();
  });
});
