import { describe, expect, it } from 'vitest';
import {
  areMissionObjectivesComplete,
  ASHEN_FORD_MISSION,
  evaluateMissionObjectives
} from './mission';

describe('mission objectives', () => {
  it('tracks enemy elimination and surviving squad members independently', () => {
    const progress = evaluateMissionObjectives(ASHEN_FORD_MISSION, [
      { team: 'ally', hp: 12 },
      { team: 'ally', hp: 0 },
      { team: 'enemy', hp: 0 },
      { team: 'enemy', hp: 5 }
    ]);

    expect(progress).toEqual([
      { id: 'eliminate-hostiles', current: 1, target: 2, complete: false },
      { id: 'protect-the-squad', current: 1, target: 1, complete: true }
    ]);
    expect(areMissionObjectivesComplete(progress)).toBe(false);
  });

  it('completes the first mission only when every objective is met', () => {
    const progress = evaluateMissionObjectives(ASHEN_FORD_MISSION, [
      { team: 'ally', hp: 1 },
      { team: 'enemy', hp: 0 },
      { team: 'enemy', hp: 0 }
    ]);

    expect(progress.every((objective) => objective.complete)).toBe(true);
    expect(areMissionObjectivesComplete(progress)).toBe(true);
  });

  it('does not treat an empty objective list as a completed mission', () => {
    expect(areMissionObjectivesComplete([])).toBe(false);
  });

  it('supports custom survivor thresholds', () => {
    const mission = {
      ...ASHEN_FORD_MISSION,
      objectives: [{ id: 'protect-two', kind: 'protect-allies' as const, description: 'Keep two allies alive', targetCount: 2 }]
    };
    const progress = evaluateMissionObjectives(mission, [
      { team: 'ally', hp: 4 },
      { team: 'ally', hp: 3 },
      { team: 'ally', hp: 0 }
    ]);

    expect(progress[0]).toMatchObject({ current: 2, target: 2, complete: true });
  });
});
