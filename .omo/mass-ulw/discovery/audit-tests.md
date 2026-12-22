# Audit de cobertura de tests — Cinetika

Fecha: 2026-12-22 · Comando verificado: `cd /home/navaris/Proyectos/Cinetika && node --test test/`
Resultado: **49 tests, 49 pass, 0 fail** (~148 ms).

Módulos: `src/{color,exportacion,expresiones,geometria,gif,grafos,primitivas,ruido}.js`, uno a uno espejados por `test/*.test.js`. Sin módulo huérfano: todo archivo de `src` tiene archivo de test.

---

## Matriz por módulo

### src/color.js — `hex(g, i, s)`
| Función | Testeada | Edge cases |
|---|---|---|
| `hex` | Sí (5 asserts + clamp/redondeo) | ✔ NaN canal →produce `'#NaNNaN…'` sin error; ✔ `s=''` default; ✘ índice fuera de rango; ✘ canales negativos < -255 |

Veredicto: bien cubierto. El caso NaN es raro (viene de canvas `ImageData`, siempre entero) — ruido, no vale la pena.

### src/primitivas.js — `clamp, lerp, mod, T, R, bayer`
| Función | Testeada | Edge cases |
|---|---|---|
| `clamp` | Sí (bounds, default 0..1) | ✘ NaN → propaga NaN (aceptable) |
| `lerp` | Sí (u=0, 0.5, 1) | ✔ |
| `mod` | Sí (negativo) | ✘ `mod(x, 0)` → NaN; ✘ `mod(x, 0.5)` fraccionario |
| `T`, `R` | Sí | — |
| `bayer` | Longitud + 2 valores | ✘ los 16 valores exactos (una permutación rota pasaría con length+2 checks) |

Veredicto: suficiente para el uso real. `bayer` full-array es barata y cacha permutaciones — worth adding, lo demás ruido.

### src/ruido.js — `rng, hash, noise, fbm`
| Función | Testeada | Edge cases |
|---|---|---|
| `rng` | Determinismo, rango 0..1 sobre 1000 seeds | ✔ semilla no-finite (código la coacciona a 0, sin test) |
| `hash` | Determinismo + rango | ✔ |
| `noise` | Determinismo, finito | ✘ simetría `noise(x,y) === noise(y,x)` (invariante estructural del simplex); ✘ rango acotado (|noise| ≤ ~70); ✘ parámetro `z` (nunca pasa z≠0 salvo una vez) |
| `fbm` | Octavas, clamp 1..8 | ✔ `o=0≡1`, `o=99≡8` — buena cobertura |

Veredicto: decente. `noise` symmetry y rango son invariantes baratas — worth adding.

### src/exportacion.js — `csv(g)`
| Función | Testeada | Edge cases |
|---|---|---|
| `csv` | Header, fila con escape de comillas, rot→grados (0 y 180) | ✘ **`count=0`** (solo header, `'\r\n'` final); ✘ caracteres no-ASCII / emoji (`charCodes` surrogate pairs); ✘ NaN/undefined en `alpha`, `x` → stringa `'NaN'` sin error |

Veredicto: `count=0` es el gap real: una regresión que reviente en input vacío (loop, join) no la cacha hoy. Worth adding. NaN/emoji = ruido.

### src/expresiones.js — `compile, funcs, ops, vars, exprCache`
| Función | Testeada | Edge cases |
|---|---|---|
| `compile` | Precedencia, unarios, ternario, errores con posición, cache 512, vars | ✘ precedencia de `^` (derecha, no left) — el operador más delicado del parser y sin test; ✘ anidación de paréntesis; ✘ números científicos `1e3`, `.5` |
| `funcs` | `sin, max, clamp, mod, fract` | ✘ `invLerp, map, step, pulse, between, if, smoothstep, atan2, pow` (solo `typeof` genérico); ✘ `invLerp(a,a,x)` guard `||1` — sin test |
| `ops` | Solo `typeof ops['+']` | ✘ **ningún operador evaluado salvo implícitamente `+*` y ternarios**; `||`/`&&`/coerción `+(a||b)`, `/`, `%`, `^` sin test |
| `vars` | `i, u, row` + rechazo de desconocida | ✔ `zzz` throws |

Veredicto: el módulo con peor relación valor/cobertura. La línea `ops` hoy se valida solo con `typeof` — un refactor que rompa la coerción `+(a||b)` pasa desapercibido. **`^` right-associativity y evaluación de `ops` son las brechas de mayor riesgo del repo.**

### src/geometria.js — `PathSet, spline, simplify, Field2D, contours, geometry, ease, wave`
| Función | Testeada | Edge cases |
|---|---|---|
| `PathSet.add` | Longitud abierta/cerrada, <2 puntos ignorado | ✘ `add([], true)` y `add([[0,0],[0,0]])` (totalLen=0 → path descartado); ✘ `closed` duplica el primer punto en `points` |
| `PathSet.sampleAt` | **NUNCA testeada** | — función pública entera sin cobertura: búsqueda binaria por cumLen, `s` fuera de rango (clamp), `curvature` |
| `spline` | Abierta/cerrada, endpoints, finite | ✘ `subdivisiones=0` → `u = k*n/0` = NaN; ✘ `puntos.length < 2`; ✘ `tensión=1` (anula suavizado) |
| `simplify` | Colineal, desvío conservado | ✘ `length<3` → devuelve `a` (guard sin test); ✘ input con duplicados / `e=0` |
| `Field2D.sampleBilinear` | Esquinas 0 y 3 | ✘ interpolación intermedia (el caso que importa); ✘ `x>1`/`x<0` (clamp) |
| `Field2D.distance` | Signo +/-, caché por `th` | ✘ magnitud (distancia euclidiana real); ✘ campo uniforme (todo dentro o todo fuera) |
| `contours` | Un círculo, bounds | ✘ `modo:'Isolíneas'` (multiples niveles, `niveles`); ✘ campo vacío (sin contornos); ✘ `longitudMínima` que descarta paths (el `res.length -= …pop()` sin test); ✘ aserción floja: solo bounds, no verifica closed ni que haya puntos |
| `geometry` | **NUNCA testeada** | — ~90 líneas, todos los switch: Polígono, Estrella, Lissajous, Superelipse, Infinito, Mariposa, Pez, Ave, Gato, Serpiente, espirales (id 7, 6 tipos), spline con rama (id 6). La función que genera toda la forma visual. |
| `ease` | Suave, Acelerar, Lineal, Escalón | ✘ `Desacelerar`, `Elástica` (ramas con `u=0`/`u=1` especiales), `Rebote` (4 segmentos piecewise) |
| `wave` | 7 formas en un punto | ✘ periódicidad (`wave(a+T) === wave(a)`), `Cuadrada` en el otro semiperiodo, `Sierra` rampa |

Veredicto: **`geometry` y `PathSet.sampleAt` son los dos huecos más grandes del repo**. `contours` con `Isolíneas` y `ease` con Rebote/Elástica también valen.

### src/gif.js — `Gif` (constructor, `frame`, `blob`)
| Función | Testeada | Edge cases |
|---|---|---|
| Constructor + header | GIF89a, w/h, NETSCAPE, GCE | ✔ |
| `frame` | Round-trip LZW con decodificador estándar (excelente), multiframe, dither cambia salida | ✘ `colors=2` (bits=1, mínimo LZW); ✘ `colors=256` (bits=8); ✘ imagen con una sola paleta (boxes colapsan); ✘ `fps` que redondea delay a 0 (`round(100/fps)`=0) |
| `blob` | Trailer `;` | ✔ |

Veredicto: la mejor cubierta del repo (decodificador LZW real, mapeo color→índice). `colors=2`/`colors=256` son los extremos del rango real (range de UI lo permite desde 2... en realidad `colors` no está en `range()`, pero el constructor lo acepta) — worth adding ambos, son 4 líneas cada uno.

### src/grafos.js — datos + helpers (`registry, idx, def, portId, fits, ordenar, defaults, range, label`)
| Función | Testeada | Edge cases |
|---|---|---|
| `registry/names/types/ports/schemas` | Longitudes 36/36/36 | ✘ coherencia tipos↔names↔ports (zip): un `split('|')` desalineado pasaría |
| `portId` | Duplicados, sufijo B | ✔ |
| `fits` | Matriz parcial | ✔ (`P↛A`, `G↛F`) |
| `ordenar` | Topológico, ciclo→null, links→null | ✘ grafo vacío → `[]`; ✘ nodos aislados |
| `defaults` | 2 campos | ✔ estructural |
| `range` | 1 entrada exacta | ✘ fallback por regex (`umbral`→[0,1], `Rot`→grados) — la mitad de la función sin tocar |
| `label` | Conocida + fallback | ✔ |
| `idx/def` | 1 tipo | ✘ `idx(tipo-inexistente)` → `-1`, `def` → `undefined.name` throw |
| `formats, corners, rings, waves, blends, modes, points, branch, font` | Solo `colors/fam` | Datos; consistencia de counts sí (36), contenido no |

Veredicto: `range` fallback y la coherencia de los 5 arrays de 36 son los puntos blandos; resto ruido.

---

## Mayores brechas de alto valor (ordenadas por riesgo de regresión silenciosa)

1. **`geometry()` (src/geometria.js) — sin ningún test.** Función núcleo que produce toda geometría visible; un typo en un `case` (p. ej. `Mariposa`, `Clotoide`) o en el `switch` de espirales no lo detecta nada. Un smoke test por primitiva (`ids 0..7`, asserts: `path.length > 0`, puntos finitos, nº de puntos ≈ resolución) atrapa el 90% de regresiones por ~30 líneas. **Prioridad 1.**
2. **`PathSet.sampleAt` — sin ningún test.** Búsqueda binaria + clamp + curvature; cualquier off-by-one en `while (b - a > 1)` pasa. Asserts: `sampleAt(0, 0)` = primer punto, `sampleAt(0, L)` = último, `sampleAt(0, -5)` clampa, tangent unitario. **Prioridad 1.**
3. **`ops` de expresiones sin evaluar (solo `typeof`).** Un test que evalúe cada op (`+(3<4)===1`, `3/0`, `5%3`, `2^3`, `&&` coerción) — 15 líneas, atrapa coerciones rotas. **Prioridad 1.**
4. **Precedencia `^` derecha** (`compile('2^3^2')({})` debe ser 512, no 64) y precedencia de unarios vs `*`. El parser es el código más frágil del repo. **Prioridad 1.**
5. **`csv` con `count=0`** — regression en input vacío (off-by-one en el header, `charCodes` vacío). 2 líneas. **Prioridad 2.**
6. **`contours` modo `Isolíneas`** — rama completa (`niveles`, segundo umbral) sin tocar; el `res.length -= pop()` de `longitudMínima` tampoco. **Prioridad 2.**
7. **`ease` Rebote/Elástica/Desacelerar** — piecewise sin verificar; `u=0/1` de Elástica tiene guard especial sin test. **Prioridad 2.**
8. **`Gif` con `colors=2` y `colors=256`** — extremos del LZW (min code size; max code size + diccionario reset en 12 bits). La imagen 100×100 ya ejercita el reset pero no decodifica. **Prioridad 2.**
9. **Coherencia estructural de grafos**: `types`/`names`/`ports`/`schemas` alineados (lengths ya testeadas, pero zip no), y fallbacks de `range`. **Prioridad 3.**
10. **`spline` con `subdivisiones=0`** (NaN silencioso) y `tensión=1`. **Prioridad 3.**

## Ruido (NO agregar)

- NaN en `hex`/`csv` (canvas da enteros; NaN solo llega de datos corruptos fuera del contrato).
- Rango exacto de `bayer` más allá de length+2 — cosmético.
- `noise` simetría — nice-to-have, bajo riesgo.
- `Field2D` default 256×256 constructor — trivial.
- Contenido de datos (`points`, `rings`, `corners`, `formats`) — snapshot de datos, no lógica.
- `wave` periódicidad — covered transitivamente por `mod`.

## Debilidades puntuales en asserts existentes

- `test('dither off por defecto y cambia la salida')`: `notDeepEqual` prueba diferencia, no dirección; si el dither se invertiera (restar 8 en vez de sumar) pasaría igual. Aceptable.
- `test('contours circulo dentro de bounds')`: solo bounds; no verifica que exista al menos un path cerrado ni longitud > 0 más allá de `paths.length >= 1` — un contorno degenerado (1 punto) pasaría.
- `test('reset de diccionario LZW con imagen grande')`: no decodifica; solo checa `at(-1) === 0`. El round-trip del test 16×16 sí valida el decoder, pero el reset >4096 códigos no se verifica contra el decodificador.
- `test('registry 36/36/36')`: lengths sí, contenido/acoplamiento no (ver Prioridad 3).

## Nota de verificación

`node --test test/` → 49 pass / 0 fail / 0 skip, ~148 ms. Todos los tests actuales pasan; ningún assert de la lista anterior está presently roto — son huecos de cobertura, no fallos latentes observados.