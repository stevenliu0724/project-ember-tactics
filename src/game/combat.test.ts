import { describe, expect, it } from 'vitest';
import { canCounterattack, resolvePhysicalExchange } from './combat';

const terrain = { attackPercent: 100, defensePercent: 100 };
const sequence = (...values: number[]) => {
  let index = 0;
  return () => values[index++] ?? 0;
};

describe('physical combat', () => {
  it('resolves a normal hit with integer damage', () => {
    const attacker = { name: 'Attacker', hp: 20, maxHp: 20, ap: 9, dp: 2, hit: 90, evasion: 0, critClass: 0 };
    const defender = { name: 'Defender', hp: 20, maxHp: 20, ap: 4, dp: 5, hit: 70, evasion: 0, critClass: 0 };
    const result = resolvePhysicalExchange(attacker, defender, terrain, terrain, sequence(0.5, 0, 0.99));
    expect(result.strikes).toHaveLength(1);
    expect(result.strikes[0]).toMatchObject({ hit: true, critical: false, damage: 3 });
    expect(defender.hp).toBe(17);
  });

  it('halves defender defence before calculating critical damage', () => {
    const attacker = { name: 'Attacker', hp: 20, maxHp: 20, ap: 9, dp: 2, hit: 90, evasion: 0, critClass: 7 };
    const defender = { name: 'Defender', hp: 20, maxHp: 20, ap: 4, dp: 5, hit: 70, evasion: 0, critClass: 0 };
    const result = resolvePhysicalExchange(attacker, defender, terrain, terrain, sequence(0.5, 0, 0));
    expect(result.strikes[0]).toMatchObject({ hit: true, critical: true, damage: 6 });
    expect(defender.hp).toBe(14);
  });

  it('can apply a weapon status effect even when the attack misses', () => {
    const attacker = { name: 'Attacker', hp: 20, maxHp: 20, ap: 9, dp: 2, hit: 20, evasion: 0, critClass: 0, weaponEffect: 2 as const, weaponParameter: 30 };
    const defender = { name: 'Defender', hp: 20, maxHp: 20, ap: 4, dp: 5, hit: 70, evasion: 0, critClass: 0 };
    const result = resolvePhysicalExchange(attacker, defender, terrain, terrain, sequence(0.5, 0, 0.5, 0.99));
    expect(result.strikes[0]).toMatchObject({ hit: false, statusProc: true, statusDuration: 4, damage: 0 });
    expect(defender.hp).toBe(20);
  });

  it('allows counters only at adjacent range with a living defender and no blocking status', () => {
    const attacker = { name: 'A', hp: 10, maxHp: 10, ap: 4, dp: 2, hit: 70, evasion: 0, critClass: 0 };
    const defender = { ...attacker, name: 'D' };
    expect(canCounterattack(defender, attacker, 1, false, 1)).toBe(true);
    expect(canCounterattack(defender, attacker, 2, false, 1)).toBe(false);
    expect(canCounterattack(defender, attacker, 1, true, 1)).toBe(false);
    expect(canCounterattack(defender, attacker, 1, false, 2)).toBe(false);
    defender.hp = 0;
    expect(canCounterattack(defender, attacker, 1, false, 1)).toBe(false);
  });
});
