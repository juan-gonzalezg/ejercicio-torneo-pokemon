// ============================================================================
// EJERCICIO 2: fetchPokemon con normalización y reintentos
// ============================================================================

import { PokemonNotFoundError } from '../src/errors.ts';
import { fetchPokemon } from '../src/pokemon-api.ts';
import { pikachuSample } from '../test/fixtures.ts';
import {
  jsonResponse,
  makeFetchStub,
  withFetchStub,
} from '../test/stubs.ts';

export async function demoExercise2(): Promise<void> {
  console.log('\n=== EJERCICIO 2: fetchPokemon ===\n');

  // 2.1 Normalización: la URL debe terminar en /pokemon/pikachu.
  let requestedUrl = '';

  await withFetchStub(
    makeFetchStub((url) => {
      requestedUrl = url;
      return jsonResponse(pikachuSample);
    }),
    async () => {
      const normalized = await fetchPokemon('  Pikachu  ');
      console.log(`URL solicitada: ${requestedUrl}`);
      console.log(
        `Resultado: ${normalized.name} (id ${normalized.id}, speed ${normalized.speed})`
      );
      console.log(
        requestedUrl.endsWith('/pokemon/pikachu')
          ? '✅ Identificador normalizado (trim + toLowerCase)\n'
          : '❌ El identificador no se normalizó correctamente\n'
      );
    }
  );

  // 2.2 Fallo transitorio recuperable.
  console.log('--- Fallo transitorio simulado (se recupera al 3er intento) ---');
  let attempts = 0;

  await withFetchStub(
    makeFetchStub(async () => {
      attempts++;
      if (attempts < 3) throw new TypeError('fetch failed (simulado)');
      return jsonResponse(pikachuSample);
    }),
    async () => {
      const recovered = await fetchPokemon('pikachu', 3);
      console.log(
        `✅ Se recuperó en el intento ${attempts}: ${recovered.name} (speed ${recovered.speed})\n`
      );
    }
  );

  // 2.3 Fallo transitorio persistente: agota los reintentos y relanza.
  console.log('--- Fallo transitorio persistente (agota reintentos) ---');
  let failedCalls = 0;

  await withFetchStub(
    makeFetchStub(async () => {
      failedCalls++;
      throw new TypeError('fetch failed (simulado)');
    }),
    async () => {
      try {
        await fetchPokemon('pikachu', 3);
        console.log('❌ Debió relanzar el error\n');
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.log(
          `✅ Error relanzado tras ${failedCalls} intentos: "${message}"\n`
        );
      }
    }
  );

  // 2.4 Casos reales contra PokeAPI.
  console.log('--- Casos reales contra PokeAPI ---');
  try {
    const pikachu = await fetchPokemon('Pikachu');
    console.log(
      `✅ 'Pikachu' → ${pikachu.name} (id ${pikachu.id}, speed ${pikachu.speed})`
    );

    const start = Date.now();
    try {
      await fetchPokemon('no-existe-99999');
      console.log('❌ Debió lanzar PokemonNotFoundError');
    } catch (error) {
      if (error instanceof PokemonNotFoundError) {
        console.log(
          `✅ 'no-existe-99999' → PokemonNotFoundError inmediato (${
            Date.now() - start
          }ms, sin reintentos)`
        );
      } else {
        throw error;
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`⚠️ No se pudieron ejecutar los casos reales (${message})`);
  }
}
