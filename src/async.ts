// ============================================================================
// Herramientas asíncronas reutilizables
// ============================================================================

// Promesa que se resuelve después de `ms` milisegundos.
// Se usa para simular latencia y para el backoff de los reintentos.
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Recorre un lote, espera a que TODAS las promesas terminen y devuelve solo
// las que salieron bien. Un fallo no tumba al resto del lote.
//
// Es la misma idea que Promise.allSettled, pero con el mensaje de error
// delegado a quien llama. Así evitamos duplicar el `forEach` en dos lugares.
export async function settleValid<T, K>(
  items: K[],
  load: (item: K) => Promise<T>,
  onError: (item: K, reason: unknown) => void
): Promise<T[]> {
  const results = await Promise.allSettled(items.map((item) => load(item)));
  const valid: T[] = [];

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      valid.push(result.value);
    } else {
      onError(items[index], result.reason);
    }
  });

  return valid;
}
