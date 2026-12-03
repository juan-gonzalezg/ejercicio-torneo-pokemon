// ============================================================================
// PARTE 5: experimentos medidos
// ============================================================================

import { BattleSimulator } from '../src/battle.ts';
import type { DemoContext } from '../src/battle-narrator.ts';
import {
  fetchMultiplePokemon,
  fetchPokemon,
} from '../src/pokemon-api.ts';
import { PokemonService } from '../src/service.ts';
import { Tournament } from '../src/tournament.ts';
import { sampleById } from '../test/fixtures.ts';
import { makePokedexStub, withFetchStub } from '../test/stubs.ts';

export async function demoPart5(
  context: DemoContext = {}
): Promise<void> {
  console.log('\n=== PARTE 5: EXPERIMENTOS MEDIDOS ===\n');

  if (context.narrator) {
    console.log(
      'ℹ️ Narración activa: los cronómetros incluyen la impresión de los turnos (y las pausas de --paso).\n'
    );
  }

  // Latencia FIJA para que las comparaciones sean reproducibles y no dependan
  // de la conexión con PokeAPI.
  const LATENCY_MS = 50;

  await withFetchStub(
    makePokedexStub(sampleById, { latencyMs: LATENCY_MS }),
    async () => {
      // EXPERIMENTO 1: secuencial vs. concurrente.
      console.log('=== EXPERIMENTO 1: SECUENCIAL VS. CONCURRENTE ===');
      const sampleIds = [1, 4, 7, 25];

      const seqStart = performance.now();
      console.time('Carga secuencial');
      for (const id of sampleIds) {
        await fetchPokemon(id);
      }
      console.timeEnd('Carga secuencial');
      const seqMs = performance.now() - seqStart;

      const concStart = performance.now();
      console.time('Carga concurrente');
      await fetchMultiplePokemon(sampleIds);
      console.timeEnd('Carga concurrente');
      const concMs = performance.now() - concStart;

      console.log(
        `→ Secuencial ${seqMs.toFixed(0)}ms vs. concurrente ${concMs.toFixed(
          0
        )}ms` + ` (~${(seqMs / concMs).toFixed(1)}x más rápida)\n`
      );

      // EXPERIMENTO 2: deduplicación y caché.
      console.log('=== EXPERIMENTO 2: DEDUPLICACIÓN Y CACHÉ ===');
      const service = new PokemonService();
      await service.getBatch([1, 25, 1, 4, 25]);
      await service.getPokemon('Pikachu');
      console.log(
        'Estadísticas tras Experimento 2:',
        service.getCacheStats(),
        '\n'
      );

      // EXPERIMENTO 3: torneo con caché fría/parcial.
      console.log('=== EXPERIMENTO 3: TORNEO 1 (CACHÉ FRÍA/PARCIAL) ===');
      const simulator = new BattleSimulator();
      const tournament = new Tournament(
        service,
        simulator,
        context.narrator
      );
      const withInvalid: (string | number)[] = [
        1,
        4,
        7,
        25,
        'no-existe-99999',
        6,
        9,
        94,
        130,
      ];

      console.time('Torneo 1 (caché fría/parcial)');
      const champion1 = await tournament.runTournament(withInvalid);
      console.timeEnd('Torneo 1 (caché fría/parcial)');
      console.log('📊 Campeón:', champion1);
      console.log(
        'Estadísticas de caché tras Torneo 1:',
        service.getCacheStats(),
        '\n'
      );

      // EXPERIMENTO 4: torneo con caché caliente.
      console.log('=== EXPERIMENTO 4: TORNEO 2 (CACHÉ CALIENTE) ===');
      const validIds: (string | number)[] = [1, 4, 7, 25, 6, 9, 94, 130];

      console.time('Torneo 2 (caché caliente)');
      const champion2 = await tournament.runTournament(validIds);
      console.timeEnd('Torneo 2 (caché caliente)');
      console.log('📊 Campeón:', champion2);
      console.log('Estadísticas finales de caché:', service.getCacheStats());
    }
  );
}
