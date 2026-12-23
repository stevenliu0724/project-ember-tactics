export const NATIVE_TRANSIENT_START = 0x22;
export const NATIVE_TRANSIENT_COUNT = 6;
export const POISON_TRANSIENT_OFFSET = 0x25;
const POISON_INDEX = POISON_TRANSIENT_OFFSET - NATIVE_TRANSIENT_START;

export interface NativeTransientUnitState {
  hp: number;
  maxHp: number;
  recordByte5: number;
  recordByte6: number;
  transients: number[];
}

export interface NativeTransientPhaseResult {
  units: NativeTransientUnitState[];
  damage: Array<{ unitIndex: number; amount: number; before: number; after: number }>;
  inactiveUnits: number[];
  expired: Array<{ unitIndex: number; offset: number }>;
}

/**
 * Reproduces the recovered sub_1A866(selector) mutation order:
 * +0x25 poison damage, mark every HP-zero unit inactive (record byte +5 = 1),
 * then decrement all six transient bytes for matching active units.
 * The selector is the raw unit record byte +6; it is deliberately not a team name.
 */
export function advanceNativeTransientPhase(
  roster: NativeTransientUnitState[],
  selector: number
): NativeTransientPhaseResult {
  const units = roster.map(unit => ({ ...unit, transients: [...unit.transients] }));
  for (let i = 0; i < units.length; i++) {
    const unit = units[i];
    if (unit.transients.length !== NATIVE_TRANSIENT_COUNT) {
      throw new Error(`Unit ${i} must provide all six transient bytes`);
    }
    if (!Number.isInteger(unit.recordByte5) || !Number.isInteger(unit.recordByte6)) {
      throw new Error(`Unit ${i} is missing raw record selectors`);
    }
  }

  const damage: NativeTransientPhaseResult['damage'] = [];
  const inactiveUnits: number[] = [];
  const expired: NativeTransientPhaseResult['expired'] = [];

  // First native pass: poison HP writer, in roster/record order.
  units.forEach((unit, unitIndex) => {
    if (unit.recordByte6 !== selector || (unit.recordByte5 & 1) !== 0 ||
        unit.transients[POISON_INDEX] === 0) return;
    const amount = Math.floor(Math.max(0, unit.maxHp) / 10);
    const before = unit.hp;
    const after = Math.max(0, before - amount);
    unit.hp = after;
    damage.push({ unitIndex, amount, before, after });
  });

  // Native sub_1DB65 cleanup scans all records, not only this selector.
  units.forEach((unit, unitIndex) => {
    if (unit.hp !== 0) return;
    if ((unit.recordByte5 & 1) === 0) inactiveUnits.push(unitIndex);
    unit.recordByte5 = 1;
  });

  // Final native pass: decrement every nonzero transient on matching active units.
  units.forEach((unit, unitIndex) => {
    if (unit.recordByte6 !== selector || (unit.recordByte5 & 1) !== 0) return;
    unit.transients.forEach((duration, index) => {
      if (duration <= 0) return;
      unit.transients[index] = duration - 1;
      if (unit.transients[index] === 0) {
        expired.push({ unitIndex, offset: NATIVE_TRANSIENT_START + index });
      }
    });
  });

  return { units, damage, inactiveUnits, expired };
}
