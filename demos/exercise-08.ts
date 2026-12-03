// ============================================================================
// EJERCICIO 8: PokemonService
// ============================================================================

import { PokemonService } from '../src/service.ts';
import { sampleById } from '../test/fixtures.ts';
import { makePokedexStub, withFetchStub } from '../test/stubs.ts';

export async function demoExercise8(): Promise<void> {
  console.log('\n=== EJERCICIO 8: PokemonService ===\n');

  let fetches = 0;

  await withFetchStub(
    makePokedexStub(sampleById, {
      // Simula latencia: las promesas quedan "en vuelo" y se pueden deduplicar.
      latencyMs: 20,
      onRequest: () => {
        fetches++;
      },
    }),
    async () => {
      const service = new PokemonService();

      // getBatch([1, 25, 1, 4, 25]) → 3 fetches, 2 cache hits.
      await service.getBatch([1, 25, 1, 4, 25]);
      const batchStats = service.getCacheStats();

      console.log(
        `\nFetchings=${batchStats.misses}, Cache hits=${batchStats.hits}, peticiones HTTP=${fetches}`
      );
      console.log(
        batchStats.misses === 3 &&
          batchStats.hits === 2 &&
          fetches === 3
          ? '✅ Deduplicación en vuelo: 3 fetches y 2 hits\n'
          : '❌ Deduplicación incorrecta\n'
      );

      // El alias por nombre se registró al resolver el id 25: debe ser hit
      // sin una nueva petición HTTP.
      const before = fetches;
      const byName = await service.getPokemon('Pikachu');
      console.log(
        `getPokemon('Pikachu') → ${byName.name}; fetches nuevos: ${
          fetches - before
        }`
      );
      console.log(
        fetches === before
          ? '✅ El alias por nombre reutiliza la entrada\n'
          : '❌ Hizo un fetch de más\n'
      );

      // El inválido se omite sin tumbar el lote.
      const valid = await service.getBatchResilient([
        1,
        'no-existe-99999',
        25,
      ]);
      console.log(
        `getBatchResilient → [${valid.map((p) => p.name).join(', ')}]`
      );
      console.log('Stats:', service.getCacheStats());
    }
  );
}
