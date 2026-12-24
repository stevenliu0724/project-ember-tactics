export interface TacticalTarget {
  team: 'ally' | 'enemy';
  hp: number;
  x: number;
  y: number;
}

export function tacticalDistance(a: TacticalTarget, b: TacticalTarget): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/** Finds the first living enemy inside the attacker's Manhattan weapon range. */
export function findEnemyTarget<T extends TacticalTarget>(
  attacker: TacticalTarget,
  units: T[],
  weaponReach: number
): T | undefined {
  if (attacker.team !== 'ally' || attacker.hp <= 0 || weaponReach < 1) return undefined;
  return units.find(unit =>
    unit !== attacker &&
    unit.team === 'enemy' &&
    unit.hp > 0 &&
    tacticalDistance(attacker, unit) >= 1 &&
    tacticalDistance(attacker, unit) <= weaponReach
  );
}

/** Revalidates a manually chosen target at the point an attack is committed. */
export function isValidAttackTarget(
  attacker: TacticalTarget,
  target: TacticalTarget,
  weaponReach: number
): boolean {
  const distance = tacticalDistance(attacker, target);
  return attacker.team === 'ally' &&
    attacker.hp > 0 &&
    target.team === 'enemy' &&
    target.hp > 0 &&
    weaponReach >= 1 &&
    distance >= 1 &&
    distance <= weaponReach;
}

/** Backwards-compatible melee helpers for callers that explicitly need adjacency. */
export function findAdjacentEnemyTarget<T extends TacticalTarget>(
  attacker: TacticalTarget,
  units: T[]
): T | undefined {
  return findEnemyTarget(attacker, units, 1);
}

export function isValidMeleeTarget(attacker: TacticalTarget, target: TacticalTarget): boolean {
  return isValidAttackTarget(attacker, target, 1);
}
