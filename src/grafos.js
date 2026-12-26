export const formats = {
  '4:5': [1080, 1350],
  '1:1': [1080, 1080],
  '9:16': [1080, 1920],
  '16:9': [1920, 1080],
  '21:9': [2560, 1080],
  A4: [2480, 3508],
  A3: [3508, 4961],
  '50×70 cm': [2000, 2800],
  '10×15 cm': [1200, 1800],
  XGA: [1024, 768],
  '1080p': [1920, 1080],
  '4K': [3840, 2160],
  Personalizado: null,
};
export const fam = ['GEN', 'GEO', 'MOD', 'COMP', 'EXPR', 'OUT'];
export const colors = fam.map((f) => `var(--fam-${f.toLowerCase()})`);
export const points = [
  [0, 0.14],
  [0.09, 0.08],
  [0.24, 0.12],
  [0.46, 0.16],
  [0.56, 0.31],
  [0.54, 0.49],
  [0.46, 0.23],
  [0.3, 0.25],
  [0.25, 0.39],
  [0.36, 0.49],
  [0.5, 0.57],
  [0.44, 0.69],
  [0.26, 0.75],
  [0.26, 0.85],
  [0.45, 0.89],
  [0.58, 0.99],
];
export const branch = [
  [0.54, 0.49],
  [0.68, 0.56],
  [0.87, 0.57],
  [0.92, 0.48],
  [0.76, 0.38],
  [0.75, 0.25],
  [0.83, 0.12],
  [0.73, 0.01],
];
export const corners = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];
export const rings = [
  'Dynamic system research and development',
  'Hand-laid carbon construction',
  '720G Spoke count 24 • SRG Supply co.',
  'Every gram accounted for, every watt forward',
].map((texto, i) => ({
  texto,
  radio: [300, 272, 244, 300][i],
  ánguloInicio: [-88, -70, -52, 130][i],
  invertirLectura: i === 3,
  tamaño: 24,
  peso: 700,
  tracking: 0,
}));
export const font = {
  fuente: 'Inter',
  tamaño: 24,
  peso: 500,
  color: '#111111',
  mayúsculas: false,
};
export const modes =
  'Rellenar forma|Envolver alrededor|Solo contorno|Solo fondo|Densidad por luminancia';
export const waves = 'Seno|Coseno|Triángulo|Sierra|Pulso|Cuadrada|Ruido suave';
export const blends =
  'Normal|Multiplicar|Pantalla|Añadir|Superponer|Diferencia|Exclusión|Oscurecer|Aclarar|Sobreexponer|Subexponer|Luz fuerte|Luz suave|XOR';
export const names =
  'Texto|Grilla de texto|Regla angular|Imagen|Campo procedural|Forma geométrica|Curva Bézier|Espiral|Texto en curva|Anillos polares|Contornos de imagen|Texto sobre imagen|Transformar|Onda|Simetría|Duplicar|Desplazar por campo|Física|Variación aleatoria|Color|Edición por carácter|Unir glifos|Fusión|Máscara booleana|Operación de campos|Feedback de cuadro|Expresión matemática|Oscilador (LFO)|Compuerta lógica|Entrada Audio / MIDI|Transformación de cadena|Fondo y textura|Post-proceso|Salida de lienzo|Salida de proyección|Nota'.split(
    '|',
  );
export const types =
  'gen_text gen_matrix gen_dial gen_image gen_noise_field gen_svg_shape geo_freehand geo_spiral geo_text_on_path geo_polar_rings geo_image_contour geo_image_fill mod_transform mod_wave mod_symmetry mod_clone mod_displace mod_physics mod_scatter mod_color mod_char_override comp_merge_glyphs comp_blend comp_boolean_mask comp_field_logic comp_feedback expr_math_glyph expr_lfo expr_logic_gate expr_audio_midi expr_text_mutate out_paper out_postfx out_canvas out_projection out_note'.split(
    ' ',
  );
export const ports =
  ':G :G :G :FI S:F :PF :P :P GP:G G:G F:P GF:G G:G G:G G:G G:G GF:G GF:G G:G GF:G G:G GG:G AA:I GF:G FF:F I:I GSF:G :S SS:S :S GS:G A:I I:I A: A: :'.split(
    ' ',
  );
export const schemas = [
  {
    texto: 'Texto',
    repetir: false,
    copias: 1,
    separador: ' ',
    unidad: 'Carácter|Palabra|Línea',
    ...font,
  },
  {
    texto: 'TIPOGRAFÍA ',
    filas: 30,
    columnas: 40,
    llenarLienzo: false,
    tracking: 0,
    interlineado: 28,
    alineación: 'centro|izquierda|derecha|justificada',
    desfaseFila: 0,
    ...font,
  },
  {
    inicioGrados: 0,
    finGrados: 360,
    pasoGrados: 30,
    radio: 300,
    formato: 'grados|radianes|numérico|alfabético|lista',
    lista: 'A,B,C',
    orientación: 'tangente|radial|horizontal',
    ...font,
  },
  {
    recursoId: 'Círculo|Rombo',
    escala: 1,
    ajuste: 'contener|cubrir|estirar',
    invertir: false,
    contraste: 1,
    brillo: 0,
    umbral: 0.5,
    desenfoque: 0,
  },
  {
    algoritmo:
      'Simplex|FBM|Ondas seno|Anillos|Voronoi|Gradiente lineal|Bandas con grietas',
    escalaX: 2,
    escalaY: 2,
    octavas: 3,
    velocidad: 0.2,
    semilla: 42,
    contraste: 1,
  },
  {
    primitiva:
      'Círculo|Polígono|Estrella|Lissajous|Superelipse|Infinito|Ave|Pez|Mariposa|Gato|Serpiente|SVG',
    radio: 300,
    lados: 6,
    paramA: 3,
    paramB: 4,
    resolución: 512,
    trazoD: '',
  },
  {
    puntosControl: points,
    rama: branch,
    cerrada: false,
    suavizado: 0.8,
    tensión: 0.5,
    subdivisiones: 512,
  },
  {
    tipo: 'Arquímedes|Logarítmica|Áurea|Doble S|Cadena de volutas|Clotoide',
    vueltas: 3,
    radioInicio: 15,
    radioFin: 450,
    sentido: 'horario|antihorario|alternado',
    segmentosCadena: 3,
  },
  {
    inicioPorc: 0,
    espaciado: 0,
    alinearTangente: true,
    offsetNormal: 0,
    compensarCurvatura: 0.5,
    invertirLado: false,
    escalaPorCurvatura: 0,
    bucle: true,
  },
  {
    anillos: rings,
    centroX: 0.5,
    centroY: 0.5,
    rotaciónGlobal: 0,
    fuente: 'Archivo',
    color: '#111111',
  },
  {
    umbral: 0.5,
    modo: 'Borde exterior|Todos|Isolíneas',
    niveles: 4,
    simplificación: 2,
    iteracionesSuavizado: 2,
    longitudMínima: 40,
  },
  {
    modo: modes,
    umbral: 0.5,
    margenEnvoltura: 18,
    escalaMin: 0.4,
    escalaMax: 1.8,
    granularidad: 'Carácter|Palabra',
  },
  {
    tx: 0,
    ty: 0,
    rotación: 0,
    escalaX: 1,
    escalaY: 1,
    sesgoX: 0,
    sesgoY: 0,
    pivote: 'Centro del lienzo|Centro de límites|Por carácter',
  },
  {
    objetivo:
      'Posición Y|Posición X|Tracking por fila|Rotación|Escala|Opacidad',
    forma: waves,
    amplitud: 30,
    frecuencia: 0.25,
    fase: 0,
    velocidad: 2,
    variableEje: 'i|row|col|r|theta',
  },
  {
    modo: 'Espejo X|Espejo Y|Cuádruple XY|Radial',
    segmentos: 6,
    ejeX: 0.5,
    ejeY: 0.5,
    espejarGlifos: true,
    ánguloBase: 0,
  },
  {
    copias: 3,
    distribución: 'Lineal|Circular|Grilla|Espiral',
    dx: 40,
    dy: 50,
    dRot: 0,
    dEscala: 0,
    dOpacidad: 0,
    dFase: 0,
    origenX: 0,
    origenY: 0,
  },
  {
    fuerzaX: 40,
    fuerzaY: 40,
    modoVector: 'Escalar|Gradiente|Curl',
    rotarPorCampo: 0,
    escalarPorCampo: 0,
    opacidadPorCampo: false,
  },
  {
    gravedadX: 0,
    gravedadY: 400,
    viento: 0,
    turbulencia: 0,
    amortiguación: 0.96,
    rigidezResortes: 0,
    retornoOrigen: 20,
    colisiónGlifos: false,
    restitución: 0.6,
    límitesLienzo: 'rebote|envolver|ninguno',
    punteroModo: 'repeler|atraer|vórtice|inactivo',
    punteroRadio: 200,
    punteroFuerza: 3000,
  },
  {
    varX: 8,
    varY: 8,
    varRot: 15,
    varEscala: 0.1,
    distribución: 'Uniforme|Gaussiana',
    semilla: 42,
    animarSemilla: false,
  },
  {
    modo: 'Sólido|Gradiente lineal|Gradiente radial|Por índice u|Por palabra|Por fila|Por campo',
    paradas: ['#164cde', '#ff4040'],
    ángulo: 0,
    trazoColor: '#000000',
    trazoGrosor: 0,
    soloContorno: false,
  },
  { factorGlobal: 1 },
  { orden: 'A sobre B|B sobre A|Intercalado', opacidadA: 1, opacidadB: 1 },
  { modo: blends, opacidadB: 1 },
  {
    operador: 'UMBRAL >|UMBRAL <|AND|NOT|XOR|EN RANGO',
    umbralMin: 0.5,
    umbralMax: 0.8,
    granularidad: 'Carácter|Palabra|Línea',
    deshilachadoBorde: 0,
    acciónOcultar: 'Ocultar|Alfa|Escala 0',
  },
  {
    operación:
      'ADD|SUB|MULTIPLY|MIN (AND)|MAX (OR)|DIFF (XOR)|SCREEN|INVERT A|LERP',
    peso: 0.5,
    recortar01: true,
  },
  { decaimiento: 0.85, zoom: 1, rotación: 0, dx: 0, dy: 0, modoFusión: blends },
  {
    x: 'x',
    y: 'y',
    rot: 'rot',
    scaleX: 'scaleX',
    scaleY: 'scaleY',
    size: 'size',
    alpha: 'alpha',
    visible: 'visible',
  },
  {
    forma: waves,
    modoFrecuencia: 'Hz|División BPM',
    división: '1|1/16|1/8|1/4|1/2|2|4|8',
    frecuencia: 0.5,
    amplitud: 1,
    offset: 0,
    fase: 0,
  },
  {
    operador: '>|<|>=|<=|==|!=|AND|OR|XOR|NOT',
    salidaVerdadera: 1,
    salidaFalsa: 0,
    suavizado: 0,
  },
  {
    fuente:
      'Cursor X|Cursor Y|Velocidad cursor|Micrófono Graves|Medios|Agudos|RMS|Web MIDI CC',
    canalCC: 1,
    ganancia: 1,
    suavizado: 0.7,
    rangoMin: 0,
    rangoMax: 1,
  },
  {
    operación:
      'Desplazamiento César|Permutación por semilla|Revelado progresivo|Sustitución condicional|Ruido alfabético|Inversión de orden',
    progreso: 0.5,
    semilla: 42,
    sustituto: '•',
  },
  {
    colorFondo: '#ffffff',
    gradiente: 'Ninguno|Lineal|Radial',
    colorSecundario: '#999999',
    textura:
      'Ninguna|Papel algodón|Papel prensa|Grano fílmico|Trama halftone|Líneas CRT|Cuadrícula',
    opacidadTextura: 0.08,
    escalaTextura: 1,
    viñeta: 0,
  },
  {
    resplandor: 0,
    aberraciónCromática: 0,
    ángulo: 0,
    desenfoqueDireccional: 0,
    umbralBinario: false,
    nivel: 0.5,
    ditheringBayer: false,
    invertir: false,
  },
  {
    formato: Object.keys(formats).join('|'),
    ancho: 1080,
    alto: 1350,
    transparente: false,
    guías: 'Ninguna|Tercios|Centro|Márgenes',
  },
  {
    esquinas: corners,
    patrónCalibración: false,
    blackout: false,
    fundidoSeg: 0.4,
    espejoHorizontal: false,
    suavizadoBordes: 0,
  },
  { título: 'Nota', cuerpo: '', colorBorde: '#fbbf24' },
];
export const defaults = (i) =>
  Object.fromEntries(
    Object.entries(structuredClone(schemas[i])).map(([k, v]) => [
      k,
      typeof v === 'string' ? v.split('|')[0] : v,
    ]),
  );
export const registry = types.map((type, i) => ({
  type,
  name: names[i],
  family: fam[[6, 12, 21, 26, 31, 36].findIndex((x) => i < x)],
  inputs: ports[i].split(':')[0],
  outputs: ports[i].split(':')[1],
  params: schemas[i],
}));
export const idx = (n) => types.indexOf(n?.type);
export const def = (n) => registry[idx(n)];
export const portNames = {
  X: 'patch',
  G: 'glyphs',
  P: 'path',
  I: 'image',
  A: 'image',
  F: 'field',
  S: 'signal',
};
export const portId = (str, i) => {
  const kind = str[i];
  if (!kind) return '';
  const occurrence = [...str.slice(0, i)].filter((x) => x === kind).length;
  return (
    portNames[kind] + (occurrence ? String.fromCharCode(65 + occurrence) : '')
  );
};
// A patch port also lets generators and terminal operators take part in a network.
export const inputsOf = (n) => def(n).inputs || 'X';
export const outputsOf = (n) => def(n).outputs || 'X';
export const inputIndex = (n, e) => {
  const inputs = inputsOf(n);
  if (Number.isInteger(e?.toIndex))
    return e.toIndex >= 0 && e.toIndex < inputs.length ? e.toIndex : -1;
  return [...inputs].findIndex((_, i) => portId(inputs, i) === e?.toPort);
};
export const outIndex = (n, e) => {
  const outputs = outputsOf(n);
  if (Number.isInteger(e?.fromIndex))
    return e.fromIndex >= 0 && e.fromIndex < outputs.length ? e.fromIndex : -1;
  const exact = [...outputs].findIndex(
    (_, i) => portId(outputs, i) === e?.fromPort,
  );
  return exact >= 0
    ? exact
    : [...outputs].findIndex((x) => portNames[x] === e?.fromPort);
};
export const outType = (n, e) => {
  const i = outIndex(n, e);
  return i < 0 ? undefined : outputsOf(n)[i];
};
export const fits = (a, b) => a === b || (b === 'A' && ['G', 'I'].includes(a));
export const label = (k) =>
  ({
    texto: 'Texto',
    tx: 'Posición X',
    ty: 'Posición Y',
    dx: 'Desplazamiento X',
    dy: 'Desplazamiento Y',
    dRot: 'Rotación Δ',
    dScaleX: 'Escala X',
    dScaleY: 'Escala Y',
    char: 'Carácter',
    size: 'Tamaño',
    alpha: 'Opacidad',
    pinned: 'Fijar en física',
    strokeWidth: 'Grosor de trazo',
    blackout: 'Apagón',
    recursoId: 'Imagen',
    inicioPorc: 'Inicio (%)',
    rot: 'Rotación',
    mayúsculas: 'Mayúsculas',
    scaleX: 'Escala X',
    scaleY: 'Escala Y',
    variableEje: 'Variable de eje',
    ditheringBayer: 'Tramado Bayer',
    amortiguación: 'Respiración',
    rigidezResortes: 'Lazo entre letras',
    restitución: 'Salto',
    turbulencia: 'Ráfaga',
    amplitud: 'Alcance',
    frecuencia: 'Ritmo',
    fase: 'Retardo',
    velocidad: 'Prisa',
    separador: 'Sílaba',
    granularidad: 'Granularidad',
    peso: 'Peso',
    brillo: 'Luz',
    desenfoque: 'Velo',
  })[k] ||
  (k[0] ? k[0].toUpperCase() : '') +
    k
      .slice(1)
      .replace(/([A-ZÁÉÍÓÚ])/g, ' $1')
      .toLowerCase();
export function range(k, i) {
  return (
    {
      tamaño: [4, 400, 1, 'px'],
      size: [4, 400, 1, 'px'],
      peso: i === 24 ? [0, 1, 0.01] : [100, 900, 100],
      copias: [1, i === 15 ? 60 : 300, 1],
      filas: [1, 150, 1],
      columnas: [1, 250, 1],
      tracking: [-10, 120, 0.1, 'px'],
      interlineado: [6, 200, 1, 'px'],
      desfaseFila: [-500, 500, 1, 'px'],
      radio: [20, 1200, 1, 'px'],
      radioInicio: [0, 1200, 1],
      radioFin: [0, 1200, 1],
      pasoGrados: [1, 180, 1],
      inicioGrados: [-360, 360, 1],
      finGrados: [-360, 720, 1],
      escala: [0.1, 5, 0.1],
      contraste: [-1, 5, 0.1],
      brillo: [-1, 1, 0.01],
      desenfoque: [0, 20, 0.1],
      escalaX: i === 4 ? [0.1, 20, 0.1] : [-5, 5, 0.01],
      escalaY: i === 4 ? [0.1, 20, 0.1] : [-5, 5, 0.01],
      octavas: [1, 6, 1],
      semilla: [0, 99999, 1],
      lados: [3, 64, 1],
      paramA: [1, 12, 1],
      paramB: [1, 12, 1],
      resolución: [64, 1024, 1],
      subdivisiones: [64, 2048, 1],
      vueltas: [0.25, 20, 0.05],
      segmentosCadena: [1, 12, 1],
      inicioPorc: [-100, 200, 0.1],
      espaciado: [-20, 100, 0.1],
      offsetNormal: [-200, 200, 1],
      escalaPorCurvatura: [-1, 1, 0.01],
      niveles: [1, 16, 1],
      simplificación: [0, 20, 0.1],
      longitudMínima: [10, 500, 1],
      margenEnvoltura: [0, 120, 1],
      iteracionesSuavizado: [0, 4, 1],
      escalaMin: [0.1, 2, 0.1],
      escalaMax: [0.5, 5, 0.1],
      segmentos: [3, 24, 1],
      frecuencia: [0.01, 20, 0.01],
      velocidad: [-10, 10, 0.05],
      fase: [-6.28, 6.28, 0.01],
      amplitud: [-200, 200, 0.1],
      amortiguación: [0.8, 1, 0.001],
      rigidezResortes: [0, 200, 1],
      retornoOrigen: [0, 200, 1],
      punteroFuerza: [0, 10000, 10],
      punteroRadio: [1, 1200, 1],
      zoom: [0.9, 1.1, 0.001],
      decaimiento: [0, 0.99, 0.01],
      canalCC: [0, 127, 1],
      ganancia: [0.1, 10, 0.1],
      escalaTextura: [0.25, 4, 0.05],
      ancho: [128, 4096, 1],
      alto: [128, 4961, 1],
      trazoGrosor: [0, 20, 0.1],
      strokeWidth: [0, 20, 0.1],
      resplandor: [0, 2, 0.01],
      aberraciónCromática: [0, 25, 1],
      desenfoqueDireccional: [0, 20, 1],
      fundidoSeg: [0, 3, 0.1],
      suavizadoBordes: [0, 0.3, 0.01],
    }[k] ||
    (/umbral|opacidad|viñeta|factor|centro|eje|tensión|suavizado|progreso|compensar|deshilachado|alpha|nivel|restitución/i.test(
      k,
    )
      ? [0, 1, 0.01]
      : /Rot|rotación|ángulo/.test(k)
        ? [-360, 360, 1, '°']
        : /scala|Scale|sesgo/.test(k)
          ? [-5, 5, 0.01]
          : [-2000, 2000, 1, 'px'])
  );
}
export const linkSource = (v) =>
  typeof v === 'string' ? v : typeof v?.source === 'string' ? v.source : null;
// Stable topological batches. A delayed edge reads a snapshot rather than
// waiting for its producer in this frame.
export function ordenar(nodes, edges) {
  const pending = new Map(),
    consumers = new Map(),
    result = [];
  for (const node of nodes) {
    pending.set(node.id, 0);
    consumers.set(node.id, []);
  }
  function depend(source, target) {
    if (!pending.has(source) || !pending.has(target)) return false;
    pending.set(target, pending.get(target) + 1);
    consumers.get(source).push(target);
    return true;
  }
  for (const e of edges)
    if (!e.delayed && !depend(e.fromNode, e.toNode)) return null;
  for (const n of nodes)
    for (const l of Object.values(n.links || {}))
      if (!l?.delayed && !depend(linkSource(l), n.id)) return null;
  const position = new Map(nodes.map((n, i) => [n.id, i]));
  let batch = nodes.filter((n) => pending.get(n.id) === 0);
  while (batch.length) {
    const next = [];
    for (const n of batch) {
      result.push(n);
      for (const id of consumers.get(n.id)) {
        const count = pending.get(id) - 1;
        pending.set(id, count);
        if (!count) next.push(nodes[position.get(id)]);
      }
    }
    batch = next.sort((a, b) => position.get(a.id) - position.get(b.id));
  }
  return result.length === nodes.length ? result : null;
}
