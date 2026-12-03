// ============================================================================
// EJERCICIO 9: BattleSimulator
// ============================================================================

import { BattleSimulator } from '../src/battle.ts';
import type { DemoContext } from '../src/battle-narrator.ts';
import { transformPokemon } from '../src/transform.ts';
import type { Pokemon } from '../src/types.ts';
import { bulbasaurSample, charizardSample } from '../test/fixtures.ts';

export async function demoExercise9(
  context: DemoContext = {}
): Promise<void> {
  console.log('\n=== EJERCICIO 9: BattleSimulator ===\n');

  const simulator = new BattleSimulator();
  const bulbasaur = transformPokemon(bulbasaurSample);
  const charizard = transformPokemon(charizardSample);

  const result = simulator.battle(bulbasaur, charizard);
  if (context.narrator) {
    await context.narrator.narrate(result);
  }
  console.log(
    context.narrator
      ? `  ✅ ${result.summary}`
      : `Bulbasaur vs Charizard → ${result.summary}`
  );
  console.log(
    `Ganador: ${result.winner.name}, perdedor: ${result.loser.name}`
  );

  const reversed = simulator.battle(charizard, bulbasaur);
  if (context.narrator) {
    await context.narrator.narrate(reversed);
  }
  console.log(
    context.narrator
      ? `  ✅ ${reversed.summary}`
      : `Charizard vs Bulbasaur → ${reversed.summary}`
  );
  console.log(
    result.winner === charizard && reversed.winner === charizard
      ? '✅ Gana el mismo sin importar el orden (decide speed)\n'
      : '❌ El orden cambió el resultado\n'
  );

  // El HP de los objetos originales NO se modifica: se trabaja con copias.
  console.log(
    `HP originales intactos: bulbasaur=${bulbasaur.hp}, charizard=${charizard.hp}`
  );

  // Caso límite: daño mínimo 1 y tope de 50 rondas.
  const tankA: Pokemon = {
    id: 900,
    name: 'tank-a',
    hp: 10000,
    attack: 1,
    defense: 1000,
    speed: 1,
    types: [],
  };
  const tankB: Pokemon = {
    id: 901,
    name: 'tank-b',
    hp: 10000,
    attack: 1,
    defense: 1000,
    speed: 100,
    types: [],
  };

  const capped = simulator.battle(tankA, tankB);
  if (context.narrator) {
    console.log(
      '  (Caso límite de 50 rondas: se muestra solo el resumen para no llenar la salida.)\n'
    );
  }
  console.log(`Tanques → ${capped.summary}`);
  console.log(
    capped.rounds === 50
      ? '✅ Tope de 50 rondas respetado\n'
      : '❌ No respetó el tope\n'
  );
}
