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
import { setPref } from '../editor/preferences.js';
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
  if (session.bottom !== 'Grafo') {
    const ph = clamp(t / duracion()) * 100 + '%';
    const tl = $('#timeline');
    if (tl) tl.style.setProperty('--playhead', ph);
    let seek = $('#seek'),
      dur = session.project.canvas.loopDuration || 10;
    if (seek) {
      seek.value = t;
      seek.style.setProperty('--fill', (100 * clamp(t, 0, dur)) / dur + '%');
    }
    setText('#seekTime', t.toFixed(2) + ' s');
  }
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
  html('#views', btn('left', 'panel', 'Operadores', 'mobile'));
  html(
    '#tools',
    [
      ['tool:V', 'cursor', 'Selección (V)', session.tool === 'V'],
      ['tool:P', 'pen', 'Pluma (P)', session.tool === 'P'],
      ['tool:T', 'text', 'Texto (T)', session.tool === 'T'],
    ]
      .map(([a, icName, title, on]) =>
        btn(a, icName, title, on ? 'on' : '').replace(
          '<button ',
          `<button aria-pressed="${Boolean(on)}" `,
        ),
      )
      .join('') +
      '<hr>' +
      btn(
        'grid',
        'grid',
        'Grilla de píxeles (Mayús+G)',
        session.grid ? 'on' : '',
      ).replace(
        '<button ',
        `<button aria-pressed="${Boolean(session.grid)}" `,
      ) +
      (session.grid
        ? `<button class="gridStep" data-act="gridSize" title="Espaciado de la grilla de píxeles">${session.gridSize}</button>`
        : '') +
      btn('guide', 'guide', 'Guías (G)', session.guide ? 'on' : '').replace(
        '<button ',
        `<button aria-pressed="${Boolean(session.guide)}" `,
      ) +
      btn('rules', 'ruler', 'Reglas (R)', session.rules ? 'on' : '').replace(
        '<button ',
        `<button aria-pressed="${Boolean(session.rules)}" `,
      ),
  );
  html('#guides', '');
  html(
    '#zoom',
    btn('minus', 'minus', 'Reducir') +
      '<button data-act="fit" id="zl" title="Encuadrar lienzo"></button>' +
      btn('plus', 'plus', 'Ampliar') +
      sep +
      btn('fullCanvas', 'fit', 'Pantalla completa'),
  );
  $('#overlay').style.cursor =
    {
      V: 'grab',
      P: 'crosshair',
      T: 'text',
    }[session.tool] || 'grab';
  const tabBtn = (a, s, selected, controls, icName = '') =>
    btn(a, icName, s, selected ? 'selected' : '', icName ? s : '').replace(
      '<button ',
      `<button role="tab" aria-selected="${selected}" aria-controls="${controls}" tabindex="${selected ? '0' : '-1'}" `,
    );
  const leftLabel =
    session.tab === 'Recursos'
      ? 'Recursos'
      : session.view === 'Nodos'
        ? 'Operadores'
        : 'Pila';
  html(
    '#leftTabs',
    tabBtn(
      session.tab === 'Recursos' ? 'tab:Recursos' : 'tab:' + leftLabel,
      leftLabel,
      true,
      'catalog',
    ),
  );
  html('#leftActions', btn('pin', 'pin', 'Fijar panel'));
  $('[data-act=pin]')?.setAttribute(
    'aria-pressed',
    String($('#app').classList.contains('pinned')),
  );
  html(
    '#rightTabs',
    ['Parámetros', 'Datos']
      .map((s) => tabBtn('rightTab:' + s, s, session.right === s, 'inspector'))
      .join(''),
  );
  html('#rightActions', '');
  html(
    '#bottomTabs',
    tabBtn('graph', 'Grafo', session.bottom === 'Grafo', 'graph', 'nodes') +
      tabBtn(
        'timeline',
        'Línea de tiempo',
        session.bottom === 'Línea de tiempo',
        'timeline',
        'time',
      ),
  );
  html(
    '#bottomActions',
    (session.bottom === 'Grafo'
      ? btn('gminus', 'minus', 'Reducir grafo') +
        '<button id="gz" data-act="gfit" title="Zoom del grafo · clic para encuadrar" aria-label="Zoom del grafo, clic para encuadrar"></button>' +
        btn('gplus', 'plus', 'Ampliar grafo') +
        sep +
        btn('autoLayout', 'grid', 'Ordenar grafo') +
        btn(
          'graphSnap',
          'guide',
          'Ajustar nodos a la grilla',
          session.graphSnap ? 'on' : '',
        ).replace(
          '<button ',
          `<button aria-pressed="${Boolean(session.graphSnap)}" `,
        ) +
        btn('alignNodes:x', '', 'Alinear horizontalmente', 'ico', 'X') +
        btn('alignNodes:y', '', 'Alinear verticalmente', 'ico', 'Y') +
        sep +
        btn(
          'quick',
          'plus',
          'Añadir operador (Mayús+A)',
          'border',
          'Operador',
        ) +
        btn('fullGraph', 'fit', 'Ampliar grafo')
      : '') + btn('collapse', 'down', 'Contraer panel'),
  );
  const app = $('#app');
  for (const [act, on] of [
    ['left', app.classList.contains('pinned')],
    ['right', $('aside').clientWidth > 42],
  ])
    document
      .querySelector(`header [data-act="${act}"]`)
      ?.setAttribute('aria-pressed', String(on));
  document
    .querySelector('footer [data-act="timeline"]')
    ?.setAttribute(
      'aria-pressed',
      String(session.bottom !== 'Grafo' && session.bottomHeight !== '40px'),
    );
  show('#graph', session.bottom === 'Grafo');
  show('#timeline', session.bottom !== 'Grafo');
  $('#app').classList.toggle('tracksOpen', session.bottom !== 'Grafo');
  if (session.bottom !== 'Grafo') timeline();
  $('#app').style.setProperty('--b', session.bottomHeight || '');
  if (!session.tutorial && session._booted) {
    setPref('grid', session.grid);
    setPref('gridSize', session.gridSize);
    setPref('guide', session.guide);
    setPref('rules', session.rules);
    setPref('multiEntradas', session.multiEntradas);
  }
  gTransform();
  position();
}

export { bars, head, updateTime, toggleFull };
