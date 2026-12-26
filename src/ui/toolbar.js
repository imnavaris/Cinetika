import { shell } from '../components/workspace.js';
import { btn, ic, sep } from '../components/controls.js';
import {
  esc,
  $,
  round,
  html,
  floor,
  setText,
  stage,
  all,
  show,
} from './base.js';
import { session } from '../session.js';
import { seek } from '../editor/transport.js';
import { push, changed } from '../editor/persistence.js';
import { catalog } from './catalogue.js';
import { time, duracion } from '../engine/graph.js';
import { clamp } from '../primitivas.js';
import { syncTrack } from '../components/timeline.js';
import { dialog } from '../components/dialog.js';
import { fitGraph, gTransform } from './graph.js';
import { position } from './canvas.js';
import { timeline } from '../editor/timeline.js';

function head() {
  shell({
    btn,
    esc,
    project: session.project,
    playing: session.playing,
    loop: session.loop,
  });
  $('#scrub').oninput = (e) =>
    seek(round(+e.target.value * session.project.canvas.fps));

  $('#title').oninput = (e) => {
    push('title');
    session.project.title = e.target.value;
    changed();
  };
  $('[data-act=save]').id = 'save';
  $('[data-act=play]').id = 'play';
  html(
    '#history',
    btn('undo', 'undo', 'Deshacer · Ctrl+Z') +
      btn('redo', 'redo', 'Rehacer · Ctrl+Shift+Z') +
      btn('historial', 'data', 'Historia de cambios'),
  );
  html(
    '#filter',
    ic('search') +
      '<input aria-label="Buscar operador" id="query" placeholder="Buscar operador…"><small>⌕</small>',
  );
  let queryT = 0;
  $('#query').oninput = () => {
    clearTimeout(queryT);
    queryT = setTimeout(catalog, 100);
  };

  updateTime();
}

function updateTime() {
  let t = time(),
    pad = (n) => String(floor(n)).padStart(2, '0');
  setText(
    '#clock',
    pad(t / 60) + ':' + pad(t % 60) + '.' + pad((t * 100) % 100),
  );
  setText('#frame', 'F ' + String(session.frame).padStart(4, '0'));
  const scr = $('#scrub');
  if (scr) {
    scr.max = session.project.canvas.loopDuration;
    scr.value = t;
    scr.style.setProperty('--fill', clamp(t / duracion()) * 100 + '%');
  }
  if (!session.preview && !stage && !session.exporting)
    syncTrack(t, session.playing && !session.tutorial && !dialog.open);
  $('#timeline')?.style.setProperty(
    '--playhead',
    clamp(t / duracion()) * 100 + '%',
  );
  let seek = $('#seek'),
    dur = session.project.canvas.loopDuration || 10;
  if (seek) {
    seek.value = t;
    seek.style.setProperty('--fill', (100 * clamp(t, 0, dur)) / dur + '%');
  }
  if ($('#seekTime')) $('#seekTime').textContent = t.toFixed(2) + ' s';
}

async function toggleFull(mode) {
  let same = session.fullMode === mode;
  document.body.classList.remove('full-comp', 'full-graph');
  session.fullMode = same ? null : mode;
  if (!same)
    document.body.classList.add(mode === 'comp' ? 'full-comp' : 'full-graph');
  try {
    if (same && document.fullscreenElement) await document.exitFullscreen();
    else if (
      !same &&
      document.documentElement.requestFullscreen &&
      !document.fullscreenElement
    )
      await document.documentElement.requestFullscreen();
  } catch {}
  if (same || mode === 'graph') fitGraph();
  position();
  bars();
  session.dirty = true;
}

function bars() {
  html(
    '#views',
    btn('left', 'panel', 'Operadores', 'mobile') +
      btn(
        'pixel',
        'grid',
        'Vista de cuadrícula de píxeles',
        session.pixelView ? 'active on' : '',
      ) +
      btn('right', 'panelR', 'Parámetros', 'mobile'),
  );
  html(
    '#tools',
    [
      'Selección de carácter',
      'Pluma / Trazo',
      'Texto directo',
      'Campo de fuerza',
      'Paneo',
    ]
      .map(
        (s, i) =>
          (i === 3 ? '<hr>' : '') +
          btn(
            'tool:' + 'VPTFH'[i],
            ['cursor', 'pen', 'text', 'force', 'hand'][i],
            s + ' (' + 'VPTFH'[i] + ')',
            session.tool === 'VPTFH'[i] ? 'on' : '',
          ),
      )
      .join(''),
  );
  html(
    '#guides',
    btn('guide', 'guide', 'Guías (G)', session.guide ? 'on' : '') +
      btn('rules', 'ruler', 'Reglas', session.rules ? 'on' : ''),
  );
  html(
    '#zoom',
    btn('minus', 'minus', 'Reducir') +
      '<button data-act="fit" id="zl"></button>' +
      btn('plus', 'plus', 'Ampliar') +
      sep +
      btn('fit', 'fit', 'Encuadrar · Mayús+1'),
  );
  $('#overlay').style.cursor = {
    V: 'default',
    P: 'crosshair',
    T: 'text',
    F: 'crosshair',
    H: 'grab',
  }[session.tool];
  for (let b of all('#tools button,#guides button'))
    b.setAttribute('aria-pressed', String(b.classList.contains('on')));
  let tabs = (a, arr, v) =>
    arr
      .map((s) =>
        btn(a + ':' + s, '', s, v === s ? 'selected' : '').replace(
          '<button ',
          `<button role="tab" aria-selected="${v === s}" `,
        ),
      )
      .join('');
  html(
    '#leftTabs',
    tabs(
      'tab',
      session.view === 'Nodos'
        ? ['Operadores', 'Recursos']
        : ['Pila', 'Recursos'],
      session.tab,
    ) +
      btn('pin', 'pin', 'Fijar biblioteca') +
      btn('left', 'panel', 'Contraer panel'),
  );
  $('[data-act=pin]')?.setAttribute(
    'aria-pressed',
    String($('#app').classList.contains('pinned')),
  );
  html(
    '#rightTabs',
    tabs('rightTab', ['Parámetros', 'Datos'], session.right) +
      btn('right', 'panelR', 'Contraer panel'),
  );
  html(
    '#bottomTabs',
    btn(
      'graph',
      'nodes',
      'Grafo nodal',
      session.bottom === 'Grafo nodal' ? 'selected' : '',
      'Grafo nodal',
    ).replace(
      '<button ',
      `<button role="tab" aria-selected="${session.bottom === 'Grafo nodal'}" `,
    ) +
      btn(
        'timeline',
        'time',
        'Línea de tiempo',
        session.bottom === 'Línea de tiempo' ? 'selected' : '',
        'Línea de tiempo',
      ).replace(
        '<button ',
        `<button role="tab" aria-selected="${session.bottom === 'Línea de tiempo'}" `,
      ) +
      '<div class="bar end">' +
      (session.bottom === 'Grafo nodal'
        ? btn('gminus', 'minus', 'Reducir grafo') +
          '<button id="gz" data-act="gfit" title="Zoom del grafo · clic para encuadrar" aria-label="Zoom del grafo, encuadrar"></button>' +
          btn('gplus', 'plus', 'Ampliar grafo') +
          btn('gfit', 'fit', 'Encuadrar grafo') +
          sep +
          btn(
            'multiEntradas',
            'nodes',
            'Acumular conexiones en una entrada · Mayús al soltar',
            session.multiEntradas ? 'on' : '',
            'Múltiples',
          ) +
          btn(
            'quick',
            'plus',
            'Añadir operador (Mayús+A)',
            'border',
            'Operador',
          )
        : '') +
      btn('collapse', 'down', 'Contraer panel') +
      '</div>',
  );
  show('#graph', session.bottom === 'Grafo nodal');
  show('#timeline', session.bottom !== 'Grafo nodal');
  $('#app').classList.toggle('tracksOpen', session.bottom !== 'Grafo nodal');
  if (session.bottom !== 'Grafo nodal') timeline();
  $('#app').style.setProperty('--b', session.bottomHeight || '');
  gTransform();
  position();
}

export { bars, head, updateTime, toggleFull };
