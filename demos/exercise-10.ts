// ============================================================================
// EJERCICIO 10: Tournament
// ============================================================================

import { BattleSimulator } from '../src/battle.ts';
import type { DemoContext } from '../src/battle-narrator.ts';
import { PokemonService } from '../src/service.ts';
import { Tournament } from '../src/tournament.ts';
import { sampleById } from '../test/fixtures.ts';
import { makePokedexStub, withFetchStub } from '../test/stubs.ts';

export async function demoExercise10(
  context: DemoContext = {}
): Promise<void> {
  console.log('\n=== EJERCICIO 10: Tournament ===\n');

  if (context.narrator) {
    console.log(
      'ℹ️ Narración activa: los cronómetros incluyen la impresión de los turnos (y las pausas de --paso).\n'
    );
  }

  await withFetchStub(
    makePokedexStub(sampleById, { latencyMs: 20 }),
    async () => {
      const service = new PokemonService();
      const simulator = new BattleSimulator();
      const tournament = new Tournament(
        service,
        simulator,
        context.narrator
      );

      console.time('Torneo 1 (con inválido)');
      const champion = await tournament.runTournament([
        1,
        4,
        7,
        25,
        'no-existe-99999',
        6,
      ]);
      console.timeEnd('Torneo 1 (con inválido)');
      console.log(`Campeón: ${champion.name}\n`);

      console.log('--- Segundo torneo (caché caliente) ---');
      console.time('Torneo 2 (caché caliente)');
      await tournament.runTournament([1, 4, 7, 25, 6]);
      console.timeEnd('Torneo 2 (caché caliente)');
      console.log('Stats finales:', service.getCacheStats());

      console.log('\n--- Sin competidores válidos ---');
      try {
        await tournament.runTournament(['no-existe-99999']);
        console.log('❌ Debió lanzar Error');
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.log(`✅ Error esperado: "${message}"`);
      }
    }
  );
}
