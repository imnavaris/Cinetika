export const themes = {
  Orbit: ['#090b24', '#12152e', '#ff977e'],
  Patch: ['#080d12', '#121920', '#37dbec'],
  Carbon: ['#0c0c0c', '#171717', '#f4f4f4'],
  Studio: ['#232527', '#34373a', '#f8db42'],
  Swiss: ['#f3efe6', '#fffdf7', '#bc2712'],
};
const layouts = { monitor: 'Monitor', patch: 'Grafo', edit: 'Edición' };
const faces = ['Archivo', 'Inter', 'Arial', 'Verdana', 'monospace'];
const root = document.documentElement;
const app = document.getElementById('app');
const read = (key, fallback) => {
  try {
    return localStorage.getItem('ck:' + key) || fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem('ck:' + key, String(value));
  } catch {}
};
const choose = (obj, k) => (Object.hasOwn(obj, k) ? k : Object.keys(obj)[0]);
export function rememberSize(key, v) {
  write(app.dataset.layout + key, v);
}
export function layoutMode(mode) {
  app.classList.remove('patchWide', 'monitorOnly');
  app.dataset.layout = choose(layouts, mode);
  write('layout', app.dataset.layout);
  for (const key of ['l', 'r', 'b']) {
    const v = Number(read(app.dataset.layout + key, 0));
    root.style.setProperty('--' + key, v >= 40 && v <= 1600 ? v + 'px' : '');
    app.style.removeProperty('--' + key);
  }
  for (const el of app.querySelectorAll('nav,aside')) el.style.overflow = '';
  for (const el of app.querySelectorAll('[data-act^="workspace:"]'))
    el.setAttribute('aria-pressed', el.dataset.act === 'workspace:' + mode);
}
function appearance() {
  root.dataset.theme = choose(themes, read('theme', 'Orbit'));
  root.classList.toggle('light', root.dataset.theme === 'Swiss');
  const family = read('face', 'Archivo');
  root.style.setProperty('--face', faces.includes(family) ? family : 'Archivo');
  const size = Number(read('size', '15'));
  root.style.setProperty('--ui', (size >= 14 && size <= 19 ? size : 15) + 'px');
  root.classList.toggle('no-motion', read('motion', 'on') === 'off');
}
export function studioSettings({ modal, btn, opts }) {
  const colors = Object.entries(themes)
    .map(
      ([name, list]) =>
        '<button data-theme-choice="' +
        name +
        '" aria-pressed="' +
        (root.dataset.theme === name) +
        '">' +
        list.map((c) => '<i style="background:' + c + '"></i>').join('') +
        name +
        '</button>',
    )
    .join('');
  modal(
    'Preferencias',
    '<h3>Interfaz</h3><div class="themes">' +
      colors +
      '</div><p>Los temas solo cambian el editor. Las paletas de Recursos se aplican a la composición.</p><label class="field">Tipografía<select id="appearanceFont">' +
      opts(faces, read('face', 'Archivo')) +
      '</select></label><label class="field">Tamaño del texto<select id="appearanceSize">' +
      opts(['14', '15', '16', '17', '18', '19'], read('size', '15')) +
      '</select></label><label class="field">Animaciones e impulsos<input type="checkbox" id="motion" ' +
      (root.classList.contains('no-motion') ? '' : 'checked') +
      '></label>' +
      btn('audio', 'audio', 'Audio', 'border', 'Audio de interfaz'),
    630,
  );
  for (const el of document.querySelectorAll('[data-theme-choice]')) {
    el.onclick = () => {
      write('theme', el.dataset.themeChoice);
      appearance();
      for (const item of document.querySelectorAll('[data-theme-choice]'))
        item.setAttribute('aria-pressed', String(item === el));
    };
  }
  for (const [id, k] of [
    ['appearanceFont', 'face'],
    ['appearanceSize', 'size'],
    ['motion', 'motion'],
  ]) {
    document.getElementById(id).onchange = (e) => {
      write(
        k,
        k === 'motion' ? (e.target.checked ? 'on' : 'off') : e.target.value,
      );
      appearance();
    };
  }
}
export function panelMode(open, pinned = app.classList.contains('pinned')) {
  app.classList.toggle('shelf', open);
  app.classList.toggle('pinned', pinned);
  write('pin', pinned ? '1' : '0');
  write('open', open ? '1' : '0');
  document
    .querySelector('[data-act="pin"]')
    ?.setAttribute('aria-pressed', String(pinned));
}
export function initWorkspace() {
  appearance();
  layoutMode(read('layout', 'monitor'));
  panelMode(
    read('open', '1') === '1' && innerWidth > 900,
    read('pin', '1') === '1',
  );
  document.addEventListener('pointerdown', (e) => {
    if (innerWidth <= 760 && !e.target.closest('aside,dialog,#commandMenu'))
      document.querySelector('aside')?.classList.remove('open');
    if (
      app.classList.contains('shelf') &&
      !app.classList.contains('pinned') &&
      !e.target.closest('nav,#rail,dialog,#commandMenu')
    )
      panelMode(false);
  });
}
export function shell({ btn, esc, project, loop, playing }) {
  const work = Object.entries(layouts)
    .map(([k, v]) =>
      btn('workspace:' + k, '', v).replace(
        '<button ',
        '<button aria-pressed="' + (app.dataset.layout === k) + '" ',
      ),
    )
    .join('');
  document.querySelector('header').innerHTML =
    '<strong class="wordmark">Cinetika</strong><div class="row grow"><input aria-label="Título de composición" id="title" value="' +
    esc(project.title) +
    '">' +
    btn('save', 'save', 'Guardar · Ctrl S') +
    '</div><div class="layouts">' +
    work +
    '</div>' +
    btn('commands', 'command', 'Comandos · Ctrl K', 'shortcut', 'Ctrl K') +
    btn('right', 'panelR', 'Mostrar u ocultar inspector', 'wide') +
    btn('fullCanvas', 'screen', 'Pantalla completa') +
    btn('fullGraph', 'nodes', 'Ampliar grafo') +
    btn(
      'export',
      'export',
      'Exportar',
      'primary',
      '<span class="wide">Exportar</span>',
    );
  document.querySelector('#rail').innerHTML = [
    ['shelf:Operadores', 'nodes', 'Operadores'],
    ['library', 'lib', 'Biblioteca'],
    ['shelf:Recursos', 'img', 'Recursos'],
    ['reference', 'book', 'Manual'],
    ['theme', 'settings', 'Ajustes'],
  ]
    .map(([a, ic, name]) => btn(a, ic, name, '', name))
    .join('');
  document.querySelector('footer').innerHTML =
    '<div id="transport" class="row">' +
    btn('play', playing ? 'pause' : 'play', 'Reproducir o pausar · Espacio') +
    btn('stop', 'stop', 'Detener') +
    btn('prev', 'prev', 'Fotograma anterior') +
    btn('next', 'next', 'Fotograma siguiente') +
    btn('loop', 'loop', 'Repetir', loop ? 'on' : '') +
    '</div>' +
    '<span id="clock"></span><span id="frame"></span><div class="ruler"><input type="range" id="scrub" aria-label="Posición temporal" min="0" max="' +
    project.canvas.loopDuration +
    '" step="any"></div>' +
    '<span id="dims"></span><button data-act="prof" id="perf"></button><span id="connection"></span>' +
    btn('timeline', 'time', 'Abrir pistas y automatización');
}
