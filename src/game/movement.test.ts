import { describe, expect, it } from 'vitest';
import { isValidMovementDestination } from './movement';
import type { ReachableTile } from './pathfinding';

const unit = { team: 'ally' as const, hp: 20, x: 1, y: 1 };
const reachable: ReachableTile[] = [{ x: 2, y: 1, distance: 1 }, { x: 1, y: 2, distance: 1 }];

describe('tactical movement validation', () => {
  it('allows a living allied unit to move to a reachable open tile', () => {
    expect(isValidMovementDestination(unit, { x: 2, y: 1 }, reachable, [])).toBe(true);
  });

  it('rejects defeated, enemy, and already-moved units', () => {
    expect(isValidMovementDestination({ ...unit, hp: 0 }, { x: 2, y: 1 }, reachable, [])).toBe(false);
    expect(isValidMovementDestination({ ...unit, team: 'enemy' }, { x: 2, y: 1 }, reachable, [])).toBe(false);
    expect(isValidMovementDestination({ ...unit, moved: true }, { x: 2, y: 1 }, reachable, [])).toBe(false);
  });

  it('rejects occupied and out-of-range destinations', () => {
    expect(isValidMovementDestination(unit, { x: 2, y: 1 }, reachable, [{ x: 2, y: 1 }])).toBe(false);
    expect(isValidMovementDestination(unit, { x: 3, y: 1 }, reachable, [])).toBe(false);
  });
});
