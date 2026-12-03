# Torneo Pokémon Asíncrono — explicado desde cero

¿Viste un proyecto lleno de archivos y no sabés por dónde empezar? Respirá. Este README está pensado para alguien que **nunca programó** o que recién arranca. No hace falta que entiendas todo de una: vamos por partes.

> Si ya sabés programar y querés la explicación técnica completa, abrí [`GUIA-COMPLETA.md`](./GUIA-COMPLETA.md).

---

## 1. ¿Qué hace este proyecto?

Es un **torneo de Pokémon** hecho en TypeScript.

El programa:

1. Pide datos de Pokémon a una API de internet (PokeAPI).
2. Los convierte a un formato simple.
3. Los guarda en un **caché** para no pedirlos dos veces.
4. Simula peleas entre ellos.
5. Arma las rondas del torneo y devuelve un campeón.

La gracia es que lo hace **sin bloquearse**: puede pedir varios Pokémon a la vez mientras espera la respuesta de internet.

---

## 2. Antes de empezar: tres palabras

No necesitás saber programar para entender estas ideas:

| Palabra | Qué significa acá |
|---|---|
| **API** | Una página web que devuelve datos en vez de imágenes. Le pedís `/pokemon/pikachu` y te devuelve un JSON con sus stats. |
| **JSON** | Un texto con forma de objeto. Se parece a `{ "name": "pikachu", "id": 25 }`. |
| **Caché** | Una caja donde guardás lo que ya pediste, para no volver a pedirlo. |

Y una más importante:

| Palabra | Qué significa acá |
|---|---|
| **Asíncrono** | El programa puede empezar algo (pedir datos) y seguir haciendo otras cosas mientras espera. No se queda congelado mirando la pantalla. |

---

## 3. Cómo ejecutarlo

### Lo más fácil

Abrí una terminal en la carpeta del proyecto y escribí:

```bash
node pokemon-tournament.ts
```

Vas a ver muchos bloques con `=== EJERCICIO N ===`, emojis `✅`, `⚠️` y al final los bonus.

### Para ver solo una parte

```bash
node pokemon-tournament.ts 4
```

Eso corre solo el Ejercicio 4. También podés probar:

```bash
node pokemon-tournament.ts 7
node pokemon-tournament.ts part5
node pokemon-tournament.ts bonus-1
```

### Mirá las batallas por dentro

Por defecto solo ves el resumen de cada pelea. Si querés espiar los turnos,
agregá `--detalle`:

```bash
node pokemon-tournament.ts 9 --detalle
node pokemon-tournament.ts 10 --detalle
node pokemon-tournament.ts bonus-3 --detalle
```

La salida muestra cada ataque y un panel de HP que baja:

```text
  charizard vs bulbasaur
  +--------------------------------------------------+
  | charizard                                        |
  | HP [####################] 78/78                  |
  | bulbasaur                                        |
  | HP [####################] 45/45                  |
  +--------------------------------------------------+
  Turno 1: charizard ataca a bulbasaur → 27 de daño
  +--------------------------------------------------+
  | charizard                                        |
  | HP [####################] 78/78                  |
  | bulbasaur                                        |
  | HP [########------------] 18/45                  |
  +--------------------------------------------------+
```

Si querés leer sin apuro, usá `--paso`. Hace lo mismo, pero espera que aprietes
`Enter` antes de cada turno:

```bash
node pokemon-tournament.ts 9 --paso
node pokemon-tournament.ts bonus-3 --paso
```

En una terminal interactiva vas a poder avanzar a tu ritmo. Si la entrada no es
una terminal (por ejemplo, un pipe o una ejecución automática), `--paso` no se
queda esperando: muestra todo de corrido, igual que `--detalle`.

Esto es **solo presentación**. No cambia el daño, el ganador ni las
verificaciones de los ejercicios.

### Si usás npm

```bash
npm start
npm run demo -- 8
```

Para el chequeo de tipos (opcional, para desarrollo):

```bash
npm install
npm run typecheck
```

> **No hace falta instalar nada para ejecutar.** Node 22.6 o superior ya entiende TypeScript y borra los tipos solo. `npm install` es únicamente para el chequeo de tipos.

---

## 4. El mapa del proyecto (versión simple)

```text
pokemon-tournament.ts   ← el director de orquesta: llama a los demos
src/                    ← la cocina: la lógica de verdad
test/                   ← los datos de mentira para probar sin internet
demos/                  ← los científicos que prueban cada cosa
```

### ¿Qué hay en `src/`?

| Archivo | Qué hace |
|---|---|
| `types.ts` | Describe la forma de los datos (`Pokemon`, `PokemonAPIResponse`). |
| `transform.ts` | Convierte la respuesta de la API a nuestro `Pokemon`. |
| `pokemon-api.ts` | Pide Pokémon a internet, con reintentos y carga múltiple. |
| `comparator.ts` | Ordena cosas (por ataque, por velocidad, etc.). |
| `cache.ts` | Guarda resultados y cuenta aciertos y fallos. |
| `service.ts` | Junta API + caché: no pide dos veces lo mismo. |
| `battle.ts` | Simula una pelea entre dos Pokémon. |
| `battle-narrator.ts` | Muestra la pelea turno por turno y los paneles de HP. |
| `tournament.ts` | Arma las rondas y busca el campeón. |
| `retry.ts` | Reintenta operaciones que fallaron. |
| `timeout.ts` | Corta algo si tarda demasiado. |
| `random.ts` | Elige Pokémon al azar sin repetir. |
| `damage.ts` | Calcula el daño de una pelea. |
| `type-chart.ts` | Tabla de ventajas de tipo (fuego le gana a planta). |

### ¿Qué hay en `test/`?

- `fixtures.ts`: respuestas falsas de PokeAPI, para que los demos funcionen **sin internet**.
- `stubs.ts`: un `fetch` falso y ayudas para probar.

### ¿Qué hay en `demos/`?

Un archivo por ejercicio. Cada uno imprime qué hace y muestra `✅` si salió bien.

---

## 5. Tu primera lectura: seguí el camino de un Pokémon

Imaginá que el programa quiere pelear con Pikachu. Este es el viaje:

### Paso 1: pedir el dato

`src/pokemon-api.ts` hace:

```ts
const response = await fetch(url);
```

`fetch` es la función que va a internet. `await` significa "esperá la respuesta, pero mientras tanto el programa puede hacer otras cosas".

Si la API devuelve un 404, el programa lanza `PokemonNotFoundError` y **no** reintenta: no tiene sentido. Si hay un error de red, sí reintenta.

### Paso 2: transformar el dato

La API devuelve algo enorme. Nosotros queremos algo simple:

```ts
{
  id: 25,
  name: 'pikachu',
  hp: 35,
  attack: 55,
  defense: 40,
  speed: 90,
  types: ['electric'],
}
```

Eso lo hace `transformPokemon` en `src/transform.ts`. Busca cada stat por nombre y arma un objeto nuevo.

### Paso 3: guardarlo en el caché

`PokemonService` (en `src/service.ts`) es como un recepcionista con memoria:

- Si ya pidió a Pikachu, lo devuelve al toque.
- Si no, lo pide y lo guarda.
- Si dos personas piden Pikachu **al mismo tiempo**, comparten la misma petición.

Ese último detalle es el más importante del proyecto. Se guarda la **promesa en vuelo**, no el resultado final.

### Paso 4: pelear

`BattleSimulator` (en `src/battle.ts`) hace que peleen por turnos:

- Quien tiene más velocidad ataca primero.
- El daño depende del ataque y la defensa.
- Hay un tope de 50 rondas.
- El HP se guarda en un objeto junto al Pokémon, para no confundirse.

### Paso 5: armar el torneo

`Tournament` (en `src/tournament.ts`) junta varios Pokémon, los ordena por ataque, los empareja y hace rondas hasta que queda uno.

Si hay cantidad impar, uno pasa directo. Eso se llama **bye**.

---

## 6. Los 10 ejercicios, en una frase cada uno

| # | Qué aprendés |
|---|---|
| 1 | Transformar datos de una API a un modelo propio. |
| 2 | Pedir datos con `fetch`, normalizar nombres y reintentar si falla la red. |
| 3 | Pedir varios Pokémon a la vez con `Promise.all`. |
| 4 | Pedir varios y tolerar errores con `Promise.allSettled`. |
| 5 | Crear un comparador genérico que sirve para cualquier tipo. |
| 6 | Leer propiedades con tipos seguros y fabricar comparadores. |
| 7 | Construir un caché con métricas. |
| 8 | Cachear **promesas en vuelo** para deduplicar peticiones. |
| 9 | Simular una batalla por turnos. |
| 10 | Armar un torneo eliminatorio. |

Después vienen:

- **Parte 5:** experimentos para medir velocidad y caché.
- **Bonus 1:** timeout.
- **Bonus 2:** torneo aleatorio de la primera generación.
- **Bonus 3:** reintentos genéricos y ventajas de tipo.

---

## 7. Lo que vas a ver en la salida

Cuando corrés todo, aparecen cosas así:

```text
=== EJERCICIO 1: transformPokemon ===

Fixture (offline): { id: 1, name: 'bulbasaur', ... }
✅ Coincide con el caso de prueba esperado
```

- `=== ... ===` es el título del bloque.
- `✅` significa que la verificación salió bien.
- `⚠️` significa que algo no se pudo probar (por ejemplo, no hay internet), pero el programa siguió.
- `❌` sería un fallo de la verificación.
- `🔁` es un reintento.
- `🌐` es una petición a la API.
- `🏆`, `⚔️`, `🎉` son adornos del torneo.

Si agregás `--detalle` o `--paso`, entre los `⚔️` también aparecen los turnos y
los paneles de HP de cada batalla.

---

## 8. Conceptos de programación que vas a ver

No hace falta memorizarlos. Los explico con ejemplos del proyecto.

### 8.1 Variable

Una caja con un nombre.

```ts
const nombre = 'pikachu';
let rondas = 0;
```

- `const` no cambia.
- `let` puede cambiar.

### 8.2 Función

Una receta: recibe ingredientes y devuelve un resultado.

```ts
function sumar(a: number, b: number): number {
  return a + b;
}
```

En TypeScript, `: number` dice que el resultado es un número. Es una ayuda para el editor; cuando el programa corre, eso desaparece.

### 8.3 Objeto

Una ficha con varios datos.

```ts
const pikachu = {
  name: 'pikachu',
  hp: 35,
  speed: 90,
};
```

Se accede con un punto: `pikachu.name`.

### 8.4 Clase

Una fábrica de objetos con funciones adentro.

```ts
class Cache<K, V> {
  get(key: K): V | undefined { ... }
  set(key: K, value: V): void { ... }
}
```

`new Cache()` crea una instancia nueva.

### 8.5 Promesa

Una promesa es un **vale por un resultado futuro**. Puede cumplirse o fallar.

```ts
const promesa = fetch('https://pokeapi.co/api/v2/pokemon/25');
```

Todavía no tenés el Pokémon: tenés la promesa de que va a llegar. Con `await` la esperás:

```ts
const response = await promesa;
```

### 8.6 `async` / `await`

```ts
async function traerPikachu() {
  const response = await fetch(url);
  const data = await response.json();
  return data;
}
```

- `async` dice "esta función va a devolver una promesa".
- `await` dice "esperá acá, pero sin congelar todo el programa".

### 8.7 Genérico

Un genérico es un tipo que se completa después.

```ts
class Cache<K, V> { ... }
```

Podés hacer `Cache<string, number>` o `Cache<string, Promise<Pokemon>>`. La misma clase sirve para muchos casos.

### 8.8 Closure

Una función que recuerda cosas de donde fue creada.

```ts
function crearSaludo(nombre: string) {
  return () => `Hola, ${nombre}`;
}
```

La función que devuelve recuerda `nombre`. En el proyecto, `comparePokemonByStat` recuerda la estadística que le pediste.

### 8.9 Función de orden superior

Una función que recibe o devuelve otra función. Por ejemplo, `map`:

```ts
const nombres = pokemones.map((p) => p.name);
```

`map` recibe la función `(p) => p.name` y la aplica a cada elemento.

---

## 9. Los patrones, sin humo

En clase vieron **Strategy, Factory, Decorator, Singleton y Composite**. Acá se usan los primeros cuatro; Composite se dejó de lado porque sería matar una mosca a cañonazos.

### Strategy

Tenés un algoritmo fijo y una regla que cambia.

- `Comparator<T>` siempre sabe hacer `max`, `min` y `sort`.
- Lo que cambia es **cómo comparar**: por ataque, por velocidad, etc.
- `DamageStrategy` siempre sabe calcular daño; lo que cambia es la fórmula (con o sin tipos).

### Factory

Una función que fabrica otra cosa.

- `comparePokemonByStat('speed')` fabrica un comparador.
- `makeFetchStub(...)` fabrica un `fetch` falso para las pruebas.

### Decorator

Una función que envuelve a otra para agregarle comportamiento.

- `withFetchStub(stub, fn)` reemplaza `fetch` mientras corre `fn` y después lo restaura.
- `retry(fn)` envuelve una operación con reintentos.

### Singleton

Una sola instancia compartida. En este proyecto **no** se usa como variable global: la instancia de `PokemonService` se pasa explícitamente a `Tournament`. Eso es más sano y más fácil de probar.

### Composite

Serviría para modelar el árbol de llaves del torneo. Para 8 competidores es demasiada estructura. Se usa un `while` con un `for` y listo.

---

## 10. Cómo leer el código sin perderte

Seguí este orden:

1. **`src/types.ts`** → entendé qué es un `Pokemon`.
2. **`src/transform.ts`** → mirá cómo se convierte la respuesta de la API.
3. **`src/pokemon-api.ts`** → mirá `fetchPokemonOnce`, `retry` y `Promise.all`.
4. **`src/cache.ts`** → entendé hits y misses.
5. **`src/service.ts`** → el caché de promesas en vuelo.
6. **`src/comparator.ts`** → el Strategy.
7. **`src/battle.ts`** → la pelea.
8. **`src/tournament.ts`** → las rondas.
9. **`demos/exercise-08.ts`** → mirá cómo se prueba todo junto.

No leas los 10 demos de corrido. Corré uno, mirá la salida y después abrí su archivo.

---

## 11. Preguntas que te podés estar haciendo

### ¿Por qué hay dos tipos de Pokémon?

- `PokemonAPIResponse`: lo que devuelve la API, con datos que no usamos.
- `Pokemon`: lo que necesitamos, limpio.

Separarlos evita que un cambio en la API rompa todo el torneo.

### ¿Por qué el caché guarda una promesa y no un Pokémon?

Porque si guardás el Pokémon recién cuando termina el `await`, varias llamadas simultáneas ven el caché vacío y piden de nuevo. Guardando la promesa **antes** de esperar, la segunda llamada reutiliza la misma petición.

### ¿Por qué hay `✅` y no tests automáticos?

Porque el objetivo es **mostrar** el comportamiento en clase. Los `✅` son verificaciones visuales. Se podrían convertir en tests con `node:test`.

### ¿Por qué algunos demos usan internet y otros no?

Los que usan fixtures funcionan siempre. Los que consultan la API real sirven para comparar; si no hay red, avisan y el programa sigue.

### ¿Por qué `node pokemon-tournament.ts` funciona sin instalar TypeScript?

Porque Node 22.6+ **borra los tipos** y ejecuta el JavaScript que queda. No los revisa; para eso está `npm run typecheck`.

---

## 12. Mini-glosario final

| Término | Explicación corta |
|---|---|
| `await` | Esperar una promesa sin bloquear todo. |
| `catch` | Atajar un error. |
| `finally` | Código que corre siempre, salga bien o mal. |
| `fetch` | Pedir algo a internet. |
| `Map` | Estructura de claves y valores. |
| `Promise` | Vale por un resultado futuro. |
| `throw` | Lanzar un error. |
| `try` | Intentar algo que puede fallar. |
| `void` | "No devuelve nada". |
| **API** | Servicio de datos. |
| **Caché** | Memoria de resultados. |
| **Fixture** | Dato de prueba. |
| **Stub** | Función falsa para probar. |
| **JSON** | Texto con forma de objeto. |

---

## 13. Próximo paso

1. Corré `node pokemon-tournament.ts 1` y mirá la salida.
2. Abrí `demos/exercise-01.ts` y `src/transform.ts`.
3. Repetí con el Ejercicio 2.
4. Cuando llegues al 8, vas a entender la joya del proyecto: el caché de promesas en vuelo.
5. Si querés la explicación profunda, seguí con [`GUIA-COMPLETA.md`](./GUIA-COMPLETA.md).

No hace falta entender todo hoy. Programar es leer, romper, arreglar y volver a leer. 💪
