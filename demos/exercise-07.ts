// ============================================================================
// EJERCICIO 7: Cache<K, V>
// ============================================================================

import { Cache } from '../src/cache.ts';

export async function demoExercise7(): Promise<void> {
  console.log('\n=== EJERCICIO 7: Cache<K, V> ===\n');

  const cache = new Cache<string, number>();

  cache.set('bulbasaur', 1);
  cache.set('charmander', 4);
  console.log(`size() = ${cache.size()}`);
  console.log(`has('bulbasaur') = ${cache.has('bulbasaur')} (no altera métricas)`);

  console.log(`get('bulbasaur')  = ${cache.get('bulbasaur')}  → hit`);
  console.log(`get('missing')    = ${cache.get('missing')}  → miss`);
  console.log(`get('charmander') = ${cache.get('charmander')}  → hit`);
  console.log('Stats:', cache.getStats());

  const stats = cache.getStats();
  const hitRateOk =
    stats.hits === 2 && stats.misses === 1 && stats.hitRate === '66.7%';
  console.log(
    hitRateOk ? '✅ hits/misses/hitRate correctos' : '❌ Métricas incorrectas'
  );

  console.log(`\ndelete('charmander') = ${cache.delete('charmander')}`);
  console.log('Stats tras delete:', cache.getStats());

  cache.clear();
  const afterClear = cache.getStats();
  console.log('Stats tras clear():', afterClear);
  console.log(
    afterClear.hits === 0 && afterClear.misses === 0 && afterClear.size === 0
      ? '✅ clear() vació el Map y reinició hits/misses\n'
      : '❌ clear() no reinició correctamente\n'
  );
}
