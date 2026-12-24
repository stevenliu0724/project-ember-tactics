export interface BattleSideState {
  team: 'ally' | 'enemy';
  hp: number;
}

export type BattleOutcome = 'victory' | 'defeat' | null;

export function getBattleOutcome(units: BattleSideState[]): BattleOutcome {
  const alliesAlive = units.some((unit) => unit.team === 'ally' && unit.hp > 0);
  const enemiesAlive = units.some((unit) => unit.team === 'enemy' && unit.hp > 0);
  if (!alliesAlive) return 'defeat';
  if (!enemiesAlive) return 'victory';
  return null;
}
