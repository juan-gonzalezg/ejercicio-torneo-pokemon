// ============================================================================
// EJERCICIOS 2, 3 y 4: acceso a PokeAPI
// ============================================================================

import { settleValid } from './async.ts';
import { PokemonNotFoundError } from './errors.ts';
import { retry } from './retry.ts';
import { transformPokemon } from './transform.ts';
import type {
  Pokemon,
  PokemonAPIResponse,
  PokemonListResponse,
} from './types.ts';
import { errorMessage, normalizeIdentifier } from './utils.ts';

// ----------------------------------------------------------------------------
// EJERCICIO 2: fetch de un Pokémon con normalización y reintentos
// ----------------------------------------------------------------------------

// Un solo INTENTO: normaliza, construye la URL, clasifica la respuesta y
// transforma. La política de reintentos vive aparte, en retry<T>().
export async function fetchPokemonOnce(
  identifier: string | number
): Promise<Pokemon> {
  const normalized = normalizeIdentifier(identifier);
  const url = `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(
    normalized
  )}`;

  const response = await fetch(url);

  // 404: error definitivo, no se reintenta.
  if (response.status === 404) {
    throw new PokemonNotFoundError(`Pokémon no encontrado: ${identifier}`);
  }
  if (!response.ok) {
    // 5xx, 429, etc.: error transitorio, retry<T>() decide si reintenta.
    throw new Error(`Error HTTP ${response.status} al obtener ${identifier}`);
  }

  const data = (await response.json()) as PokemonAPIResponse;
  return transformPokemon(data);
}

// fetchPokemon = un intento + política de reintentos + logging.
// El 404 se excluye explícitamente de los reintentos.
export async function fetchPokemon(
  identifier: string | number,
  maxAttempts: number = 3
): Promise<Pokemon> {
  return retry(() => fetchPokemonOnce(identifier), {
    maxAttempts,
    shouldRetry: (error) => !(error instanceof PokemonNotFoundError),
    onRetry: (_error, attempt, delay) => {
      console.warn(
        `🔁 Reintento ${attempt}/${maxAttempts - 1} para "${identifier}" en ${delay}ms`
      );
    },
  });
}

// ----------------------------------------------------------------------------
// EJERCICIO 3: carga múltiple concurrente (Promise.all)
// ----------------------------------------------------------------------------
export async function fetchMultiplePokemon(
  identifiers: (string | number)[]
): Promise<Pokemon[]> {
  return Promise.all(identifiers.map((id) => fetchPokemon(id)));
}

// ----------------------------------------------------------------------------
// EJERCICIO 4: carga múltiple resiliente (Promise.allSettled)
// ----------------------------------------------------------------------------
// allSettled espera a todas y devuelve solo las que salieron bien. El helper
// settleValid concentra esa lógica para no duplicarla.
export async function fetchMultiplePokemonResilient(
  identifiers: (string | number)[]
): Promise<Pokemon[]> {
  return settleValid(
    identifiers,
    (id) => fetchPokemon(id),
    (id, reason) => {
      console.warn(`⚠️ No se pudo cargar "${id}": ${errorMessage(reason)}`);
    }
  );
}

// ----------------------------------------------------------------------------
// BONUS 2: listado de la primera generación
// ----------------------------------------------------------------------------
export async function fetchFirstGenerationNames(): Promise<string[]> {
  const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=151');
  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al listar Pokémon`);
  }
  const data = (await response.json()) as PokemonListResponse;
  return data.results.map((entry) => entry.name);
}
