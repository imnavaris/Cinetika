import {
  names,
  registry,
  def,
  points,
  rings,
  corners,
  label,
  inputIndex,
} from '../grafos.js';
import { close } from '../components/dialog.js';
import { session } from '../session.js';
import { flushSave, changed } from './persistence.js';
import { undo, redo, historiaT } from './history.js';
import { copy, show, html, esc, all, $ } from '../ui/base.js';
import { blank, layout, finish } from './examples.js';
import { make, node, nodes, edges, connect, pistaDe } from '../engine/graph.js';
import { load } from './project.js';
import { selectNode, refresh } from './selection.js';
import { play, setTool } from './transport.js';
import { setParam, inspect } from '../ui/inspector.js';
import { btn } from '../components/controls.js';
import { gesture } from './gestures.js';
import { clamp } from '../primitivas.js';
import { sound } from '../media/audio.js';
import { presetsFor } from './presets.js';
import { keyframe } from './timeline.js';
import { aplicarLink } from '../ui/mapping.js';
import { leerLink } from '../automatizacion.js';
import { bars } from '../ui/toolbar.js';
import { fitGraph, wires } from '../ui/graph.js';
import { overlay, render } from '../ui/canvas.js';
import { resetTracks } from '../components/timeline.js';

function paramEquals(a, b) {
  if (typeof a === 'number' && typeof b === 'number')
    return Math.abs(a - b) < 1e-4;
  if (typeof a === 'boolean') return Boolean(a) === Boolean(b);
  return String(a ?? '').toLowerCase() === String(b ?? '').toLowerCase();
}

function formatValue(v) {
  if (typeof v === 'boolean') return v ? 'activado' : 'desactivado';
  return String(v);
}

function unfoldSectionFor(el) {
  const folded = el?.closest?.('.section.folded');
  if (!folded) return false;
  const act = folded.querySelector('.sec-head')?.dataset?.act || '';
  if (act.startsWith('foldSec:')) {
    session.folded.delete(act.slice('foldSec:'.length));
    inspect();
    return true;
  }
  return false;
}

function ensureInspectorOpen() {
  if (typeof document === 'undefined') return;
  const aside = $('aside');
  if (!aside) return;
  if (typeof innerWidth === 'number' && innerWidth <= 760) {
    aside.classList.add('open');
  } else if (aside.clientWidth <= 42) {
    document.documentElement.style.setProperty('--r', '260px');
    aside.style.overflow = 'visible';
  }
}

function ensureInspectorParam(ctx, key) {
  let dirty = false;
  if (session.selected !== ctx.id) {
    session.selected = ctx.id;
    dirty = true;
  }
  if (session.selection.length) {
    session.selection = [];
    dirty = true;
  }
  if (session.right !== 'Parámetros') {
    session.right = 'Parámetros';
    dirty = true;
  }
  if (typeof document === 'undefined') return;
  ensureInspectorOpen();
  if (dirty) {
    bars();
    inspect();
  }
  if (key) {
    const selStr =
      key === 'anillos'
        ? '#inspector [data-act="extra:anillos"]'
        : key === 'paradas'
          ? '#inspector [data-act="extra:paradas"]'
          : key === 'mapParam'
            ? '#inspector [data-act="mapParam"]'
            : `#inspector [data-key="${key}"]`;
    unfoldSectionFor($(selStr));
  }
}

function ensureGraphOpen() {
  let dirty = false;
  if (session.bottom !== 'Grafo nodal') {
    session.bottom = 'Grafo nodal';
    dirty = true;
  }
  if (session.bottomHeight === '40px') {
    session.bottomHeight = '';
    dirty = true;
  }
  if (typeof document === 'undefined') return;
  if (dirty) {
    $('#app')?.style.setProperty('--b', '');
    document.documentElement.style.setProperty('--b', '');
    bars();
    fitGraph();
  }
}

function ensureTimelineOpen(key) {
  let dirty = false;
  if (session.bottom !== 'Línea de tiempo') {
    session.bottom = 'Línea de tiempo';
    dirty = true;
  }
  if (session.bottomHeight === '40px') {
    session.bottomHeight = '';
    dirty = true;
  }
  if (typeof document === 'undefined') return;
  if (dirty) {
    $('#app')?.style.setProperty('--b', '');
    document.documentElement.style.setProperty('--b', '');
    bars();
  }
  const tp = $('#trackParam');
  if (tp && key) {
    const hasOpt = [...(tp.options || [])].some((o) => o.value === key);
    if (hasOpt) tp.value = key;
  }
}

function paramStep(opIdx, key, value, customLabel = '') {
  const lbl = label(key);
  return {
    key,
    title: lbl,
    label: customLabel || `Ajuste «${lbl}» a ${formatValue(value)}.`,
    target: () =>
      key === 'anillos'
        ? '#inspector [data-act="extra:anillos"]'
        : key === 'paradas'
          ? '#inspector [data-act="extra:paradas"]'
          : `#inspector [data-key="${key}"]`,
    prepare: (ctx) => ensureInspectorParam(ctx, key),
    check: (ctx) => Boolean(ctx.params && paramEquals(ctx.params[key], value)),
    apply: (ctx) => {
      session.selected = ctx.id;
      session.selection = [];
      setParam(key, copy(value));
    },
  };
}

function presetStep(opIdx, presetIndex = 0) {
  const pr = presetsFor(opIdx)[presetIndex] || presetsFor(opIdx)[0];
  return {
    key: 'preset',
    title: 'Aplicar preset · ' + pr.nombre,
    label: `Aplique el preset «${pr.nombre}» desde el inspector.`,
    target: () => '#inspector .preset-bar, #inspector [data-act="more"]',
    prepare: (ctx) => ensureInspectorParam(ctx),
    check: (ctx) =>
      Object.entries(pr.params).every(([k, v]) =>
        paramEquals(ctx.params?.[k], v),
      ),
    apply: (ctx) => {
      session.selected = ctx.id;
      session.selection = [];
      for (const [k, v] of Object.entries(pr.params)) setParam(k, copy(v));
      inspect();
    },
  };
}

function keyframeStep(key, targetValue = null) {
  const lbl = label(key);
  return {
    key: 'keyframe:' + key,
    title: 'Cuadro clave · ' + lbl,
    label: `Añada un cuadro clave a «${lbl}» en la línea de tiempo.`,
    target: () => '#timeline [data-act="addkey"]',
    prepare: () => ensureTimelineOpen(key),
    check: (ctx) => Boolean(pistaDe(ctx.id, key)?.keys?.length),
    apply: (ctx) => {
      session.selected = ctx.id;
      session.selection = [];
      keyframe(key, targetValue !== null ? targetValue : ctx.params?.[key]);
    },
  };
}

function mapStep(key, amount = 1, offset = 0) {
  const lbl = label(key);
  return {
    key: 'map:' + key,
    title: 'Mapear señal · ' + lbl,
    label: `Vincule la señal de control al parámetro «${lbl}».`,
    target: () => '#inspector [data-act="mapParam"]',
    prepare: (ctx) => ensureInspectorParam(ctx, 'mapParam'),
    check: (ctx) => Boolean(leerLink(ctx.node?.links?.[key])),
    apply: (ctx) => {
      const sig =
        node(ctx.sig) ||
        nodes().find(
          (v) => v.id !== ctx.id && [...def(v).outputs].includes('S'),
        );
      if (!sig || !ctx.node) return;
      aplicarLink(ctx.node, key, {
        source: sig.id,
        amount,
        offset,
        mode: 'sum',
        enabled: true,
      });
      changed();
      wires();
      inspect();
    },
  };
}

function dataStep(text = '') {
  return {
    key: 'rightTab:Datos',
    title: 'Pestaña Datos',
    label: text || 'Abra la pestaña Datos para verificar el resultado.',
    target: () => '#rightTabs [data-act="rightTab:Datos"]',
    prepare: () => ensureInspectorOpen(),
    check: () => session.right === 'Datos',
    apply: () => {
      session.right = 'Datos';
      bars();
      inspect();
    },
  };
}

function connectInStep(opIdx, portIdx, text = '') {
  return {
    key: 'connect:' + portIdx,
    title: `Conectar entrada ${portIdx + 1}`,
    label:
      text ||
      `Conecte la entrada ${portIdx + 1} de ${names[opIdx]} en el grafo.`,
    target: (ctx) =>
      `#nodes .node[data-node="${ctx.id}"] .port[data-in="${portIdx}"]`,
    prepare: () => ensureGraphOpen(),
    check: (ctx) =>
      edges().some(
        (e) =>
          e.fromNode === ctx.a[portIdx] &&
          e.toNode === ctx.id &&
          inputIndex(ctx.node, e) === portIdx,
      ),
    apply: (ctx) => {
      const src = node(ctx.a[portIdx]);
      if (src && ctx.node) {
        connect(src, ctx.node, portIdx);
        changed();
        refresh();
      }
    },
  };
}

function connectOutStep(targetPort, text) {
  return {
    key: 'connectOut',
    title: 'Conectar salida',
    label: text,
    target: (ctx) => `#nodes .node[data-node="${ctx.id}"] .port[data-out="0"]`,
    prepare: () => ensureGraphOpen(),
    check: (ctx) =>
      edges().some((e) => e.fromNode === ctx.id && e.toNode === ctx.out),
    apply: (ctx) => {
      const dst = node(ctx.out);
      if (ctx.node && dst) {
        connect(ctx.node, dst, targetPort);
        changed();
        refresh();
      }
    },
  };
}

function addLfoNode(ctx) {
  const lfo = make(27, {
    forma: 'Seno',
    modoFrecuencia: 'Hz',
    frecuencia: 0.5,
    amplitud: 1,
  });
  ctx.sig = lfo.id;
  return lfo;
}

const tutorials = [
  // 0: gen_text
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Contenido y cuerpo',
      summary: 'Configura la cadena, activa repetición y ajusta el tamaño.',
      steps: [
        paramStep(0, 'texto', 'TIPOGRAFÍA'),
        paramStep(0, 'repetir', true),
        paramStep(0, 'tamaño', 46),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Tipografía y animación',
      summary: 'Aplica un preset editorial y crea una pista de tamaño.',
      steps: [
        presetStep(0, 0),
        paramStep(0, 'repetir', true),
        keyframeStep('tamaño', 96),
      ],
    },
  ],
  // 1: gen_matrix
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Filas y alineación',
      summary: 'Ajusta densidad vertical, alineación e interlineado.',
      initialParams: { filas: 15, alineación: 'izquierda' },
      steps: [
        paramStep(1, 'filas', 30),
        paramStep(1, 'alineación', 'centro'),
        paramStep(1, 'interlineado', 34),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Tapiz completo',
      summary: 'Cubre el lienzo con desfase alternado y tracking.',
      steps: [
        paramStep(1, 'llenarLienzo', true),
        paramStep(1, 'desfaseFila', 24),
        paramStep(1, 'tracking', 4),
      ],
    },
  ],
  // 2: gen_dial
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Escala polar',
      summary: 'Controla el paso angular, radio y orientación.',
      steps: [
        paramStep(2, 'pasoGrados', 15),
        paramStep(2, 'radio', 360),
        paramStep(2, 'orientación', 'radial'),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Lista y animación radial',
      summary: 'Cambia a lista personalizada y anima el radio.',
      steps: [
        paramStep(2, 'formato', 'lista'),
        paramStep(2, 'lista', 'N,E,S,O'),
        keyframeStep('radio', 420),
      ],
    },
  ],
  // 3: gen_image
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Contraste y umbral',
      summary: 'Selecciona silueta base y recorta por luminancia.',
      steps: [
        paramStep(3, 'recursoId', 'Rombo'),
        paramStep(3, 'contraste', 2),
        paramStep(3, 'umbral', 0.7),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Inversión y suavizado',
      summary: 'Aplica preset suave, invierte el campo y escala la forma.',
      steps: [
        presetStep(3, 1),
        paramStep(3, 'desenfoque', 10),
        paramStep(3, 'escala', 1.5),
      ],
    },
  ],
  // 4: gen_noise_field
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Campo animado',
      summary: 'Elige algoritmo, frecuencia espacial y velocidad.',
      steps: [
        paramStep(4, 'algoritmo', 'Ondas seno'),
        paramStep(4, 'escalaX', 4),
        paramStep(4, 'velocidad', 1),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Grietas e inspección',
      summary: 'Cambia a bandas con grietas y revisa métricas del campo.',
      steps: [
        paramStep(4, 'algoritmo', 'Bandas con grietas'),
        paramStep(4, 'octavas', 5),
        dataStep('Abra la pestaña Datos para inspeccionar el campo.'),
      ],
    },
  ],
  // 5: gen_svg_shape
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Silueta paramétrica',
      summary: 'Configura una curva de Lissajous de radio amplio.',
      steps: [
        paramStep(5, 'primitiva', 'Lissajous'),
        paramStep(5, 'radio', 425),
        paramStep(5, 'paramA', 5),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Estrella y geometría',
      summary: 'Cambia a estrella, define puntas y verifica vértices en Datos.',
      steps: [
        paramStep(5, 'primitiva', 'Estrella'),
        paramStep(5, 'lados', 12),
        dataStep(
          'Abra la pestaña Datos para verificar los vértices del trazo.',
        ),
      ],
    },
  ],
  // 6: geo_freehand
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Pluma y trazo libre',
      summary: 'Activa la herramienta Pluma, dibuja el trazo y suaviza.',
      initialParams: {
        rama: [],
        puntosControl: [
          [0.2, 0.3],
          [0.8, 0.7],
        ],
      },
      steps: [
        {
          key: 'tool:P',
          title: 'Herramienta Pluma',
          label: 'Active la herramienta Pluma (P).',
          target: () => '#tools [data-act="tool:P"]',
          check: () => session.tool === 'P',
          apply: () => setTool('P'),
        },
        {
          key: 'drawPath',
          title: 'Dibujar curva',
          label: 'Dibuje un bucle sobre el lienzo.',
          target: () => '#sheet',
          check: (ctx) => (ctx.params?.puntosControl?.length || 0) > 4,
          apply: (ctx) => {
            ctx.params.puntosControl = copy(points);
            session.dirty = true;
            inspect();
          },
        },
        paramStep(6, 'suavizado', 0.55),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Bucle cerrado',
      summary: 'Cierra el contorno y ajusta tensión y subdivisiones.',
      steps: [
        paramStep(6, 'cerrada', true),
        paramStep(6, 'tensión', 0.85),
        paramStep(6, 'subdivisiones', 768),
      ],
    },
  ],
  // 7: geo_spiral
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Volutas y radios',
      summary: 'Configura una cadena de volutas con radio final reducido.',
      initialParams: { radioInicio: 130 },
      steps: [
        paramStep(7, 'tipo', 'Cadena de volutas'),
        paramStep(7, 'vueltas', 2),
        paramStep(7, 'radioFin', 30),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Espiral áurea',
      summary: 'Aplica preset áureo e invierte el sentido de giro.',
      steps: [
        presetStep(7, 0),
        paramStep(7, 'sentido', 'antihorario'),
        keyframeStep('vueltas', 6),
      ],
    },
  ],
  // 8: geo_text_on_path
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Conexión y curvatura',
      summary: 'Conecta glifos y trazo, luego compensa la curvatura.',
      setup: (ctx) => {
        session.project.graph.connections = edges().filter(
          (e) => e.toNode !== ctx.id,
        );
      },
      steps: [
        connectInStep(8, 0, 'Conecte la entrada de glifos en Texto en curva.'),
        connectInStep(8, 1, 'Conecte la entrada de trazo en Texto en curva.'),
        paramStep(8, 'compensarCurvatura', 0.8),
        paramStep(8, 'inicioPorc', 12),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Recorrido animado',
      summary: 'Desplaza sobre la normal, escala en curvas y anima el inicio.',
      steps: [
        paramStep(8, 'offsetNormal', 20),
        paramStep(8, 'escalaPorCurvatura', -0.25),
        keyframeStep('inicioPorc', 45),
      ],
    },
  ],
  // 9: geo_polar_rings
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Anillos concéntricos',
      summary: 'Añade un quinto anillo, ajusta ángulo e invierte lectura.',
      steps: [
        {
          key: 'anillos',
          title: 'Añadir anillo',
          label: 'Añada un quinto anillo en el inspector.',
          target: () => '#inspector [data-act="extra:anillos"]',
          prepare: (ctx) => ensureInspectorParam(ctx, 'anillos'),
          check: (ctx) => (ctx.params?.anillos?.length || 0) > 4,
          apply: (ctx) => {
            ctx.params.anillos.push({ ...rings[0], radio: 190 });
            inspect();
            changed();
          },
        },
        {
          key: 'ringAngle',
          title: 'Ángulo inicial',
          label: 'Establezca el ángulo inicial del último anillo en 90°.',
          target: (ctx) =>
            `#inspector [data-act="ring:${Math.max(0, (ctx.params?.anillos?.length || 1) - 1)}"], #inspector [data-act^="ring:"]`,
          prepare: (ctx) => ensureInspectorParam(ctx),
          check: (ctx) => ctx.params?.anillos?.at(-1)?.ánguloInicio === 90,
          apply: (ctx) => {
            if (!ctx.params?.anillos?.length) return;
            ctx.params.anillos.at(-1).ánguloInicio = 90;
            inspect();
            changed();
          },
        },
        {
          key: 'ringInvert',
          title: 'Invertir lectura',
          label: 'Invierta la lectura del último anillo.',
          target: (ctx) =>
            `#inspector [data-act="ring:${Math.max(0, (ctx.params?.anillos?.length || 1) - 1)}"], #inspector [data-act^="ring:"]`,
          prepare: (ctx) => ensureInspectorParam(ctx),
          check: (ctx) => Boolean(ctx.params?.anillos?.at(-1)?.invertirLectura),
          apply: (ctx) => {
            if (!ctx.params?.anillos?.length) return;
            ctx.params.anillos.at(-1).invertirLectura = true;
            inspect();
            changed();
          },
        },
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Órbita rotacional',
      summary: 'Desplaza el centro polar y anima la rotación global.',
      steps: [
        paramStep(9, 'rotaciónGlobal', 45),
        paramStep(9, 'centroX', 0.6),
        keyframeStep('rotaciónGlobal', 180),
      ],
    },
  ],
  // 10: geo_image_contour
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Isolíneas y salida',
      summary: 'Extrae isolíneas del campo y conecta la salida al recorrido.',
      initialParams: { niveles: 2 },
      steps: [
        paramStep(10, 'modo', 'Isolíneas'),
        paramStep(10, 'niveles', 4),
        connectOutStep(1, 'Conecte la salida de contornos a Texto en curva.'),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Simplificación e inspección',
      summary: 'Conecta el trazo, ajusta umbral y verifica subtrazos.',
      setup: (ctx) => {
        const dst = node(ctx.out);
        if (dst && ctx.node) connect(ctx.node, dst, 1);
      },
      steps: [
        paramStep(10, 'umbral', 0.35),
        paramStep(10, 'simplificación', 4),
        dataStep('Abra la pestaña Datos para contar subtrazos y longitud.'),
      ],
    },
  ],
  // 11: geo_image_fill
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Modos de relleno',
      summary: 'Recorre relleno, envoltura y densidad por luminancia.',
      initialParams: { modo: 'Solo fondo' },
      steps: [
        paramStep(11, 'modo', 'Rellenar forma'),
        paramStep(11, 'modo', 'Envolver alrededor'),
        paramStep(11, 'modo', 'Densidad por luminancia'),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Contraste por palabra',
      summary: 'Agrupa por palabra y amplía la escala máxima.',
      steps: [
        paramStep(11, 'granularidad', 'Palabra'),
        paramStep(11, 'escalaMax', 2.4),
        paramStep(11, 'umbral', 0.38),
      ],
    },
  ],
  // 12: mod_transform
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Giro y pivote',
      summary: 'Rota cada carácter alrededor de su propio eje.',
      steps: [
        paramStep(12, 'rotación', 45),
        paramStep(12, 'pivote', 'Por carácter'),
        paramStep(12, 'escalaY', 1.4),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Sesgo y animación',
      summary: 'Aplica itálica cinética mediante preset y anima rotación.',
      steps: [
        presetStep(12, 1),
        paramStep(12, 'tx', 60),
        keyframeStep('rotación', 90),
      ],
    },
  ],
  // 13: mod_wave
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Tracking ondulado',
      summary: 'Modula el tracking por fila con amplitud y frecuencia.',
      initialParams: { variableEje: 'row', amplitud: 5 },
      steps: [
        paramStep(13, 'objetivo', 'Tracking por fila'),
        paramStep(13, 'amplitud', 26),
        paramStep(13, 'frecuencia', 0.35),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Modulación por LFO',
      summary: 'Cambia la forma de onda y mapea la amplitud a un oscilador.',
      setup: (ctx) => {
        addLfoNode(ctx);
      },
      steps: [
        paramStep(13, 'forma', 'Triángulo'),
        paramStep(13, 'velocidad', 3),
        mapStep('amplitud', 20, 10),
      ],
    },
  ],
  // 14: mod_symmetry
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Simetría cuádruple',
      summary: 'Activa reflejo en XY y alterna el espejado de glifos.',
      steps: [
        paramStep(14, 'modo', 'Cuádruple XY'),
        paramStep(14, 'espejarGlifos', false),
        paramStep(14, 'espejarGlifos', true),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Mandala radial',
      summary: 'Aplica simetría radial de 8 sectores y rota el eje base.',
      steps: [
        presetStep(14, 0),
        paramStep(14, 'segmentos', 8),
        paramStep(14, 'ánguloBase', 22),
      ],
    },
  ],
  // 15: mod_clone
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Corona circular',
      summary: 'Repite copias en círculo con rotación y atenuación.',
      initialParams: { dx: 200, dy: 200 },
      steps: [
        paramStep(15, 'copias', 6),
        paramStep(15, 'distribución', 'Circular'),
        paramStep(15, 'dRot', 30),
        paramStep(15, 'dOpacidad', -0.1),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Espiral animada',
      summary: 'Distribuye en espiral, reduce escala y anima dRot.',
      steps: [
        paramStep(15, 'distribución', 'Espiral'),
        paramStep(15, 'dEscala', -0.05),
        keyframeStep('dRot', 45),
      ],
    },
  ],
  // 16: mod_displace
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Campo Curl',
      summary: 'Conecta el campo de ruido y desplaza sin colisiones.',
      setup: (ctx) => {
        session.project.graph.connections = edges().filter(
          (e) => e.toNode !== ctx.id || inputIndex(ctx.node, e) !== 1,
        );
      },
      steps: [
        connectInStep(
          16,
          1,
          'Conecte el campo procedural a la segunda entrada.',
        ),
        paramStep(16, 'modoVector', 'Curl'),
        paramStep(16, 'fuerzaX', 75),
        paramStep(16, 'fuerzaY', 75),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Rotación y opacidad por campo',
      summary: 'Vincula rotación, escala y opacidad al valor del campo.',
      steps: [
        paramStep(16, 'rotarPorCampo', 35),
        paramStep(16, 'escalarPorCampo', 0.5),
        paramStep(16, 'opacidadPorCampo', true),
      ],
    },
  ],
  // 17: mod_physics
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Colisión y fuerza interactiva',
      summary: 'Activa colisiones, resortes y aplica fuerza sobre el lienzo.',
      steps: [
        paramStep(17, 'colisiónGlifos', true),
        paramStep(17, 'rigidezResortes', 40),
        {
          key: 'tool:F',
          title: 'Herramienta Fuerza',
          label: 'Active la herramienta Fuerza (F).',
          target: () => '#tools [data-act="tool:F"]',
          check: () => session.tool === 'F',
          apply: () => setTool('F'),
        },
        {
          key: 'forceClick',
          title: 'Aplicar impulso',
          label: 'Pulse sobre los caracteres en el lienzo.',
          target: () => '#sheet',
          check: () =>
            session.tool === 'F' &&
            Boolean(session.mouse.down || session.tutorial?._forcePulsed),
          apply: () => {
            setTool('F');
            session.mouse.x = 540;
            session.mouse.y = 675;
            session.mouse.down = true;
            if (session.tutorial) session.tutorial._forcePulsed = true;
            setTimeout(() => (session.mouse.down = false), 500);
          },
        },
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Vórtice en gravedad cero',
      summary: 'Anula gravedad, añade turbulencia y configura vórtice.',
      steps: [
        paramStep(17, 'gravedadY', 0),
        paramStep(17, 'turbulencia', 80),
        paramStep(17, 'punteroModo', 'vórtice'),
      ],
    },
  ],
  // 18: mod_scatter
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Distribución gaussiana',
      summary: 'Perturba posición y rotación con semilla reproducible.',
      steps: [
        paramStep(18, 'varX', 35),
        paramStep(18, 'varRot', 50),
        paramStep(18, 'distribución', 'Gaussiana'),
        paramStep(18, 'semilla', 99),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Estallido dinámico',
      summary: 'Aplica estallido animado y ajusta variación de escala.',
      steps: [
        presetStep(18, 1),
        paramStep(18, 'varEscala', 0.45),
        keyframeStep('varEscala', 0.65),
      ],
    },
  ],
  // 19: mod_color
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Paradas y trazo',
      summary: 'Distribuye color por índice y añade una parada y trazo.',
      steps: [
        paramStep(19, 'modo', 'Por índice u'),
        {
          key: 'paradas',
          title: 'Añadir parada',
          label: 'Añada una parada de color en el inspector.',
          target: () => '#inspector [data-act="extra:paradas"]',
          prepare: (ctx) => ensureInspectorParam(ctx, 'paradas'),
          check: (ctx) => (ctx.params?.paradas?.length || 0) > 2,
          apply: (ctx) => {
            ctx.params.paradas.push('#16ae72');
            inspect();
            changed();
          },
        },
        paramStep(19, 'trazoGrosor', 2),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Contorno y gradiente',
      summary: 'Cambia a gradiente lineal en ángulo y activa solo contorno.',
      steps: [
        paramStep(19, 'modo', 'Gradiente lineal'),
        paramStep(19, 'ángulo', 45),
        paramStep(19, 'soloContorno', true),
      ],
    },
  ],
  // 20: mod_char_override
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Edición directa por carácter',
      summary: 'Selecciona un carácter, muévelo, píntalo y fíjalo en física.',
      steps: [
        {
          key: 'tool:V',
          title: 'Seleccionar carácter',
          label: 'Seleccione un carácter en el lienzo con V.',
          target: () => '#tools [data-act="tool:V"]',
          check: () => session.selection.length > 0,
          apply: () => {
            setTool('V');
            session.selection = [0];
            session.right = 'Parámetros';
            inspect();
            overlay();
          },
        },
        {
          key: 'charMove',
          title: 'Desplazar carácter',
          label: 'Desplace el carácter seleccionado sobre el lienzo.',
          target: () => '#sheet',
          check: () => {
            const j = session.selection[0] ?? 0;
            const o = session.project.charOverrides[j];
            return Boolean(o && (o.dx || o.dy));
          },
          apply: () => {
            if (!session.selection.length) session.selection = [0];
            const j = session.selection[0];
            session.project.charOverrides[j] = {
              ...session.project.charOverrides[j],
              dx: 60,
            };
            session.dirty = true;
            inspect();
            overlay();
          },
        },
        {
          key: 'color',
          title: 'Tinta por carácter',
          label: 'Cambie el color del carácter seleccionado.',
          target: () => '#inspector [data-key="color"]',
          prepare: () => {
            ensureInspectorOpen();
            if (!session.selection.length) session.selection = [0];
            session.right = 'Parámetros';
            bars();
            inspect();
          },
          check: () => {
            const j = session.selection[0] ?? 0;
            return Boolean(session.project.charOverrides[j]?.color);
          },
          apply: () => {
            if (!session.selection.length) session.selection = [0];
            const j = session.selection[0];
            session.project.charOverrides[j] = {
              ...session.project.charOverrides[j],
              color: '#FC3545',
            };
            session.dirty = true;
            inspect();
          },
        },
        {
          key: 'pinned',
          title: 'Fijar en física',
          label: 'Active «Fijar en física» para anclar el carácter.',
          target: () => '#inspector [data-key="pinned"]',
          prepare: () => {
            ensureInspectorOpen();
            if (!session.selection.length) session.selection = [0];
            session.right = 'Parámetros';
            bars();
            inspect();
          },
          check: () => {
            const j = session.selection[0] ?? 0;
            return Boolean(session.project.charOverrides[j]?.pinned);
          },
          apply: () => {
            if (!session.selection.length) session.selection = [0];
            const j = session.selection[0];
            session.project.charOverrides[j] = {
              ...session.project.charOverrides[j],
              pinned: true,
            };
            session.dirty = true;
            inspect();
          },
        },
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Factor global y limpieza',
      summary: 'Vuelve al nodo, atenúa el factor global y limpia ediciones.',
      setup: () => {
        session.project.charOverrides[0] = {
          dx: 55,
          dy: -24,
          color: '#60E4CC',
        };
      },
      steps: [
        {
          key: 'factorGlobal',
          title: 'Mezcla global',
          label: 'Ajuste «Factor global» a 0.4 para atenuar ediciones.',
          target: () => '#inspector [data-key="factorGlobal"]',
          prepare: (ctx) => ensureInspectorParam(ctx, 'factorGlobal'),
          check: (ctx) =>
            Math.abs((ctx.params?.factorGlobal ?? 1) - 0.4) < 1e-4,
          apply: (ctx) => {
            session.selected = ctx.id;
            session.selection = [];
            setParam('factorGlobal', 0.4);
          },
        },
        {
          key: 'clear',
          title: 'Restablecer caracteres',
          label: 'Pulse «Borrar ediciones por carácter» para reiniciar.',
          target: () => '#inspector [data-act="clear"]',
          prepare: (ctx) => ensureInspectorParam(ctx),
          check: () =>
            Object.keys(session.project.charOverrides || {}).length === 0,
          apply: () => {
            session.project.charOverrides = {};
            session.dirty = true;
            inspect();
            overlay();
          },
        },
      ],
    },
  ],
  // 21: comp_merge_glyphs
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Unir ramas',
      summary: 'Conecta dos ramas de glifos y define orden y opacidad.',
      setup: (ctx) => {
        session.project.graph.connections = edges().filter(
          (e) => e.toNode !== ctx.id,
        );
      },
      steps: [
        connectInStep(21, 0, 'Conecte la primera rama en Unir glifos.'),
        connectInStep(21, 1, 'Conecte la segunda rama en Unir glifos.'),
        paramStep(21, 'orden', 'B sobre A'),
        paramStep(21, 'opacidadB', 0.5),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Intercalado equilibrado',
      summary: 'Intercala glifos de ambas ramas con transparencia simétrica.',
      steps: [
        paramStep(21, 'orden', 'Intercalado'),
        paramStep(21, 'opacidadA', 0.7),
        paramStep(21, 'opacidadB', 0.7),
      ],
    },
  ],
  // 22: comp_blend
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Modos de fusión',
      summary: 'Compara modos Multiplicar, Pantalla y Diferencia.',
      steps: [
        paramStep(22, 'modo', 'Multiplicar'),
        paramStep(22, 'modo', 'Pantalla'),
        paramStep(22, 'modo', 'Diferencia'),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Mezcla animada',
      summary: 'Aplica preset Pantalla y anima la opacidad de la capa B.',
      steps: [
        presetStep(22, 2),
        paramStep(22, 'opacidadB', 0.65),
        keyframeStep('opacidadB', 0.2),
      ],
    },
  ],
  // 23: comp_boolean_mask
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Banda por palabra',
      summary: 'Aplica operador XOR en rango con granularidad por palabra.',
      steps: [
        paramStep(23, 'operador', 'XOR'),
        paramStep(23, 'umbralMin', 0.3),
        paramStep(23, 'umbralMax', 0.7),
        paramStep(23, 'granularidad', 'Palabra'),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Escala suave al ocultar',
      summary: 'Suaviza el borde y colapsa la escala fuera de máscara.',
      steps: [
        paramStep(23, 'deshilachadoBorde', 0.25),
        paramStep(23, 'acciónOcultar', 'Escala 0'),
        paramStep(23, 'operador', 'UMBRAL <'),
      ],
    },
  ],
  // 24: comp_field_logic
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Álgebra de campos',
      summary: 'Combina dos campos mediante multiplicación y resta.',
      steps: [
        paramStep(24, 'operación', 'MULTIPLY'),
        paramStep(24, 'operación', 'SUB'),
        paramStep(24, 'recortar01', false),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Interpolación LERP',
      summary: 'Interpola entre campos y verifica el resultado en Datos.',
      steps: [
        paramStep(24, 'operación', 'LERP'),
        paramStep(24, 'peso', 0.25),
        dataStep('Abra Datos para verificar la media del campo resultante.'),
      ],
    },
  ],
  // 25: comp_feedback
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Estela temporal',
      summary: 'Ajusta decaimiento, zoom y reproducción continua.',
      startPaused: true,
      steps: [
        paramStep(25, 'decaimiento', 0.92),
        paramStep(25, 'zoom', 1.015),
        {
          key: 'play',
          title: 'Reproducir bucle',
          label: 'Inicie la reproducción para acumular cuadros.',
          target: () => '#play',
          check: () => Boolean(session.playing),
          apply: () => play(true),
        },
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Arrastre diagonal',
      summary: 'Desplaza el eco cuadro a cuadro y anima el decaimiento.',
      steps: [
        paramStep(25, 'dx', 4),
        paramStep(25, 'modoFusión', 'Pantalla'),
        keyframeStep('decaimiento', 0.72),
      ],
    },
  ],
  // 26: expr_math_glyph
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Fórmulas por atributo',
      summary: 'Escribe una onda matemática para Y y rotación en vivo.',
      steps: [
        paramStep(26, 'y', 'y + sin(i * 0.4 + t * 3) * 30'),
        paramStep(26, 'rot', '0.25 * cos(u * TAU + t * 2)'),
        paramStep(26, 'alpha', '0.5 + 0.5 * sin(u * TAU - t)'),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Onda armónica e inspección',
      summary: 'Modula escala Y y verifica coordenadas calculadas en Datos.',
      steps: [
        paramStep(26, 'scaleY', '1 + 0.4 * sin(u * TAU * 4 + t)'),
        paramStep(26, 'x', 'x + 24 * cos(row * 0.5 + t * 2)'),
        dataStep('Abra Datos para revisar las posiciones evaluadas.'),
      ],
    },
  ],
  // 27: expr_lfo
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Forma y conexión',
      summary: 'Elige onda triangular, conecta la salida y ajusta frecuencia.',
      setup: (ctx) => {
        if (ctx.out && ctx.node) {
          session.project.graph.connections = edges().filter(
            (e) => e.fromNode !== ctx.id,
          );
        }
      },
      steps: [
        paramStep(27, 'forma', 'Triángulo'),
        connectOutStep(
          1,
          'Conecte la señal de Oscilador (LFO) a Expresión matemática.',
        ),
        paramStep(27, 'frecuencia', 1),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Sincronización BPM',
      summary: 'Sincroniza el oscilador al tempo y revisa el osciloscopio.',
      setup: (ctx) => {
        const dst = node(ctx.out);
        if (dst && ctx.node) connect(ctx.node, dst, 1);
      },
      steps: [
        paramStep(27, 'modoFrecuencia', 'División BPM'),
        paramStep(27, 'división', '1/4'),
        dataStep('Abra Datos para observar la forma de onda del LFO.'),
      ],
    },
  ],
  // 28: expr_logic_gate
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Comparador y lectura',
      summary: 'Cambia el operador lógico, suaviza y observa la señal.',
      initialParams: { operador: '<' },
      steps: [
        paramStep(28, 'operador', '>'),
        paramStep(28, 'suavizado', 0.6),
        dataStep('Abra la pestaña Datos para observar la señal lógica.'),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Niveles bipolares',
      summary: 'Define salidas positiva/negativa y prueba compuerta XOR.',
      steps: [
        paramStep(28, 'salidaVerdadera', 2),
        paramStep(28, 'salidaFalsa', -1),
        paramStep(28, 'operador', 'XOR'),
      ],
    },
  ],
  // 29: expr_audio_midi
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Fuente de cursor y ganancia',
      summary: 'Captura velocidad del puntero, amplifica y abre Datos.',
      steps: [
        paramStep(29, 'fuente', 'Velocidad cursor'),
        paramStep(29, 'ganancia', 2),
        dataStep('Abra la pestaña Datos para ver el trazado de señal.'),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Mapeo hacia operador',
      summary: 'Ajusta rango y suavizado, luego mapea hacia un nodo de texto.',
      setup: (ctx) => {
        const dst = make(0, { texto: 'AUDIO ', tamaño: 72 });
        ctx.out = dst.id;
        finish(dst);
      },
      steps: [
        paramStep(29, 'rangoMax', 2),
        paramStep(29, 'suavizado', 0.35),
        {
          key: 'mapFromSignal',
          title: 'Mapear a operador',
          label: 'Use «Mapear a otro operador…» para controlar el tamaño.',
          target: () => '#inspector [data-act="mapFromSignal"]',
          prepare: (ctx) => ensureInspectorParam(ctx),
          check: (ctx) => Boolean(leerLink(node(ctx.out)?.links?.tamaño)),
          apply: (ctx) => {
            const dst = node(ctx.out);
            if (!dst) return;
            aplicarLink(dst, 'tamaño', {
              source: ctx.id,
              amount: 48,
              offset: 48,
              mode: 'sum',
              enabled: true,
            });
            changed();
            wires();
            inspect();
          },
        },
      ],
    },
  ],
  // 30: expr_text_mutate
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Revelado y cifrado',
      summary: 'Revela caracteres progresivamente y prueba cifrado César.',
      initialParams: { progreso: 0.2 },
      steps: [
        paramStep(30, 'operación', 'Revelado progresivo'),
        paramStep(30, 'progreso', 0.7),
        paramStep(30, 'operación', 'Desplazamiento César'),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Sustitución animada',
      summary: 'Sustituye glifos con símbolo propio y anima el progreso.',
      steps: [
        paramStep(30, 'operación', 'Sustitución condicional'),
        paramStep(30, 'sustituto', '#'),
        keyframeStep('progreso', 1),
      ],
    },
  ],
  // 31: out_paper
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Papel y textura',
      summary: 'Define tono crema, textura de algodón y su opacidad.',
      steps: [
        paramStep(31, 'colorFondo', '#F4EFE6'),
        paramStep(31, 'textura', 'Papel algodón'),
        paramStep(31, 'opacidadTextura', 0.16),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Estudio oscuro con viñeta',
      summary: 'Aplica preset oscuro con gradiente radial y viñeta.',
      steps: [
        presetStep(31, 1),
        paramStep(31, 'viñeta', 0.28),
        paramStep(31, 'escalaTextura', 1.6),
      ],
    },
  ],
  // 32: out_postfx
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Prisma y tramado',
      summary: 'Añade aberración cromática, resplandor y tramado Bayer.',
      steps: [
        paramStep(32, 'aberraciónCromática', 8),
        paramStep(32, 'resplandor', 1),
        paramStep(32, 'ditheringBayer', true),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Barrido direccional',
      summary: 'Aplica desenfoque direccional, invierte y anima aberración.',
      steps: [
        paramStep(32, 'desenfoqueDireccional', 6),
        paramStep(32, 'invertir', true),
        keyframeStep('aberraciónCromática', 12),
      ],
    },
  ],
  // 33: out_canvas
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Formato y guías',
      summary: 'Cambia relación de aspecto a 16:9 y activa guías.',
      steps: [
        paramStep(33, 'formato', '16:9'),
        paramStep(33, 'guías', 'Tercios'),
        paramStep(33, 'transparente', true),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Cuadrado con guías de monitor',
      summary: 'Cambia a formato 1:1 y enciende las guías en el visor.',
      steps: [
        paramStep(33, 'formato', '1:1'),
        paramStep(33, 'guías', 'Centro'),
        {
          key: 'guideBtn',
          title: 'Mostrar guías en visor',
          label: 'Active el botón de guías sobre el lienzo.',
          target: () => '#guides [data-act="guide"]',
          check: () => Boolean(session.guide),
          apply: () => {
            session.guide = true;
            bars();
          },
        },
      ],
    },
  ],
  // 34: out_projection
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Calibración y homografía',
      summary: 'Enciende patrón de calibración, ajusta esquina y restablece.',
      steps: [
        paramStep(34, 'patrónCalibración', true),
        {
          key: 'projCorner',
          title: 'Desplazar esquina',
          label: 'Abra Proyección y mueva la esquina superior izquierda.',
          target: () => '#inspector [data-act="projection"]',
          prepare: (ctx) => ensureInspectorParam(ctx),
          check: () =>
            Boolean(session.project.projection.corners?.[0]?.some(Boolean)),
          apply: () => {
            session.project.projection.corners[0] = [0.1, 0.1];
            session.dirty = true;
          },
        },
        {
          key: 'projReset',
          title: 'Restablecer esquinas',
          label: 'Restablezca las cuatro esquinas de proyección.',
          target: () => '#inspector [data-act="projection"]',
          prepare: (ctx) => ensureInspectorParam(ctx),
          check: () => !session.project.projection.corners?.[0]?.some(Boolean),
          apply: () => {
            session.project.projection.corners = copy(corners);
            session.dirty = true;
          },
        },
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Espejo y fundido',
      summary: 'Activa espejo horizontal, suavizado de bordes y fundido.',
      steps: [
        paramStep(34, 'espejoHorizontal', true),
        paramStep(34, 'suavizadoBordes', 0.15),
        paramStep(34, 'fundidoSeg', 1.2),
      ],
    },
  ],
  // 35: out_note
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Documentar zona',
      summary: 'Asigna título, cuerpo y color de borde a la nota.',
      steps: [
        paramStep(35, 'título', 'Geometría'),
        paramStep(35, 'cuerpo', 'Área de control'),
        paramStep(35, 'colorBorde', '#38BDF8'),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Marcador en grafo',
      summary: 'Aplica preset de alerta y ajusta el título y color de borde.',
      steps: [
        presetStep(35, 2),
        paramStep(35, 'título', 'Revisión final'),
        paramStep(35, 'colorBorde', '#60E4CC'),
      ],
    },
  ],
  // 36: gen_particles
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Emisión y velocidad',
      summary: 'Cambia el patrón de emisión, cantidad y velocidad inicial.',
      steps: [
        paramStep(36, 'patrón', 'Explosión'),
        paramStep(36, 'cantidad', 100),
        paramStep(36, 'velocidad', 280),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Lluvia modulada',
      summary: 'Cambia a lluvia con gravedad y mapea cantidad desde un LFO.',
      steps: [
        paramStep(36, 'patrón', 'Lluvia'),
        paramStep(36, 'gravedad', 240),
        mapStep('cantidad', 40, 40),
      ],
    },
  ],
  // 37: gen_voronoi_type
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Malla y radio',
      summary: 'Elige distribución hexagonal, cantidad y radio de cobertura.',
      steps: [
        paramStep(37, 'patrón', 'Hexagonal'),
        paramStep(37, 'cantidad', 160),
        paramStep(37, 'radio', 460),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Muestreo por campo',
      summary: 'Filtra puntos según campo de entrada e inspecciona glifos.',
      steps: [
        paramStep(37, 'patrón', 'Muestreo por campo'),
        paramStep(37, 'umbral', 0.5),
        dataStep('Abra Datos para verificar cuántos glifos superan el umbral.'),
      ],
    },
  ],
  // 38: gen_shape_raster
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Trazo y suavizado',
      summary: 'Cierra la silueta, añade contorno y suaviza el borde.',
      steps: [
        paramStep(38, 'cerrar', true),
        paramStep(38, 'grosorTrazo', 6),
        paramStep(38, 'suavizadoBorde', 4),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Contorno puro e imagen',
      summary: 'Desactiva relleno, cambia tinta del trazo y verifica Datos.',
      steps: [
        paramStep(38, 'rellenar', false),
        paramStep(38, 'colorTrazo', '#F0F1F2'),
        dataStep('Abra Datos para verificar la imagen rasterizada.'),
      ],
    },
  ],
  // 39: geo_warp_path
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Deformación de trazo',
      summary: 'Aplica ruido continuo con amplitud y frecuencia espacial.',
      steps: [
        paramStep(39, 'modo', 'Ruido'),
        paramStep(39, 'amplitud', 75),
        paramStep(39, 'frecuencia', 0.035),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Torsión animada',
      summary: 'Cambia a torsión radial, acelera y anima la amplitud.',
      steps: [
        paramStep(39, 'modo', 'Torsión'),
        paramStep(39, 'velocidad', 2.5),
        keyframeStep('amplitud', 110),
      ],
    },
  ],
  // 40: geo_morph_paths
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Interpolación entre trazos',
      summary: 'Mezcla dos siluetas, cierra el contorno y densifica muestras.',
      initialParams: { progreso: 0 },
      steps: [
        paramStep(40, 'progreso', 0.5),
        paramStep(40, 'cerrar', true),
        paramStep(40, 'muestras', 512),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Morfología animada',
      summary: 'Avanza hacia el segundo trazo y crea cuadro clave.',
      initialParams: { progreso: 0 },
      steps: [
        paramStep(40, 'progreso', 0.8),
        paramStep(40, 'cerrar', true),
        keyframeStep('progreso', 1),
      ],
    },
  ],
  // 41: mod_time_echo
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Estela direccional',
      summary: 'Multiplica copias, paso en píxeles y ángulo de desplazamiento.',
      steps: [
        paramStep(41, 'copias', 10),
        paramStep(41, 'pasoPx', 24),
        paramStep(41, 'ángulo', 45),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Profundidad cromática',
      summary: 'Reduce escala por copia, tiñe el final y anima el paso.',
      steps: [
        paramStep(41, 'escalaPaso', -0.08),
        paramStep(41, 'colorFinal', '#E07A6A'),
        keyframeStep('pasoPx', 36),
      ],
    },
  ],
  // 42: mod_kaleidoscope
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Sectores y torsión',
      summary: 'Aumenta sectores, añade torsión y separa del centro.',
      steps: [
        paramStep(42, 'sectores', 10),
        paramStep(42, 'torsión', 35),
        paramStep(42, 'radioOffset', 80),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Turbina animada',
      summary: 'Desactiva reflexión alterna, descentra y anima torsión.',
      steps: [
        paramStep(42, 'reflejarAlternos', false),
        paramStep(42, 'centroX', 0.62),
        keyframeStep('torsión', 90),
      ],
    },
  ],
  // 43: mod_attractor
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Campo de vórtice',
      summary: 'Selecciona modo Vórtice, ajusta fuerza y giro tangencial.',
      steps: [
        paramStep(43, 'modo', 'Vórtice'),
        paramStep(43, 'fuerza', 1.1),
        paramStep(43, 'rotarTangente', 65),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Lente modulada',
      summary: 'Cambia a Lente, amplía proximidad y mapea la fuerza.',
      steps: [
        paramStep(43, 'modo', 'Lente'),
        paramStep(43, 'escalarProximidad', 0.85),
        mapStep('fuerza', 0.6, 0.3),
      ],
    },
  ],
  // 44: mod_stagger
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Cascada elástica',
      summary: 'Controla progreso, curva de entrada y orden desde el centro.',
      initialParams: { progreso: 0.25 },
      steps: [
        paramStep(44, 'progreso', 0.65),
        paramStep(44, 'curva', 'Elástica'),
        paramStep(44, 'orden', 'Centro'),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Entrada animada',
      summary: 'Invierte desplazamiento, amplía ventana y anima progreso.',
      initialParams: { progreso: 0.25 },
      steps: [
        paramStep(44, 'desplazamientoY', -80),
        paramStep(44, 'ventana', 0.45),
        keyframeStep('progreso', 1),
      ],
    },
  ],
  // 45: comp_halftone
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Trama lineal',
      summary: 'Convierte la imagen en líneas inclinadas de celda fina.',
      steps: [
        paramStep(45, 'modo', 'Líneas'),
        paramStep(45, 'tamañoCelda', 8),
        paramStep(45, 'ángulo', 45),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Duotono de estudio',
      summary: 'Aplica preset duotono menta y eleva el contraste.',
      steps: [
        presetStep(45, 2),
        paramStep(45, 'contraste', 1.7),
        paramStep(45, 'tamañoCelda', 6),
      ],
    },
  ],
  // 46: comp_mirror_tile
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Mosaico espejado',
      summary: 'Activa Espejo XY y aumenta repeticiones en ambos ejes.',
      steps: [
        paramStep(46, 'modo', 'Espejo XY'),
        paramStep(46, 'repeticionesX', 4),
        paramStep(46, 'repeticionesY', 4),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Bandas desfasadas',
      summary: 'Cambia a bandas horizontales con desfase y rotación.',
      steps: [
        paramStep(46, 'modo', 'Bandas'),
        paramStep(46, 'desfase', 0.35),
        paramStep(46, 'rotación', 15),
      ],
    },
  ],
  // 47: expr_envelope
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Tiempos ADSR',
      summary: 'Ajusta ataque rápido, sostenido alto y división rítmica.',
      steps: [
        paramStep(47, 'ataque', 0.05),
        paramStep(47, 'sostenido', 0.75),
        paramStep(47, 'división', '1/2'),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Disparo por señal',
      summary: 'Desactiva ciclo BPM, ajusta umbral y revisa Datos.',
      steps: [
        paramStep(47, 'cicloBPM', false),
        paramStep(47, 'umbralDisparo', 0.3),
        dataStep('Abra Datos para observar los disparos de la envolvente.'),
      ],
    },
  ],
  // 48: expr_smooth_range
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Reescalado y pasos',
      summary: 'Amplía salida, frena caída y cuantiza en 8 niveles.',
      steps: [
        paramStep(48, 'salidaMax', 2),
        paramStep(48, 'suavizadoBajada', 0.94),
        paramStep(48, 'cuantizarPasos', 8),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Rebote en extremos',
      summary: 'Cambia manejo fuera de rango, acelera subida y verifica Datos.',
      steps: [
        paramStep(48, 'modoFuera', 'Rebotar'),
        paramStep(48, 'suavizadoSubida', 0.2),
        dataStep('Abra Datos para observar la señal suavizada.'),
      ],
    },
  ],
  // 49: out_frame_matte
  [
    {
      id: 'basico',
      shortTitle: 'Básico',
      title: 'Básico · Geometría del marco',
      summary: 'Cambia a máscara circular con margen amplio y borde grueso.',
      steps: [
        paramStep(49, 'forma', 'Círculo'),
        paramStep(49, 'margen', 96),
        paramStep(49, 'grosorBorde', 4),
      ],
    },
    {
      id: 'flujo',
      shortTitle: 'Flujo',
      title: 'Flujo artístico · Franjas editoriales',
      summary: 'Cambia a franjas, oculta marcas de registro y baja opacidad.',
      steps: [
        paramStep(49, 'forma', 'Franjas'),
        paramStep(49, 'marcasRegistro', false),
        paramStep(49, 'opacidad', 0.85),
      ],
    },
  ],
];

const labSteps = tutorials.map((v) => v[0]);

function tutorialVariants(i) {
  return tutorials[i] || [];
}

function buildContext(s) {
  const n = node(s.id);
  return {
    i: s.i,
    variant: s.variant,
    id: s.id,
    node: n,
    params: n?.params,
    a: s.a,
    out: s.out,
    sig: s.sig,
  };
}

function captureStepState(s) {
  return {
    project: copy(session.project),
    tool: session.tool,
    right: session.right,
    bottom: session.bottom,
    playing: Boolean(session.playing),
    guide: Boolean(session.guide),
    selection: session.selection.slice(),
    _forcePulsed: Boolean(s?._forcePulsed),
  };
}

function restoreStepState(s, snap) {
  if (!s || !snap) return;
  s._applying = true;
  try {
    all('.target').forEach((el) => el.classList.remove('target'));
    resetTracks();
    session.project = copy(snap.project);
    session.cache.clear();
    session.selection = Array.isArray(snap.selection)
      ? snap.selection.slice()
      : [];
    session.graphSel.clear();
    session.wire = null;
    session.selected = node(s.id) ? s.id : nodes()[0]?.id;
    session.tool = snap.tool || 'V';
    session.right = snap.right || 'Parámetros';
    session.bottom = snap.bottom || 'Grafo nodal';
    session.guide = Boolean(snap.guide);
    s._forcePulsed = Boolean(snap._forcePulsed);
    session.dirty = true;
    refresh();
    overlay();
    render(true);
    play(Boolean(snap.playing));
  } finally {
    s._applying = false;
  }
}

function buildOperatorSnippet(
  i,
  paramOverrides = {},
  variantObj = null,
  vIndex = 0,
) {
  const prev = session.project;
  session.project = blank('Tutorial · ' + names[i]);
  const a = [];
  let n;
  let out;
  const p = { ...(variantObj?.initialParams || {}), ...copy(paramOverrides) };
  if (variantObj && i === 1 && !variantObj.initialParams && vIndex === 0)
    Object.assign(p, { filas: 15, alineación: 'izquierda' });
  if (variantObj && i === 7 && !variantObj.initialParams && vIndex === 0)
    p.radioInicio = 130;
  if (variantObj && i === 6 && vIndex === 0)
    Object.assign(p, {
      rama: [],
      puntosControl: [
        [0.2, 0.3],
        [0.8, 0.7],
      ],
    });

  for (const [j, k] of [...registry[i].inputs].entries()) {
    if (
      i === 9 ||
      (k === 'S' && ![28, 36, 43, 47, 48].includes(i)) ||
      (k === 'F' && [17, 19, 26].includes(i))
    )
      continue;
    if (k === 'G' || k === 'A')
      a[j] = [11, 13, 16, 17, 23, 43, 44].includes(i)
        ? make(1, {
            filas: 30,
            texto: 'COMPOSICIÓN TIPOGRÁFICA',
            tamaño: 28,
            interlineado: 35,
          })
        : make(0, {
            texto: j ? 'FORMA' : 'TEXTO',
            tamaño: 154,
            peso: 800,
            color: j ? '#e01e00' : '#001aff',
          });
    if (k === 'P')
      a[j] =
        i === 40
          ? make(5, {
              primitiva: j ? 'Estrella' : 'Lissajous',
              radio: 360,
              lados: 8,
            })
          : i === 38 || i === 39
            ? make(5, { primitiva: 'Lissajous', radio: 380 })
            : make(6);
    if (k === 'I')
      a[j] = make(31, {}, [
        make(13, {}, [make(0, { texto: 'TEXTO', tamaño: 150 })]),
      ]);
    if (k === 'F')
      a[j] =
        i === 11
          ? make(5)
          : make(4, { algoritmo: j && i === 24 ? 'Anillos' : 'Simplex' });
    if (k === 'S') a[j] = make(27, j ? { amplitud: 0.5, offset: 0.25 } : {});
  }

  const wiredInputs =
    variantObj && [8, 21].includes(i)
      ? vIndex === 0
        ? []
        : a
      : variantObj && i === 16 && vIndex === 0
        ? [a[0]]
        : a;
  n = make(i, p, wiredInputs);

  if (i === 10)
    out = make(8, {}, [
      make(0, { texto: 'CONTORNO ', repetir: true, copias: 100 }),
      ...(variantObj ? [] : [n]),
    ]);
  if (i === 27)
    out = make(26, { y: 'y + sig * 200' }, [
      make(0, { texto: 'SEÑAL', tamaño: 130 }),
      ...(variantObj ? [] : [n]),
    ]);
  if ([47, 48].includes(i))
    out = make(26, { y: 'y + sig * 180' }, [
      make(0, { texto: 'SEÑAL', tamaño: 130 }),
      n,
    ]);
  if (i === 39 || i === 40)
    out = make(
      38,
      {
        colorRelleno: '#111115',
        colorTrazo: '#001aff',
        grosorTrazo: 5,
        cerrar: true,
      },
      [n],
    );
  if (i === 24) out = make(23, {}, [make(1, { llenarLienzo: true }), n]);
  if (i === 35) out = make(0, { texto: 'NOTA', tamaño: 120 });

  const ctx = {
    i,
    variant: vIndex,
    id: n.id,
    node: n,
    params: n.params,
    a: a.map((v) => v?.id),
    out: out?.id,
    sig: a.find((v) => v && def(v).outputs.includes('S'))?.id || null,
  };

  if (variantObj?.setup) variantObj.setup(ctx);

  if (session.project.graph.displayNodeId) {
    // setup() ya configuró la salida en pantalla
  } else if (i === 33 || i === 34) {
    session.project.graph.displayNodeId = n.id;
    layout();
  } else if (
    out ||
    ctx.out ||
    def(n).outputs.includes('G') ||
    def(n).outputs.includes('I')
  )
    finish(out || (ctx.out && node(ctx.out)) || n);
  else {
    session.project.graph.displayNodeId = n.id;
    layout();
  }

  const built = session.project;
  session.project = prev;
  return { project: built, ctx };
}

function lab(i, variant = 0) {
  const variants = tutorialVariants(i);
  if (!variants.length) return;
  const vIndex = clamp(Math.floor(+variant || 0), 0, variants.length - 1);
  const variantObj = variants[vIndex];
  if (typeof document !== 'undefined') {
    close();
    all('.target').forEach((el) => el.classList.remove('target'));
  }
  if (!session.tutorial) flushSave();

  // Desmontaje limpio del tutorial anterior para evitar estados o selecciones pegadas
  resetTracks();
  session.selection = [];
  session.graphSel.clear();
  session.wire = null;
  session.guide = false;
  session.right = 'Parámetros';
  session.bottom = 'Grafo nodal';
  session.tool = 'V';

  const { project: labProject, ctx } = buildOperatorSnippet(
    i,
    {},
    variantObj,
    vIndex,
  );

  session.tutorial = {
    i,
    variant: vIndex,
    id: ctx.id,
    a: ctx.a,
    out: ctx.out,
    sig: ctx.sig,
    steps: variantObj.steps,
    step: 0,
    stepSnapshots: [],
    userMoved: false,
    _applying: true,
    _forcePulsed: false,
    _holdAuto: false,
  };
  try {
    load(labProject);
    selectNode(ctx.id);
    play(!variantObj.startPaused);
    session.tutorial.stepSnapshots[0] = captureStepState(session.tutorial);
  } finally {
    session.tutorial._applying = false;
  }
  showStep();
}

function prevTutorialStep() {
  const s = session.tutorial;
  if (!s || s.step <= 0) return;
  const targetIdx = s.step - 1;
  s.step = targetIdx;
  s.userMoved = false;
  const snap = s.stepSnapshots?.[targetIdx];
  if (snap) {
    restoreStepState(s, snap);
  }
  const info = stepInfo();
  s._holdAuto = Boolean(info?.[1]);
  showStep();
}

function nextTutorialStep() {
  const s = session.tutorial;
  if (!s || s.step >= s.steps.length) return;
  if (!s.stepSnapshots[s.step]) s.stepSnapshots[s.step] = captureStepState(s);
  s.step = Math.min(s.steps.length, s.step + 1);
  if (!s.stepSnapshots[s.step]) s.stepSnapshots[s.step] = captureStepState(s);
  s.userMoved = false;
  s._holdAuto = false;
  showStep();
}

function closeTutorial() {
  if (!session.tutorial) return;
  session.tutorialState = null;
  session.tutorial = null;
  if (typeof document !== 'undefined') {
    show('#tutorial', false);
    all('.target').forEach((el) => el.classList.remove('target'));
    bars();
    overlay();
    render(true);
  }
}

function stepInfo() {
  const s = session.tutorial;
  if (!s || s.step >= s.steps.length) return;
  const stepObj = s.steps[s.step];
  const ctx = buildContext(s);
  if (!ctx.node) return;
  const wrappedApply = () => {
    if (!s.stepSnapshots) s.stepSnapshots = [];
    if (!s.stepSnapshots[s.step]) s.stepSnapshots[s.step] = captureStepState(s);
    s._applying = true;
    s._holdAuto = false;
    try {
      stepObj.apply(ctx);
    } finally {
      s._applying = false;
    }
  };
  return [stepObj.label, Boolean(stepObj.check(ctx)), wrappedApply, stepObj];
}

function resolveTargetElement(targetSpec, ctx) {
  if (typeof document === 'undefined' || !targetSpec) return null;
  const raw = typeof targetSpec === 'function' ? targetSpec(ctx) : targetSpec;
  if (!raw) return null;
  if (typeof raw !== 'string') return raw;
  const candidates = raw
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  for (const selStr of candidates) {
    const el = $(selStr);
    if (!el) continue;
    if (unfoldSectionFor(el)) return $(selStr) || el;
    return el;
  }
  return $(raw);
}

function intersectionArea(ax1, ay1, ax2, ay2, bx1, by1, bx2, by2) {
  const w = Math.max(0, Math.min(ax2, bx2) - Math.max(ax1, bx1));
  const h = Math.max(0, Math.min(ay2, by2) - Math.max(ay1, by1));
  return w * h;
}

function positionTutorial(tutEl, targetEl) {
  if (
    !tutEl ||
    typeof tutEl.getBoundingClientRect !== 'function' ||
    typeof window === 'undefined'
  )
    return;
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 720;
  const rect = tutEl.getBoundingClientRect();
  const w = rect.width || 300;
  const h = rect.height || 180;
  const pad = 16;
  const topSafe = 56;
  const bottomSafe = 36;
  const minX = pad;
  const maxX = Math.max(pad, vw - pad - w);
  const minY = topSafe;
  const maxY = Math.max(topSafe, vh - bottomSafe - h);

  if (!targetEl || typeof targetEl.getBoundingClientRect !== 'function') {
    Object.assign(tutEl.style, {
      left: minX + 'px',
      top: maxY + 'px',
      right: 'auto',
      bottom: 'auto',
    });
    return;
  }
  const tr = targetEl.getBoundingClientRect();
  if (!tr || (tr.width === 0 && tr.height === 0)) {
    Object.assign(tutEl.style, {
      left: minX + 'px',
      top: maxY + 'px',
      right: 'auto',
      bottom: 'auto',
    });
    return;
  }
  const tx1 = tr.left - 8;
  const ty1 = tr.top - 8;
  const tx2 = tr.right + 8;
  const ty2 = tr.bottom + 8;

  const candidates = [
    [minX, maxY],
    [minX, minY],
    [maxX, maxY],
    [maxX, minY],
    [minX, Math.round((minY + maxY) / 2)],
    [maxX, Math.round((minY + maxY) / 2)],
    [clamp(tr.left, minX, maxX), tr.top - h - 12],
    [clamp(tr.left, minX, maxX), tr.bottom + 12],
    [tr.left - w - 12, clamp(tr.top, minY, maxY)],
    [tr.right + 12, clamp(tr.top, minY, maxY)],
  ];

  let best = [minX, maxY];
  let bestArea = Infinity;
  for (const [cx, cy] of candidates) {
    const x = clamp(cx, minX, maxX);
    const y = clamp(cy, minY, maxY);
    const area = intersectionArea(x, y, x + w, y + h, tx1, ty1, tx2, ty2);
    if (area < bestArea) {
      bestArea = area;
      best = [x, y];
      if (area === 0) break;
    }
  }
  Object.assign(tutEl.style, {
    left: Math.round(best[0]) + 'px',
    top: Math.round(best[1]) + 'px',
    right: 'auto',
    bottom: 'auto',
  });
}

function showStep() {
  const s = session.tutorial;
  if (!s || typeof document === 'undefined') return;
  const variants = tutorialVariants(s.i);
  const variantObj = variants[s.variant] || variants[0];
  const stepObj = s.steps[s.step];
  const ctx = buildContext(s);

  all('.target').forEach((el) => el.classList.remove('target'));

  let targetEl = null;
  if (stepObj) {
    stepObj.prepare?.(ctx);
    targetEl = resolveTargetElement(stepObj.target, ctx);
    if (targetEl) {
      targetEl.classList.add('target');
      targetEl.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }
  }

  show('#tutorial', true);
  const total = s.steps.length;
  const shownNum = Math.min(s.step + 1, total);
  const counter = `${shownNum}/${total}`;
  const tabsHtml = `<div class="tutorial-tabs row" role="tablist" aria-label="Recorridos del operador">${variants
    .map(
      (v, idx) =>
        `<button type="button" role="tab" aria-selected="${idx === s.variant}" class="${idx === s.variant ? 'selected' : ''}" data-variant="${idx}">${esc(v.shortTitle || 'Tutorial ' + (idx + 1))}</button>`,
    )
    .join('')}</div>`;
  const stepHeading = stepObj
    ? esc(stepObj.title)
    : `Completado · ${esc(variantObj?.shortTitle || variantObj?.title || '')}`;
  const stepDesc = stepObj
    ? stepObj.label
    : 'Todos los pasos quedaron listos. Podés seguir editando este lienzo o cambiar de recorrido.';
  const prevBtnHtml = `<button type="button" class="border" data-tutorial-prev${s.step === 0 ? ' disabled' : ''}>Anterior</button>`;
  const actionsHtml = stepObj
    ? prevBtnHtml +
      btn('step', '', 'Aplicar paso', 'primary') +
      `<button type="button" class="border" data-tutorial-next>Siguiente</button>`
    : prevBtnHtml +
      `<button type="button" class="border" data-tutorial-restart>Repetir</button>` +
      btn('return', '', 'Cerrar', 'primary');

  html(
    '#tutorial',
    `<div class="tut-head"><h2 class="cut">${esc(names[s.i])}</h2><span class="tut-counter" aria-label="Paso ${counter}">${counter}</span><button type="button" class="ico" data-act="return" aria-label="Cerrar tutorial" title="Cerrar tutorial">✕</button></div><div class="tut-body">${tabsHtml}<span class="tut-step-title">${stepHeading}</span><p>${esc(stepDesc)}</p><div class="tut-actions">${actionsHtml}</div></div>`,
  );

  for (const b of all('#tutorial [data-variant]')) {
    b.onclick = () => {
      sound();
      lab(s.i, +b.dataset.variant);
    };
  }
  const prevBtn = $('#tutorial [data-tutorial-prev]');
  if (prevBtn) {
    prevBtn.onclick = () => {
      sound();
      prevTutorialStep();
    };
  }
  const nextBtn = $('#tutorial [data-tutorial-next]');
  if (nextBtn) {
    nextBtn.onclick = () => {
      sound();
      nextTutorialStep();
    };
  }
  const restartBtn = $('#tutorial [data-tutorial-restart]');
  if (restartBtn) {
    restartBtn.onclick = () => {
      sound();
      lab(s.i, s.variant);
    };
  }

  const tutEl = $('#tutorial');
  if (tutEl && !s.userMoved) positionTutorial(tutEl, targetEl);

  const headEl = $('#tutorial .tut-head');
  if (headEl) {
    headEl.onpointerdown = (e) => {
      if (e.target.closest('button')) return;
      const a = $('#tutorial'),
        l = a.offsetLeft,
        t = a.offsetTop;
      s.userMoved = true;
      gesture(e, (x, y) =>
        Object.assign(a.style, {
          left: clamp(l + x, 0, Math.max(0, innerWidth - 300)) + 'px',
          top: clamp(t + y, 0, Math.max(0, innerHeight - 160)) + 'px',
          right: 'auto',
          bottom: 'auto',
        }),
      );
    };
  }
}

function checkTutorial() {
  const s = session.tutorial;
  if (!s || s._applying || s._holdAuto) return;
  const info = stepInfo();
  if (info?.[1]) {
    s.step++;
    if (!s.stepSnapshots) s.stepSnapshots = [];
    s.stepSnapshots[s.step] = captureStepState(s);
    s.userMoved = false;
    sound('save_ok');
    showStep();
  }
}

export {
  tutorials,
  tutorialVariants,
  checkTutorial,
  lab,
  showStep,
  stepInfo,
  labSteps,
  prevTutorialStep,
  nextTutorialStep,
  closeTutorial,
  buildOperatorSnippet,
};
