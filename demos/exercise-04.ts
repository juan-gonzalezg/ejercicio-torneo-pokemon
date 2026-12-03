// ============================================================================
// EJERCICIO 4: carga múltiple resiliente (Promise.allSettled)
// ============================================================================

import {
  fetchMultiplePokemon,
  fetchMultiplePokemonResilient,
} from '../src/pokemon-api.ts';

export async function demoExercise4(): Promise<void> {
  console.log(
    '\n=== EJERCICIO 4: fetchMultiplePokemonResilient (allSettled) ===\n'
  );

  console.log('--- Caso del enunciado: [1, "no-existe-99999", 25] ---');
  try {
    const result = await fetchMultiplePokemonResilient([
      1,
      'no-existe-99999',
      25,
    ]);
    const names = result.map((p) => p.name);
    console.log(`Resultado: [${names.join(', ')}] (longitud ${result.length})`);

    const ok =
      result.length === 2 &&
      names.includes('bulbasaur') &&
      names.includes('pikachu');
    console.log(
      ok ? '✅ Solo los válidos sobrevivieron\n' : '❌ Resultado inesperado\n'
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`⚠️ No se pudo ejecutar el caso (${message})\n`);
  }

  console.log('--- Contraste: el mismo lote con Promise.all falla entero ---');
  try {
    await fetchMultiplePokemon([1, 'no-existe-99999', 25]);
    console.log('❌ Debió rechazar');
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`✅ Promise.all rechazó: "${message}"`);
  }
}
