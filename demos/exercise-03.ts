// ============================================================================
// EJERCICIO 3: carga múltiple concurrente (Promise.all)
// ============================================================================

import { fetchMultiplePokemon } from '../src/pokemon-api.ts';
import { sampleById } from '../test/fixtures.ts';
import {
  jsonResponse,
  makePokedexStub,
  withFetchStub,
} from '../test/stubs.ts';

export async function demoExercise3(): Promise<void> {
  console.log('\n=== EJERCICIO 3: fetchMultiplePokemon (Promise.all) ===\n');

  // 3.1 Concurrencia offline: 3 tareas con 300/100/200ms.
  // Secuencial tardaría ~600ms; concurrente, cerca de 300ms (la más lenta).
  const delays: Record<string, number> = { '1': 300, '4': 100, '7': 200 };
  const startedAt: Record<string, number> = {};

  await withFetchStub(
    makePokedexStub(sampleById, {
      latencyMs: (id) => delays[id] ?? 0,
      onRequest: (id) => {
        startedAt[id] = Date.now();
      },
    }),
    async () => {
      const t0 = Date.now();
      const result = await fetchMultiplePokemon([1, 4, 7]);
      const elapsed = Date.now() - t0;
      const names = result.map((p) => p.name);

      console.log(`Resultado: [${names.join(', ')}]`);
      console.log(`Tiempo total: ${elapsed}ms (secuencial habría sido ~600ms)`);

      const times = Object.values(startedAt);
      const spread = Math.max(...times) - Math.min(...times);
      console.log(`Inicio de peticiones dentro de ${spread}ms entre sí`);
      console.log(
        elapsed < 500 && spread < 50
          ? '✅ Concurrencia real: salieron juntas y terminó cerca del máximo\n'
          : '⚠️ No se observó concurrencia clara\n'
      );
    }
  );

  // 3.2 Fail-fast: si una falla, Promise.all rechaza todo el lote.
  console.log('--- Fail-fast: un fallo tumba todo el lote ---');

  await withFetchStub(
    makePokedexStub(sampleById, {
      beforeResponse: (id) =>
        id === '4' ? jsonResponse({ error: 'boom' }, 500) : undefined,
    }),
    async () => {
      try {
        await fetchMultiplePokemon([1, 4, 7]);
        console.log('❌ Debió rechazar\n');
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.log(`✅ Promise.all rechazó el lote completo: "${message}"\n`);
      }
    }
  );

  // 3.3 Caso real contra PokeAPI.
  console.log('--- Caso real contra PokeAPI ---');
  try {
    const real = await fetchMultiplePokemon([1, 4, 7]);
    console.log(`✅ [1,4,7] → [${real.map((p) => p.name).join(', ')}]`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`⚠️ No se pudo ejecutar el caso real (${message})`);
  }
}
