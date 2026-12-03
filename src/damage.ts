// ============================================================================
// BONUS 3: estrategias de daño (Strategy)
// ----------------------------------------------------------------------------
// BattleSimulator ya no pregunta "¿uso tipos?" con un booleano. Recibe una
// estrategia que sabe calcular el daño. Cambiar la fórmula no toca la batalla.
// ============================================================================

import { getTypeMultiplier } from './type-chart.ts';
import type { Pokemon } from './types.ts';

const DAMAGE_FACTOR = 0.5;
const MIN_DAMAGE = 1;

export interface DamageStrategy {
  calculate(attacker: Pokemon, defender: Pokemon): number;
}

// Fórmula base del Ejercicio 9: la defensa reduce el daño sin anularlo.
function baseDamage(attacker: Pokemon, defender: Pokemon): number {
  const attack = attacker.attack;
  const defense = defender.defense;
  return ((attack * attack) / (attack + defense)) * DAMAGE_FACTOR;
}

export class BaseDamageStrategy implements DamageStrategy {
  calculate(attacker: Pokemon, defender: Pokemon): number {
    return Math.max(MIN_DAMAGE, baseDamage(attacker, defender));
  }
}

// Estrategia del Bonus 3: aplica la tabla de tipos.
export class TypeAdvantageDamageStrategy implements DamageStrategy {
  calculate(attacker: Pokemon, defender: Pokemon): number {
    const effectiveness = getTypeMultiplier(attacker, defender);

    // Inmunidad (0x) no hace daño; en cualquier otro caso, piso de 1.
    if (effectiveness === 0) return 0;
    return Math.max(MIN_DAMAGE, baseDamage(attacker, defender) * effectiveness);
  }
}
