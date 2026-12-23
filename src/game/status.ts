export const POISON_TRANSIENT_OFFSET = 0x25;

export interface PoisonStatus {
  /** Original weapon effect 2 writes this duration to unit offset +0x25. */
  remainingPhases: number;
}

export function applyPoisonStatus(current: PoisonStatus | undefined, duration: number): PoisonStatus {
  const safeDuration = Math.max(0, Math.floor(duration));
  return { remainingPhases: Math.max(current?.remainingPhases ?? 0, safeDuration) };
}

/**
 * Mirrors the recovered +0x25 phase behavior: deal floor(MaxHP / 10),
 * clamp HP at zero, then decrement the transient duration.
 */
export function advancePoisonStatus(
  status: PoisonStatus | undefined,
  hp: number,
  maxHp: number
): { status: PoisonStatus | undefined; hp: number; damage: number } {
  if (!status || status.remainingPhases <= 0) return { status: undefined, hp, damage: 0 };
  const damage = Math.min(Math.max(0, hp), Math.floor(Math.max(0, maxHp) / 10));
  const remainingPhases = status.remainingPhases - 1;
  return {
    status: remainingPhases > 0 ? { remainingPhases } : undefined,
    hp: Math.max(0, hp - damage),
    damage
  };
}

export function describePoisonStatus(status: PoisonStatus | undefined): string {
  return status ? `Poison (+0x25): ${status.remainingPhases} phases left` : 'None';
}
