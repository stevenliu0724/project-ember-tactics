import { describe, expect, it } from 'vitest';
import { getBattleOutcome } from './outcome';

describe('battle outcome', () => {
  it('returns null while both sides have living units', () => {
    expect(getBattleOutcome([{ team: 'ally', hp: 1 }, { team: 'enemy', hp: 1 }])).toBeNull();
  });

  it('returns victory when all enemies are defeated', () => {
    expect(getBattleOutcome([{ team: 'ally', hp: 1 }, { team: 'enemy', hp: 0 }])).toBe('victory');
  });

  it('returns defeat when all allies are defeated', () => {
    expect(getBattleOutcome([{ team: 'ally', hp: 0 }, { team: 'enemy', hp: 1 }])).toBe('defeat');
  });

  it('prioritizes defeat if both sides have no living units', () => {
    expect(getBattleOutcome([{ team: 'ally', hp: 0 }, { team: 'enemy', hp: 0 }])).toBe('defeat');
  });
});
