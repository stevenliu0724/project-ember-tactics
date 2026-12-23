export type TerrainKind = 'plain' | 'forest' | 'water';
export type WeaponEffect = 0 | 2 | 3 | 4;

export interface Combatant {
  name: string;
  hp: number;
  maxHp: number;
  ap: number;
  dp: number;
  hit: number;
  evasion: number;
  critClass: number;
  weaponEffect?: WeaponEffect;
  weaponParameter?: number;
}

export interface TerrainDefense {
  attackPercent: number;
  defensePercent: number;
}

export interface StrikeResult {
  hit: boolean;
  critical: boolean;
  damage: number;
  statusProc: boolean;
  statusDuration: number;
}

export interface ExchangeResult {
  strikes: StrikeResult[];
  defeated: boolean;
}

const CLASS_CRIT = [5, 3, 3, 5, 3, 3, 0, 18, 5, 3, 3, 12, 3, 3, 12, 10, 6, 3, 3, 7, 3, 3, 30, 18];

function rollPercent(random: () => number): number {
  return Math.floor(random() * 100);
}

/** Reproduces the reference game's integer-style physical damage sequence as closely as current prototype data allows. */
export function resolvePhysicalExchange(
  attacker: Combatant,
  defender: Combatant,
  attackerTerrain: TerrainDefense,
  defenderTerrain: TerrainDefense,
  random: () => number = Math.random
): ExchangeResult {
  const strikes: StrikeResult[] = [];
  const effect = attacker.weaponEffect ?? 0;
  const parameter = attacker.weaponParameter ?? 0;
  // The original calculates each unit's terrain modifier from its own tile.
  // Do not reuse the defender's tile for the attacker's AP modifier.
  const attackerAp = Math.floor(attacker.ap * attackerTerrain.attackPercent / 100);
  const defenderDp = Math.floor(defender.dp * defenderTerrain.defensePercent / 100);

  // The original first rolls the 3% double-strike chance on every exchange,
  // even when weapon effect 3 can grant a separate extra strike.
  let strikeBudget = 1 + (rollPercent(random) < 3 ? 1 : 0);
  let weaponExtraUsed = false;

  while (strikeBudget > 0) {
    strikeBudget--;
    let statusProc = false;
    let statusDuration = 0;
    const critBonus = effect === 4 ? parameter : 0;

    // Weapon effect checks happen before hit; status can proc on a miss.
    if (effect === 2 && rollPercent(random) < parameter) {
      statusProc = true;
      statusDuration = Math.floor(random() * 4) + 2;
    }
    if (effect === 3 && !weaponExtraUsed) {
      weaponExtraUsed = true;
      strikeBudget++;
    }

    const hit = rollPercent(random) < attacker.hit - defender.evasion;
    if (!hit) {
      strikes.push({ hit: false, critical: false, damage: 0, statusProc, statusDuration });
      continue;
    }

    const critChance = Math.max(0, (CLASS_CRIT[attacker.critClass] ?? 0) + critBonus);
    const critical = rollPercent(random) < critChance;
    const effectiveDp = critical ? Math.floor(defenderDp / 2) : defenderDp;
    const base = Math.max(0, Math.floor(9 * (attackerAp - effectiveDp) / 10));
    const randomSpan = Math.floor(base / 9);
    const damage = base + (randomSpan > 0 ? Math.floor(random() * randomSpan) : 0);
    defender.hp = Math.max(0, defender.hp - damage);
    strikes.push({ hit: true, critical, damage, statusProc, statusDuration });
    if (defender.hp <= 0) break;
  }

  return { strikes, defeated: defender.hp <= 0 };
}

export function canCounterattack(
  defender: Combatant,
  attacker: Combatant,
  distance: number,
  defenderTransientStatus: boolean,
  weaponReach: number
): boolean {
  return defender.hp > 0 && attacker.hp > 0 && distance === 1 && weaponReach === 1 &&
    !defenderTransientStatus;
}

export function formatStrike(attackerName: string, defenderName: string, result: StrikeResult): string {
  if (!result.hit) return `${attackerName} misses ${defenderName}.`;
  const critical = result.critical ? ' Critical hit!' : '';
  const status = result.statusProc ? ` Weapon effect activates (${result.statusDuration} turns).` : '';
  return `${attackerName} hits ${defenderName} for ${result.damage} damage.${critical}${status}`;
}
