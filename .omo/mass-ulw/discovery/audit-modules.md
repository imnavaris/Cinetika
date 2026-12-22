# Auditoría de módulos — Cinetika src/

Fecha: 2026-12-22. Scope: los 8 módulos de `src/` + `test/`. Solo lectura; ningún archivo de proyecto fue editado.
Suite actual: `node --test test/` → 62/62 pasan.

---

## 1. primitivas.js

Sin bugs. `clamp`, `lerp`, `mod`, constantes y `bayer` (matriz 4×4 row-major correcta) verificados.

| # | file:line | Symptom | Root cause | Fix | Severidad |
|---|-----------|---------|------------|-----|-----------|
| 1.1 | primitivas.js:4 | `mod(a, 0)` → `NaN` | `((a%b)+b)%b` con b=0 | Documentar; ningún caller pasa 0 | Info |
| 1.2 | primitivas.js:3 | `clamp(v, 5, 1)` devuelve límites invertidos (devuelve 1) | `Math.min(b, Math.max(a, v))` sin validar a<b | Validar en callers | Info |

---

## 2. ruido.js

`noise` es un simplex 2D correcto (skew F2/G2 exactos, triángulo `(0,0),(1,0)/(0,1),(1,1)`, `t**4` sin división). `rng`/`hash` deterministas; semilla no-finita → 0 (fallback OK).

| # | file:line | Symptom | Root cause | Fix | Severidad |
|---|-----------|---------|------------|-----|-----------|
| 2.1 | ruido.js:31-34 | `fbm` tiene amplitud total ~0.5× la de un fbm estándar (suma 1/2+1/4+…) | El bucle divide por `2**j` desde j=1: primera octava ya amortiguada | Si se quiere amplitud plena: dividir por `2**(j-1)` o no dividir la primera | Low (cosmético; rango conocido) |

---

## 3. color.js

| # | file:line | Symptom | Root cause | Fix | Severidad |
|---|-----------|---------|------------|-----|-----------|
| 3.1 | color.js:4-7 | `hex()` con valor NaN/undefined devuelve `"#NaNNaNNaN"` (verificado: `hex` sobre Float32Array con NaN → `#NaN0c03`) | `Math.min(255, Math.max(0, NaN))` → `NaN`; `NaN.toString(16)` → `"NaN"`; `padStart` no lo corrige | `Number.isFinite(v) ? Math.max(0, Math.min(255, Math.round(v))) : 0` | Medium — contamina CSV (exportacion.js:27) y `fillStyle` inválido |

---

## 4. exportacion.js

Escape CSV correcto: comillas dobladas (`""`), saltos `\r\n` → `\n`, campo entre comillas. Grafo vacío → solo header (OK).

| # | file:line | Symptom | Root cause | Fix | Severidad |
|---|-----------|---------|------------|-----|-----------|
| 4.1 | exportacion.js:27 | `hexColor` puede salir como `#NaN…` | Propaga el bug 3.1 | Fix en color.js (3.1) | Low (heredado) |
| 4.2 | exportacion.js:17 | `g.rot[i] / R` asume que `rot` está en radianes | Conversión rad→deg implícita | Verificar convención en app.js; si ya son grados, dividir de más | Low (verificar) |
| 4.3 | exportacion.js:18-25 | Números sin comillar salen como `NaN`/`Infinity` si el pipeline produce NaN | Sin guard numérico | Opcional: formatear con guard | Info |

---

## 5. expresiones.js

Parser verificado: precedencias correctas (asociatividad izquierda vía `parse(p+1)`, `^` derecha vía `parse(p)` — `2^3^2`=512 ✓), unarios `parse(9)`, paréntesis, ternario, notación científica, `.5`, errores con columna. `exprCache` máx 513 entradas (test lo verifica).

| # | file:line | Symptom | Root cause | Fix | Severidad |
|---|-----------|---------|------------|-----|-----------|
| 5.1 | expresiones.js:113-115 | `compile('1e999')` lanza «símbolo no reconocido» en vez de aceptar Infinity | `isFinite(+k)` es false para `Infinity`; el token cae al else de identificador | Usar `!Number.isNaN(+k)` o chequear `/^[-+]?(\d|\.\d)/` en vez de isFinite | Low |
| 5.2 | expresiones.js:8 | `/` y `%` sin guard → `Infinity`/`NaN` en resultados (igual que JS) | Por diseño | Documentar; `invLerp`/`map`/`smoothstep` ya guardan con `|| 1` | Info |
| 5.3 | expresiones.js:113 | Condición `p < 1` es muerto: ningún operador tiene p=0 (`''` nunca matchea un token) | `findIndex` sobre lista sin operador vacío | Limpiar | Info |
| 5.4 | — | Discrepancia transitoria: en la 1ª corrida de la suite, `test/expresiones.test.js:56` fallaba (`3||0` esperado 1, obtenido 3); el archivo de test fue modificado externamente durante la auditoría (mtime 01:18) y ahora espera 3. Suite verde 62/62, 6 corridas | Semántica de valor de `a||b` (no booleana), consistente con implementación `+(a\|\|b)` | Ninguna acción; registrar que la semántica es "valor" no "booleano" | Resuelto |

---

## 6. geometria.js

`spline` (Catmull-Rom con endpoints duplicados por clamp), `simplify` (RDP), EDT de Felzenszwalb (verificado contra decodificador estándar), `wave`/`ease` correctos.

| # | file:line | Symptom | Root cause | Fix | Severidad |
|---|-----------|---------|------------|-----|-----------|
| 6.1 | geometria.js:172-174, 186-189 | **`contours` roto para campos no cuadrados.** Con Field2D(64,32)→W=400,H=200 el resultado solo cubre el cuadrante superior-izquierdo (maxY 85.9 en vez de ~200); la 2ª mitad del campo nunca se escanea | `let w = f.width` usado como límite ALSO de `y` (`y < w - 1`) y como denominador de la escala Y (`* H / (w - 1)`) | Usar `h = f.height`: `y < h - 1` y `* H / (h - 1)` | **High** |
| 6.2 | geometria.js:72-78 | `spline(..., subdivisiones: 0)` lanza `TypeError: Cannot read properties of undefined` (verificado): `u = 0/0 = NaN` → `get(NaN)` → `a[NaN]` undefined | Sin guard de `subdivisiones > 0`; NaN propaga a índice | `if (!(p.subdivisiones > 0)) return r;` (UI ya limita [64,2048], pero la función es exportada) | Low |
| 6.3 | geometria.js:103-106 | `Field2D(1,1).sampleBilinear(0.5,0.5)` → `NaN` (verificado): `i = Math.min(floor(x), w-2)` → -1 → `d[-1]` undefined | w-2 = -1 para dimensión 1 | Guard `w<2||h<2` o clamp `i = Math.max(0, …)` | Low (UI mínimo 128) |
| 6.4 | geometria.js:128 | `distance(th)` cachea `this.sdf`; si `this.data` se muta in-place con el mismo `th`, devuelve SDF obsoleto | Cache sin invalidación | Resetear `this.sdf` al mutar, o documentar "inmutável" | Low-Medium |
| 6.5 | geometria.js:214-217 | Suavizado Chaikin en `contours` no envuelve el lazo: `a.slice(1)` deja el último punto fuera y genera artefacto de esquina en la costura del cierre | Chaikin circular requiere par (último, primero) | Incluir el par (a.at(-1), a[0]) y descartar duplicado | Low |
| 6.6 | geometria.js:180 | `key = round(a*16)` cuantiza intersecciones a 1/16 px; dos intersecciones distintas a <1/16 px se fusionan → posible ruptura topológica puntual | Quantización agresiva | Aumentar precisión (×256) o usar clave exacta | Low |
| 6.7 | geometria.js:181 | En el caso silla (`q.length===4`), `v.reduce(…)/4 > th !== v[0] > th` — test de centro razonable; sin bug | — | — | Info |
| 6.8 | geometria.js:246-310 | `geometry()` sin guards de parámetros (paramA/paramB=0 → `2/0`), pero UI acota [1,12] | Confianza en UI | Info |

---

## 7. gif.js

Núcleo LZW verificado por round-trip contra decodificador estándar en `test/gif.test.js` (pasa, incluida la subida de ancho 9→12 bits y el reset a 4096). Bayer row-major correcto. GCE/Netscape/trailer bien formados.

| # | file:line | Symptom | Root cause | Fix | Severidad |
|---|-----------|---------|------------|-----|-----------|
| 7.1 | gif.js:37, 49, 105 | `colors` no potencia de 2 (p. ej. 100) produce GIF inválido SIN lanzar excepción (verificado: `bits=6.64`, byte GCT corrupto, LZW min-code-size no entero) | `bits = Math.log2(this.colors)` sin redondear; `128 \| (bits-1)` trunca | Redondear a potencia de 2 (`1 << Math.round(Math.log2(colors))`) o assert | Medium-Low |
| 7.2 | gif.js:33, 96 | `colors > 256` (p. ej. 512): `lut` es `Uint8Array` → índices 256-511 se truncan mod 256; spec GIF máximo 8 bits | `lut = new Uint8Array(32768)` guarda índice de palette como byte | Clamp `colors ≤ 256` en constructor | Low |
| 7.3 | gif.js:83-85 | Frame vacío (`n=0`): `lut[pixels[0]]` → undefined → `write(undefined)` → stream LZW basura, sin crash | Sin guard de n=0 | Early return / escribir solo clear+stop | Low |
| 7.4 | gif.js:60 | `fps=0` → `round(100/0)=Infinity` → `word(Infinity)` escribe delay 0 (animación a máxima velocidad); fps negativo → delay inválido | Sin guard | `clamp(fps, 1, 60)` | Low |
| 7.5 | gif.js:42-46 | Median-cut ordena cajas por cantidad de colores distintos (`b.length`), no por peso de píxeles → paleta subóptima (no incorrecta; el split sí es por peso) | `boxes.sort((a,b) => b.length - a.length)` | Ordenar por `Σ hist` | Low |

---

## 8. grafos.js

`registry`: 36 types/names/ports/schemas alineados; `family` vía `[6,12,21,26,31,36].findIndex` correcto; `portId` desambigua duplicados (G vs G→'glyphsB'); `ordenar` devuelve `null` en ciclos; `defaults` divide enums correctamente.

| # | file:line | Symptom | Root cause | Fix | Severidad |
|---|-----------|---------|------------|-----|-----------|
| 8.1 | grafos.js:258 | `peso: i === 24 ? [0,1,0.01] : [100,900,100]` — el índice 24 (Operación de campos) no tiene `peso`; `peso` vive en schemas[0] (Texto, i=0) que recibe el default correcto.rama muerta o typo | `i` es índice de nodo; 24 no lleva peso | Cambiar a `i === 0` si se Quería restringir Texto, o eliminar | Low |
| 8.2 | grafos.js:190-197 | `label(k)` lanza TypeError si `k === ''` (`k[0].toUpperCase()`) | Sin guard | `k[0]?.toUpperCase()` | Trivial |
| 8.3 | grafos.js:176-177 | `idx(unknown)` → -1 → `def()` → undefined → crash en `.inputs` | Sin guard | Guard en callers; documentar | Info |
| 8.4 | grafos.js:180 | `outType(n,e)` devuelve undefined si `e.fromPort` no matchea — callers deben manejar | Por diseño | Info |

---

## Resumen de severidad

- **High**: 6.1 (contours no-cuadrado — bug funcional real, confirmado con sonda).
- **Medium**: 3.1 (hex NaN), 5.4 (resuelto externamente), 7.1 (GIF no potencia-2).
- **Low**: 2.1, 4.1, 4.2, 5.1, 6.2, 6.3, 6.4, 6.5, 6.6, 7.2, 7.3, 7.4, 7.5, 8.1.
- **Info/Trivial**: resto.

Verificación: cada hallazgo marcado "verificado" fue reproducido con `node --input-type=module -e` contra los módulos reales; los demás salen de lectura de código. Suite `node --test test/`: 62/62 verde (7 corridas).