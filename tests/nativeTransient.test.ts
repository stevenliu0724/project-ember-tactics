import { describe, expect, it } from 'vitest';
import { advanceNativeTransientPhase, type NativeTransientUnitState } from '../src/game/nativeTransient';

const unit = (overrides: Partial<NativeTransientUnitState> = {}): NativeTransientUnitState => ({
  hp: 50, maxHp: 100, recordByte5: 0, recordByte6: 2,
  transients: [1, 0, 2, 2, 0, 1], ...overrides
});

describe('native transient phase selector', () => {
  it('applies +0x25 damage before decrementing every transient byte', () => {
    const result = advanceNativeTransientPhase([unit()], 2);
    expect(result.damage).toEqual([{ unitIndex: 0, amount: 10, before: 50, after: 40 }]);
    expect(result.units[0].transients).toEqual([0, 0, 1, 1, 0, 0]);
    expect(result.expired).toEqual([
      { unitIndex: 0, offset: 0x22 },
      { unitIndex: 0, offset: 0x27 }
    ]);
  });

  it('does not tick another selector and marks zero-HP records inactive', () => {
    const result = advanceNativeTransientPhase([
      unit({ hp: 0, transients: [2, 0, 0, 0, 0, 0] }),
      unit({ recordByte6: 1, transients: [2, 0, 0, 0, 0, 0] })
    ], 2);
    expect(result.units[0].recordByte5).toBe(1);
    expect(result.units[0].transients[0]).toBe(2);
    expect(result.units[1].transients[0]).toBe(2);
    expect(result.inactiveUnits).toEqual([0]);
  });

  it('marks poison deaths inactive before the countdown pass', () => {
    const result = advanceNativeTransientPhase([
      unit({ hp: 5, transients: [2, 0, 0, 1, 0, 0] })
    ], 2);
    expect(result.units[0].hp).toBe(0);
    expect(result.units[0].recordByte5).toBe(1);
    expect(result.units[0].transients[0]).toBe(2);
    expect(result.units[0].transients[3]).toBe(1);
  });
});
