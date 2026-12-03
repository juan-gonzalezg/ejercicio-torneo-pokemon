// ============================================================================
// EJERCICIO 1: transformar la respuesta de la API al modelo Pokemon
// ============================================================================

import type { Pokemon, PokemonAPIResponse } from './types.ts';

export function transformPokemon(data: PokemonAPIResponse): Pokemon {
  // Closure: `getStat` recuerda el parámetro `data` de su función externa.
  // Busca por NOMBRE, no por posición, para no depender del orden de la API.
  // Devuelve 0 si falta la estadística: la función nunca lanza por un dato
  // ausente.
  const getStat = (statName: string): number => {
    const stat = data.stats.find((s) => s.stat.name === statName);
    return stat ? stat.base_stat : 0;
  };

  return {
    id: data.id,
    name: data.name,
    hp: getStat('hp'),
    attack: getStat('attack'),
    defense: getStat('defense'),
    speed: getStat('speed'),
    // map() proyecta cada { type: { name } } al string del tipo.
    types: data.types.map((t) => t.type.name),
  };
}
