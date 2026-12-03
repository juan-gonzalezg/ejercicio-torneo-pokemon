// ============================================================================
// BONUS 3: tabla de ventajas de tipo
// ============================================================================

import type { Pokemon } from './types.ts';

// Subconjunto del chart oficial. Lo que no aparece se asume neutro (1x).
export const TYPE_ADVANTAGE: Record<string, Record<string, number>> = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: {
    grass: 2,
    fire: 0.5,
    water: 0.5,
    ice: 2,
    bug: 2,
    rock: 0.5,
    dragon: 0.5,
    steel: 2,
  },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: {
    water: 2,
    flying: 2,
    grass: 0.5,
    electric: 0.5,
    ground: 0,
    dragon: 0.5,
  },
  grass: {
    water: 2,
    fire: 0.5,
    grass: 0.5,
    poison: 0.5,
    ground: 2,
    flying: 0.5,
    bug: 0.5,
    rock: 2,
    dragon: 0.5,
    steel: 0.5,
  },
  ice: {
    grass: 2,
    fire: 0.5,
    water: 0.5,
    ice: 0.5,
    ground: 2,
    flying: 2,
    dragon: 2,
    steel: 0.5,
  },
  fighting: {
    normal: 2,
    ice: 2,
    rock: 2,
    ghost: 0,
    flying: 0.5,
    psychic: 0.5,
    bug: 0.5,
    steel: 2,
  },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0 },
  ground: {
    fire: 2,
    electric: 2,
    grass: 0.5,
    poison: 2,
    flying: 0,
    bug: 0.5,
    rock: 2,
    steel: 2,
  },
  flying: {
    electric: 0.5,
    grass: 2,
    fighting: 2,
    bug: 2,
    rock: 0.5,
    steel: 0.5,
  },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: {
    fire: 0.5,
    grass: 2,
    fighting: 0.5,
    flying: 0.5,
    psychic: 2,
    ghost: 0.5,
    dark: 2,
    steel: 0.5,
  },
  rock: {
    fire: 2,
    ice: 2,
    fighting: 0.5,
    ground: 0.5,
    flying: 2,
    bug: 2,
    steel: 0.5,
  },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5 },
  steel: {
    fire: 0.5,
    water: 0.5,
    electric: 0.5,
    ice: 2,
    rock: 2,
    steel: 0.5,
  },
  fairy: {
    fire: 0.5,
    fighting: 2,
    poison: 0.5,
    dragon: 2,
    dark: 2,
    steel: 0.5,
  },
};

// Multiplicador atacante vs. defensor. Si el defensor tiene dos tipos, los
// factores se multiplican. Sin tabla, todo es 1x.
export function getTypeMultiplier(
  attacker: Pokemon,
  defender: Pokemon
): number {
  let multiplier = 1;

  for (const attackType of attacker.types) {
    const row = TYPE_ADVANTAGE[attackType];
    if (!row) continue;

    for (const defenseType of defender.types) {
      const factor = row[defenseType];
      if (factor !== undefined) {
        multiplier *= factor;
      }
    }
  }

  return multiplier;
}
