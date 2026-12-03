// ============================================================================
// EJERCICIO 6: getProperty + comparePokemonByStat
// ============================================================================

import {
  Comparator,
  comparePokemonByStat,
  getProperty,
} from '../src/comparator.ts';
import { transformPokemon } from '../src/transform.ts';
import type { PokemonStat } from '../src/types.ts';
import {
  bulbasaurSample,
  charmanderSample,
  pikachuSample,
  squirtleSample,
} from '../test/fixtures.ts';

export async function demoExercise6(): Promise<void> {
  console.log('\n=== EJERCICIO 6: getProperty + comparePokemonByStat ===\n');

  const roster = [
    bulbasaurSample,
    charmanderSample,
    squirtleSample,
    pikachuSample,
  ].map((data) => transformPokemon(data));
  const pikachu = roster[3];

  // getProperty conserva el tipo: 'name' es string y 'speed' es number.
  console.log(`getProperty(pikachu, 'name') = ${getProperty(pikachu, 'name')}`);
  console.log(
    `getProperty(pikachu, 'speed') = ${getProperty(pikachu, 'speed')}`
  );

  // Un comparador por cada estadística, reutilizando comparePokemonByStat.
  for (const stat of ['attack', 'defense', 'speed'] as PokemonStat[]) {
    const cmp = new Comparator(comparePokemonByStat(stat));
    const ranking = cmp
      .sort(roster)
      .reverse()
      .map((p) => `${p.name}(${getProperty(p, stat)})`);
    console.log(`Ranking por ${stat}: ${ranking.join(' > ')}`);
  }

  const attackComparator = new Comparator(
    comparePokemonByStat('attack')
  );
  const strongest = attackComparator.max(roster[0], roster[1]);
  console.log(`\nMayor ataque entre bulbasaur y charmander: ${strongest.name}`);
  console.log('✅ Comparador genérico parametrizado por estadística\n');
}
