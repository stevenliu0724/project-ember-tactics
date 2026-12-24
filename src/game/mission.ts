export type MissionObjectiveKind = 'eliminate-enemies' | 'protect-allies';

export interface MissionUnitState {
  team: 'ally' | 'enemy';
  hp: number;
}

export interface MissionObjective {
  id: string;
  kind: MissionObjectiveKind;
  description: string;
  targetCount?: number;
}

export interface MissionObjectiveProgress {
  id: string;
  current: number;
  target: number;
  complete: boolean;
}

export interface MissionDefinition {
  id: string;
  title: string;
  briefing: string;
  objectives: MissionObjective[];
}

export const ASHEN_FORD_MISSION: MissionDefinition = {
  id: 'mission-01-ashen-ford',
  title: 'The Ashen Ford',
  briefing: 'Secure the crossing. Defeat all hostile units.',
  objectives: [
    {
      id: 'eliminate-hostiles',
      kind: 'eliminate-enemies',
      description: 'Defeat all hostile units'
    },
    {
      id: 'protect-the-squad',
      kind: 'protect-allies',
      description: 'Keep at least one ally standing',
      targetCount: 1
    }
  ]
};

export function evaluateMissionObjectives(
  mission: MissionDefinition,
  units: MissionUnitState[]
): MissionObjectiveProgress[] {
  const livingEnemies = units.filter((unit) => unit.team === 'enemy' && unit.hp > 0).length;
  const livingAllies = units.filter((unit) => unit.team === 'ally' && unit.hp > 0).length;

  return mission.objectives.map((objective) => {
    if (objective.kind === 'eliminate-enemies') {
      return {
        id: objective.id,
        current: Math.max(0, units.filter((unit) => unit.team === 'enemy').length - livingEnemies),
        target: units.filter((unit) => unit.team === 'enemy').length,
        complete: livingEnemies === 0
      };
    }

    const target = objective.targetCount ?? 1;
    return {
      id: objective.id,
      current: livingAllies,
      target,
      complete: livingAllies >= target
    };
  });
}

export function areMissionObjectivesComplete(progress: MissionObjectiveProgress[]): boolean {
  return progress.length > 0 && progress.every((objective) => objective.complete);
}
