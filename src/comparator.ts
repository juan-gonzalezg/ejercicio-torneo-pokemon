// ============================================================================
// EJERCICIOS 5 y 6: Comparator<T>, getProperty y comparador por estadística
// ============================================================================

import type { Pokemon, PokemonStat } from './types.ts';

// ----------------------------------------------------------------------------
// EJERCICIO 5: Comparator<T> genérico
// ----------------------------------------------------------------------------

// Comparator<T> es una Strategy: el ALGORITMO (max, min, sort) es fijo; la
// REGLA de comparación se inyecta por constructor. Cambiar de criterio no
// obliga a tocar la clase.
export class Comparator<T> {
  // Atributo declarado explícitamente: el type-stripping nativo de Node no
  // admite `constructor(private compareFunction: ...)`.
  private compareFunction: (a: T, b: T) => number;

  constructor(compareFunction: (a: T, b: T) => number) {
    this.compareFunction = compareFunction;
  }

  // Contrato: <0 si a<b, 0 si a==b, >0 si a>b.
  max(a: T, b: T): T {
    return this.compareFunction(a, b) > 0 ? a : b;
  }

  min(a: T, b: T): T {
    return this.compareFunction(a, b) < 0 ? a : b;
  }

  sort(items: T[]): T[] {
    // Copia defensiva: el arreglo del llamador no se muta.
    return [...items].sort(this.compareFunction);
  }
}

// ----------------------------------------------------------------------------
// EJERCICIO 6: acceso tipado a propiedades + comparador por estadística
// ----------------------------------------------------------------------------

// getProperty<T, K extends keyof T> lee una propiedad sin perder el tipo:
// getProperty(pokemon, 'speed') es number; getProperty(pokemon, 'name') es
// string. No hace falta un cast manual.
export function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

// Factory de comparadores: una función que DEVUELVE otra función.
// `stat` queda capturada por la closure que se retorna.
export function comparePokemonByStat(
  stat: PokemonStat
): (a: Pokemon, b: Pokemon) => number {
  return (a: Pokemon, b: Pokemon) => {
    return getProperty(a, stat) - getProperty(b, stat);
  };
}
