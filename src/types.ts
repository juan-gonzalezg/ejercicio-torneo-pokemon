// ============================================================================
// Tipos base del torneo
// ----------------------------------------------------------------------------
// Acá viven SOLO los contratos de datos. No hay lógica ni efectos secundarios.
// ============================================================================

// Subconjunto de campos de la respuesta de PokeAPI que realmente usamos.
// La API devuelve muchos más datos (height, weight, sprites, etc.).
export interface PokemonAPIResponse {
  id: number;
  name: string;
  stats: Array<{
    base_stat: number;
    stat: {
      name: string;
    };
  }>;
  types: Array<{
    type: {
      name: string;
    };
  }>;
}

// Nuestro modelo simplificado: lo que el torneo necesita para trabajar.
export interface Pokemon {
  id: number;
  name: string;
  hp: number;
  attack: number;
  defense: number;
  speed: number;
  types: string[];
}

// Solo las cuatro estadísticas que se pueden comparar en una batalla.
// `keyof Pick<...>` obtiene la unión: 'hp' | 'attack' | 'defense' | 'speed'.
export type PokemonStat = keyof Pick<
  Pokemon,
  'hp' | 'attack' | 'defense' | 'speed'
>;

// Respuesta del endpoint que lista Pokémon (se usa en el Bonus 2).
export interface PokemonListResponse {
  results: Array<{ name: string; url: string }>;
}
