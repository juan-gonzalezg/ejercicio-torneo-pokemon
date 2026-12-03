// ============================================================================
// Práctica: Torneo Pokémon Asíncrono — punto de entrada
// ----------------------------------------------------------------------------
// Este archivo solo ORQUESTA. La lógica vive en `src/`, las pruebas y los
// fixtures en `test/`, y cada demo en `demos/`.
//
// Ejecutar todo:
//   node pokemon-tournament.ts
//
// Ejecutar un solo bloque (por número, nombre o bonus):
//   node pokemon-tournament.ts 4
//   node pokemon-tournament.ts ejercicio-8
//   node pokemon-tournament.ts part5
//   node pokemon-tournament.ts bonus-3
//
// Ver las batallas por dentro:
//   node pokemon-tournament.ts 9 --detalle
//   node pokemon-tournament.ts 9 --paso
// ============================================================================

import { demoBonus1 } from './demos/bonus-01.ts';
import { demoBonus2 } from './demos/bonus-02.ts';
import { demoBonus3 } from './demos/bonus-03.ts';
import { demoExercise1 } from './demos/exercise-01.ts';
import { demoExercise2 } from './demos/exercise-02.ts';
import { demoExercise3 } from './demos/exercise-03.ts';
import { demoExercise4 } from './demos/exercise-04.ts';
import { demoExercise5 } from './demos/exercise-05.ts';
import { demoExercise6 } from './demos/exercise-06.ts';
import { demoExercise7 } from './demos/exercise-07.ts';
import { demoExercise8 } from './demos/exercise-08.ts';
import { demoExercise9 } from './demos/exercise-09.ts';
import { demoExercise10 } from './demos/exercise-10.ts';
import { demoPart5 } from './demos/part5.ts';
import {
  BattleNarrator,
  type BattleNarrationMode,
  type DemoContext,
} from './src/battle-narrator.ts';

interface DemoEntry {
  title: string;
  aliases: string[];
  run: (context: DemoContext) => Promise<void>;
}

// Tabla de demos. Los alias permiten escribir `4`, `ejercicio4`, `ex4`, etc.
const DEMOS: DemoEntry[] = [
  {
    title: 'EJERCICIO 1 - transformPokemon',
    aliases: ['1', 'ejercicio1', 'ejercicio-1', 'ex1', 'ex-1'],
    run: demoExercise1,
  },
  {
    title: 'EJERCICIO 2 - fetchPokemon',
    aliases: ['2', 'ejercicio2', 'ejercicio-2', 'ex2', 'ex-2'],
    run: demoExercise2,
  },
  {
    title: 'EJERCICIO 3 - Promise.all',
    aliases: ['3', 'ejercicio3', 'ejercicio-3', 'ex3', 'ex-3'],
    run: demoExercise3,
  },
  {
    title: 'EJERCICIO 4 - Promise.allSettled',
    aliases: ['4', 'ejercicio4', 'ejercicio-4', 'ex4', 'ex-4'],
    run: demoExercise4,
  },
  {
    title: 'EJERCICIO 5 - Comparator<T>',
    aliases: ['5', 'ejercicio5', 'ejercicio-5', 'ex5', 'ex-5'],
    run: demoExercise5,
  },
  {
    title: 'EJERCICIO 6 - getProperty',
    aliases: ['6', 'ejercicio6', 'ejercicio-6', 'ex6', 'ex-6'],
    run: demoExercise6,
  },
  {
    title: 'EJERCICIO 7 - Cache<K, V>',
    aliases: ['7', 'ejercicio7', 'ejercicio-7', 'ex7', 'ex-7'],
    run: demoExercise7,
  },
  {
    title: 'EJERCICIO 8 - PokemonService',
    aliases: ['8', 'ejercicio8', 'ejercicio-8', 'ex8', 'ex-8'],
    run: demoExercise8,
  },
  {
    title: 'EJERCICIO 9 - BattleSimulator',
    aliases: ['9', 'ejercicio9', 'ejercicio-9', 'ex9', 'ex-9'],
    run: demoExercise9,
  },
  {
    title: 'EJERCICIO 10 - Tournament',
    aliases: ['10', 'ejercicio10', 'ejercicio-10', 'ex10', 'ex-10'],
    run: demoExercise10,
  },
  {
    title: 'PARTE 5 - Experimentos medidos',
    aliases: ['parte5', 'part5', 'parte-5', 'p5'],
    run: demoPart5,
  },
  {
    title: 'BONUS 1 - Timeout',
    aliases: ['bonus1', 'bonus-1', 'b1'],
    run: demoBonus1,
  },
  {
    title: 'BONUS 2 - Torneo aleatorio',
    aliases: ['bonus2', 'bonus-2', 'b2'],
    run: demoBonus2,
  },
  {
    title: 'BONUS 3 - Retry + tipos',
    aliases: ['bonus3', 'bonus-3', 'b3'],
    run: demoBonus3,
  },
];

function findDemo(argument: string): DemoEntry | undefined {
  const normalized = argument.trim().toLowerCase();
  return DEMOS.find((demo) => demo.aliases.includes(normalized));
}

function showHelp(): void {
  console.log(`
Uso:
  node pokemon-tournament.ts [demo] [--detalle|--paso]

Demos:
  1..10, part5, bonus1, bonus2, bonus3, all

Narración de batallas:
  --detalle         muestra turno por turno, sin pausas
  --paso            muestra turno por turno y espera Enter

Ejemplos:
  node pokemon-tournament.ts 9 --paso
  node pokemon-tournament.ts bonus-3 --detalle
`);
}

interface ParsedArguments {
  demo?: string;
  battle: BattleNarrationMode;
  help: boolean;
  valid: boolean;
}

function parseArguments(argv: string[]): ParsedArguments {
  let battle: BattleNarrationMode = 'off';
  let demo: string | undefined;
  let help = false;
  let valid = true;

  for (const argument of argv) {
    if (argument === '--help' || argument === '-h') {
      help = true;
      continue;
    }

    if (argument === '--paso') {
      battle = 'paso';
      continue;
    }

    if (argument === '--detalle') {
      // Si ya se pidió --paso, no lo bajamos a --detalle.
      battle = battle === 'paso' ? 'paso' : 'detalle';
      continue;
    }

    if (argument.startsWith('--')) {
      console.error(`Opción desconocida: "${argument}".`);
      valid = false;
      continue;
    }

    if (!demo) {
      demo = argument;
    }
  }

  return { demo, battle, help, valid };
}

async function main(): Promise<void> {
  const parsed = parseArguments(process.argv.slice(2));

  if (parsed.help) {
    showHelp();
    return;
  }

  if (!parsed.valid) {
    process.exitCode = 1;
    return;
  }

  const narrator =
    parsed.battle === 'off'
      ? undefined
      : new BattleNarrator({ interactive: parsed.battle === 'paso' });
  const context: DemoContext = { narrator };

  // Sin demo o con "all": corre TODOS los demos en orden.
  if (!parsed.demo || parsed.demo.toLowerCase() === 'all') {
    for (const demo of DEMOS) {
      await demo.run(context);
    }
    return;
  }

  const selected = findDemo(parsed.demo);
  if (!selected) {
    console.error(
      `No conozco el demo "${parsed.demo}". Probá con 1..10, part5, bonus1..bonus3 o all.`
    );
    process.exitCode = 1;
    return;
  }

  console.log(`▶ Ejecutando solo: ${parsed.demo}\n`);
  await selected.run(context);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`\n❌ El programa terminó con un error inesperado: ${message}`);
  process.exitCode = 1;
});
