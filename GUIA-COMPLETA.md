# Guía completa: Torneo Pokémon Asíncrono

Esta guía explica **todo** el proyecto: qué hace cada archivo, qué sintaxis de TypeScript aparece, qué paradigmas se usan y dónde están los patrones que vimos en clase.

> **Idea central:** el proyecto es un laboratorio. Pide datos a PokeAPI, los transforma, los cachea, simula batallas y arma un torneo. Cada ejercicio agrega una pieza y cada demo la prueba.

---

## Índice

1. [Cómo ejecutar](#1-cómo-ejecutar)
2. [Mapa del proyecto](#2-mapa-del-proyecto)
3. [TypeScript mínimo para leer el código](#3-typescript-mínimo-para-leer-el-código)
4. [Sintaxis de funciones, explicada con el código](#4-sintaxis-de-funciones-explicada-con-el-código)
5. [Paradigmas de programación que aparecen](#5-paradigmas-de-programación-que-aparecen)
6. [Patrones de diseño usados](#6-patrones-de-diseño-usados)
7. [Recorrido ejercicio por ejercicio](#7-recorrido-ejercicio-por-ejercicio)
8. [Zoom a las piezas importantes](#8-zoom-a-las-piezas-importantes)
9. [Pruebas, fixtures y stubs](#9-pruebas-fixtures-y-stubs)
10. [Manejo de errores](#10-manejo-de-errores)
11. [Decisiones de limpieza](#11-decisiones-de-limpieza)
12. [Cómo extenderlo](#12-cómo-extenderlo)
13. [Glosario](#13-glosario)
14. [Chuleta rápida](#14-chuleta-rápida)

---

## 1. Cómo ejecutar

### Requisitos

- Node.js **22.6+** o **24+**. El proyecto se probó con Node 22.21.
- No hacen falta dependencias para ejecutar: Node borra los tipos de TypeScript y corre el código.
- Para el chequeo de tipos sí se usa TypeScript como herramienta de desarrollo.

### Comandos

```bash
# Corre TODOS los demos, en orden.
node pokemon-tournament.ts

# Corre un solo ejercicio.
node pokemon-tournament.ts 4
node pokemon-tournament.ts ejercicio-8

# Corre la Parte 5 o un bonus.
node pokemon-tournament.ts part5
node pokemon-tournament.ts bonus-3

# Mira las batallas turno por turno, sin pausas o esperando Enter.
node pokemon-tournament.ts 9 --detalle
node pokemon-tournament.ts 10 --paso
node pokemon-tournament.ts bonus-3 --paso

# Con npm (equivale a node pokemon-tournament.ts).
npm start
npm run demo -- 4

# Chequeo de tipos (requiere npm install una vez).
npm install
npm run typecheck
```

### Qué pasa al ejecutar

El archivo `pokemon-tournament.ts` es solo el **punto de entrada**. Importa los demos de `demos/` y los ejecuta en orden. Cada demo imprime su propio bloque `=== EJERCICIO N ===` y muestra resultados con `✅`, `⚠️` o `❌`.

Los demos pesados usan **fixtures** (respuestas falsas de PokeAPI), así que funcionan sin internet. Algunos demos también consultan la API real para comparar; si no hay red, avisan con `⚠️` y siguen.

### Narración de batallas (opcional)

`--detalle` y `--paso` muestran cada batalla por dentro: atacante, daño, HP
restante y un panel de barras. La lógica no cambia; el simulador sigue
calculando la batalla de forma síncrona y el narrador reproduce el historial
después.

| Flag | Qué hace | Cuándo usarlo |
|---|---|---|
| `--detalle` | Imprime todos los turnos de corrido. | Para revisar una pelea o guardar la salida. |
| `--paso` | Imprime un turno y espera `Enter`. | Para leer con calma en una terminal interactiva. |

Detalles de implementación:

- `BattleResult` incluye `turns: BattleTurn[]`. Cada turno guarda ronda, atacante, defensor, daño y HP de ambos.
- `src/battle-narrator.ts` contiene `BattleNarrator`. No calcula nada: solo recorre `result.turns`.
- El panel usa un ancho fijo de 50 columnas y barras de 20 caracteres (`#` y `-`). El HP se redondea para mostrar enteros.
- `--paso` solo pausa si `process.stdin.isTTY` es verdadero. En pipes, archivos o ejecuciones automáticas se comporta como `--detalle` para no colgar el proceso.
- `pokemon-tournament.ts` crea el narrador y lo pasa a los demos mediante `DemoContext`.
- `Tournament` acepta un tercer parámetro opcional `narrator?`, así que `new Tournament(service, simulator)` sigue funcionando.
- El Ejercicio 9 no narra el caso límite de 50 rondas: mostraría demasiados turnos para un simple ejemplo.
- En la Parte 5 y en el Ejercicio 10, los cronómetros incluyen la narración (y las pausas de `--paso`). Para medir rendimiento, corré esos demos sin narración.

---

## 2. Mapa del proyecto

```text
ejercicio-torneo-pokemon/
├── pokemon-tournament.ts   ← punto de entrada y selector de demos
├── src/                    ← código de producción
│   ├── types.ts            ← contratos de datos
│   ├── utils.ts            ← normalización y mensajes de error
│   ├── errors.ts           ← PokemonNotFoundError
│   ├── async.ts            ← sleep y settleValid
│   ├── retry.ts            ← retry<T>
│   ├── transform.ts        ← Ejercicio 1
│   ├── pokemon-api.ts      ← Ejercicios 2, 3 y 4 + listado del Bonus 2
│   ├── comparator.ts       ← Ejercicios 5 y 6
│   ├── cache.ts            ← Ejercicio 7
│   ├── service.ts          ← Ejercicio 8
│   ├── damage.ts           ← estrategias de daño del Bonus 3
│   ├── battle.ts           ← Ejercicio 9
│   ├── battle-narrator.ts  ← narración de batallas (solo presentación)
│   ├── tournament.ts       ← Ejercicio 10
│   ├── timeout.ts          ← Bonus 1
│   ├── random.ts           ← Bonus 2
│   └── type-chart.ts       ← tabla de tipos del Bonus 3
├── test/                   ← solo pruebas
│   ├── fixtures.ts         ← respuestas falsas de PokeAPI
│   └── stubs.ts            ← fetch falso y helpers
├── demos/                  ← un archivo por demo
│   ├── exercise-01.ts … exercise-10.ts
│   ├── part5.ts
│   └── bonus-01.ts … bonus-03.ts
├── GUIA-COMPLETA.md        ← este documento
├── README.md               ← guía desde cero
├── package.json
└── tsconfig.json
```

### La regla de oro de la organización

| Carpeta | Qué contiene | Qué NO contiene |
|---|---|---|
| `src/` | La lógica real: tipos, API, caché, batalla, torneo. | Fixtures, stubs, `console.log` de demos. |
| `test/` | Datos y herramientas para probar. | Lógica de producción. |
| `demos/` | Funciones que muestran y verifican. | Clases del dominio. |
| `pokemon-tournament.ts` | Orquestación y selección por argumento. | Lógica de negocio. |

Separar estos mundos fue la limpieza más importante: antes todo vivía en un archivo de casi 1500 líneas.

---

## 3. TypeScript mínimo para leer el código

TypeScript es JavaScript **con tipos**. Los tipos no existen cuando el programa corre: Node los borra. Sirven para que el editor y `tsc` te avisen antes de ejecutar.

### 3.1 `interface`: describir la forma de un objeto

En `src/types.ts`:

```ts
export interface Pokemon {
  id: number;
  name: string;
  hp: number;
  attack: number;
  defense: number;
  speed: number;
  types: string[];
}
```

`interface` dice qué propiedades tiene un objeto y de qué tipo. No crea el objeto: solo lo describe.

- `PokemonAPIResponse` describe **lo que devuelve PokeAPI**.
- `Pokemon` describe **lo que usa el torneo**.

Separarlos es una barrera: si la API agrega `sprites`, `weight` o cambia el orden de las estadísticas, nuestro modelo no se rompe.

### 3.2 `type`: alias de un tipo

```ts
export type PokemonStat = keyof Pick<
  Pokemon,
  'hp' | 'attack' | 'defense' | 'speed'
>;
```

Se lee de adentro hacia afuera:

1. `Pick<Pokemon, 'hp' | ...>` toma solo esas cuatro propiedades de `Pokemon`.
2. `keyof` obtiene las claves de ese objeto.
3. Resultado: `'hp' | 'attack' | 'defense' | 'speed'`.

Es una **unión de literales**: una variable de tipo `PokemonStat` solo puede valer uno de esos cuatro strings.

### 3.3 Unión de tipos

```ts
function fetchPokemon(identifier: string | number): Promise<Pokemon> { ... }
```

`string | number` significa "puede ser un string o un number". Es útil porque PokeAPI acepta tanto `"pikachu"` como `25`.

### 3.4 `Record<K, V>`

```ts
const sampleById: Record<string, PokemonAPIResponse> = {
  '1': bulbasaurSample,
  '4': charmanderSample,
};
```

`Record<string, PokemonAPIResponse>` es un objeto tipo diccionario: claves string, valores `PokemonAPIResponse`.

### 3.5 Genéricos

Un genérico es un **tipo que se completa después**:

```ts
class Cache<K, V> { ... }
```

- `K` es el tipo de la clave.
- `V` es el tipo del valor.

Cuando escribís `new Cache<string, Promise<Pokemon>>()`, `K` pasa a ser `string` y `V` pasa a ser `Promise<Pokemon>`.

Lo mismo con `<T>`:

```ts
function retry<T>(fn: () => Promise<T>): Promise<T> { ... }
```

`retry` no sabe si devuelve un `Pokemon`, un `string` o un número. El llamador lo decide.

### 3.6 Restricciones: `K extends keyof T`

```ts
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
```

`K extends keyof T` significa: "`key` tiene que ser una clave válida de `obj`". Así `getProperty(pokemon, 'speed')` es válido, pero `getProperty(pokemon, 'mana')` no compila.

El retorno `T[K]` es el tipo de esa propiedad: para `'speed'` es `number`, para `'name'` es `string`.

### 3.7 `unknown` y `never`

- `unknown` es "no sé qué es". Obliga a comprobar antes de usarlo. Se usa en `catch (error)`.
- `never` es "esto no termina nunca". Aparece en el bucle infinito de `retry` que solo sale con `return` o `throw`.

### 3.8 `as`: afirmación de tipo

```ts
const data = (await response.json()) as PokemonAPIResponse;
```

`response.json()` devuelve `any` (o `unknown`). Con `as` le decimos al compilador: "confiá en mí, esto tiene forma de `PokemonAPIResponse`". Es una promesa, no una validación en tiempo de ejecución.

### 3.9 `import type`

```ts
import type { Pokemon } from './types.ts';
```

`import type` importa **solo el tipo**, no el valor. Como los tipos se borran, esta importación no genera código en tiempo de ejecución. Ayuda a evitar dependencias circulares.

---

## 4. Sintaxis de funciones, explicada con el código

### 4.1 Declaración de función

```ts
export function transformPokemon(data: PokemonAPIResponse): Pokemon {
  // ...
}
```

Partes:

| Parte | Significado |
|---|---|
| `export` | Se puede importar desde otro archivo. |
| `function` | Declaración de función tradicional. |
| `transformPokemon` | Nombre. |
| `(data: PokemonAPIResponse)` | Parámetro y su tipo. |
| `: Pokemon` | Tipo del valor que devuelve. |
| `{ ... }` | Cuerpo. |

### 4.2 Función flecha (arrow function)

```ts
const getStat = (statName: string): number => {
  const stat = data.stats.find((s) => s.stat.name === statName);
  return stat ? stat.base_stat : 0;
};
```

Una arrow function es una función guardada en una variable. Se usa mucho como callback:

```ts
identifiers.map((id) => fetchPokemon(id));
```

Acá `(id) => fetchPokemon(id)` es una función que se pasa a `map`. `map` la llama una vez por cada elemento.

### 4.3 Callback

Un callback es una función que **otra función recibe y ejecuta**.

```ts
export function makeFetchStub(route: FetchRoute): typeof fetch {
  return (async (input: unknown) => route(String(input))) as typeof fetch;
}
```

`makeFetchStub` recibe `route` y la ejecuta cuando alguien llama al `fetch` falso. `route` es un callback.

### 4.4 Función de orden superior

Una función de orden superior (HOF) es la que **recibe o devuelve** funciones.

En el código:

- `makeFetchStub(route)` recibe una función.
- `comparePokemonByStat(stat)` devuelve una función.
- `retry(fn, options)` recibe una función y la ejecuta varias veces.
- `withFetchStub(stub, fn)` recibe dos funciones.
- `setTimeout` recibe un callback.

### 4.5 Closure

Una closure es una función que **recuerda las variables del lugar donde fue creada**.

```ts
export function comparePokemonByStat(
  stat: PokemonStat
): (a: Pokemon, b: Pokemon) => number {
  return (a: Pokemon, b: Pokemon) => {
    return getProperty(a, stat) - getProperty(b, stat);
  };
}
```

La función que se devuelve usa `stat` aunque `comparePokemonByStat` ya terminó. Eso es una closure.

Otro ejemplo, en `transformPokemon`, `getStat` recuerda `data`.

### 4.6 Parámetros con valor por defecto

```ts
export async function fetchPokemon(
  identifier: string | number,
  maxAttempts: number = 3
): Promise<Pokemon> { ... }
```

Si llamás `fetchPokemon('pikachu')`, `maxAttempts` vale `3`. Si llamás `fetchPokemon('pikachu', 5)`, vale `5`.

### 4.7 Parámetros opcionales

```ts
interface RetryOptions {
  maxAttempts?: number;
  baseDelayMs?: number;
  shouldRetry?: (error: unknown) => boolean;
  onRetry?: (error: unknown, attempt: number, delay: number) => void;
}
```

El `?` significa "esta propiedad puede no estar". Por eso `retry` usa valores por defecto al desestructurar:

```ts
const {
  maxAttempts = 3,
  baseDelayMs = 300,
  shouldRetry = () => true,
  onRetry,
} = options;
```

### 4.8 Desestructuración

```ts
const { maxAttempts = 3, baseDelayMs = 300 } = options;
```

Es una forma corta de leer propiedades de un objeto y guardarlas en variables.

### 4.9 Funciones asíncronas

```ts
export async function fetchPokemonOnce(
  identifier: string | number
): Promise<Pokemon> {
  const response = await fetch(url);
  // ...
}
```

- `async` marca la función como asíncrona.
- Una función `async` **siempre devuelve una `Promise`**.
- `await` espera el resultado de una promesa, sin bloquear el resto del programa.
- El tipo de retorno se escribe `Promise<Pokemon>`, no `Pokemon`.

### 4.10 Métodos de clase

```ts
class Cache<K, V> {
  get(key: K): V | undefined { ... }
  set(key: K, value: V): void { ... }
  getStats(): CacheStats { ... }
}
```

Un método es una función que vive dentro de una clase. `void` significa "no devuelve nada útil".

### 4.11 Operador `?.` y `??`

```ts
onRetry?.(error, attempt, delay);
const latency = options.latencyMs ?? 0;
```

- `onRetry?.(...)` llama a `onRetry` **solo si existe**.
- `options.latencyMs ?? 0` usa `0` solo si `latencyMs` es `null` o `undefined`.

### 4.12 `typeof fetch`

```ts
export function makeFetchStub(route: FetchRoute): typeof fetch {
```

`typeof fetch` significa "el tipo de la función `fetch` global". Así el stub tiene la misma forma que el original. El `as typeof fetch` final le dice al compilador que confíe en la función falsa.

### 4.13 `private`

```ts
class PokemonService {
  private cache: Cache<string, Promise<Pokemon>>;
}
```

`private` significa que solo la clase puede tocar esa propiedad. Ayuda a encapsular: desde afuera no se puede hacer `service.cache = ...`.

---

## 5. Paradigmas de programación que aparecen

El proyecto es **multiparadigma**. No hay que elegir uno: cada problema se resuelve con la herramienta que mejor le calza.

### 5.1 Programación imperativa

Le decís a la máquina **paso a paso** qué hacer.

Ejemplo en `src/tournament.ts`:

```ts
let round = 1;
while (competitors.length > 1) {
  // ...
  for (let i = 0; i < competitors.length; i += 2) {
    // ...
  }
  competitors = nextRound;
  round++;
}
```

Hay variables que cambian (`round`, `competitors`) y bucles explícitos. Es la forma más directa de escribir las rondas.

### 5.2 Programación declarativa

Le decís **qué querés**, no tanto cómo.

```ts
const names = result.map((p) => p.name);
const pikachu = roster.find((p) => p.name === 'pikachu');
```

`map` y `find` expresan la intención. No escribís el `for` ni el índice.

### 5.3 Programación funcional

Se apoya en funciones puras, inmutabilidad y funciones de orden superior.

**Función pura:** misma entrada, misma salida, sin efectos secundarios.

```ts
export function transformPokemon(data: PokemonAPIResponse): Pokemon { ... }
```

No modifica `data`; devuelve un objeto nuevo.

**Inmutabilidad:**

```ts
sort(items: T[]): T[] {
  return [...items].sort(this.compareFunction);
}
```

`[...items]` crea una copia. El arreglo original no se toca.

**Funciones de orden superior:** `retry`, `makeFetchStub`, `comparePokemonByStat`, `withFetchStub`.

**Closures:** `getStat`, `comparePokemonByStat`.

### 5.4 Programación orientada a objetos

Se usan clases con estado y métodos:

- `Cache<K, V>` encapsula un `Map` y las métricas.
- `PokemonService` encapsula el caché de promesas.
- `BattleSimulator` encapsula la lógica de combate.
- `Tournament` encapsula las rondas.

También hay **composición**: `Tournament` **tiene** un `PokemonService` y un `BattleSimulator`; no hereda de ellos. Componer es más flexible que heredar.

### 5.5 Programación genérica

Permite escribir una implementación que sirve para muchos tipos sin perder tipado:

- `Comparator<T>`
- `Cache<K, V>`
- `getProperty<T, K extends keyof T>`
- `retry<T>`
- `fetchWithTimeout<T>`
- `pickRandom<T>`

Ventaja: una sola implementación, probada una vez, para muchos casos. Costo: si se abusa, el código se vuelve abstracto y difícil de leer.

### 5.6 Programación asíncrona

Es el corazón del proyecto. JavaScript tiene **un solo hilo**, pero puede esperar operaciones de entrada/salida (I/O) sin bloquearse.

- `fetch` devuelve una `Promise<Response>`.
- `await` espera sin congelar el Event Loop.
- `Promise.all` lanza todo junto y falla entero si una falla.
- `Promise.allSettled` espera a todas y devuelve el estado de cada una.
- `Promise.race` devuelve la primera que termina (éxito o error).
- `setTimeout` permite esperar un tiempo.

**Event Loop:** mientras una petición de red espera, Node puede atender otras. Por eso 4 fetches concurrentes tardan aproximadamente una latencia, no cuatro.

**Backoff exponencial:** en `retry`, la espera crece: 300ms, 600ms, 1200ms. Así no saturás al servidor.

**Timeout limpio:** `fetchWithTimeout` usa `Promise.race` y limpia el temporizador en `.finally()`. Si no lo limpiara, el `setTimeout` podría mantener vivo el proceso.

### 5.7 Preocupaciones transversales

Hay cosas que aparecen en muchos lugares y no son el núcleo del negocio:

- reintentar,
- medir tiempos,
- loguear,
- limitar el tiempo de espera,
- reemplazar `fetch` en las pruebas.

En vez de repetir esa lógica, se escribe una **función que envuelve a otra**:

```ts
withFetchStub(stub, async () => {
  // acá adentro fetch es falso
});
```

Eso es una aproximación simple a la programación orientada a aspectos, sin frameworks: se saca lo repetido a un envoltorio. En TypeScript también existen los decoradores con `@`, pero no se usaron porque el type-stripping nativo de Node no los soporta. Las funciones de orden superior son más simples y no necesitan transpilador.

---

## 6. Patrones de diseño usados

En clase vimos **Strategy, Factory, Decorator, Singleton y Composite**. En este proyecto se usan los primeros cuatro; Composite queda exonerado. No se introducen otros patrones.

### 6.1 Strategy

**Problema:** el algoritmo es el mismo, pero una parte cambia.

**Dónde está:**

1. `Comparator<T>` en `src/comparator.ts`.
2. `DamageStrategy` en `src/damage.ts`.

#### Strategy en `Comparator<T>`

```ts
export class Comparator<T> {
  private compareFunction: (a: T, b: T) => number;

  constructor(compareFunction: (a: T, b: T) => number) {
    this.compareFunction = compareFunction;
  }

  max(a: T, b: T): T { ... }
  min(a: T, b: T): T { ... }
  sort(items: T[]): T[] { ... }
}
```

`max`, `min` y `sort` son el algoritmo fijo. La **regla de comparación** se inyecta:

```ts
const porAtaque = new Comparator<Pokemon>(comparePokemonByStat('attack'));
const porVelocidad = new Comparator<Pokemon>(comparePokemonByStat('speed'));
const porNombre = new Comparator<Pokemon>((a, b) => a.name.localeCompare(b.name));
```

Si mañana querés ordenar por defensa, no tocás `Comparator`; le pasás otra función.

#### Strategy en el daño

Antes `BattleSimulator` tenía un booleano `useTypeAdvantage`. Eso obligaba a preguntar "¿uso tipos?" dentro de la batalla. Ahora recibe una estrategia:

```ts
export interface DamageStrategy {
  calculate(attacker: Pokemon, defender: Pokemon): number;
}

export class BaseDamageStrategy implements DamageStrategy { ... }
export class TypeAdvantageDamageStrategy implements DamageStrategy { ... }
```

```ts
const base = new BattleSimulator();
const conTipos = new BattleSimulator(new TypeAdvantageDamageStrategy());
```

Ganancia: una fórmula nueva se agrega como otra clase, sin modificar `BattleSimulator`.

### 6.2 Factory

**Problema:** crear objetos o funciones de forma repetida y con detalles.

**Dónde está:**

1. `comparePokemonByStat(stat)` en `src/comparator.ts`.
2. `makeFetchStub(route)` en `test/stubs.ts`.
3. `makePokedexStub(fixtures, options)` en `test/stubs.ts`.

#### Factory de comparadores

```ts
export function comparePokemonByStat(
  stat: PokemonStat
): (a: Pokemon, b: Pokemon) => number {
  return (a, b) => getProperty(a, stat) - getProperty(b, stat);
}
```

No devuelve un número: devuelve **una función comparadora**. Es una fábrica de funciones.

#### Factory de stubs

Antes cada demo repetía esto:

```ts
globalThis.fetch = (async (input: unknown) => {
  // ...
}) as typeof fetch;
```

Ahora hay una sola fábrica:

```ts
export function makeFetchStub(route: FetchRoute): typeof fetch {
  return (async (input: unknown) => route(String(input))) as typeof fetch;
}
```

Y una especializada para los fixtures:

```ts
export function makePokedexStub(fixtures, options = {}): typeof fetch {
  return makeFetchStub(async (url) => {
    const id = lastUrlSegment(url);
    // ...
  });
}
```

Eso eliminó la duplicación de stubs en los demos.

### 6.3 Decorator

**Problema:** agregar comportamiento alrededor de algo sin modificar su código.

**Dónde está:**

- `withFetchStub(stub, fn)` en `test/stubs.ts`.
- `retry(fn, options)` en `src/retry.ts` (envoltorio de reintentos).
- `fetchWithTimeout(promise, timeout)` en `src/timeout.ts` (envoltorio de tiempo).

```ts
export async function withFetchStub<T>(
  stub: typeof fetch,
  fn: () => Promise<T>
): Promise<T> {
  const realFetch = globalThis.fetch;
  globalThis.fetch = stub;

  try {
    return await fn();
  } finally {
    globalThis.fetch = realFetch;
  }
}
```

`withFetchStub` **decora** a `fn`: le agrega "fetch falso" durante su ejecución y lo restaura pase lo que pase.

`retry` decora una operación con reintentos:

```ts
await retry(() => fetchPokemonOnce('pikachu'), {
  maxAttempts: 3,
  shouldRetry: (error) => !(error instanceof PokemonNotFoundError),
});
```

> **Ojo:** los decoradores de TypeScript con `@` no funcionan con el type-stripping nativo de Node. Por eso usamos **funciones que envuelven funciones**. La idea es la misma, sin transpilador.

### 6.4 Singleton

**Problema:** garantizar que exista **una sola instancia** de algo.

**Dónde aparece la idea:** en la Parte 5, varios torneos comparten el **mismo** `PokemonService` para medir caché caliente:

```ts
const service = new PokemonService();
const tournament = new Tournament(service, simulator);
```

Eso no es un Singleton global: la instancia se pasa **explícitamente**. Es la forma sana.

**Por qué no usamos un Singleton global para el servicio:**

- Es estado global compartido.
- Los tests se pisan entre sí.
- Las dependencias quedan ocultas: no ves en la firma quién usa qué.
- Hay que resetear el estado a mano.

En Node, si querés un Singleton "gratis", alcanza con exportar una instancia desde un módulo:

```ts
export const service = new PokemonService();
```

El módulo se evalúa una sola vez y todos comparten la instancia. Pero para lógica de negocio conviene **inyectar** la instancia por constructor, como hace `Tournament`.

**Regla:** Singleton solo para recursos realmente únicos (configuración global, conexión a una base). No para servicios de negocio.

### 6.5 Composite (exonerado)

Composite se usa para tratar **un árbol** como si fuera una hoja. El torneo es un árbol: una final contiene semifinales, que contienen cuartos, etc.

Se podría modelar con clases `Match`, `Bye` y `Round`, todas con un método `play()`. Pero para 8 competidores y una sola eliminación, eso agrega varias clases y una indirección que no paga su costo. El `while` + `for` de `Tournament` es más corto y se entiende de una.

**Decisión:** no se implementa Composite. Queda como idea para una versión con doble eliminación, grupos o llaves de tamaño variable.

### 6.6 Resumen de patrones

| Patrón | Dónde | Qué resuelve | ¿Se usa? |
|---|---|---|---|
| **Strategy** | `Comparator<T>`, `DamageStrategy` | Cambiar la regla sin cambiar el algoritmo. | Sí |
| **Factory** | `comparePokemonByStat`, `makeFetchStub`, `makePokedexStub` | Crear comparadores y stubs sin repetir. | Sí |
| **Decorator** | `withFetchStub`, `retry`, `fetchWithTimeout` | Agregar comportamiento alrededor de una función. | Sí |
| **Singleton** | Instancia compartida de `PokemonService` (explícita) | Una sola instancia cuando hace falta. | Solo como idea; se prefiere inyección. |
| **Composite** | Árbol de llaves | Tratar hojas y grupos igual. | No: overkill para este torneo. |

---

## 7. Recorrido ejercicio por ejercicio

### Ejercicio 1 — Transformar la respuesta

**Archivo:** `src/transform.ts`  
**Demo:** `demos/exercise-01.ts`

`transformPokemon` convierte `PokemonAPIResponse` en `Pokemon`:

- Busca cada estadística por **nombre**, no por posición.
- Si falta una, devuelve `0`.
- Convierte `types: [{ type: { name } }]` en `types: string[]`.

**Conceptos:** función pura, closure, `find`, `map`, programación declarativa.

### Ejercicio 2 — Fetch con normalización y reintentos

**Archivo:** `src/pokemon-api.ts`  
**Demo:** `demos/exercise-02.ts`

Se separa en dos:

1. `fetchPokemonOnce`: **un solo intento**. Normaliza, arma la URL, distingue 404 de error transitorio y transforma.
2. `fetchPokemon`: usa `retry` con `shouldRetry`.

```ts
return retry(() => fetchPokemonOnce(identifier), {
  maxAttempts,
  shouldRetry: (error) => !(error instanceof PokemonNotFoundError),
  onRetry: (_error, attempt, delay) => { ... },
});
```

**Por qué separar:** el intento y la política de reintentos son responsabilidades distintas. Así `retry` se reutiliza en cualquier operación.

**Conceptos:** `async/await`, `throw`, `instanceof`, backoff exponencial, error de dominio.

### Ejercicio 3 — Carga concurrente

**Archivo:** `src/pokemon-api.ts` (`fetchMultiplePokemon`)  
**Demo:** `demos/exercise-03.ts`

```ts
return Promise.all(identifiers.map((id) => fetchPokemon(id)));
```

`map` crea un arreglo de promesas **sin esperarlas**. `Promise.all` las espera a todas.

**Fail-fast:** si una falla, todo el lote falla. Es útil cuando necesitás **todos** los datos o ninguno.

**Conceptos:** concurrencia, Event Loop, `Promise.all`.

### Ejercicio 4 — Carga resiliente

**Archivo:** `src/pokemon-api.ts` (`fetchMultiplePokemonResilient`)  
**Helper:** `settleValid` en `src/async.ts`  
**Demo:** `demos/exercise-04.ts`

```ts
return settleValid(
  identifiers,
  (id) => fetchPokemon(id),
  (id, reason) => console.warn(`⚠️ No se pudo cargar "${id}": ...`)
);
```

`Promise.allSettled` espera a **todas**, sin importar si fallan. `settleValid` filtra las que salieron bien y avisa por las que fallaron.

**Diferencia clave:** el lote sobrevive a un error. Es lo que necesita el torneo: si un Pokémon no existe, los demás siguen compitiendo.

**Conceptos:** `Promise.allSettled`, unión discriminada (`status: 'fulfilled' | 'rejected'`), reutilización.

### Ejercicio 5 — `Comparator<T>`

**Archivo:** `src/comparator.ts`  
**Demo:** `demos/exercise-05.ts`

`Comparator<T>` guarda una función de comparación y ofrece `max`, `min` y `sort`.

- `sort` copia el arreglo: no muta.
- El mismo `Comparator<T>` sirve para números, strings o Pokémon.

**Conceptos:** genéricos, Strategy, inmutabilidad.

### Ejercicio 6 — `getProperty` y comparador por estadística

**Archivo:** `src/comparator.ts`  
**Demo:** `demos/exercise-06.ts`

```ts
getProperty<T, K extends keyof T>(obj: T, key: K): T[K]
```

Lee una propiedad conservando su tipo. Luego `comparePokemonByStat(stat)` fabrica un comparador para la estadística pedida.

**Conceptos:** genéricos con restricción, Factory, closure.

### Ejercicio 7 — `Cache<K, V>`

**Archivo:** `src/cache.ts`  
**Demo:** `demos/exercise-07.ts`

Envuelve un `Map<K, V>` y cuenta:

- `hits`: `get` encontró la clave.
- `misses`: `get` no la encontró.
- `size`: cuántas entradas hay.
- `hitRate`: porcentaje de aciertos.

`has` **no** altera las métricas: es solo una consulta de estado.

**Conceptos:** genéricos, encapsulamiento, `Map`, estado interno.

### Ejercicio 8 — `PokemonService`

**Archivo:** `src/service.ts`  
**Demo:** `demos/exercise-08.ts`

Es el Recepcionista con Memoria:

- Normaliza la clave.
- Consulta el caché.
- Si no está, guarda la **promesa en vuelo** antes de esperarla.
- Al resolver, registra alias por `id` y por `name`.
- Si falla, borra la entrada para permitir reintentos futuros.

**Por qué guardar la promesa y no el valor:** si guardaras el `Pokemon` recién después del `await`, cinco llamadas simultáneas verían el caché vacío y lanzarían cinco fetches. Al guardar la promesa en el mismo tick, la segunda llamada reutiliza la misma petición.

**Resultado esperado:** `getBatch([1, 25, 1, 4, 25])` → 3 fetches, 2 hits.

**Conceptos:** caché, concurrencia, promesas, normalización, encapsulamiento.

### Ejercicio 9 — `BattleSimulator`

**Archivo:** `src/battle.ts`  
**Demo:** `demos/exercise-09.ts`

- Usa `Comparator<Pokemon>` por `speed` para decidir quién ataca primero.
- Guarda el HP en objetos locales `{ pokemon, hp }` que se intercambian juntos.
- El daño sale de ataque y defensa.
- Tope de 50 rondas.
- No modifica el HP de los Pokémon originales.
- Guarda cada turno en `BattleResult.turns` para que el narrador pueda mostrarlo después.

**Conceptos:** Strategy, objetos locales, simulación por turnos, límites, separación entre lógica y presentación.

### Ejercicio 10 — `Tournament`

**Archivo:** `src/tournament.ts`  
**Demo:** `demos/exercise-10.ts`

- Carga competidores con `getBatchResilient`.
- Si no hay ninguno, lanza un error.
- Muestra el ranking por ataque.
- Corre rondas eliminatorias de a dos.
- Si hay cantidad impar, el último pasa directo (bye).
- Devuelve el campeón.

**Inyección por constructor:**

```ts
constructor(
  service: PokemonService,
  simulator: BattleSimulator,
  narrator?: BattleNarrator
)
```

El torneo **no fabrica** sus dependencias: se las pasan. Eso permite cambiar el servicio, usar un simulador distinto o probar con fakes. Es un requisito del enunciado y una buena práctica. El tercer parámetro es opcional: `new Tournament(service, simulator)` sigue siendo válido y no imprime la narración.

**Ojo con los tiempos:** si usás `--detalle` o `--paso`, los `console.time` de este demo incluyen la impresión de los turnos y las pausas. Para comparar caché fría y caliente, corré el Ejercicio 10 sin narración.

### Parte 5 — Experimentos

**Archivo:** `demos/part5.ts`

Cuatro experimentos con `console.time`:

1. Secuencial vs. concurrente → ~4× más rápido.
2. Deduplicación y caché → 3 fetches, 2 hits.
3. Torneo con caché fría/parcial.
4. Torneo con caché caliente → ~1ms contra ~60ms.

Usa latencia fija de 50ms para que las cifras sean reproducibles.

**Ojo con los tiempos:** los cronómetros de la Parte 5 incluyen la narración si corrés el demo con `--detalle` o `--paso`. Para medir rendimiento, usá la ejecución normal (sin esos flags).

### Bonus 1 — Timeout

**Archivo:** `src/timeout.ts`  
**Demo:** `demos/bonus-01.ts`

`fetchWithTimeout` compite entre la promesa real y un temporizador:

```ts
return Promise.race([promise, timeoutPromise]).finally(() => {
  clearTimeout(timerId);
});
```

El `.finally()` limpia el temporizador en éxito y en timeout. Sin eso, el `setTimeout` podría mantener vivo el proceso.

### Bonus 2 — Torneo aleatorio

**Archivos:** `src/pokemon-api.ts` (`fetchFirstGenerationNames`), `src/random.ts` (`pickRandom`)  
**Demo:** `demos/bonus-02.ts`

- Trae los nombres de los primeros 151 Pokémon.
- `pickRandom` usa Fisher-Yates: mezcla una copia y corta.
- Elige 8 sin repetir.
- Corre un torneo completo con esos 8.

**Por qué Fisher-Yates:** es muestreo sin reemplazo en O(n). No hay que reintentar si sale repetido.

### Bonus 3 — `retry<T>` y ventajas de tipo

**Archivos:** `src/retry.ts`, `src/damage.ts`, `src/type-chart.ts`  
**Demo:** `demos/bonus-03.ts`

Dos partes:

1. **`retry<T>` genérico:** sirve para cualquier operación asíncrona. `shouldRetry` decide si un error es definitivo; `onRetry` permite loguear.
2. **Ventaja de tipo:** `TypeAdvantageDamageStrategy` aplica la tabla de tipos. El mismo combate cambia:

```text
Sin tipos: bulbasaur venció a charmander en 6 rondas!
Con tipos: charmander venció a bulbasaur en 3 rondas!
```

La tabla es un subconjunto del chart oficial. Lo que no aparece es neutro (1x). La inmunidad (0x) hace 0 de daño; el resto tiene piso de 1.

---

## 8. Zoom a las piezas importantes

### 8.1 El caché de promesas en vuelo

```ts
const requestPromise = fetchPokemon(key)
  .then((pokemon) => {
    this.cache.set(String(pokemon.id), requestPromise);
    this.cache.set(pokemon.name.toLowerCase(), requestPromise);
    return pokemon;
  })
  .catch((error) => {
    this.cache.delete(key);
    throw error;
  });

this.cache.set(key, requestPromise);
return requestPromise;
```

La clave es el orden:

1. Se crea la promesa.
2. Se guarda en caché **antes** de esperarla.
3. Recién después se retorna.

Así, dos llamadas que llegan en el mismo tick encuentran la misma promesa.

### 8.2 Los alias del caché

Cuando se resuelve el Pokémon 25:

- se guarda `"25"` → promesa,
- se guarda `"pikachu"` → promesa.

Por eso `service.getPokemon('Pikachu')` después es un hit sin nueva petición.

### 8.3 El ranking del torneo

```ts
const rankedByAttack = this.attackComparator
  .sort(competitors)
  .reverse();
```

`sort` devuelve ascendente. `reverse` lo da vuelta para mostrar de mayor a menor. El `sort` original no muta `competitors` porque `Comparator.sort` copia.

### 8.4 La batalla

```ts
let attacker = { pokemon: first, hp: first.hp };
let defender = { pokemon: second, hp: second.hp };

while (...) {
  const damage = this.damageStrategy.calculate(
    attacker.pokemon,
    defender.pokemon
  );
  defender.hp -= damage;
  [attacker, defender] = [defender, attacker];
}
```

El HP viaja **junto** al Pokémon. Si usáramos dos números sueltos, al intercambiar atacante y defensor podríamos perder de quién es cada HP.

### 8.5 El timeout

`Promise.race` no cancela la promesa original: solo deja de esperar la primera que termine. Para cancelar una conexión real de `fetch` se usa `AbortSignal.timeout`:

```ts
fetch(url, { signal: AbortSignal.timeout(3000) });
```

El bonus muestra el race y aclara esta diferencia.

### 8.6 El backoff

```ts
const delay = baseDelayMs * 2 ** (attempt - 1);
```

- Intento 1: 300ms.
- Intento 2: 600ms.
- Intento 3: 1200ms.

Esto evita golpear al servidor cada vez más rápido cuando está caído.

### 8.7 El narrador no pelea

`BattleSimulator.battle()` sigue siendo síncrono. Al terminar, devuelve un
`BattleResult` con el resumen y el historial de turnos:

```ts
export interface BattleTurn {
  round: number;
  attacker: Pokemon;
  defender: Pokemon;
  damage: number;
  attackerHp: number;
  defenderHp: number;
}
```

`BattleNarrator` recibe ese resultado y lo imprime. No decide el ganador, no
vuelve a calcular el daño y no modifica el HP. Esa separación permite mostrar la
pelea sin meter `await` dentro del simulador ni cambiar su contrato.

Como el atacante y el defensor se alternan, el narrador usa el `id` del atacante
para saber a qué columna del panel corresponde cada HP. Así el panel mantiene
siempre el mismo orden, aunque el turno lo juegue el otro Pokémon.

---

## 9. Pruebas, fixtures y stubs

### 9.1 Fixtures

Un **fixture** es un dato de prueba con la misma forma que el dato real. En `test/fixtures.ts` están `bulbasaurSample`, `charmanderSample`, etc.

Sirven para que los demos sean deterministas y no dependan de internet.

### 9.2 Stub

Un **stub** es un reemplazo falso de una función. Acá reemplazamos `globalThis.fetch` para que devuelva fixtures.

```ts
await withFetchStub(
  makePokedexStub(sampleById, { latencyMs: 20 }),
  async () => {
    // acá adentro fetch es falso
  }
);
```

`withFetchStub` restaura el `fetch` real en `finally`, incluso si el demo falla.

### 9.3 Por qué no se intercepta `console.log`

La versión anterior de `demoExercise8` reemplazaba `console.log` para contar hits. Era frágil. Ahora se usan las métricas reales del caché (`getCacheStats`) y el contador de peticiones del stub. Menos magia, más confiable.

### 9.4 Por qué los demos no son tests automáticos

Los demos imprimen `✅` o `❌`, pero no fallan el proceso. Son **verificaciones visuales** pensadas para una clase. Si quisieras tests automáticos, podrías usar `node:test` y convertir cada `✅` en un `assert`.

---

## 10. Manejo de errores

### 10.1 Error definitivo vs. transitorio

- **404:** el Pokémon no existe. `PokemonNotFoundError`. No se reintenta.
- **5xx, 429, red caída:** error transitorio. Se reintenta con backoff.

La distinción vive en `fetchPokemonOnce` (clasifica) y en `fetchPokemon` (decide reintentar).

### 10.2 Relanzar, no tragar

```ts
.catch((error) => {
  this.cache.delete(key);
  throw error;
});
```

El servicio limpia la entrada y **relanza**. Quien llama decide qué hacer. No se loguea dos veces el mismo error.

### 10.3 Errores en lote

- `Promise.all`: un error tumba todo.
- `Promise.allSettled` + `settleValid`: los errores se reportan y el resto sigue.

El torneo usa la versión resiliente: un invitado inválido no cancela el torneo.

---

## 11. Decisiones de limpieza

La versión inicial era un solo archivo con producción, fixtures, stubs y demos mezclados. Se separó así:

| Antes | Ahora |
|---|---|
| Un archivo de ~1500 líneas | `src/`, `test/`, `demos/` y un entrypoint chico |
| Stubs repetidos en cada demo | `makeFetchStub` y `makePokedexStub` (Factory) |
| `try/finally` repetido para restaurar `fetch` | `withFetchStub` (Decorator) |
| Lógica de `allSettled` duplicada | `settleValid` en `src/async.ts` |
| Booleano `useTypeAdvantage` | `DamageStrategy` (Strategy) |
| `TYPE_ADVANTAGE` después de la clase que lo usaba | `src/type-chart.ts`, importado arriba |
| `console.log` interceptado en el Ejercicio 8 | métricas reales del caché |
| `main()` corría todo siempre | selector por argumento |
| Sin chequeo de tipos | `tsconfig.json` + `npm run typecheck` |
| Números mágicos sueltos | constantes con nombre (`MAX_BATTLE_ROUNDS`, `LATENCY_MS`, etc.) |

### Lo que se conservó a propósito

- **El caché** y sus métodos `clearCache` / `getCacheSize`: los pide el enunciado.
- **La inyección por constructor** de `Tournament(service, simulator)`: la pide el enunciado.
- **Los mensajes exactos** de los demos (`✅`, `🔁`, `⚠️`): sirven para comparar con la salida esperada.
- **La ejecución con `node pokemon-tournament.ts`**: no hace falta transpilador.

---

## 12. Cómo extenderlo

### Agregar un criterio de orden

```ts
const porDefensa = new Comparator<Pokemon>(comparePokemonByStat('defense'));
```

No tocás `Comparator`.

### Agregar una fórmula de daño

```ts
export class CriticalDamageStrategy implements DamageStrategy {
  calculate(attacker: Pokemon, defender: Pokemon): number {
    // ...
  }
}
```

Se la pasás a `BattleSimulator` y listo.

### Agregar un Pokémon al fixture

Agregá su respuesta en `test/fixtures.ts` y sumalo a `sampleById`.

### Agregar un demo

Creá `demos/mi-demo.ts`, exportá `demoMiDemo` y agregalo a `DEMOS` en `pokemon-tournament.ts`.

Si tu demo ejecuta batallas y querés que respete `--detalle`/`--paso`, recibí un `DemoContext = {}` como parámetro y pasale `context.narrator` al torneo o llamá a `context.narrator.narrate(result)` después de cada `battle()`.

### Correr solo un demo

```bash
node pokemon-tournament.ts 7
node pokemon-tournament.ts bonus-2
```

---

## 13. Glosario

| Término | Qué es |
|---|---|
| **API** | Interfaz para pedir datos a otro programa. Acá, PokeAPI. |
| **Async/await** | Forma de escribir código asíncrono de manera secuencial. |
| **Backoff** | Esperar cada vez más entre reintentos. |
| **Callback** | Función que se pasa a otra función para que la ejecute. |
| **Caché** | Guardar resultados para no repetir trabajo. |
| **Closure** | Función que recuerda variables de su contexto. |
| **Concurrencia** | Varias tareas avanzan sin esperarse una a una. |
| **Event Loop** | Mecanismo de JavaScript para atender tareas mientras otras esperan. |
| **Factory** | Función o clase que crea otras cosas. |
| **Fixture** | Dato de prueba con forma real. |
| **Genérico** | Tipo que se completa después (`<T>`). |
| **HOF** | Función de orden superior: recibe o devuelve funciones. |
| **Hit / miss** | Acierto / fallo de caché. |
| **Inmutabilidad** | No modificar los datos originales. |
| **Inyección de dependencias** | Pasar las dependencias desde afuera. |
| **Promesa** | Valor futuro que puede cumplirse o fallar. |
| **Stub** | Reemplazo falso de una función para probar. |
| **Strategy** | Patrón que permite cambiar una regla sin cambiar el algoritmo. |
| **Type stripping** | Borrar los tipos de TypeScript al ejecutar. |

---

## 14. Chuleta rápida

```ts
// Función con tipos
function suma(a: number, b: number): number { return a + b; }

// Arrow function
const suma = (a: number, b: number): number => a + b;

// Async
async function traer(): Promise<Pokemon> { ... }

// Genérico
function identidad<T>(x: T): T { return x; }

// Restricción
function propiedad<T, K extends keyof T>(obj: T, key: K): T[K] { ... }

// Unión
let id: string | number;

// Opcional
interface Opciones { timeout?: number; }

// Valor por defecto
function f(x: number = 3) { ... }

// Desestructuración
const { timeout = 5000 } = opciones;

// Promise.all / allSettled / race
await Promise.all([...]);
await Promise.allSettled([...]);
await Promise.race([...]);

// Crear una promesa
new Promise<void>((resolve) => setTimeout(resolve, 300));

// Imports
import { algo } from './archivo.ts';
import type { Pokemon } from './types.ts';
```

---

## Cierre

Si entendiste estas tres ideas, entendiste el proyecto:

1. **Los datos se transforman y se cachean** antes de usarse.
2. **Las operaciones lentas se esperan sin bloquear** (async/await, `Promise.all`, `allSettled`).
3. **Las reglas que cambian se inyectan** (Strategy) y **lo repetido se envuelve** (Decorator/Factory).

El resto son detalles de Pokémon. 🎮
