// ============================================================================
// BONUS 2: muestreo aleatorio sin reemplazo
// ============================================================================

// Fisher-Yates + slice: elige `count` elementos sin repetir.
// Copia el arreglo antes de mezclar para no mutar el original.
export function pickRandom<T>(items: T[], count: number): T[] {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy.slice(0, Math.min(count, copy.length));
}
