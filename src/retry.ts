// ============================================================================
// Reintentos genéricos
// ----------------------------------------------------------------------------
// Esta es la política de reintentos del Ejercicio 2, extraída para que sirva
// con CUALQUIER operación asíncrona (no solo con Pokémon).
// ============================================================================

import { sleep } from './async.ts';

export interface RetryOptions {
  maxAttempts?: number;
  baseDelayMs?: number;
  shouldRetry?: (error: unknown) => boolean;
  onRetry?: (error: unknown, attempt: number, delay: number) => void;
}

const DEFAULT_MAX_ATTEMPTS = 3;
const DEFAULT_BASE_DELAY_MS = 300;

export async function retry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxAttempts = DEFAULT_MAX_ATTEMPTS,
    baseDelayMs = DEFAULT_BASE_DELAY_MS,
    shouldRetry = () => true,
    onRetry,
  } = options;

  // Bucle infinito a propósito: solo se sale con `return` o `throw`.
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (!shouldRetry(error) || attempt >= maxAttempts) {
        throw error;
      }

      // Backoff exponencial: 300ms, 600ms, 1200ms...
      const delay = baseDelayMs * 2 ** (attempt - 1);
      onRetry?.(error, attempt, delay);
      await sleep(delay);
    }
  }
}
