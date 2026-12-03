// ============================================================================
// BONUS 1: timeout sin fuga de temporizador
// ============================================================================

const DEFAULT_TIMEOUT_MS = 5000;

// Envuelve una promesa y la corta si tarda más de `timeout` ms.
// El .finally() limpia el temporizador en ambos caminos (éxito o timeout);
// si no, un setTimeout pendiente puede mantener vivo el proceso de Node.
export function fetchWithTimeout<T>(
  promise: Promise<T>,
  timeout: number = DEFAULT_TIMEOUT_MS
): Promise<T> {
  let timerId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<T>((_, reject) => {
    timerId = setTimeout(() => {
      reject(new Error(`Timeout después de ${timeout}ms`));
    }, timeout);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timerId !== undefined) {
      clearTimeout(timerId);
    }
  });
}
