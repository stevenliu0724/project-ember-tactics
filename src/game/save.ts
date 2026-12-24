export interface SavedUnitState {
  name: string;
  team: 'ally' | 'enemy';
  x: number;
  y: number;
  hp: number;
  moved: boolean;
  acted: boolean;
  recordByte5: number;
  recordByte6: number;
  transients: number[];
}

export interface BattleSave {
  version: 1;
  units: SavedUnitState[];
  modern: boolean;
  gameOver: boolean;
  log: string[];
}

const isInteger = (value: unknown): value is number => Number.isInteger(value);

export function parseBattleSave(value: unknown, expectedUnitCount: number): BattleSave | null {
  if (!value || typeof value !== 'object') return null;
  const candidate = value as Partial<BattleSave>;
  if (candidate.version !== 1 || !Array.isArray(candidate.units) || candidate.units.length !== expectedUnitCount) return null;
  if (typeof candidate.modern !== 'boolean' || typeof candidate.gameOver !== 'boolean' || !Array.isArray(candidate.log)) return null;
  if (!candidate.log.every((entry) => typeof entry === 'string')) return null;

  const units: SavedUnitState[] = [];
  for (const raw of candidate.units) {
    if (!raw || typeof raw !== 'object') return null;
    const unit = raw as Partial<SavedUnitState>;
    if (typeof unit.name !== 'string' || (unit.team !== 'ally' && unit.team !== 'enemy')) return null;
    if (![unit.x, unit.y, unit.hp, unit.recordByte5, unit.recordByte6].every(isInteger)) return null;
    if (unit.x! < 0 || unit.y! < 0 || unit.hp! < 0 || unit.hp! > 999) return null;
    if (typeof unit.moved !== 'boolean' || typeof unit.acted !== 'boolean') return null;
    if (!Array.isArray(unit.transients) || unit.transients.length !== 6 || !unit.transients.every((n) => isInteger(n) && n >= 0 && n <= 255)) return null;
    units.push({
      name: unit.name, team: unit.team, x: unit.x!, y: unit.y!, hp: unit.hp!,
      moved: unit.moved, acted: unit.acted, recordByte5: unit.recordByte5!,
      recordByte6: unit.recordByte6!, transients: [...unit.transients]
    });
  }
  return { version: 1, units, modern: candidate.modern, gameOver: candidate.gameOver, log: candidate.log.slice(0, 100) };
}

export function createBattleSave(state: Omit<BattleSave, 'version'>): BattleSave {
  return {
    version: 1,
    units: state.units.map((unit) => ({ ...unit, transients: [...unit.transients] })),
    modern: state.modern,
    gameOver: state.gameOver,
    log: state.log.slice(0, 100)
  };
}
