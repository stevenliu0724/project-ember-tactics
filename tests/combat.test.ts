import { describe, expect, it } from 'vitest';
import { advanceWeaponStatus, applyWeaponStatus, describeWeaponStatus } from '../src/game/status';
import { canCounterattack } from '../src/game/combat';

describe('weapon status lifecycle', () => {
  it('applies a duration and reports it', () => {
    const status = applyWeaponStatus(undefined, 3);
    expect(status.remainingActivations).toBe(3);
    expect(describeWeaponStatus(status)).toBe('Weapon status (3 activations)');
  });
  it('keeps the longer duration when refreshed', () => {
    expect(applyWeaponStatus({ remainingActivations: 4 }, 2).remainingActivations).toBe(4);
    expect(applyWeaponStatus({ remainingActivations: 1 }, 3).remainingActivations).toBe(3);
  });
  it('decreases at the affected unit activation and expires at zero', () => {
    expect(advanceWeaponStatus({ remainingActivations: 2 })).toEqual({ remainingActivations: 1 });
    expect(advanceWeaponStatus({ remainingActivations: 1 })).toBeUndefined();
    expect(advanceWeaponStatus(undefined)).toBeUndefined();
  });
  it('normalizes invalid duration values to zero', () => {
    expect(applyWeaponStatus(undefined, -2).remainingActivations).toBe(0);
  });
});

describe('counterattack eligibility', () => {
  const healthy = { hp: 10, maxHp: 10, name: 'unit', ap: 5, dp: 2, hit: 80, evasion: 5, critClass: 0 };
  it('requires both units alive, adjacent range one and no transient block', () => {
    expect(canCounterattack(healthy, healthy, 1, false, 1)).toBe(true);
    expect(canCounterattack(healthy, healthy, 2, false, 1)).toBe(false);
    expect(canCounterattack(healthy, healthy, 1, true, 1)).toBe(false);
    expect(canCounterattack({ ...healthy, hp: 0 }, healthy, 1, false, 1)).toBe(false);
    expect(canCounterattack(healthy, healthy, 1, false, 2)).toBe(false);
  });
});
