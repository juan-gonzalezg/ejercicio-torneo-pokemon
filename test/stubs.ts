// ============================================================================
// Herramientas de prueba: respuestas falsas y reemplazo temporal de fetch
// ============================================================================

import { sleep } from '../src/async.ts';
import type { PokemonAPIResponse } from '../src/types.ts';

// Fabrica una Response HTTP falsa con JSON.
export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function lastUrlSegment(url: string): string {
  return url.split('/').pop() ?? '';
}

// Compara objetos por su representación JSON. Suficiente para fixtures
// chicas y deterministas.
export function sameJson(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export type FetchRoute = (url: string) => Response | Promise<Response>;

// Factory de stubs: recibe una función que decide qué responder y devuelve
// un `fetch` falso. Evita repetir el cast `as typeof fetch` en cada demo.
export function makeFetchStub(route: FetchRoute): typeof fetch {
  return (async (input: unknown) => route(String(input))) as typeof fetch;
}

export interface PokedexStubOptions {
  latencyMs?: number | ((id: string) => number);
  onRequest?: (id: string, url: string) => void;
  beforeResponse?: (
    id: string,
    url: string
  ) => Response | undefined | Promise<Response | undefined>;
}

// Factory especializada: un fetch falso que responde con los fixtures por id.
// Si el id no existe, devuelve 404 (igual que PokeAPI).
export function makePokedexStub(
  fixtures: Record<string, PokemonAPIResponse>,
  options: PokedexStubOptions = {}
): typeof fetch {
  return makeFetchStub(async (url) => {
    const id = lastUrlSegment(url);
    options.onRequest?.(id, url);

    const custom = await options.beforeResponse?.(id, url);
    if (custom) return custom;

    const fixture = fixtures[id];
    if (!fixture) {
      return jsonResponse({ error: 'not found' }, 404);
    }

    const latency =
      typeof options.latencyMs === 'function'
        ? options.latencyMs(id)
        : options.latencyMs ?? 0;

    if (latency > 0) {
      await sleep(latency);
    }

    return jsonResponse(fixture);
  });
}

// Decorator funcional: envuelve una función asíncrona, reemplaza fetch
// durante su ejecución y SIEMPRE lo restaura al final (aunque falle).
export async function withFetchStub<T>(
  stub: typeof fetch,
  fn: () => Promise<T>
): Promise<T> {
  const realFetch = globalThis.fetch;
  globalThis.fetch = stub;

  try {
    return await fn();
  } finally {
    globalThis.fetch = realFetch;
  }
}
