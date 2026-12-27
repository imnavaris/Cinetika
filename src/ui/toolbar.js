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
        'grid',
        'grid',
        'Cuadrícula de referencia de píxeles',
        session.grid ? 'active on' : '',
        '<span class="wide">Retícula</span>',
      ).replace('<button ', `<button aria-pressed="${session.grid}" `) +
      (session.grid
        ? `<button class="gridStep" data-act="gridSize" title="Espaciado de la cuadrícula">${session.gridSize} px</button>`
        : '') +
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
      '<button data-act="fit" id="zl" title="Encuadrar lienzo"></button>' +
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
  const tabBtn = (a, s, selected, controls, icName = '') =>
    btn(a, icName, s, selected ? 'selected' : '', icName ? s : '').replace(
      '<button ',
      `<button role="tab" aria-selected="${selected}" aria-controls="${controls}" tabindex="${selected ? '0' : '-1'}" `,
    );
  const leftList =
    session.view === 'Nodos'
      ? ['Operadores', 'Recursos']
      : ['Pila', 'Recursos'];
  html(
    '#leftTabs',
    leftList
      .map((s) => tabBtn('tab:' + s, s, session.tab === s, 'catalog'))
      .join(''),
  );
  html(
    '#leftActions',
    btn('pin', 'pin', 'Fijar biblioteca') +
      btn('left', 'panel', 'Contraer panel'),
  );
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
  html(
    '#rightActions',
    '<span class="legend" title="◆ cuadro clave · ↯ parámetro vinculado a una señal"><i>◆</i> clave <i>↯</i> señal</span>' +
      btn('right', 'panelR', 'Contraer panel'),
  );
  html(
    '#bottomTabs',
    tabBtn(
      'graph',
      'Grafo nodal',
      session.bottom === 'Grafo nodal',
      'graph',
      'nodes',
    ) +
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
    (session.bottom === 'Grafo nodal'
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
          'multiEntradas',
          'nodes',
          'Acumular conexiones en una entrada · Mayús al soltar',
          session.multiEntradas ? 'on' : '',
          '<span class="wide">Acumular</span>',
        ).replace(
          '<button ',
          `<button aria-pressed="${Boolean(session.multiEntradas)}" `,
        ) +
        btn('quick', 'plus', 'Añadir operador (Mayús+A)', 'border', 'Operador')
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
      String(
        session.bottom !== 'Grafo nodal' && session.bottomHeight !== '40px',
      ),
    );
  show('#graph', session.bottom === 'Grafo nodal');
  show('#timeline', session.bottom !== 'Grafo nodal');
  $('#app').classList.toggle('tracksOpen', session.bottom !== 'Grafo nodal');
  if (session.bottom !== 'Grafo nodal') timeline();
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
