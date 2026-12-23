export interface ActiveWeaponStatus {
  /** Remaining affected-unit activations. */
  remainingActivations: number;
}

export function applyWeaponStatus(current: ActiveWeaponStatus | undefined, duration: number): ActiveWeaponStatus {
  const safeDuration = Math.max(0, Math.floor(duration));
  return { remainingActivations: Math.max(current?.remainingActivations ?? 0, safeDuration) };
}

/** Call when this unit's next activation begins. Returns undefined when the effect expires. */
export function advanceWeaponStatus(status: ActiveWeaponStatus | undefined): ActiveWeaponStatus | undefined {
  if (!status) return undefined;
  const remainingActivations = Math.max(0, status.remainingActivations - 1);
  return remainingActivations > 0 ? { remainingActivations } : undefined;
}

export function describeWeaponStatus(status: ActiveWeaponStatus | undefined): string {
  return status ? `Weapon status (${status.remainingActivations} activations)` : 'None';
}
