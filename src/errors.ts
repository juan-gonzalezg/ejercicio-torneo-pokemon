// ============================================================================
// Errores de dominio
// ============================================================================

// Error definitivo: el Pokémon no existe (HTTP 404). No tiene sentido
// reintentar porque ninguna espera va a cambiar la respuesta.
export class PokemonNotFoundError extends Error {}
