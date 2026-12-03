// ============================================================================
// EJERCICIO 1: transformPokemon
// ============================================================================

import { transformPokemon } from '../src/transform.ts';
import type { PokemonAPIResponse } from '../src/types.ts';
import { bulbasaurSample, expectedBulbasaur } from '../test/fixtures.ts';
import { sameJson } from '../test/stubs.ts';

export async function demoExercise1(): Promise<void> {
  console.log('=== EJERCICIO 1: transformPokemon ===\n');

  const fromFixture = transformPokemon(bulbasaurSample);
  console.log('Fixture (offline):', fromFixture);
  console.log(
    sameJson(fromFixture, expectedBulbasaur)
      ? '✅ Coincide con el caso de prueba esperado\n'
      : '❌ NO coincide con el caso de prueba esperado\n'
  );

  try {
    const response = await fetch('https://pokeapi.co/api/v2/pokemon/1');
    if (!response.ok) throw new Error(`Error HTTP ${response.status}`);

    const data = (await response.json()) as PokemonAPIResponse;
    const fromApi = transformPokemon(data);
    console.log('PokeAPI real:', fromApi);
    console.log(
      sameJson(fromApi, expectedBulbasaur)
        ? '✅ La API real produce el mismo resultado'
        : '⚠️ La API real devolvió algo distinto'
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`⚠️ No se pudo consultar la API real (${message}).`);
  }
}
