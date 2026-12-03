// ============================================================================
// EJERCICIO 8: PokemonService con caché de promesas EN VUELO
// ============================================================================

import { settleValid } from './async.ts';
import { Cache, type CacheStats } from './cache.ts';
import { fetchPokemon } from './pokemon-api.ts';
import type { Pokemon } from './types.ts';
import { errorMessage, normalizeIdentifier } from './utils.ts';

export class PokemonService {
  // V = Promise<Pokemon>, no Pokemon: guardamos la petición MIENTRAS ocurre.
  // Así dos llamadas simultáneas comparten una sola petición HTTP.
  private cache: Cache<string, Promise<Pokemon>>;

  constructor() {
    this.cache = new Cache();
  }

  async getPokemon(identifier: string | number): Promise<Pokemon> {
    const key = normalizeIdentifier(identifier);
    const cached = this.cache.get(key);

    if (cached) {
      console.log(`✅ Cache hit: ${identifier}`);
      return cached; // Se reutiliza la MISMA Promise, no se relanza el fetch.
    }

    console.log(`🌐 Fetching: ${identifier}`);

    // Guardamos la promesa ANTES de esperarla. Las llamadas concurrentes que
    // lleguen en el mismo tick encuentran la entrada ya ocupada.
    const requestPromise = fetchPokemon(key)
      .then((pokemon) => {
        // Alias por id y por nombre: 25, '25' y 'Pikachu' apuntan a la misma
        // promesa ya resuelta.
        this.cache.set(String(pokemon.id), requestPromise);
        this.cache.set(pokemon.name.toLowerCase(), requestPromise);
        return pokemon;
      })
      .catch((error) => {
        // Si falla, quitamos la entrada para permitir reintentos futuros.
        this.cache.delete(key);
        throw error;
      });

    this.cache.set(key, requestPromise);
    return requestPromise;
  }

  async getBatch(identifiers: (string | number)[]): Promise<Pokemon[]> {
    return Promise.all(identifiers.map((id) => this.getPokemon(id)));
  }

  async getBatchResilient(
    identifiers: (string | number)[]
  ): Promise<Pokemon[]> {
    return settleValid(
      identifiers,
      (id) => this.getPokemon(id),
      (id, reason) => {
        console.warn(`⚠️ Omitiendo "${id}": ${errorMessage(reason)}`);
      }
    );
  }

  clearCache(): void {
    this.cache.clear();
  }

  getCacheSize(): number {
    return this.cache.size();
  }

  getCacheStats(): CacheStats {
    return this.cache.getStats();
  }
}
