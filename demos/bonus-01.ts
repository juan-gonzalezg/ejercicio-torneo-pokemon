// ============================================================================
// BONUS 1: fetchWithTimeout
// ============================================================================

import { sleep } from '../src/async.ts';
import { fetchWithTimeout } from '../src/timeout.ts';

export async function demoBonus1(): Promise<void> {
  console.log('\n=== BONUS 1: fetchWithTimeout ===\n');

  const ok = await fetchWithTimeout(
    sleep(20).then(() => 'respuesta rápida'),
    200
  );
  console.log(`✅ Resolvió antes del límite: "${ok}"`);

  const start = performance.now();
  try {
    await fetchWithTimeout(sleep(500).then(() => 'respuesta lenta'), 60);
    console.log('❌ Debió expirar');
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(
      `✅ Expiró en ~${(performance.now() - start).toFixed(
        0
      )}ms: "${message}"`
    );
  }

  console.log(
    'ℹ️  Con fetch real se aborta la conexión, no solo la espera: ' +
      'fetch(url, { signal: AbortSignal.timeout(3000) })\n'
  );
}
