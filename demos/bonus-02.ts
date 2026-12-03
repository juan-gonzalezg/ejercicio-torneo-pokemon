// ============================================================================
// BONUS 2: torneo aleatorio de la primera generación
// ============================================================================

import { sleep } from '../src/async.ts';
import { BattleSimulator } from '../src/battle.ts';
import type { DemoContext } from '../src/battle-narrator.ts';
import { fetchFirstGenerationNames } from '../src/pokemon-api.ts';
import { pickRandom } from '../src/random.ts';
import { PokemonService } from '../src/service.ts';
import { Tournament } from '../src/tournament.ts';
import { syntheticPokemonSample } from '../test/fixtures.ts';
import { jsonResponse, makeFetchStub, withFetchStub } from '../test/stubs.ts';

export async function demoBonus2(
  context: DemoContext = {}
): Promise<void> {
  console.log('\n=== BONUS 2: torneo aleatorio de 1.ª generación ===\n');

  // Pool de ejemplo con ids reales de la 1.ª generación (demo offline).
  const gen1Pool = [
    { name: 'bulbasaur', id: 1 },
    { name: 'ivysaur', id: 2 },
    { name: 'venusaur', id: 3 },
    { name: 'charmander', id: 4 },
    { name: 'charmeleon', id: 5 },
    { name: 'charizard', id: 6 },
    { name: 'squirtle', id: 7 },
    { name: 'wartortle', id: 8 },
    { name: 'blastoise', id: 9 },
    { name: 'pikachu', id: 25 },
    { name: 'raichu', id: 26 },
    { name: 'gengar', id: 94 },
    { name: 'gyarados', id: 130 },
    { name: 'mewtwo', id: 150 },
    { name: 'mew', id: 151 },
  ];

  const stub = makeFetchStub(async (url) => {
    if (url.includes('limit=151')) {
      return jsonResponse({
        results: gen1Pool.map((p) => ({
          name: p.name,
          url: `https://pokeapi.co/api/v2/pokemon/${p.id}`,
        })),
      });
    }

    const name = url.split('/').pop()!;
    const entry = gen1Pool.find((p) => p.name === name);
    if (!entry) return jsonResponse({ error: 'not found' }, 404);

    await sleep(20);
    return jsonResponse(syntheticPokemonSample(entry.id, entry.name));
  });

  await withFetchStub(stub, async () => {
    const names = await fetchFirstGenerationNames();
    const picked = pickRandom(names, 8);

    console.log(
      `Pool: ${names.length} Pokémon; elegidos ${picked.length}: ${picked.join(
        ', '
      )}`
    );
    console.log(
      new Set(picked).size === picked.length
        ? '✅ Sin repetidos (muestreo sin reemplazo)\n'
        : '❌ Hay repetidos\n'
    );

    const service = new PokemonService();
    const tournament = new Tournament(
      service,
      new BattleSimulator(),
      context.narrator
    );
    const champion = await tournament.runTournament(picked);
    console.log(`\n🎉 Campeón aleatorio: ${champion.name}`);
    console.log('Stats de caché:', service.getCacheStats());
  });
}
