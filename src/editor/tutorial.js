import {
  modes,
  names,
  registry,
  def,
  points,
  rings,
  corners,
  label,
} from '../grafos.js';
import { close } from '../components/dialog.js';
import { session } from '../session.js';
import { flushSave } from './persistence.js';
import { undo, redo, historiaT } from './history.js';
import { copy, show, html, esc, all, $ } from '../ui/base.js';
import { blank, layout, finish } from './examples.js';
import { make, node, edges, connect } from '../engine/graph.js';
import { load } from './project.js';
import { selectNode } from './selection.js';
import { play, setTool } from './transport.js';
import { setParam } from '../ui/inspector.js';
import { btn } from '../components/controls.js';
import { gesture } from './gestures.js';
import { clamp } from '../primitivas.js';
import { sound } from '../media/audio.js';

const labSteps = [
  { texto: 'TIPOGRAFÍA', repetir: true, fuente: 'Archivo', tamaño: 46 },
  { filas: 30, alineación: 'centro', interlineado: 34 },
  { pasoGrados: 15, radio: 360, orientación: 'radial' },
  { recursoId: 'Rombo', contraste: 2, umbral: 0.7 },
  { algoritmo: ['Ondas seno', 'Bandas con grietas'], escalaX: 4, velocidad: 1 },
  { primitiva: 'Lissajous', radio: 425, paramA: 5 },
  { pluma: true, trazo: true, suavizado: 0.55 },
  { tipo: 'Cadena de volutas', vueltas: 2, radioFin: 30 },
  { conectar: 0, conectarB: 1, compensarCurvatura: 0.8, inicioPorc: 12 },
  { anillo: true, ánguloAnillo: true, invertirAnillo: true },
  { modo: 'Isolíneas', niveles: 4, conectarSalida: true },
  { modo: modes.split('|') },
  { rotación: 45, pivote: 'Por carácter' },
  { objetivo: 'Tracking por fila', amplitud: 26 },
  { modo: 'Cuádruple XY', espejarGlifos: [false, true] },
  { copias: 6, distribución: 'Circular', dRot: 30, dOpacidad: -0.1 },
  { conectarB: 1, modoVector: 'Curl', fuerzaX: 75, fuerzaY: 75 },
  { colisiónGlifos: true, rigidezResortes: 40, reproducir: true, fuerza: true },
  { varX: 35, varRot: 50, distribución: 'Gaussiana', semilla: 99 },
  { modo: 'Por índice u', parada: true, trazoGrosor: 2 },
  {
    reproducir: true,
    carácter: true,
    desplazar: true,
    tinta: true,
    fijar: true,
  },
  { conectar: 0, conectarB: 1, orden: 'B sobre A', opacidadB: 0.5 },
  { modo: ['Multiplicar', 'Pantalla', 'Añadir', 'Diferencia'] },
  { operador: 'XOR', umbralMin: 0.3, umbralMax: 0.7, granularidad: 'Palabra' },
  { operación: ['MULTIPLY', 'SUB'] },
  { decaimiento: 0.88, zoom: 1.01, reproducir: true },
  { y: 'y + sin(i * 0.4 + t * 3) * 30', reproducir: true },
  { forma: 'Triángulo', conectarSalida: true, frecuencia: 1 },
  { operador: '>', reproducir: true, datos: true },
  { fuente: 'Velocidad cursor', ganancia: 2, datos: true },
  {
    operación: ['Revelado progresivo', 'Desplazamiento César'],
    progreso: [0, 1],
  },
  { colorFondo: '#F4EFE6', textura: 'Papel algodón', opacidadTextura: 0.16 },
  { aberraciónCromática: 8, resplandor: 1, ditheringBayer: true },
  { formato: '16:9', guías: 'Tercios' },
  { patrónCalibración: true, esquina: true, restablecer: true },
  { título: 'Geometría', cuerpo: 'Área de control', colorBorde: '#38bdf8' },
];

function lab(i) {
  close();
  if (!session.tutorial) flushSave();
  const restore = session.tutorial?.restore || {
    undo: undo.slice(),
    redo: redo.slice(),
    history: historiaT.slice(),
    frame: session.frame,
    selected: session.selected,
    playing: session.playing,
    gx: session.gx,
    gy: session.gy,
    gz: session.gz,
    zoom: session.zoom,
    panX: session.panX,
    panY: session.panY,
    tab: session.tab,
    right: session.right,
    bottom: session.bottom,
  };
  let snapshot = session.tutorial?.snapshot || copy(session.project),
    old = session.project;
  session.project = blank('Tutorial · ' + names[i]);
  let a = [],
    n,
    out,
    p = {};
  if (i === 1) p = { filas: 15, alineación: 'izquierda' };
  if (i === 10) p.niveles = 2;
  if (i === 11) p.modo = 'Solo fondo';
  if (i === 13) p = { variableEje: 'row', amplitud: 5 };
  if (i === 28) p.operador = '<';
  if (i === 7) p.radioInicio = 130;
  if (i === 15) p = { dx: 200, dy: 200 };
  if (i === 6)
    p = {
      rama: [],
      puntosControl: [
        [0.2, 0.3],
        [0.8, 0.7],
      ],
    };
  for (let [j, k] of [...registry[i].inputs].entries()) {
    if (
      i === 9 ||
      (k === 'S' && i !== 28) ||
      (k === 'F' && [17, 19, 26].includes(i))
    )
      continue;
    if (k === 'G' || k === 'A')
      a[j] = [11, 13, 16, 17, 23].includes(i)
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
            color: j ? '#ed4646' : '#214dc8',
          });
    if (k === 'P') a[j] = make(6);
    if (k === 'I')
      a[j] = make(31, {}, [
        make(13, {}, [make(0, { texto: 'TEXTO', tamaño: 150 })]),
      ]);
    if (k === 'F')
      a[j] =
        i === 11
          ? make(5)
          : make(4, { algoritmo: j && i === 24 ? 'Anillos' : 'Simplex' });
    if (k === 'S') a[j] = make(27, j ? { amplitud: 0, offset: 0.25 } : {});
  }
  n = make(i, p, [8, 21].includes(i) ? [] : i === 16 ? [a[0]] : a);
  if (i === 10)
    out = make(8, {}, [
      make(0, { texto: 'CONTORNO ', repetir: true, copias: 100 }),
    ]);
  if (i === 27)
    out = make(26, { y: 'y + sig * 200' }, [
      make(0, { texto: 'SEÑAL', tamaño: 130 }),
    ]);
  if (i === 24) out = make(23, {}, [make(1, { llenarLienzo: true }), n]);
  if (i === 35) out = make(0, { texto: 'NOTA', tamaño: 120 });
  if (i === 33 || i === 34) {
    session.project.graph.displayNodeId = n.id;
    layout();
  } else if (out || def(n).outputs === 'G' || def(n).outputs === 'I')
    finish(out || n);
  else {
    session.project.graph.displayNodeId = n.id;
    layout();
  }
  let labProject = session.project;
  session.project = old;
  session.tutorial = {
    snapshot,
    restore,
    i,
    id: n.id,
    a: a.map((v) => v?.id),
    out: out?.id,
    steps: Object.entries(labSteps[i]).flatMap(([k, v]) =>
      (Array.isArray(v) ? v : [v]).map((x) => [k, x]),
    ),
    step: 0,
  };
  load(labProject);
  selectNode(n.id);
  play(true);
  showStep();
}

function stepInfo() {
  let s = session.tutorial;
  if (!s || s.step >= s.steps.length) return;
  let [k, v] = s.steps[s.step],
    n = node(s.id);
  if (!n) return;
  let p = n.params,
    j = session.selection[0] ?? 0,
    o = session.project.charOverrides[j] ?? {},
    ring = p.anillos?.at(-1),
    a = node(s.a[v]),
    b = node(s.out),
    port = s.i === 27 ? 1 : 1,
    custom = {
      pluma: [
        'Active la herramienta Pluma (P).',
        session.tool === 'P',
        () => setTool('P'),
      ],
      trazo: [
        'Dibuje un bucle sobre el lienzo.',
        p.puntosControl?.length > 4,
        () => (p.puntosControl = copy(points)),
      ],
      conectar: [
        'Conecte la primera entrada de ' + names[s.i] + '.',
        edges().some((e) => e.fromNode === a?.id && e.toNode === n.id),
        () => connect(a, n, 0),
      ],
      conectarB: [
        'Conecte la segunda entrada de ' + names[s.i] + '.',
        edges().some((e) => e.fromNode === a?.id && e.toNode === n.id),
        () => connect(a, n, 1),
      ],
      conectarSalida: [
        'Conecte la salida a ' + (b ? def(b).name : 'la entrada') + '.',
        edges().some((e) => e.fromNode === n.id && e.toNode === b?.id),
        () => connect(n, b, port),
      ],
      reproducir: [
        'Inicie la reproducción.',
        session.playing,
        () => play(true),
      ],
      fuerza: [
        'Seleccione F y pulse sobre los caracteres.',
        session.tool === 'F' && session.mouse.down,
        () => {
          session.tool = 'F';
          session.mouse.x = 540;
          session.mouse.y = 675;
          session.mouse.down = true;
          setTimeout(() => (session.mouse.down = false), 600);
        },
      ],
      datos: [
        'Abra la pestaña Datos.',
        session.right === 'Datos',
        () => (session.right = 'Datos'),
      ],
      carácter: [
        'Seleccione un carácter con V.',
        session.selection.length > 0,
        () => (session.selection = [0]),
      ],
      desplazar: [
        'Desplace el carácter en el lienzo.',
        !!(o.dx || o.dy),
        () => (session.project.charOverrides[j] = { dx: 60 }),
      ],
      tinta: [
        'Cambie el color del carácter.',
        !!o.color,
        () => (o.color = '#fc3545'),
      ],
      fijar: ['Active Fijar en física.', o.pinned, () => (o.pinned = true)],
      anillo: [
        'Añada un quinto anillo.',
        p.anillos?.length > 4,
        () => p.anillos.push({ ...rings[0], radio: 190 }),
      ],
      ánguloAnillo: [
        'Establezca el ángulo inicial del último anillo en 90°.',
        ring?.ánguloInicio === 90,
        () => (ring.ánguloInicio = 90),
      ],
      invertirAnillo: [
        'Invierta la lectura del último anillo.',
        ring?.invertirLectura,
        () => (ring.invertirLectura = true),
      ],
      parada: [
        'Añada una parada de color.',
        p.paradas?.length > 2,
        () => p.paradas.push('#16ae72'),
      ],
      esquina: [
        'Desplace la esquina superior izquierda en Proyección.',
        session.project.projection.corners[0].some(Boolean),
        () => (session.project.projection.corners[0] = [0.1, 0.1]),
      ],
      restablecer: [
        'Restablezca las esquinas.',
        !session.project.projection.corners[0].some(Boolean),
        () => (session.project.projection.corners = copy(corners)),
      ],
    };
  return (
    custom[k] || [
      `Ajuste «${label(k)}» a ${typeof v === 'boolean' ? (v ? 'activado' : 'desactivado') : v}.`,
      String(p[k]).toLowerCase() === String(v).toLowerCase(),
      () => {
        session.selected = s.id;
        session.selection = [];
        setParam(k, v);
      },
    ]
  );
}

function showStep() {
  let s = session.tutorial,
    info = stepInfo();
  show('#tutorial', true);
  html(
    '#tutorial',
    `<h2>${names[s.i]}</h2><small>${info ? 'Paso ' + (s.step + 1) + ' de ' + s.steps.length : 'Tutorial completado'}</small><p>${esc(info?.[0] || 'Se verificaron todos los pasos.')}</p><div class="row">${info ? btn('step', '', 'Ejecutar paso', 'primary') : ''}${btn('tutorialPlay', session.playing ? 'pause' : 'play', session.playing ? 'Pausar ejemplo' : 'Reproducir ejemplo', 'border')}${btn('return', '', 'Volver al proyecto', 'border')}</div>`,
  );
  all('.target').forEach((el) => el.classList.remove('target'));
  if (info) {
    let el = $(`#inspector [data-key="${s.steps[s.step][0]}"]`);
    el?.classList.add('target');
    el?.scrollIntoView({ block: 'nearest' });
  }
  $('#tutorial h2').onpointerdown = (e) => {
    let a = $('#tutorial'),
      l = a.offsetLeft,
      t = a.offsetTop;
    gesture(e, (x, y) =>
      Object.assign(a.style, {
        left: clamp(l + x, 0, innerWidth - 300) + 'px',
        top: clamp(t + y, 0, innerHeight - 160) + 'px',
        bottom: 'auto',
      }),
    );
  };
}

function checkTutorial() {
  if (!session.tutorial) return;
  let info = stepInfo();
  if (info?.[1]) {
    session.tutorial.step++;
    sound('save_ok');
    showStep();
  }
}

export { checkTutorial, lab, showStep, stepInfo, labSteps };
