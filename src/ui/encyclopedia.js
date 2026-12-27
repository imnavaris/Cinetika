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
  range,
  label,
  schemas,
} from '../grafos.js';
import { btn, ic } from '../components/controls.js';
import {
  families,
  symbols,
  blendOps,
  ptype,
  pc,
  color,
} from '../engine/fonts.js';
import { presetsFor } from '../editor/presets.js';

const PRESET_COLORS = [
  'var(--fam-gen)',
  'var(--fam-expr)',
  'var(--fam-mod)',
  'var(--fam-comp)',
  'var(--fam-geo)',
  'var(--fam-out)',
];

const descriptions = [
  'Escribe cualquier texto y lo convierte en letras independientes listas para mover, deformar o colocar sobre una curva. Si activás Repetir, arma una cinta continua ideal para bucles.',
  'Crea una grilla completa de filas y columnas de texto. Es la base perfecta para carteles suizos, tapices tipográficos y ondas que recorren todo el lienzo.',
  'Ubica números, grados o palabras en círculo, como un reloj o una brújula. Controlás el radio, cada cuántos grados aparece una marca y si las letras miran hacia afuera o siguen el borde.',
  'Convierte una imagen o silueta (círculo, rombo o archivo propio) en un mapa de luces y sombras. Otros nodos leen ese mapa para recortar, envolver o escalar texto.',
  'Genera un mapa de movimiento orgánico (ondas, grietas, celdas Voronoi o turbulencia) que cambia con el tiempo. Conectalo a Desplazar o Máscara para darle vida automática a la tipografía.',
  'Dibuja figuras geométricas exactas (estrellas, polígonos, curvas de Lissajous, siluetas) y entrega tanto el contorno vectorial como el relleno en forma de campo.',
  'Te deja dibujar una curva suave a mano alzada sobre el lienzo. Elegí la herramienta Pluma (P), marcá puntos y hacé que el texto fluya por ese recorrido.',
  'Construye espirales áureas, arquitectónicas o cadenas en S. Al conectarla a Texto en curva, las palabras se enrollan solas desde el centro hacia afuera.',
  'Coloca una fila de letras sobre cualquier curva, espiral o silueta. Ajusta automáticamente el espacio en las curvas cerradas para que las letras nunca choquen entre sí.',
  'Arma varios anillos concéntricos de texto que giran alrededor de un centro, como un sello editorial o un vinilo en movimiento.',
  'Extrae las líneas de contorno o curvas de nivel topográficas de una imagen o campo de ruido, listas para usarlas como caminos para texto.',
  'Usa una imagen o forma como molde: puede rellenar el interior con letras, envolver el borde por fuera o hacer más grandes los caracteres donde hay más luz.',
  'Mueve, rota, inclina o escala el texto completo o cada letra sobre su propio eje. Usar escala negativa espeja la composición al instante.',
  'Anima posición, rotación, tamaño o espaciado con una onda continua que corre con el tiempo. Es la forma más rápida de darle ritmo hipnótico a una grilla.',
  'Refleja la composición en espejo horizontal, vertical, en cuatro cuadrantes o en sectores radiales tipo mandala.',
  'Multiplica el diseño en varias copias en fila, en círculo o en espiral, cambiando posición, ángulo, escala y transparencia en cada repetición.',
  'Empuja, gira y escala cada letra leyendo un campo de ruido o imagen. En modo Curl las letras fluyen como corriente líquida sin amontonarse.',
  'Activa física real en cada carácter: gravedad, choques entre letras, resortes que devuelven el texto a su lugar e interacción directa con el cursor.',
  'Desordena suavemente o hace estallar las letras cambiando posición, rotación y tamaño de manera reproducible o en cada fotograma.',
  'Pinta el texto con un color sólido, un degradado lineal, un espectro que recorre cada letra o solo el contorno hueco de la tipografía.',
  'Aplica los ajustes manuales que hagas letra por letra con la herramienta Selección (V) sin modificar el texto original.',
  'Combina dos ramas de texto en una sola: podés superponer una encima de la otra o intercalar sus caracteres uno a uno.',
  'Mezcla dos capas visuales como en un estudio gráfico: Multiplicar para tintas sobre papel, Pantalla para luz sobre oscuro o Diferencia para contrastes extremos.',
  'Muestra u oculta letras o palabras según el brillo de un campo de ruido o imagen, creando recortes vivos que aparecen y desaparecen.',
  'Opera matemáticamente dos campos píxel a píxel (sumar, restar, multiplicar o mezclar) para fabricar texturas e interferencias complejas.',
  'Guarda el fotograma anterior y lo vuelve a dibujar desplazado, rotado o escalado detrás del actual, creando estelas psicodélicas y ecos de movimiento.',
  'Te deja escribir fórmulas matemáticas directas para controlar posición, ángulo, tamaño u opacidad de cada letra en función del tiempo t o del índice u.',
  'Genera una señal rítmica automática (seno, pulso, sierra o triángulo) sincronizable al BPM para animar cualquier parámetro sin crear cuadros clave.',
  'Compara dos señales y dispara un valor cuando se cumple una regla lógica (mayor, menor, AND, XOR), suavizando el cambio.',
  'Convierte el movimiento del mouse, un controlador MIDI o las frecuencias del micrófono en una señal numérica para manejar la obra en vivo.',
  'Revela, mezcla o sustituye caracteres de forma progresiva, ideal para efectos de tipeo, glitch tipográfico o descifrado.',
  'Agrega el color de fondo, un degradado, una textura (papel, grano fílmico, líneas CRT) y una viñeta detrás de tu composición.',
  'Aplica efectos finales a la imagen completa: desenfoque, aberración cromática RGB, contraste y tramado ordenado tipo impresión.',
  'Define el tamaño final de tu lienzo (4:5, 16:9, 1:1 o personalizado), el fondo transparente y las guías de encuadre para exportar.',
  'Abre una segunda ventana limpia para proyectar en vivo con corrección de cuatro esquinas (mapping), apagón e inversión.',
  'Deja una nota escrita directamente dentro del grafo para ordenar tus ideas o documentar una sección sin afectar la imagen final.',
  'Dispara letras como partículas desde un punto, línea o anillo con gravedad, dispersión y tiempo de vida, modulables por señal o campo.',
  'Reparte letras siguiendo patrones orgánicos (filotaxis de girasol, panal hexagonal, Halton o densidad de campo) en lugar de filas rígidas.',
  'Pinta un trazado vectorial como una figura sólida o con borde nítido, y al mismo tiempo entrega su silueta como campo para otros nodos.',
  'Deforma cualquier curva o figura vectorial usando ondas, turbulencia, un campo externo o torsión radial en tiempo real.',
  'Transforma suavemente una silueta vectorial en otra (por ejemplo, una curva de Lissajous en una estrella) según el progreso.',
  'Crea estelas y sombras en cascada detrás de la tipografía con desplazamiento direccional, reducción de escala y transición de color.',
  'Divide la composición en porciones angulares reflejadas como un caleidoscopio óptico con torsión ajustable.',
  'Atrae, repele, arremolina o agranda como una lupa las letras cercanas a un punto focal, que además podés animar con una señal.',
  'Hace entrar o salir cada letra en cascada con curvas elásticas o de rebote, en orden lineal, por palabra o desde el centro.',
  'Transforma la imagen en trama gráfica de puntos, líneas, retícula cruzada o duotono de dos tintas al estilo serigrafía.',
  'Repite la imagen en mosaico infinito, espejo en cuatro cuadrantes, caleidoscopio de cuadro o bandas desplazadas.',
  'Crea una envolvente musical ADSR (ataque, decaimiento, sostenido y liberación) al ritmo del BPM para dar golpes precisos de movimiento.',
  'Reescala, suaviza con inercia orgánica y divide en escalones cualquier señal antes de conectarla a un parámetro.',
  'Enmarca la obra final con recorte rectangular, circular, en arco o en franjas, con opción de marcas de registro editoriales.',
];

const usageTips = [
  'Conectalo a Texto en curva, Onda o Fondo para empezar cualquier pieza en segundos.',
  'Ideal junto a Onda (Tracking por fila) o Máscara de campo para pósters vivos.',
  'Combinalo con Anillos polares para armar sistemas radiales de precisión.',
  'Cargá tu propia imagen desde el inspector o probá Círculo y Rombo para prototipar rápido.',
  'Subí Velocidad por encima de 0 para que el movimiento cobre vida apenas apretás Espacio.',
  'Usá su salida de Trazo para montar texto encima, o su salida de Campo para recortar grillas.',
  'Apretá P en el lienzo para dibujar puntos de control nuevos y ajustar la curvatura en vivo.',
  'Funciona increíble combinado con Simetría radial o Eco tipográfico.',
  'Activá Bucle y animá Inicio % con un LFO para hacer que el texto recorra la curva sin fin.',
  'Sumá anillos desde el inspector e invertí el sentido de lectura para contragiros hipnóticos.',
  'Probalo sobre un Campo de ruido animado: las líneas de nivel se deforman solas en cada cuadro.',
  'Cambiá entre Rellenar forma y Densidad por luminancia para resultados radicalmente distintos.',
  'Elegí pivote Por carácter para rotar cada letra individualmente sin mover la palabra.',
  'Mapeá la Amplitud a un LFO o audio para que las ondas respiren con la música.',
  'El modo Radial de 6 u 8 segmentos convierte una palabra simple en un emblema cinético.',
  'Bajá dOpacidad a valores negativos para que las copias se desvanezcan en profundidad.',
  'El modo Curl evita que las letras se amontonen y produce corrientes fluidas tipo tinta.',
  'Activá la herramienta Fuerza (F) y arrastrá el cursor sobre el lienzo para empujar las letras.',
  'Activá Animar semilla para un efecto stop-motion o glitch tipográfico instantáneo.',
  'Activá Solo contorno y subí Grosor de trazo para tipografía brutalista hueca.',
  'Apretá V, hacé clic en cualquier letra del lienzo y movela, rotala o escribí otro carácter.',
  'Usá orden Intercalado para mezclar dos palabras con colores opuestos en una misma línea.',
  'Diferencia y Exclusión producen inversiones cromáticas potentes cuando dos textos se cruzan.',
  'Conectale un Campo de ruido con algoritmo Grietas para revelar tipografía por bloques.',
  'Mezclá dos campos de ruido con Diferencia o Multiplicar antes de alimentar Desplazar.',
  'Subí Decaimiento a 0.88 y poné una rotación mínima (1° o 2°) para túneles infinitos.',
  'Probá expresiones con sin(u * TAU + t) en Escala Y o Rotación para ritmo exacto.',
  'Elegí División BPM para que el movimiento clave exacto en negras, corcheas o compases.',
  'Usalo entre un LFO y un parámetro para disparar golpes secos en lugar de ondas suaves.',
  'Probalo primero con Cursor X o Cursor Y para interactuar en vivo antes de conectar MIDI.',
  'Animá Progreso de 0 a 1 con un LFO o envolvente ADSR para bucles de descifrado.',
  'Si querés exportar con fondo transparente, desactivá este nodo o activá Fondo transparente en Salida.',
  'Subí Tramado ordenado para un acabado gráfico dithered de imprenta digital.',
  'Siempre dejá la bandera D (Visualizar aquí) en este nodo para ver el resultado final.',
  'Hacé doble clic dentro de la ventana de proyección para pasarla a pantalla completa.',
  'Usá distintos colores de borde para separar visualmente zonas de un grafo grande.',
  'Conectale un LFO a la entrada de señal para disparar ráfagas rítmicas al tempo.',
  'El patrón Filotaxis con un Campo de ruido produce constelaciones orgánicas en equilibrio.',
  'Combiná la figura rasterizada con Texto en curva sobre el mismo trazo usando Fusión.',
  'Animá la curva con modo Turbulencia antes de pasarla a Texto en curva para cintas vivas.',
  'Conectá un LFO al parámetro Progreso para transformar una forma en otra sin corte.',
  'Usá un Color final contrastante (azul eléctrico o rojo) para profundidad inmediata.',
  'Sumale Torsión modulada por un LFO para un túnel óptico en rotación constante.',
  'Cambiá entre Vórtice y Lente y animá la fuerza para deformaciones elásticas sobre grillas.',
  'Sincronizá Progreso con una Envolvente ADSR para entradas rítmicas que rebotan al beat.',
  'El modo Duotono con dos colores fuertes convierte cualquier animación en afiche serigráfico.',
  'Encadenalo después de Feedback o Caleidoscopio para multiplicar patrones geométricos.',
  'Activá Ciclo BPM para disparar pulsos precisos que controlan escala, progreso o fuerza.',
  'Subí Suavizado de bajada más que el de subida para colas suaves después de cada golpe.',
  'Activá Marcas de registro para darle terminación editorial y de imprenta al lienzo.',
];

const shortNotes = [
  'Escribe y repite cadenas de texto',
  'Arma grillas completas de filas y columnas',
  'Distribuye marcas y letras en círculo',
  'Convierte imágenes o siluetas en mapa de luz',
  'Crea ruido y ondas animadas para mover todo',
  'Dibuja figuras geométricas y siluetas exactas',
  'Traza curvas suaves a mano alzada',
  'Construye espirales áureas y volutas',
  'Monta letras sobre cualquier curva o espiral',
  'Crea anillos concéntricos de texto giratorio',
  'Saca contornos y curvas de nivel de un campo',
  'Rellena o envuelve siluetas con tipografía',
  'Mueve, rota, escala e inclina las letras',
  'Ondula posición, escala o tracking en vivo',
  'Refleja en espejo o mandala radial',
  'Repite copias en fila, círculo o espiral',
  'Empuja letras con corrientes de un campo',
  'Simula gravedad, resortes y choques reales',
  'Dispersa y hace vibrar posición y ángulos',
  'Pinta degradados, espectros y contornos',
  'Guarda ediciones hechas letra por letra',
  'Une o intercala dos ramas de texto',
  'Mezcla capas con modos de fusión gráfica',
  'Recorta letras según un mapa de luminancia',
  'Combina dos campos con matemática píxel a píxel',
  'Deja estelas y ecos del fotograma anterior',
  'Controla atributos con fórmulas matemáticas',
  'Oscilador automático en Hz o ritmo BPM',
  'Compara señales con lógica AND, OR y XOR',
  'Lee cursor, micrófono o controladores MIDI',
  'Revela, mezcla y glitchea caracteres',
  'Pinta fondo, textura de papel y viñeta',
  'Desenfoque, glitch RGB y tramado dithered',
  'Define formato, resolución y guías finales',
  'Ventana de mapping con 4 esquinas en vivo',
  'Anotación visual para organizar el grafo',
  'Emisor de letras como partículas con gravedad',
  'Distribuye texto en filotaxis, hexágonos o campo',
  'Convierte un trazado vectorial en imagen y campo',
  'Deforma curvas con ondas, ruido o torsión',
  'Transforma suavemente un trazo en otro',
  'Estela direccional con escala y color progresivo',
  'Divide y refleja la obra en sectores ópticos',
  'Vórtice, imán o lente sobre el conjunto de letras',
  'Entrada en cascada elástica por letra o palabra',
  'Trama de puntos, líneas, retícula o duotono',
  'Mosaico, espejo XY y repetición de cuadro',
  'Envolvente rítmica ADSR sincronizada al BPM',
  'Suaviza, reescala y cuantiza cualquier señal',
  'Enmarca y recorta con marcas de registro',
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

const previewCache = new Map();

function previewOverrides(i) {
  if (i === 0)
    return {
      texto: 'CINETIKA\nBRUTAL',
      tamaño: 150,
      fuente: 'Archivo Black',
      color: '#001aff',
      mayúsculas: true,
    };
  if (i === 1)
    return {
      texto: 'GRILLA ',
      filas: 12,
      columnas: 10,
      tamaño: 54,
      interlineado: 72,
      fuente: 'Archivo Black',
      color: '#0b0b0d',
    };
  if (i === 2)
    return {
      radio: 380,
      pasoGrados: 20,
      tamaño: 40,
      fuente: 'Bebas Neue',
      color: '#001aff',
    };
  if (i === 35)
    return {
      título: 'Nota visual',
      cuerpo: 'Organizá secciones del grafo sin alterar el lienzo.',
      colorBorde: '#001aff',
    };
  return {};
}

async function renderOperatorPreview(i) {
  if (previewCache.has(i)) return previewCache.get(i);
  if (
    typeof document === 'undefined' ||
    typeof HTMLCanvasElement === 'undefined'
  )
    return '';
  try {
    const [
      { buildOperatorSnippet },
      { isolated },
      { run },
      { paper, paint },
      { find, time },
      { canvas, ctx },
      { session },
    ] = await Promise.all([
      import('../editor/tutorial.js'),
      import('./gallery.js'),
      import('../engine/render.js'),
      import('../engine/layers.js'),
      import('../engine/graph.js'),
      import('./base.js'),
      import('../session.js'),
    ]);
    const { project } = buildOperatorSnippet(i, previewOverrides(i));
    const W = 400;
    const H = 260;
    const dataUrl = isolated(project, () => {
      const pw = project.canvas.width || 1080;
      const ph = project.canvas.height || 1350;
      session.frame = 18;
      const v = run(true);
      const src = canvas(pw, ph);
      const sq = ctx(src);
      let outUrl = '';
      try {
        if (sq) {
          const paperNode = find(31);
          if (paperNode) paper(sq, paperNode.params, pw, ph, time());
          else {
            sq.fillStyle = '#f5f5f2';
            sq.fillRect(0, 0, pw, ph);
          }
          paint(sq, v, pw, ph, true);
          const thumbC = canvas(W, H);
          const tq = ctx(thumbC);
          if (tq) {
            const scale = Math.min(W / pw, H / ph);
            const dw = Math.round(pw * scale);
            const dh = Math.round(ph * scale);
            tq.fillStyle = '#ebebe7';
            tq.fillRect(0, 0, W, H);
            tq.drawImage(
              src,
              Math.round((W - dw) / 2),
              Math.round((H - dh) / 2),
              dw,
              dh,
            );
            outUrl = thumbC.toDataURL('image/png');
          }
          thumbC.width = 0;
          thumbC.height = 0;
        }
      } finally {
        src.width = 0;
        src.height = 0;
        for (const c of session.cache.values()) {
          if (!c || typeof c !== 'object') continue;
          for (const val of Object.values(c)) {
            if (val && typeof val.getContext === 'function' && 'width' in val) {
              val.width = 0;
              val.height = 0;
            }
            if (val?.pic && typeof val.pic.getContext === 'function') {
              val.pic.width = 0;
              val.pic.height = 0;
            }
          }
        }
        session.cache.clear();
      }
      return outUrl;
    });
    if (dataUrl) previewCache.set(i, dataUrl);
    return dataUrl;
  } catch {
    return '';
  }
}

function guideDiagram(i) {
  const diagrams = [
    `<svg viewBox="0 0 760 170" role="img" aria-label="Flujo básico de nodos y tipos de puertos">
      <rect x="14" y="28" width="160" height="74" fill="var(--bg-base)" stroke="var(--fam-gen)" stroke-width="2"/>
      <rect x="14" y="28" width="160" height="8" fill="var(--fam-gen)"/>
      <text x="28" y="64" fill="var(--fg-1)" font-size="16" font-weight="700">1. Generador</text>
      <text x="28" y="86" fill="var(--fg-2)" font-size="13">Crea texto o formas</text>
      <path d="M174 65 L236 65" stroke="var(--fam-gen)" stroke-width="3"/>
      <polygon points="236,59 248,65 236,71" fill="var(--fam-gen)"/>
      <rect x="248" y="28" width="176" height="74" fill="var(--bg-base)" stroke="var(--fam-mod)" stroke-width="2"/>
      <rect x="248" y="28" width="176" height="8" fill="var(--fam-mod)"/>
      <text x="262" y="64" fill="var(--fg-1)" font-size="16" font-weight="700">2. Modificador</text>
      <text x="262" y="86" fill="var(--fg-2)" font-size="13">Mueve, ondula, clona</text>
      <path d="M424 65 L486 65" stroke="var(--fam-mod)" stroke-width="3"/>
      <polygon points="486,59 498,65 486,71" fill="var(--fam-mod)"/>
      <rect x="498" y="28" width="160" height="74" fill="var(--bg-base)" stroke="var(--fam-out)" stroke-width="2"/>
      <rect x="498" y="28" width="160" height="8" fill="var(--fam-out)"/>
      <text x="512" y="64" fill="var(--fg-1)" font-size="16" font-weight="700">3. Salida</text>
      <text x="512" y="86" fill="var(--fg-2)" font-size="13">Dibuja en el lienzo</text>
      <g transform="translate(14, 128)" font-size="13" font-weight="700">
        <rect x="0" y="0" width="14" height="14" fill="var(--fam-gen)"/><text x="22" y="12" fill="var(--fg-1)">Glifos (texto)</text>
        <polygon points="150,0 158,7 150,14 142,7" fill="var(--fam-geo)"/><text x="166" y="12" fill="var(--fg-1)">Trazo (curva)</text>
        <rect x="285" y="0" width="14" height="14" fill="var(--fam-mod)"/><text x="307" y="12" fill="var(--fg-1)">Campo (luz)</text>
        <polygon points="424,0 432,0 436,7 432,14 424,14 420,7" fill="var(--fam-comp)"/><text x="444" y="12" fill="var(--fg-1)">Imagen</text>
        <polygon points="528,0 542,7 528,14" fill="var(--fam-expr)"/><text x="550" y="12" fill="var(--fg-1)">Señal</text>
      </g>
    </svg>`,
    `<svg viewBox="0 0 760 150" role="img" aria-label="Curva de onda animada con t y u">
      <line x1="20" y1="75" x2="740" y2="75" stroke="var(--border-soft)" stroke-width="1"/>
      <path d="M20 75 Q 110 10, 200 75 T 380 75 T 560 75 T 740 75" fill="none" stroke="var(--fam-gen)" stroke-width="4"/>
      <path d="M20 75 Q 110 130, 200 75 T 380 75 T 560 75 T 740 75" fill="none" stroke="var(--fam-expr)" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="24" y="28" fill="var(--fam-gen)" font-size="14" font-weight="700">sin(u * TAU + t) · Onda continua en tiempo t</text>
      <text x="24" y="138" fill="var(--fam-expr)" font-size="13" font-weight="700">u = 0 (primera letra) → u = 1 (última letra)</text>
    </svg>`,
    `<svg viewBox="0 0 760 150" role="img" aria-label="Modos de mezcla de capas">
      <rect x="60" y="24" width="130" height="96" fill="var(--fam-gen)" fill-opacity="0.72"/>
      <rect x="130" y="42" width="130" height="96" fill="var(--fam-out)" fill-opacity="0.72"/>
      <text x="60" y="18" fill="var(--fg-1)" font-size="14" font-weight="700">Multiplicar / Pantalla</text>
      <rect x="340" y="24" width="130" height="96" fill="var(--fam-geo)" fill-opacity="0.78"/>
      <rect x="410" y="42" width="130" height="96" fill="var(--fam-comp)" fill-opacity="0.78"/>
      <rect x="410" y="42" width="60" height="78" fill="var(--fg-1)"/>
      <text x="340" y="18" fill="var(--fg-1)" font-size="14" font-weight="700">Diferencia / Exclusión</text>
      <text x="580" y="64" fill="var(--fam-mod)" font-size="15" font-weight="700">AND · ambas activas</text>
      <text x="580" y="92" fill="var(--fam-expr)" font-size="15" font-weight="700">XOR · solo una activa</text>
      <text x="580" y="120" fill="var(--fam-out)" font-size="15" font-weight="700">NOT · invierte</text>
    </svg>`,
    `<svg viewBox="0 0 760 150" role="img" aria-label="Proyección en cuatro esquinas y control en vivo">
      <polygon points="70,22 280,40 250,132 42,118" fill="var(--bg-base)" stroke="var(--fam-gen)" stroke-width="3"/>
      <rect x="64" y="16" width="12" height="12" fill="var(--fam-out)"/>
      <rect x="274" y="34" width="12" height="12" fill="var(--fam-out)"/>
      <rect x="244" y="126" width="12" height="12" fill="var(--fam-out)"/>
      <rect x="36" y="112" width="12" height="12" fill="var(--fam-out)"/>
      <text x="98" y="84" fill="var(--fg-1)" font-size="16" font-weight="700">MAPPING 4 ESQUINAS</text>
      <rect x="360" y="28" width="150" height="92" fill="var(--bg-base)" stroke="var(--fam-expr)" stroke-width="2"/>
      <text x="378" y="64" fill="var(--fam-expr)" font-size="15" font-weight="700">Audio / MIDI</text>
      <text x="378" y="90" fill="var(--fg-2)" font-size="13">Graves · Medios · CC</text>
      <path d="M510 74 L564 74" stroke="var(--fam-mod)" stroke-width="3"/>
      <rect x="564" y="28" width="170" height="92" fill="var(--bg-base)" stroke="var(--fam-mod)" stroke-width="2"/>
      <text x="580" y="64" fill="var(--fam-mod)" font-size="15" font-weight="700">Exportar obra</text>
      <text x="580" y="90" fill="var(--fg-2)" font-size="13">PNG 2× · SVG · GIF · MP4</text>
    </svg>`,
    '',
  ];
  return diagrams[i] ? `<div class="manual-diagram">${diagrams[i]}</div>` : '';
}

function buildPortSection(ins, outs) {
  const pills = [];
  ins.forEach((k, j) => {
    const c = colors[pc[k]] || 'var(--mint)';
    const num = ins.length > 1 ? ` ${j + 1}` : '';
    pills.push(
      `<span class="port-pill" style="--pc:${c}"><strong>Entrada${num}</strong> ${esc(ptype[k] || k)}</span>`,
    );
  });
  outs.forEach((k, j) => {
    const c = colors[pc[k]] || 'var(--mint)';
    const num = outs.length > 1 ? ` ${j + 1}` : '';
    pills.push(
      `<span class="port-pill" style="--pc:${c}"><strong>Salida${num}</strong> ${esc(ptype[k] || k)}</span>`,
    );
  });
  if (!pills.length) {
    pills.push(
      `<span class="port-pill" style="--pc:var(--fg-2)"><strong>Nota</strong> No interfiere en la cadena visual</span>`,
    );
  }
  return `<div class="doc-ports">${pills.join('')}</div>`;
}

function reference() {
  modal(
    'Manual',
    '<div class="manual-banner">' +
      '<h1>Manual visual de Cinetika</h1>' +
      '<p>Cada pieza se arma conectando bloques simples de izquierda a derecha: primero <span class="hl-blue">creás texto o formas</span>, después los <span class="hl-green">deformás o animás</span> y por último los <span class="hl-red">sacás al lienzo</span>. Elegí cualquier operador para ver su resultado, cargar un preset o abrir su tutorial paso a paso.</p>' +
      '</div>' +
      '<input id="refq" aria-label="Buscar en el manual" placeholder="Buscá un operador, efecto, preset o función…">' +
      '<div id="refList" class="list"></div>',
    660,
    'encyclopedia',
  );
  let input = $('#refq'),
    guideCards = [
      [
        'Cómo funciona Cinetika desde cero',
        'Qué es un nodo, cómo conectar cables y cómo leer cada color',
        'var(--fam-gen)',
      ],
      [
        'Expresiones y fórmulas animadas',
        'Fórmulas listas para copiar con tiempo t, índice u y ritmo beat',
        'var(--fam-expr)',
      ],
      [
        'Mezcla de capas y lógica',
        'Multiplicar, Pantalla, Diferencia y puertas AND / XOR',
        'var(--fam-comp)',
      ],
      [
        'Proyección en vivo, audio, MIDI y exportación',
        'Mapping en cuatro esquinas, micrófono y exportación de alta calidad',
        'var(--fam-out)',
      ],
      [
        'Atajos de teclado esenciales',
        'Todas las teclas rápidas para moverte sin fricción',
        'var(--fam-mod)',
      ],
    ],
    filter = () => {
      let q = input.value.toLowerCase();
      html(
        '#refList',
        `<h3 style="color:var(--mint)">Guías rápidas para empezar</h3>` +
          guideCards
            .map(([title, sub, accent], i) =>
              [
                title,
                sub,
                i === 1 ? Object.keys(funcs).join(' ') : i === 2 ? blends : '',
              ]
                .join(' ')
                .toLowerCase()
                .includes(q)
                ? `<button type="button" data-act="manual:${i}" style="--c:${accent}"><span class="ref-row">${ic('book')}<span>${esc(title)}</span></span><span class="ref-sub">${esc(sub)}</span></button>`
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
                    shortNotes[i],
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
                    ? `<button type="button" data-act="doc:${i}" style="--c:${colors[j]}"><span class="ref-row">${ic(symbols[i])}<span>${esc(d.name)}</span></span><span class="ref-sub">${esc(shortNotes[i])}</span></button>`
                    : '',
                )
                .join('');
              return list
                ? `<h3 style="color:${colors[j]}">${esc(s)}</h3>` + list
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
    famIdx = fam.indexOf(d.family),
    famLabel = families[famIdx] || d.family,
    famColor = color(i),
    presets = presetsFor(i),
    cachedImg = previewCache.get(i) || '';

  modal(
    names[i],
    `<div style="--c:${famColor}" class="col">` +
      `<div class="row spread">${btn('reference', 'book', 'Volver al manual', 'border', 'Volver al manual')}<span class="doc-family-tag">${ic(symbols[i])}${esc(famLabel)}</span></div>` +
      `<div class="doc-hero">` +
      `<div class="doc-hero-copy">` +
      `<h1 class="doc-hero-title">${esc(names[i])}</h1>` +
      `<p class="doc-lead">${esc(descriptions[i])}</p>` +
      `<p class="doc-tip"><strong>Cómo sacarle jugo:</strong> ${esc(usageTips[i] || shortNotes[i])}</p>` +
      `<div class="row" style="gap:10px;flex-wrap:wrap">${btn('lab:' + i, 'play', 'Probar tutorial interactivo', 'primary', 'Probar tutorial interactivo')}</div>` +
      `</div>` +
      `<div class="doc-preview-frame" id="docPreviewWrap">${
        cachedImg
          ? `<img src="${cachedImg}" alt="Vista previa de ${esc(names[i])}">`
          : `<span class="dim">Generando vista previa…</span>`
      }<span class="doc-preview-caption">Vista en vivo</span></div>` +
      `</div>` +
      `<h3 class="doc-section-title">Conexiones</h3>` +
      buildPortSection(ins, outs) +
      `<h3 class="doc-section-title">Presets</h3>` +
      `<div class="doc-presets">${presets
        .map((pr, idxP) => {
          const pcColor = PRESET_COLORS[idxP % PRESET_COLORS.length];
          return `<button type="button" class="doc-preset" style="--pc:${pcColor}" data-act="loadDocPreset:${i}:${idxP}"><span class="doc-preset-title">${esc(pr.nombre)}</span><span class="doc-preset-note">${esc(pr.nota)}</span><span class="doc-preset-cta">Cargar preset</span></button>`;
        })
        .join('')}</div>` +
      `<h3 class="doc-section-title">Parámetros</h3>` +
      `<table><thead><tr><th>Parámetro</th><th>Rango u opciones</th><th>Inicial</th></tr></thead><tbody>${Object.entries(
        v,
      )
        .map(([k, x]) => {
          let [a, b, , u] = range(k, i);
          return `<tr><td><strong>${esc(label(k))}</strong><div class="param-desc">${esc(describeParameter(i, k))}</div></td><td>${typeof x === 'boolean' ? 'Sí / No' : typeof x === 'number' ? `${a} a ${b} ${u || ''}` : Array.isArray(x) ? 'Lista editable' : String(schemas[i][k]).includes('|') ? esc(schemas[i][k].replaceAll('|', ' / ')) : i === 26 ? 'Fórmula' : 'Texto'}</td><td>${Array.isArray(x) ? x.length : typeof x === 'boolean' ? (x ? 'Sí' : 'No') : esc(x)}</td></tr>`;
        })
        .join('')}</tbody></table>` +
      `</div>`,
    645,
    'encyclopedia',
  );

  if (!cachedImg) {
    renderOperatorPreview(i).then((url) => {
      const wrap = $('#docPreviewWrap');
      if (!wrap || !url) return;
      wrap.innerHTML = `<img src="${url}" alt="Vista previa de ${esc(names[i])}"><span class="doc-preview-caption">Vista en vivo</span>`;
    });
  }
}

function manual(i) {
  const titlesGuide = [
    'Cómo funciona Cinetika desde cero',
    'Expresiones y fórmulas animadas',
    'Mezcla de capas y lógica',
    'Proyección en vivo, audio, MIDI y exportación',
    'Atajos de teclado esenciales',
  ];
  const bodies = [
    `<p>Pensá Cinetika como una mesa de conexiones: cada recuadro del grafo es un <span class="hl-blue">operador</span> que hace una sola tarea bien hecha. Unos <span class="hl-blue">crean texto o figuras</span>, otros <span class="hl-green">mueven, deforman o colorean</span>, y los de <span class="hl-red">salida</span> muestran la obra en el lienzo.</p>` +
      `<p>Para conectar dos bloques, arrastrá desde un puerto derecho (salida) hasta un puerto izquierdo (entrada). Cada forma indica qué viaja por ese cable: <span class="hl-blue">Glifos</span> (letras), <span class="hl-violet">Trazo</span> (curvas), <span class="hl-green">Campo</span> (mapas de luz), <span class="hl-orange">Imagen</span> (capas rasterizadas) y <span class="hl-pink">Señal</span> (números que cambian en vivo).</p>` +
      `<p>En cualquier nodo podés apretar <span class="hl-blue">B</span> para omitirlo sin borrarlo, <span class="hl-green">D</span> para mirar qué sale exactamente de ese punto y <span class="hl-orange">L</span> para congelarlo. Si querés combinar varias entradas en el mismo puerto, mantené <span class="hl-pink">Mayús</span> al soltar el cable.</p>`,
    `<p>En el operador <span class="hl-pink">Expresión</span> podés escribir fórmulas cortas para animar posición, tamaño, giro u opacidad de cada letra. El tiempo en segundos es <span class="hl-blue">t</span>, el recorrido de la primera a la última letra es <span class="hl-violet">u</span> (de 0 a 1) y el compás musical es <span class="hl-orange">beat</span>.</p>` +
      `<p><strong>Variables disponibles:</strong> <span class="hl-blue">${esc(vars.join(', '))}</span>.</p>` +
      `<p><strong>Funciones disponibles:</strong> <span class="hl-green">${esc(Object.keys(funcs).join(', '))}</span>. Constantes: <span class="hl-pink">PI, TAU, E, PHI</span>.</p>`,
    `<p>El operador <span class="hl-orange">Fusión de capas</span> combina dos imágenes completas usando modos clásicos de diseño gráfico y composición:</p>` +
      `<table><thead><tr><th>Modo</th><th>Operación gráfica</th></tr></thead><tbody>${blends
        .split('|')
        .map(
          (s, j) =>
            `<tr><td><strong>${esc(s)}</strong></td><td>${esc(blendOps[j])}</td></tr>`,
        )
        .join('')}</tbody></table>` +
      `<p>Para señales y comparaciones: <span class="hl-green">AND</span> se activa solo si ambas entradas cumplen, <span class="hl-red">NOT</span> invierte el resultado y <span class="hl-pink">XOR</span> dispara cuando solo una entrada está activa.</p>`,
    `<p>Desde <span class="hl-red">Proyección</span> podés abrir una ventana limpia para un proyector o segundo monitor y arrastrar las <span class="hl-blue">cuatro esquinas</span> para ajustar el encuadre físico sobre una pared u objeto. Con doble clic pasa a pantalla completa.</p>` +
      `<p>En <span class="hl-pink">Entrada Audio / MIDI</span> activás el micrófono para reaccionar a graves, medios, agudos o volumen general, o hacés clic derecho en cualquier parámetro numérico para enlazar una perilla MIDI física.</p>` +
      `<p>Para entregar tu pieza, apretá <span class="hl-green">Exportar</span> arriba a la derecha: podés sacar <span class="hl-blue">PNG en 1×, 2× o 3×</span>, vector <span class="hl-violet">SVG</span>, animación <span class="hl-orange">GIF / WebM / MP4</span> o guardar el proyecto completo en <span class="hl-pink">JSON</span>.</p>`,
    `<table><thead><tr><th>Atajo</th><th>Qué hace</th></tr></thead><tbody>` +
      [
        ['Espacio', 'Reproducir o pausar la animación'],
        ['Mayús + Espacio', 'Volver al cuadro 0 y reproducir'],
        ['Coma (,) / Punto (.)', 'Ir al fotograma anterior o siguiente'],
        ['V / P / T / F / H', 'Selección · Pluma · Texto · Fuerza · Mano'],
        ['Mayús + A', 'Abrir el buscador rápido para añadir un operador'],
        ['Ctrl + K', 'Paleta de comandos'],
        ['B / D / L', 'Omitir · Visualizar aquí · Bloquear nodo'],
        ['G', 'Mostrar u ocultar guías de composición'],
        ['Tab / Esc', 'Entrar o salir del modo limpio a pantalla completa'],
        ['Ctrl + S / Ctrl + E', 'Guardar composición / Abrir exportación'],
        ['Ctrl + D / Ctrl + C / V', 'Duplicar, copiar y pegar nodos'],
        ['Ctrl + Z / Ctrl + Mayús + Z', 'Deshacer y rehacer'],
        ['Alt + 1 a 9', 'Cargar escenas rápidas guardadas'],
      ]
        .map(
          ([k, desc]) =>
            `<tr><td><strong>${esc(k)}</strong></td><td>${esc(desc)}</td></tr>`,
        )
        .join('') +
      `</tbody></table>`,
  ];

  modal(
    titlesGuide[i] || 'Manual',
    `<div class="manual-article">` +
      `<div class="row spread">${btn('reference', 'book', 'Volver al manual', 'border', 'Volver al manual')}</div>` +
      `<div class="manual-banner"><h1>${esc(titlesGuide[i] || 'Guía')}</h1></div>` +
      guideDiagram(i) +
      `<div class="manual-body">${bodies[i] || ''}</div>` +
      (i === 1
        ? `<h3 class="doc-section-title" style="--c:var(--fam-expr)">Fórmulas listas para copiar</h3>` +
          examplesExpr
            .map(
              (s, j) =>
                `<div class="row spread" style="padding:10px 14px;background:var(--bg-panel);border-left:3px solid var(--fam-expr)"><span class="grow" style="font-weight:600;user-select:text">${esc(s)}</span>${btn('formula:' + j, 'copy', 'Copiar fórmula', 'border', 'Copiar')}</div>`,
            )
            .join('')
        : '') +
      `</div>`,
    640,
    'encyclopedia',
  );
}

export { reference, manual, examplesExpr, doc, descriptions };
