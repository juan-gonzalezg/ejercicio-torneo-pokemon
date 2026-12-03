// ============================================================================
// EJERCICIO 10: Tournament (eliminatorias + ranking previo)
// ============================================================================

import { Comparator, comparePokemonByStat } from './comparator.ts';
import type { BattleSimulator } from './battle.ts';
import type { BattleNarrator } from './battle-narrator.ts';
import type { PokemonService } from './service.ts';
import type { Pokemon } from './types.ts';

export class Tournament {
  private service: PokemonService;
  private simulator: BattleSimulator;
  private attackComparator: Comparator<Pokemon>;
  private narrator?: BattleNarrator;

  // Inyección por constructor: el torneo NO fabrica sus dependencias.
  // Se las pasan desde afuera (lo pide el enunciado). Así se puede probar con
  // un servicio cacheado, un simulador distinto o un fake.
  constructor(
    service: PokemonService,
    simulator: BattleSimulator,
    narrator?: BattleNarrator
  ) {
    this.service = service;
    this.simulator = simulator;
    this.narrator = narrator;
    this.attackComparator = new Comparator<Pokemon>(
      comparePokemonByStat('attack')
    );
  }

  async runTournament(pokemonIds: (string | number)[]): Promise<Pokemon> {
    console.log('🏆 Iniciando torneo...');

    let competitors = await this.service.getBatchResilient(pokemonIds);

    if (competitors.length === 0) {
      throw new Error('No hay competidores válidos para iniciar el torneo.');
    }

    console.log(`📋 ${competitors.length} competidores registrados\n`);

    // sort() devuelve ascendente; reverse() para mostrar de mayor a menor.
    const rankedByAttack = this.attackComparator
      .sort(competitors)
      .reverse();

    console.log('📊 Ranking previo por ataque:');
    rankedByAttack.forEach((p, idx) => {
      console.log(
        `  ${idx + 1}. ${p.name} (ATK: ${p.attack}, HP: ${p.hp}, SPD: ${p.speed})`
      );
    });

    let round = 1;
    while (competitors.length > 1) {
      console.log(`\n⚔️ RONDA ${round}`);
      const nextRound: Pokemon[] = [];

      for (let i = 0; i < competitors.length; i += 2) {
        if (i + 1 < competitors.length) {
          const p1 = competitors[i];
          const p2 = competitors[i + 1];

          const result = this.simulator.battle(p1, p2);

          if (this.narrator) {
            // El narrador imprime el encabezado y los turnos.
            await this.narrator.narrate(result);
          } else {
            console.log(`  ${p1.name} vs ${p2.name}`);
          }

          console.log(`    ✅ ${result.summary}`);
          nextRound.push(result.winner);
        } else {
          // Cantidad impar: el último pasa directamente (bye).
          console.log(`  ${competitors[i].name} pasa automáticamente`);
          nextRound.push(competitors[i]);
        }
      }

      competitors = nextRound;
      round++;
    }

    const champion = competitors[0];
    console.log(`\n🎉 ¡${champion.name} es el CAMPEÓN!`);
    return champion;
  }
}
