// ============================================================================
// EJERCICIO 7: Cache<K, V> con métricas de uso
// ============================================================================

export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  hitRate: string;
}

export class Cache<K, V> {
  private cache: Map<K, V>;
  private hits: number = 0;
  private misses: number = 0;

  constructor() {
    this.cache = new Map();
  }

  get(key: K): V | undefined {
    if (this.cache.has(key)) {
      this.hits++;
      return this.cache.get(key);
    }
    this.misses++;
    return undefined;
  }

  set(key: K, value: V): void {
    this.cache.set(key, value);
  }

  has(key: K): boolean {
    // Consulta de estado: NO cuenta como hit ni miss.
    return this.cache.has(key);
  }

  delete(key: K): boolean {
    return this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
    this.hits = 0;
    this.misses = 0;
  }

  size(): number {
    return this.cache.size;
  }

  getStats(): CacheStats {
    const total = this.hits + this.misses;
    const hitRate =
      total === 0 ? '0.0%' : `${((this.hits / total) * 100).toFixed(1)}%`;

    return {
      hits: this.hits,
      misses: this.misses,
      size: this.cache.size,
      hitRate,
    };
  }
}
