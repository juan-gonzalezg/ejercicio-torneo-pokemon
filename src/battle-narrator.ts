// ============================================================================
// Narrador de batallas: muestra la pelea turno por turno
// ----------------------------------------------------------------------------
// Es una capa de presentación. No calcula daño ni decide nada: solo recorre
// el historial que devuelve BattleSimulator.
//
// Modos:
//   - detalle: muestra todos los turnos de corrido.
//   - paso:    muestra un turno y espera Enter antes del siguiente.
//
// Si la entrada no es una terminal interactiva, `paso` no se detiene: evita
// que el programa quede colgado en pipes o en ejecuciones automáticas.
// ============================================================================

import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import type { BattleResult, BattleTurn } from './battle.ts';
import type { Pokemon } from './types.ts';

const BAR_WIDTH = 20;
const PANEL_WIDTH = 50;

export type BattleNarrationMode = 'off' | 'detalle' | 'paso';

export interface BattleNarratorOptions {
  interactive?: boolean;
}

// Contexto que reciben los demos. Solo los que tienen batallas lo usan.
export interface DemoContext {
  narrator?: BattleNarrator;
}

export class BattleNarrator {
  private interactive: boolean;
  private readline?: ReturnType<typeof createInterface>;

  constructor(options: BattleNarratorOptions = {}) {
    this.interactive = options.interactive ?? false;
  }

  isInteractive(): boolean {
    return this.interactive && process.stdin.isTTY === true;
  }

  async narrate(result: BattleResult): Promise<void> {
    const first = result.turns[0]?.attacker ?? result.winner;
    const second = result.turns[0]?.defender ?? result.loser;

    console.log(`\n  ${first.name} vs ${second.name}`);
    this.printPanel(first, second, first.hp, second.hp);

    for (let index = 0; index < result.turns.length; index++) {
      const turn = result.turns[index];
      console.log(
        `  Turno ${turn.round}: ${turn.attacker.name} ataca a ${turn.defender.name} → ${Math.round(turn.damage)} de daño`
      );

      const [firstHp, secondHp] = this.hpForSides(first, second, turn);
      this.printPanel(first, second, firstHp, secondHp);

      // No hace falta pausar después del último turno: el resumen viene enseguida.
      if (index < result.turns.length - 1) {
        await this.waitForEnter();
      }
    }

    this.closeReadline();
  }

  private hpForSides(
    first: Pokemon,
    second: Pokemon,
    turn: BattleTurn
  ): [number, number] {
    // El atacante y el defensor se alternan; las columnas del panel no.
    return turn.attacker.id === first.id
      ? [turn.attackerHp, turn.defenderHp]
      : [turn.defenderHp, turn.attackerHp];
  }

  private printPanel(
    first: Pokemon,
    second: Pokemon,
    firstHp: number,
    secondHp: number
  ): void {
    const border = `  +${'-'.repeat(PANEL_WIDTH)}+`;
    console.log(border);
    console.log(`  | ${first.name.padEnd(PANEL_WIDTH - 2)} |`);
    console.log(`  | ${this.hpLine(first, firstHp).padEnd(PANEL_WIDTH - 2)} |`);
    console.log(`  | ${second.name.padEnd(PANEL_WIDTH - 2)} |`);
    console.log(`  | ${this.hpLine(second, secondHp).padEnd(PANEL_WIDTH - 2)} |`);
    console.log(border);
  }

  private hpLine(pokemon: Pokemon, hp: number): string {
    const maxHp = Math.max(1, pokemon.hp);
    const currentHp = Math.max(0, Math.min(Math.round(hp), maxHp));
    const filled = Math.round((currentHp / maxHp) * BAR_WIDTH);
    const bar = '#'.repeat(filled) + '-'.repeat(BAR_WIDTH - filled);
    return `HP [${bar}] ${currentHp}/${maxHp}`;
  }

  private async waitForEnter(): Promise<void> {
    if (!this.isInteractive()) return;

    if (!this.readline) {
      this.readline = createInterface({ input, output });
    }

    await this.readline.question('  ↵ Enter para el siguiente turno...');
  }

  private closeReadline(): void {
    this.readline?.close();
    this.readline = undefined;
  }
}
