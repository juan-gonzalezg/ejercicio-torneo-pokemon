// ============================================================================
// EJERCICIO 9: BattleSimulator
// ============================================================================

import { Comparator, comparePokemonByStat } from './comparator.ts';
import { BaseDamageStrategy, type DamageStrategy } from './damage.ts';
import type { Pokemon } from './types.ts';

const MAX_BATTLE_ROUNDS = 50;

export interface BattleTurn {
  round: number;
  attacker: Pokemon;
  defender: Pokemon;
  damage: number;
  attackerHp: number;
  defenderHp: number;
}

export interface BattleResult {
  winner: Pokemon;
  loser: Pokemon;
  rounds: number;
  summary: string;
  // Historial de turnos: lo usa el narrador para mostrar la pelea paso a paso.
  turns: BattleTurn[];
}

export class BattleSimulator {
  private speedComparator: Comparator<Pokemon>;
  private damageStrategy: DamageStrategy;

  // Strategy inyectada: por defecto, la fórmula base del Ejercicio 9.
  // Para el Bonus 3 se pasa `new TypeAdvantageDamageStrategy()`.
  constructor(damageStrategy: DamageStrategy = new BaseDamageStrategy()) {
    this.speedComparator = new Comparator<Pokemon>(
      comparePokemonByStat('speed')
    );
    this.damageStrategy = damageStrategy;
  }

  battle(p1: Pokemon, p2: Pokemon): BattleResult {
    let rounds = 0;
    const turns: BattleTurn[] = [];

    // Quien tiene mayor velocidad ataca primero.
    const first = this.speedComparator.max(p1, p2);
    const second = first === p1 ? p2 : p1;

    // El HP real vive en objetos locales que se intercambian JUNTOS.
    // Dos números sueltos perderían la asociación entre Pokémon y HP.
    let attacker = { pokemon: first, hp: first.hp };
    let defender = { pokemon: second, hp: second.hp };

    while (
      attacker.hp > 0 &&
      defender.hp > 0 &&
      rounds < MAX_BATTLE_ROUNDS
    ) {
      const damage = this.damageStrategy.calculate(
        attacker.pokemon,
        defender.pokemon
      );
      defender.hp -= damage;
      rounds++;

      // Guardamos una foto del turno para poder narrarlo después.
      turns.push({
        round: rounds,
        attacker: attacker.pokemon,
        defender: defender.pokemon,
        damage,
        attackerHp: Math.max(0, attacker.hp),
        defenderHp: Math.max(0, defender.hp),
      });

      if (defender.hp <= 0) {
        break;
      }

      [attacker, defender] = [defender, attacker];
    }

    // Si alguien murió, el que sigue en pie tiene más HP. Si se agotaron las
    // rondas, gana quien conserve más HP.
    const winner =
      attacker.hp >= defender.hp ? attacker.pokemon : defender.pokemon;
    const loser =
      winner === attacker.pokemon ? defender.pokemon : attacker.pokemon;

    return {
      winner,
      loser,
      rounds,
      summary: `${winner.name} venció a ${loser.name} en ${rounds} rondas!`,
      turns,
    };
  }
}
