// ============================================================================
// Utilidades chiquitas y sin estado
// ============================================================================

// PokeAPI rechaza mayúsculas y espacios. Centralizar la normalización evita
// que `fetchPokemon` y `PokemonService` usen reglas distintas.
export function normalizeIdentifier(identifier: string | number): string {
  return String(identifier).trim().toLowerCase();
}

// Convierte cualquier cosa lanzada (`throw`) en un mensaje legible.
// No todos los errores son instancias de Error: se puede lanzar un string.
export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
