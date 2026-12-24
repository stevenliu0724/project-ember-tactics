export interface TacticalTarget {
  team: 'ally' | 'enemy';
  hp: number;
  x: number;
  y: number;
}

/** Finds the first living enemy in melee range for a living allied unit. */
export function findAdjacentEnemyTarget<T extends TacticalTarget>(
  attacker: TacticalTarget,
  units: T[]
): T | undefined {
  if (attacker.team !== 'ally' || attacker.hp <= 0) return undefined;
  return units.find(unit =>
    unit !== attacker &&
    unit.team === 'enemy' &&
    unit.hp > 0 &&
    Math.abs(unit.x - attacker.x) + Math.abs(unit.y - attacker.y) === 1
  );
}

/** Revalidates a manually chosen target at the point an attack is committed. */
export function isValidMeleeTarget(attacker: TacticalTarget, target: TacticalTarget): boolean {
  return attacker.team === 'ally' &&
    attacker.hp > 0 &&
    target.team === 'enemy' &&
    target.hp > 0 &&
    Math.abs(target.x - attacker.x) + Math.abs(target.y - attacker.y) === 1;
}
