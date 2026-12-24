import { describe, expect, it } from 'vitest';
import { createBattleSave, parseBattleSave } from './save';

const unit = {
  name: 'Sol', team: 'ally' as const, x: 2, y: 3, hp: 20, moved: true, acted: false,
  recordByte5: 0, recordByte6: 2, transients: [0, 0, 1, 0, 0, 0]
};

describe('battle save data', () => {
  it('round-trips a versioned battle snapshot without sharing transient arrays', () => {
    const snapshot = createBattleSave({ units: [unit], modern: false, gameOver: false, log: ['Ready'] });
    const parsed = parseBattleSave(JSON.parse(JSON.stringify(snapshot)), 1);
    expect(parsed).toEqual(snapshot);
    expect(parsed!.units[0].transients).not.toBe(unit.transients);
  });

  it('rejects unsupported versions, roster sizes, and malformed unit records', () => {
    const snapshot = createBattleSave({ units: [unit], modern: true, gameOver: false, log: [] });
    expect(parseBattleSave({ ...snapshot, version: 2 }, 1)).toBeNull();
    expect(parseBattleSave(snapshot, 2)).toBeNull();
    expect(parseBattleSave({ ...snapshot, units: [{ ...unit, transients: [1] }] }, 1)).toBeNull();
  });

  it('rejects out-of-board negative coordinates and invalid HP', () => {
    const snapshot = createBattleSave({ units: [unit], modern: true, gameOver: false, log: [] });
    expect(parseBattleSave({ ...snapshot, units: [{ ...unit, x: -1 }] }, 1)).toBeNull();
    expect(parseBattleSave({ ...snapshot, units: [{ ...unit, hp: -1 }] }, 1)).toBeNull();
  });
});
