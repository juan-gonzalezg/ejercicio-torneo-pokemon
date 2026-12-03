// ============================================================================
// EJERCICIO 5: Comparator<T>
// ============================================================================

import { Comparator } from '../src/comparator.ts';

export async function demoExercise5(): Promise<void> {
  console.log('\n=== EJERCICIO 5: Comparator<T> ===\n');

  // 5.1 Con números.
  const numberComparator = new Comparator<number>((a, b) => a - b);
  console.log(`max(3, 8) = ${numberComparator.max(3, 8)}`);
  console.log(`min(3, 8) = ${numberComparator.min(3, 8)}`);

  const original = [5, 1, 4, 2, 3];
  const sorted = numberComparator.sort(original);
  console.log(`sort(${JSON.stringify(original)}) = ${JSON.stringify(sorted)}`);
  console.log(
    JSON.stringify(original) === JSON.stringify([5, 1, 4, 2, 3])
      ? '✅ El arreglo original no se modificó\n'
      : '❌ El arreglo original fue mutado\n'
  );

  // 5.2 El MISMO Comparator<T> sirve para otro tipo T.
  const byLength = new Comparator<string>((a, b) => a.length - b.length);
  const words = ['pikachu', 'onix', 'bulbasaur', 'mew'];
  console.log(`Orden por longitud: ${byLength.sort(words).join(', ')}`);
  console.log(
    `Más largo entre 'onix' y 'pikachu': ${byLength.max('onix', 'pikachu')}`
  );
  console.log(
    '✅ Un solo Comparator<T> parametrizado por tipo y por criterio\n'
  );
}
