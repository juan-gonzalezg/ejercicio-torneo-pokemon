// ============================================================================
// BONUS 3: retry<T> genérico + ventajas de tipo
// ============================================================================

import { BattleSimulator } from '../src/battle.ts';
import type { DemoContext } from '../src/battle-narrator.ts';
import { TypeAdvantageDamageStrategy } from '../src/damage.ts';
import { PokemonNotFoundError } from '../src/errors.ts';
import { retry } from '../src/retry.ts';
import { transformPokemon } from '../src/transform.ts';
import { bulbasaurSample, charmanderSample } from '../test/fixtures.ts';

export async function demoBonus3(
  context: DemoContext = {}
): Promise<void> {
  console.log('\n=== BONUS 3: retry<T> genérico + ventajas de tipo ===\n');

  // 1) retry<T>: reintenta un fallo transitorio hasta lograrlo.
  let calls = 0;
  const value = await retry(
    async () => {
      calls++;
      if (calls < 3) throw new Error(`fallo simulado ${calls}`);
      return `ok al intento ${calls}`;
    },
    {
      maxAttempts: 3,
      baseDelayMs: 20,
      onRetry: (error, attempt, delay) => {
        const message = error instanceof Error ? error.message : String(error);
        console.warn(`🔁 retry ${attempt}: ${message} en ${delay}ms`);
      },
    }
  );
  console.log(`✅ retry<T> → "${value}"`);

  // 2) shouldRetry: un error definitivo no se reintenta.
  let definitiveCalls = 0;
  try {
    await retry(
      async () => {
        definitiveCalls++;
        throw new PokemonNotFoundError('error definitivo');
      },
      {
        maxAttempts: 5,
        shouldRetry: (error) => !(error instanceof PokemonNotFoundError),
      }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`✅ No reintentó (${definitiveCalls} intento): ${message}\n`);
  }

  // 3) Strategy de daño: el MISMO combate con y sin tabla de tipos.
  const bulbasaur = transformPokemon(bulbasaurSample);
  const charmander = transformPokemon(charmanderSample);
  const base = new BattleSimulator().battle(bulbasaur, charmander);
  const typed = new BattleSimulator(
    new TypeAdvantageDamageStrategy()
  ).battle(bulbasaur, charmander);

  if (context.narrator) {
    console.log('\n--- Sin tipos ---');
    await context.narrator.narrate(base);
  }
  console.log(`Sin tipos: ${base.summary}`);

  if (context.narrator) {
    console.log('\n--- Con tipos ---');
    await context.narrator.narrate(typed);
  }
  console.log(`Con tipos: ${typed.summary}`);
  console.log(
    typed.winner !== base.winner || typed.rounds < base.rounds
      ? '✅ La tabla de tipos cambió el combate (fire 2x contra grass)\n'
      : 'ℹ️ Sin diferencia en este combate\n'
  );
}
