import { describe, expect, it } from 'vitest';
import { advancePoisonStatus, applyPoisonStatus, describePoisonStatus } from '../src/game/status';
import { canCounterattack, resolvePhysicalExchange, type Combatant } from '../src/game/combat';

describe('original +0x25 poison transient', () => {
  it('stores duration and identifies the recovered raw offset', () => {
    const status = applyPoisonStatus(undefined, 3);
    expect(status.remainingPhases).toBe(3);
    expect(describePoisonStatus(status)).toContain('+0x25');
  });
  it('deals floor(MaxHP / 10), then decrements duration', () => {
    const tick = advancePoisonStatus({ remainingPhases: 2 }, 30, 99);
    expect(tick.damage).toBe(9);
    expect(tick.hp).toBe(21);
    expect(tick.status?.remainingPhases).toBe(1);
  });
  it('clamps poison damage at zero and expires after final phase', () => {
    const tick = advancePoisonStatus({ remainingPhases: 1 }, 5, 100);
    expect(tick.damage).toBe(5);
    expect(tick.hp).toBe(0);
    expect(tick.status).toBeUndefined();
  });
  it('does nothing when no poison is active', () => {
    expect(advancePoisonStatus(undefined, 30, 100)).toEqual({ status: undefined, hp: 30, damage: 0 });
  });
});

describe('physical exchange RNG order', () => {
  const makeUnit = (overrides: Partial<Combatant> = {}): Combatant => ({
    name: 'unit', hp: 100, maxHp: 100, ap: 10, dp: 2, hit: 100,
    evasion: 0, critClass: 0, ...overrides
  });
  it('checks status proc before hit and can proc on a miss', () => {
    const rolls = [0.5, 0.1, 0.0, 0.99]; // no 3% double; proc; duration 2; miss
    let i = 0;
    const defender = makeUnit();
    const result = resolvePhysicalExchange(makeUnit({ weaponEffect: 2, weaponParameter: 100, hit: 50 }), defender,
      { attackPercent: 100, defensePercent: 100 }, { attackPercent: 100, defensePercent: 100 }, () => rolls[i++] ?? 0.99);
    expect(result.strikes[0].hit).toBe(false);
    expect(result.strikes[0].statusProc).toBe(true);
    expect(result.strikes[0].statusDuration).toBe(2);
  });
  it('always consumes the opening double-strike roll before weapon effect 3', () => {
    const rolls = [0.5, 0.5, 0.99, 0.5, 0.99, 0.5, 0.99];
    let i = 0;
    const result = resolvePhysicalExchange(makeUnit({ weaponEffect: 3 }), makeUnit(),
      { attackPercent: 100, defensePercent: 100 }, { attackPercent: 100, defensePercent: 100 }, () => rolls[i++] ?? 0.99);
    expect(result.strikes).toHaveLength(2);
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


describe('independent terrain modifiers', () => {
  const makeUnit = (overrides: Partial<Combatant> = {}): Combatant => ({
    name: 'unit', hp: 100, maxHp: 100, ap: 20, dp: 10, hit: 100,
    evasion: 0, critClass: 6, ...overrides
  });
  const noDoubleStrike = () => 0.5;

  it('uses the attacker tile for AP and defender tile for DP', () => {
    const defender = makeUnit({ hp: 100, dp: 10 });
    const result = resolvePhysicalExchange(
      makeUnit({ ap: 20 }),
      defender,
      { attackPercent: 50, defensePercent: 100 },
      { attackPercent: 100, defensePercent: 200 },
      noDoubleStrike
    );
    // floor(20 * 50%) = 10 AP; floor(10 * 200%) = 20 DP; damage floors to zero.
    expect(result.strikes[0].damage).toBe(0);
  });

  it('does not let defender terrain change attacker AP', () => {
    const result = resolvePhysicalExchange(
      makeUnit({ ap: 20 }),
      makeUnit({ dp: 0 }),
      { attackPercent: 50, defensePercent: 100 },
      { attackPercent: 100, defensePercent: 100 },
      noDoubleStrike
    );
    expect(result.strikes[0].damage).toBe(9);
  });
});


describe('critical and strike termination rules', () => {
  const makeUnit = (overrides: Partial<Combatant> = {}): Combatant => ({
    name: 'unit', hp: 100, maxHp: 100, ap: 10, dp: 2, hit: 100,
    evasion: 0, critClass: 0, ...overrides
  });

  it('adds weapon effect 4 parameter to the class critical chance', () => {
    const rolls = [0.5, 0.5, 0.10]; // no natural double, hit, critical within 5% + 8%
    let i = 0;
    const result = resolvePhysicalExchange(
      makeUnit({ weaponEffect: 4, weaponParameter: 8 }),
      makeUnit(),
      { attackPercent: 100, defensePercent: 100 },
      { attackPercent: 100, defensePercent: 100 },
      () => rolls[i++] ?? 0.99
    );
    expect(result.strikes[0].critical).toBe(true);
  });

  it('stops the exchange immediately when the first strike defeats the target', () => {
    const rolls = [0.5, 0.5, 0.99, 0.5]; // no natural double, hit, no critical, damage variance
    let i = 0;
    const result = resolvePhysicalExchange(
      makeUnit({ ap: 30, weaponEffect: 3 }),
      makeUnit({ hp: 1, dp: 0 }),
      { attackPercent: 100, defensePercent: 100 },
      { attackPercent: 100, defensePercent: 100 },
      () => rolls[i++] ?? 0.99
    );
    expect(result.defeated).toBe(true);
    expect(result.strikes).toHaveLength(1);
  });
});
