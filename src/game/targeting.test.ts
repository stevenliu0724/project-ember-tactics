import { describe, expect, it } from 'vitest';
import { findAdjacentEnemyTarget, isValidMeleeTarget } from './targeting';

const ally = { team: 'ally' as const, hp: 20, x: 2, y: 2 };
const enemy = (x: number, y: number, hp = 10) => ({ team: 'enemy' as const, hp, x, y });

describe('melee target selection', () => {
  it('finds a living enemy exactly one tile away', () => {
    const target = enemy(3, 2);
    expect(findAdjacentEnemyTarget(ally, [enemy(4, 2), target])).toBe(target);
  });

  it('ignores dead and non-adjacent enemies', () => {
    expect(findAdjacentEnemyTarget(ally, [enemy(3, 2, 0), enemy(2, 4)])).toBeUndefined();
  });

  it('rejects an enemy target when the attacker is not allied or is defeated', () => {
    expect(findAdjacentEnemyTarget({ ...ally, team: 'enemy' }, [enemy(3, 2)])).toBeUndefined();
    expect(findAdjacentEnemyTarget({ ...ally, hp: 0 }, [enemy(3, 2)])).toBeUndefined();
  });

  it('revalidates target range and life before committing an attack', () => {
    expect(isValidMeleeTarget(ally, enemy(2, 3))).toBe(true);
    expect(isValidMeleeTarget(ally, enemy(4, 2))).toBe(false);
    expect(isValidMeleeTarget(ally, enemy(2, 3, 0))).toBe(false);
  });
});


describe('weapon-range targeting', () => {
  it('finds a living enemy within Manhattan weapon reach', async () => {
    const { findEnemyTarget } = await import('./targeting');
    const inRange = enemy(4, 2);
    expect(findEnemyTarget(ally, [enemy(5, 2), inRange], 2)).toBe(inRange);
  });

  it('rejects targets beyond reach, at zero distance, or when reach is invalid', async () => {
    const { findEnemyTarget, isValidAttackTarget } = await import('./targeting');
    expect(findEnemyTarget(ally, [enemy(5, 2)], 2)).toBeUndefined();
    expect(findEnemyTarget(ally, [{ ...ally }], 3)).toBeUndefined();
    expect(findEnemyTarget(ally, [enemy(3, 2)], 0)).toBeUndefined();
    expect(isValidAttackTarget(ally, enemy(5, 2), 2)).toBe(false);
    expect(isValidAttackTarget(ally, enemy(4, 2), 2)).toBe(true);
  });

  it('keeps melee targeting limited to one tile', async () => {
    const { isValidAttackTarget } = await import('./targeting');
    expect(isValidAttackTarget(ally, enemy(3, 2), 1)).toBe(true);
    expect(isValidAttackTarget(ally, enemy(4, 2), 1)).toBe(false);
  });
});
