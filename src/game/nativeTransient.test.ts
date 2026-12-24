import { describe, expect, it } from 'vitest';
import { advanceNativeTransientPhase, NATIVE_TRANSIENT_START, POISON_TRANSIENT_OFFSET } from './nativeTransient';

const unit = (overrides: Partial<{ hp: number; maxHp: number; recordByte5: number; recordByte6: number; transients: number[] }> = {}) => ({
  hp: 20, maxHp: 20, recordByte5: 0, recordByte6: 2, transients: [0, 0, 0, 0, 0, 0], ...overrides
});

describe('native transient phases', () => {
  it('applies poison before decrementing the poison duration', () => {
    const transients = [0, 0, 0, 0, 0, 0];
    transients[POISON_TRANSIENT_OFFSET - NATIVE_TRANSIENT_START] = 2;
    const result = advanceNativeTransientPhase([unit({ transients })], 2);
    expect(result.damage).toEqual([{ unitIndex: 0, amount: 2, before: 20, after: 18 }]);
    expect(result.units[0].transients[POISON_TRANSIENT_OFFSET - NATIVE_TRANSIENT_START]).toBe(1);
  });

  it('does not tick units belonging to a different raw selector', () => {
    const result = advanceNativeTransientPhase([unit({ transients: [1, 2, 3, 4, 5, 6] })], 0);
    expect(result.units[0].transients).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('marks zero-HP units inactive globally, even outside the selected phase', () => {
    const result = advanceNativeTransientPhase([unit({ hp: 0, recordByte6: 0 })], 2);
    expect(result.inactiveUnits).toEqual([0]);
    expect(result.units[0].recordByte5).toBe(1);
  });

  it('rejects records that do not contain all six transient bytes', () => {
    expect(() => advanceNativeTransientPhase([unit({ transients: [1, 2] })], 2)).toThrow();
  });
});
