import { isReachableTile, type GridPoint, type ReachableTile } from './pathfinding';

export interface MovableUnitState extends GridPoint {
  team: 'ally' | 'enemy';
  hp: number;
  moved?: boolean;
}

/** Revalidate a requested move at the interaction boundary. */
export function isValidMovementDestination(
  unit: MovableUnitState,
  destination: GridPoint,
  reachable: ReachableTile[],
  occupied: GridPoint[]
): boolean {
  if (unit.team !== 'ally' || unit.hp <= 0 || unit.moved) return false;
  if (occupied.some(point => point.x === destination.x && point.y === destination.y)) return false;
  return isReachableTile(reachable, destination);
}
