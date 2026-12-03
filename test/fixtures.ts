// ============================================================================
// Fixtures de prueba
// ----------------------------------------------------------------------------
// Respuestas falsas con la MISMA forma que devuelve PokeAPI. Sirven para
// ejecutar los demos sin depender de internet.
// ============================================================================

import type { Pokemon, PokemonAPIResponse } from '../src/types.ts';

export const bulbasaurSample: PokemonAPIResponse = {
  id: 1,
  name: 'bulbasaur',
  stats: [
    { base_stat: 45, stat: { name: 'hp' } },
    { base_stat: 49, stat: { name: 'attack' } },
    { base_stat: 49, stat: { name: 'defense' } },
    { base_stat: 65, stat: { name: 'special-attack' } },
    { base_stat: 65, stat: { name: 'special-defense' } },
    { base_stat: 45, stat: { name: 'speed' } },
  ],
  types: [{ type: { name: 'grass' } }, { type: { name: 'poison' } }],
};

export const charmanderSample: PokemonAPIResponse = {
  id: 4,
  name: 'charmander',
  stats: [
    { base_stat: 39, stat: { name: 'hp' } },
    { base_stat: 52, stat: { name: 'attack' } },
    { base_stat: 43, stat: { name: 'defense' } },
    { base_stat: 60, stat: { name: 'special-attack' } },
    { base_stat: 50, stat: { name: 'special-defense' } },
    { base_stat: 65, stat: { name: 'speed' } },
  ],
  types: [{ type: { name: 'fire' } }],
};

export const squirtleSample: PokemonAPIResponse = {
  id: 7,
  name: 'squirtle',
  stats: [
    { base_stat: 44, stat: { name: 'hp' } },
    { base_stat: 48, stat: { name: 'attack' } },
    { base_stat: 65, stat: { name: 'defense' } },
    { base_stat: 50, stat: { name: 'special-attack' } },
    { base_stat: 64, stat: { name: 'special-defense' } },
    { base_stat: 43, stat: { name: 'speed' } },
  ],
  types: [{ type: { name: 'water' } }],
};

export const pikachuSample: PokemonAPIResponse = {
  id: 25,
  name: 'pikachu',
  stats: [
    { base_stat: 35, stat: { name: 'hp' } },
    { base_stat: 55, stat: { name: 'attack' } },
    { base_stat: 40, stat: { name: 'defense' } },
    { base_stat: 50, stat: { name: 'special-attack' } },
    { base_stat: 50, stat: { name: 'special-defense' } },
    { base_stat: 90, stat: { name: 'speed' } },
  ],
  types: [{ type: { name: 'electric' } }],
};

export const charizardSample: PokemonAPIResponse = {
  id: 6,
  name: 'charizard',
  stats: [
    { base_stat: 78, stat: { name: 'hp' } },
    { base_stat: 84, stat: { name: 'attack' } },
    { base_stat: 78, stat: { name: 'defense' } },
    { base_stat: 109, stat: { name: 'special-attack' } },
    { base_stat: 85, stat: { name: 'special-defense' } },
    { base_stat: 100, stat: { name: 'speed' } },
  ],
  types: [{ type: { name: 'fire' } }, { type: { name: 'flying' } }],
};

export const blastoiseSample: PokemonAPIResponse = {
  id: 9,
  name: 'blastoise',
  stats: [
    { base_stat: 79, stat: { name: 'hp' } },
    { base_stat: 83, stat: { name: 'attack' } },
    { base_stat: 100, stat: { name: 'defense' } },
    { base_stat: 85, stat: { name: 'special-attack' } },
    { base_stat: 105, stat: { name: 'special-defense' } },
    { base_stat: 78, stat: { name: 'speed' } },
  ],
  types: [{ type: { name: 'water' } }],
};

export const gengarSample: PokemonAPIResponse = {
  id: 94,
  name: 'gengar',
  stats: [
    { base_stat: 60, stat: { name: 'hp' } },
    { base_stat: 65, stat: { name: 'attack' } },
    { base_stat: 60, stat: { name: 'defense' } },
    { base_stat: 130, stat: { name: 'special-attack' } },
    { base_stat: 75, stat: { name: 'special-defense' } },
    { base_stat: 110, stat: { name: 'speed' } },
  ],
  types: [{ type: { name: 'ghost' } }, { type: { name: 'poison' } }],
};

export const gyaradosSample: PokemonAPIResponse = {
  id: 130,
  name: 'gyarados',
  stats: [
    { base_stat: 95, stat: { name: 'hp' } },
    { base_stat: 125, stat: { name: 'attack' } },
    { base_stat: 79, stat: { name: 'defense' } },
    { base_stat: 60, stat: { name: 'special-attack' } },
    { base_stat: 100, stat: { name: 'special-defense' } },
    { base_stat: 81, stat: { name: 'speed' } },
  ],
  types: [{ type: { name: 'water' } }, { type: { name: 'flying' } }],
};

export const expectedBulbasaur: Pokemon = {
  id: 1,
  name: 'bulbasaur',
  hp: 45,
  attack: 49,
  defense: 49,
  speed: 45,
  types: ['grass', 'poison'],
};

export const sampleById: Record<string, PokemonAPIResponse> = {
  '1': bulbasaurSample,
  '4': charmanderSample,
  '7': squirtleSample,
  '25': pikachuSample,
  '6': charizardSample,
  '9': blastoiseSample,
  '94': gengarSample,
  '130': gyaradosSample,
};

// Respuesta sintética para el demo OFFLINE del Bonus 2 (stats plausibles).
export function syntheticPokemonSample(
  id: number,
  name: string
): PokemonAPIResponse {
  const base = 40 + ((id * 7) % 60);
  return {
    id,
    name,
    stats: [
      { base_stat: base, stat: { name: 'hp' } },
      { base_stat: base + 5, stat: { name: 'attack' } },
      { base_stat: base - 5, stat: { name: 'defense' } },
      { base_stat: base, stat: { name: 'special-attack' } },
      { base_stat: base, stat: { name: 'special-defense' } },
      { base_stat: base + 10, stat: { name: 'speed' } },
    ],
    types: [{ type: { name: 'normal' } }],
  };
}
