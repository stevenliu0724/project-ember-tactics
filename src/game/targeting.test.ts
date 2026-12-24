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
