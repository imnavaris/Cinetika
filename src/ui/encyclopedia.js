import { describeParameter } from './parameter-guide.js';
import { modal } from '../components/dialog.js';
import { $, html, esc } from './base.js';
import { funcs, vars } from '../expresiones.js';
import {
  blends,
  registry,
  fam,
  colors,
  defaults,
  names,
  types,
  range,
  label,
  schemas,
  portId,
} from '../grafos.js';
import { btn } from '../components/controls.js';
import { families, symbols, blendOps, ptype } from '../engine/fonts.js';
import { signature } from './graph.js';
import { presetsFor } from '../editor/presets.js';

const descriptions = [
  'Convierte el texto en glifos Unicode y mide su avance con la fuente seleccionada. Las copias se concatenan antes de distribuir los caracteres.',
  'Distribuye líneas a intervalos verticales constantes. El ancho de cada fila suma los avances y el espaciado.',
  'Sitúa etiquetas con coordenadas polares (r cos θ, r sin θ) y un paso angular en grados.',
  'Rasteriza el recurso y calcula la luminancia ponderada por alfa: 0,2126 R + 0,7152 G + 0,0722 B.',
  'Genera muestras escalares normalizadas. La semilla desplaza el dominio del ruido y la velocidad controla la fase.',
  'Muestrea una silueta paramétrica y rasteriza su interior para obtener un segundo puerto de campo.',
  'Interpola puntos normalizados con tangentes de Catmull-Rom. Use P para dibujar o mover puntos de control.',
  'Calcula un radio variable en función del ángulo acumulado. La cadena alterna la dirección de las volutas.',
  'Busca cada avance mediante longitud de arco acumulada. La curvatura aumenta el espaciado en radios cerrados.',
  'Distribuye cadenas por ángulo acumulado: incremento = avance / radio. La inversión cambia el sentido de lectura.',
  'Interpola cruces de umbral en cada celda, encadena segmentos, simplifica y suaviza las isolíneas.',
  'Muestrea un campo en el centro de cada glifo. La envoltura desplaza según el gradiente de distancia con signo.',
  'Aplica escala, rotación y traslación respecto al pivote seleccionado. Una escala negativa refleja el eje.',
  'Modula un atributo con fase = variable × frecuencia + fase inicial + tiempo × velocidad.',
  'Refleja las posiciones en uno o dos ejes o genera copias separadas por 360° / segmentos.',
  'Repite un conjunto aplicando incrementos de posición, rotación, escala y opacidad por copia.',
  'Muestrea el campo en la posición actual. El modo Curl gira el gradiente 90 grados.',
  'Integra velocidad y posición mediante Euler semiimplícito. Las celdas espaciales limitan los pares de colisión.',
  'Perturba cada glifo con una secuencia pseudoaleatoria reproducible por semilla.',
  'Interpola canales RGB entre paradas. El índice normalizado u recorre toda la cadena.',
  'Aplica las modificaciones por índice sin alterar el texto de origen. Seleccione un carácter con V y arrástrelo.',
  'Concatena o intercala las ramas de glifos conservando posición, orientación y color.',
  'Rasteriza dos ramas por separado. El modo de composición determina cómo se combinan los canales de B sobre A.',
  'Compara la intensidad del campo con uno o dos umbrales. La granularidad comparte la decisión por grupo.',
  'Combina dos campos píxel a píxel. LERP interpola entre A y B mediante el peso.',
  'Conserva el cuadro anterior y lo transforma antes de superponer la imagen actual. El decaimiento multiplica el alfa anterior.',
  'Evalúa una fórmula independiente por atributo. Los resultados no finitos conservan el valor anterior.',
  'Genera una onda periódica de amplitud y fase configurables en Hz o sincronizada con el tempo.',
  'Compara dos señales y emite un valor configurable. El suavizado mezcla con el resultado anterior.',
  'Mapea el cursor, un control MIDI o una banda del espectro del micrófono a un intervalo numérico.',
  'Reordena, sustituye o revela caracteres según progreso, semilla o señal de entrada.',
  'Compone una capa de fondo, un mosaico repetible y una viñeta bajo la entrada.',
  'Modifica la imagen rasterizada mediante filtros, desplazamiento de canales y tramado ordenado.',
  'Define la resolución maestra, la transparencia y las guías de composición.',
  'Envía la composición a una ventana independiente con homografía de cuatro esquinas y controles en directo.',
  'Documenta una zona del grafo con título, cuerpo y color. No interviene en la evaluación visual.',
  'Emite glifos como partículas con velocidad inicial, dispersión angular, gravedad y ciclo de vida. Una señal ajusta la tasa de emisión y un campo opcional desvía la trayectoria.',
  'Distribuye glifos mediante secuencias de filotaxis, malla hexagonal, Halton o muestreo ponderado por campo dentro del radio definido.',
  'Rasteriza un trazado vectorial en imagen RGBA y extrae su campo de luminancia en una segunda salida.',
  'Desplaza los vértices de un trazado usando ondas periódicas, ruido espacial, un campo externo o torsión radial.',
  'Remuestrea dos trazos a igual cantidad de puntos e interpola linealmente sus coordenadas según el progreso.',
  'Duplica el conjunto de glifos en copias escalonadas con desplazamiento direccional, escala incremental e interpolación hacia el color final.',
  'Divide los glifos en sectores angulares alrededor del centro, con reflexión alternada y torsión radial.',
  'Deforma posición, orientación y escala de cada glifo respecto a un centro atractor, repulsor, vórtice o lente modulable por señal.',
  'Anima entrada en cascada por índice, palabra o distancia al centro aplicando curva de aceleración dentro de una ventana temporal.',
  'Convierte la imagen en trama de puntos, líneas, retícula cruzada o duotono mapeando luminancia entre dos tintas.',
  'Repite la imagen en mosaico, espejo XY, caleidoscopio de cuadro o bandas horizontales con desfase.',
  'Calcula una envolvente ADSR con fases de ataque, decaimiento, sostenido y liberación disparada por BPM o por umbral de señal.',
  'Reescala, suaviza con inercia asimétrica de subida/bajada y cuantiza en pasos una señal continua.',
  'Recorta o enmarca la imagen final con geometría rectangular, circular, en arco o en franjas, con marcas de registro opcionales.',
];

const examplesExpr = [
  '1 + 0.35 * sin(t * 2.2 - u * TAU)',
  'x + (col - 15) * (14 * (0.5 + 0.5 * sin(row * 0.26 + t * 1.5)))',
  '540 + (u * 420) * cos(u * TAU * 6 + t)',
  'map(cos(u * TAU * 2 + t * 1.8), -1, 1, 0.35, 1.4)',
  '0.45 * sin(t * 2.5 + word * 0.8)',
  'mod(y + t * (90 + hash(col) * 140), 1350)',
  'x + (mx * 540 + 540 - x) * smoothstep(260, 0, hypot(x - (mx*540+540), y - (my*675+675))) * 0.35',
  'if((row + col) % 2 == 0, 1, 0)',
  'lerp(8, 38, pow(luma, 1.3))',
  'noise(nx * 2.5, ny * 2.5 + t * 0.3) * TAU',
  '1 + 0.8 * pow(1 - fract(beat), 3)',
  'smoothstep(520, 120, r)',
];

function reference() {
  modal(
    'Enciclopedia',
    '<input id="refq" aria-label="Buscar en la referencia" placeholder="Buscar operador, parámetro o función…">' +
      '<div id="refList" class="list"></div>',
    660,
    'encyclopedia',
  );
  let input = $('#refq'),
    filter = () => {
      let q = input.value.toLowerCase(),
        a = [
          'Arquitectura del grafo y tipos de datos',
          'Expresiones matemáticas',
          'Modos de fusión y lógica',
          'Proyección, MIDI, audio y exportación',
          'Atajos de teclado',
        ];
      html(
        '#refList',
        a
          .map((s, i) =>
            [s, i === 1 ? Object.keys(funcs).join(' ') : i === 2 ? blends : '']
              .join(' ')
              .toLowerCase()
              .includes(q)
              ? btn('manual:' + i, 'book', s, '', s)
              : '',
          )
          .join('') +
          families
            .map((s, j) => {
              let list = registry
                .map((d, i) =>
                  d.family === fam[j] &&
                  [
                    d.name,
                    d.type,
                    d.family,
                    s,
                    descriptions[i],
                    ...Object.keys(d.params),
                    ...Object.keys(d.params).map((k) =>
                      describeParameter(i, k),
                    ),
                    ...presetsFor(i).flatMap((pr) => [pr.nombre, pr.nota]),
                    ...Object.values(d.params),
                  ]
                    .join(' ')
                    .toLowerCase()
                    .includes(q)
                    ? btn(
                        'doc:' + i,
                        symbols[i],
                        d.name,
                        '',
                        d.name + '<small class="end">' + d.type + '</small>',
                      )
                    : '',
                )
                .join('');
              return list
                ? `<h3 style="color:${colors[j]};margin:16px 6px 4px">${s}</h3>` +
                    list
                : '';
            })
            .join(''),
      );
    };
  input.oninput = filter;
  filter();
  input.focus();
}

function doc(i) {
  let d = registry[i],
    v = defaults(i),
    ins = [...(d.inputs || '')],
    outs = [...(d.outputs || '')],
    presets = presetsFor(i),
    portList = (list, role) =>
      list.length
        ? list
            .map(
              (k, j) =>
                `<li><strong>${esc(role)} ${j + 1} (${esc(portId(list.join(''), j))})</strong>: ${esc(ptype[k] || k)}</li>`,
            )
            .join('')
        : '<li>Sin puertos dedicados (conexión libre disponible).</li>';
  modal(
    names[i],
    `<div class="row spread">${btn('reference', 'book', 'Índice', 'border', 'Índice')}<small>${d.family} · ${d.type}</small></div><h3>${signature({ type: types[i] })}</h3><p>${descriptions[i]}</p><div class="row" style="gap:8px;flex-wrap:wrap">${btn('lab:' + i, 'play', 'Abrir tutorial interactivo', 'primary', 'Abrir tutorial interactivo')}<small>Incluye recorridos guiados paso a paso sobre parámetros y conexiones.</small></div><h3>Puertos</h3><ul>${portList(ins, 'Entrada')}${portList(outs, 'Salida')}</ul><table><tr><th>Parámetro</th><th>Tipo o intervalo</th><th>Inicial</th></tr>${Object.entries(
      v,
    )
      .map(([k, x]) => {
        let [a, b, , u] = range(k, i);
        return `<tr><td><strong>${label(k)}</strong><div>${esc(describeParameter(i, k))}</div></td><td>${typeof x === 'boolean' ? 'Lógico' : typeof x === 'number' ? `${a} … ${b} ${u || ''}` : Array.isArray(x) ? 'Lista' : String(schemas[i][k]).includes('|') ? esc(schemas[i][k].replaceAll('|', ' · ')) : i === 26 ? 'Expresión' : 'Texto'}</td><td>${Array.isArray(x) ? x.length : typeof x === 'boolean' ? (x ? 'Sí' : 'No') : esc(x)}</td></tr>`;
      })
      .join(
        '',
      )}</table><h3>Presets curados (${presets.length})</h3><ul>${presets
      .map(
        (pr) => `<li><strong>${esc(pr.nombre)}</strong>: ${esc(pr.nota)}</li>`,
      )
      .join('')}</ul>`,
    645,
    'encyclopedia',
  );
}

function manual(i) {
  let text = [
    'Podés conectar cualquier par de nodos. Una conexión libre sin conversión se representa con rayas y no altera los datos. Al cerrar un ciclo, el cable de retorno lee el último fotograma completo. Los pulsos indican mapeos de parámetros. Arrastre desde una salida derecha hasta una entrada izquierda o use el botón + del inspector para elegir un origen compatible. La opción Acumular entradas junta varias conexiones en una entrada; Mayús al soltar también la acumula. Glifos se concatenan, trazos se unen, campos se promedian, imágenes se componen y señales se suman. Círculo: glifos; rombo: trazo; cuadrado: campo; triángulo: señal; hexágono: imagen. B omite el operador, D visualiza la salida y L congela su cálculo. El inspector enumera cada entrada y permite quitar una conexión individual. El panel Datos muestra el resultado del nodo o cable seleccionado.',
    `Precedencia creciente: condicional ?:, ||, &&, igualdad, comparaciones, + −, * / %, potencia ^, operadores unarios y paréntesis. Constantes: PI, TAU, E, PHI.<br>Variables: ${vars.join(', ')}.<br>Funciones: ${Object.keys(funcs).join(', ')}.<br>u = i / max(1, n − 1). t se mide en segundos, rot en radianes. beat = t × BPM / 60.`,
    blends
      .split('|')
      .map((s, j) => s + ' (' + blendOps[j] + ')')
      .join('<br>') +
      '<br>AND exige ambas condiciones. NOT invierte la condición. XOR exige una sola condición verdadera.',
    'Abra Proyección y arrastre las cuatro esquinas. Haga doble clic en la ventana secundaria para entrar en pantalla completa. Use el menú contextual de un número para aprender un controlador MIDI. En Entrada Audio / MIDI active el micrófono y seleccione graves, medios, agudos o RMS. El navegador debe permitir el dispositivo. Exporte el proyecto como JSON para mantener nodos y pistas.',
    'Espacio: reproducir o pausar. Mayús+Espacio: reiniciar. Coma y punto: cuadro anterior y siguiente. V: carácter. P: pluma. T: texto. F: fuerza. H: paneo. G: guías. Mayús+1: encuadrar. Esc: salir de vista limpia. Mayús+A: añadir operador. Ctrl+S: guardar. Ctrl+E: exportar. Ctrl+D: duplicar. Ctrl+C/V: copiar y pegar nodos. Ctrl+Z: deshacer. Ctrl+Mayús+Z: rehacer. M: silencio. Mayús+B/F/I: apagón, congelación e inversión. Alt+1–9: escenas rápidas. Mayús al soltar una conexión: acumular entrada.',
  ][i];
  modal(
    'Referencia técnica',
    btn('reference', 'book', 'Índice', 'border', 'Índice') +
      '<p>' +
      text +
      '</p>' +
      (i === 1
        ? examplesExpr
            .map(
              (s, j) =>
                `<div class="row"><p class="grow">${esc(s)}</p>${btn('formula:' + j, 'copy', 'Copiar fórmula')}</div>`,
            )
            .join('')
        : ''),
    640,
    'encyclopedia',
  );
}

export { reference, manual, examplesExpr, doc, descriptions };
