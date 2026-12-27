import { session } from '../session.js';
import { getPref, setPref, resetPrefs, pref } from '../editor/preferences.js';
import { formats } from '../grafos.js';
import { esc, stage } from '../ui/base.js';
import { position, overlay, render } from '../ui/canvas.js';
import { fitGraph } from '../ui/graph.js';
import { bars } from '../ui/toolbar.js';
import { audioUpdate, sound } from '../media/audio.js';

export const themes = {
  Brut: ['#ebebe7', '#0b0b0d', '#001aff'],
  Beton: ['#0a0a0d', '#f3f3ee', '#c8ff00'],
  Patch: ['#080d12', '#121920', '#37dbec'],
  Orbit: ['#090b24', '#12152e', '#ff5e3a'],
  Carbon: ['#0c0c0c', '#171717', '#f4f4f4'],
  Studio: ['#1c1e20', '#272a2d', '#f8db42'],
};

const layouts = { monitor: 'Monitor', patch: 'Grafo', edit: 'Edición' };
const faces = [
  'Archivo',
  'Space Grotesk',
  'IBM Plex Sans Condensed',
  'Inter',
  'Sistema',
];
const faceStacks = {
  Archivo: "'Archivo', system-ui, sans-serif",
  'Space Grotesk': "'Space Grotesk', 'Archivo', system-ui, sans-serif",
  'IBM Plex Sans Condensed':
    "'IBM Plex Sans Condensed', 'Archivo', system-ui, sans-serif",
  Inter: "'Inter', 'Archivo', system-ui, sans-serif",
  Sistema: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
};

const shortcutRows = [
  ['Espacio', 'Reproducir o pausar'],
  ['Mayús + Espacio', 'Reiniciar desde el inicio'],
  [', / .', 'Cuadro anterior / siguiente'],
  ['V / P / T / F / H', 'Seleccionar / Pluma / Texto / Fuerza / Paneo'],
  ['G', 'Mostrar u ocultar guías'],
  ['Tab', 'Modo limpio'],
  ['Esc', 'Cerrar o limpiar selección'],
  ['Mayús + 1', 'Encuadrar lienzo'],
  ['Mayús + A', 'Añadir operador'],
  ['Ctrl + K', 'Paleta de comandos'],
  ['Ctrl + S / E', 'Guardar / Exportar'],
  ['Ctrl + D', 'Duplicar nodo'],
  ['Ctrl + C / V', 'Copiar / Pegar selección'],
  ['Ctrl + Z', 'Deshacer'],
  ['Ctrl + Mayús + Z / Ctrl + Y', 'Rehacer'],
  ['B / L / D', 'Omitir / Bloquear / Visualizar nodo'],
  ['M', 'Silenciar audio de interfaz'],
  ['Mayús + B / F / I', 'Apagón / Congelación / Inversión en proyección'],
  ['Alt + 1–9', 'Cargar escena rápida'],
  ['F1', 'Abrir enciclopedia'],
];

const root = typeof document !== 'undefined' ? document.documentElement : null;
const app =
  typeof document !== 'undefined' ? document.getElementById('app') : null;

const choose = (obj, k) => (Object.hasOwn(obj, k) ? k : Object.keys(obj)[0]);

function contrastOnAccent(hex) {
  if (!/^#[a-f0-9]{6}$/i.test(hex)) return '';
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luma > 0.45 ? '#0e0f11' : '#ffffff';
}

function appearance() {
  if (!root) return;
  const theme = choose(themes, getPref('theme', 'Brut'));
  root.dataset.theme = theme;
  root.classList.toggle('light', theme === 'Brut');

  const accent = getPref('accent', '');
  if (/^#[a-f0-9]{6}$/i.test(accent)) {
    root.style.setProperty('--mint', accent);
    root.style.setProperty('--on-accent', contrastOnAccent(accent));
  } else {
    root.style.removeProperty('--mint');
    root.style.removeProperty('--on-accent');
  }

  const family = getPref('face', 'Archivo');
  const chosenFace = faces.includes(family) ? family : 'Archivo';
  root.style.setProperty('--face', faceStacks[chosenFace]);

  const rawSize = Number(getPref('size', 14));
  const uiSize = rawSize >= 12 && rawSize <= 18 ? rawSize : 14;
  root.style.setProperty('--ui', uiSize + 'px');

  root.classList.toggle('no-motion', getPref('motion', 'on') === 'off');
}

export function applyPreferences() {
  appearance();
  session.accent = getPref('accent', '');
  session.grid = getPref('grid', false);
  session.gridSize = getPref('gridSize', 64);
  session.guide = getPref('guide', false);
  session.rules = getPref('rules', false);
  session.multiEntradas = getPref('multiEntradas', true);
  session.loop = getPref('loop', true);
  session.graphSnap = getPref('graphSnap', false);
  session.graphGridSize = getPref('graphGridSize', 20);
  session.autoSave = getPref('autoSave', true);
  session.autoSaveMs = getPref('autoSaveMs', 1500);
  session.renderDpr = getPref('renderDpr', 'auto');
  session.timelineSnap = getPref('timelineSnap', false);
  session.defaultFormat = getPref('defaultFormat', '4:5');
  session.defaultFps = getPref('defaultFps', 60);
  session.defaultBpm = getPref('defaultBpm', 120);
  const vol = Number(getPref('uiVolume', 0.25));
  session.volume = Number.isFinite(vol) ? vol : 0.25;
  session.vol = session.volume;
  const legacyMute = pref('mute');
  session.muted =
    legacyMute !== null ? legacyMute === 'true' : !getPref('uiSound', true);
  if (session.project && !stage) {
    bars();
    overlay();
  }
}

export function rememberSize(key, v) {
  if (!app) return;
  setPref(app.dataset.layout + key, v);
}

export function layoutMode(mode) {
  if (!app || !root) return;
  app.classList.remove('patchWide');
  app.dataset.layout = choose(layouts, mode);
  setPref('layout', app.dataset.layout);
  for (const key of ['l', 'r', 'b']) {
    const v = Number(getPref(app.dataset.layout + key, 0));
    root.style.setProperty('--' + key, v >= 40 && v <= 1600 ? v + 'px' : '');
    app.style.removeProperty('--' + key);
  }
  for (const el of app.querySelectorAll('nav,aside')) el.style.overflow = '';
  for (const el of app.querySelectorAll('[data-act^="workspace:"]'))
    el.setAttribute(
      'aria-pressed',
      String(el.dataset.act === 'workspace:' + mode),
    );
}

export function panelMode(
  open,
  pinned = app ? app.classList.contains('pinned') : true,
  persist = true,
) {
  if (!app) return;
  app.classList.toggle('shelf', open);
  app.classList.toggle('pinned', pinned);
  if (persist) {
    setPref('pin', pinned ? '1' : '0');
    setPref('open', open ? '1' : '0');
  }
  document
    .querySelector('[data-act="pin"]')
    ?.setAttribute('aria-pressed', String(pinned));
  document
    .querySelector('header [data-act="left"]')
    ?.setAttribute('aria-pressed', String(open && pinned));
  if (session.project && !stage) {
    position();
    fitGraph();
  }
}

export function studioSettings({ modal, btn, opts }) {
  const activeTab = session._prefTab || 'Apariencia';
  const tabs = ['Apariencia', 'Estudio', 'Atajos'];
  const currentAccent = getPref('accent', '');
  const themeAccent = themes[root?.dataset.theme]?.[2] || '#60e4cc';
  const formatKeys = Object.keys(formats).filter((f) => f !== 'Personalizado');

  const colors = Object.entries(themes)
    .map(
      ([name, list]) =>
        '<button data-theme-choice="' +
        name +
        '" aria-pressed="' +
        (root?.dataset.theme === name) +
        '">' +
        list.map((c) => '<i style="background:' + c + '"></i>').join('') +
        name +
        '</button>',
    )
    .join('');

  const tabHeader =
    '<div class="tablist-wrap" style="margin:-16px -18px 8px;padding:0 18px"><div role="tablist" aria-label="Categorías de preferencias">' +
    tabs
      .map((t) => {
        const sel = t === activeTab;
        return `<button role="tab" data-pref-tab="${t}" aria-selected="${sel}" aria-controls="prefPanel_${t}" tabindex="${sel ? '0' : '-1'}" class="${sel ? 'selected' : ''}">${t}</button>`;
      })
      .join('') +
    '</div></div>';

  const panelApariencia =
    '<div id="prefPanel_Apariencia" role="tabpanel" class="col"' +
    (activeTab === 'Apariencia' ? '' : ' hidden') +
    '>' +
    '<h3>Tema</h3><div class="themes">' +
    colors +
    '</div><p>Los temas cambian solo la interfaz del estudio. Las paletas de Recursos se aplican a la composición.</p>' +
    '<div class="field"><span>Color de acento</span><div class="row" style="width:58%"><input type="color" id="prefAccentColor" value="' +
    esc(/^#[a-f0-9]{6}$/i.test(currentAccent) ? currentAccent : themeAccent) +
    '"><input class="grow" id="prefAccentHex" maxlength="7" placeholder="Tema" value="' +
    esc(currentAccent ? currentAccent.toUpperCase() : '') +
    '">' +
    '<button id="prefAccentReset" class="border" type="button">Tema</button></div></div>' +
    '<label class="field"><span>Tipografía de interfaz</span><select id="appearanceFont">' +
    opts(faces, getPref('face', 'Archivo')) +
    '</select></label>' +
    '<label class="field"><span>Tamaño del texto</span><select id="appearanceSize">' +
    opts(
      ['12', '13', '14', '15', '16', '17', '18'],
      String(getPref('size', 14)),
    ) +
    '</select></label>' +
    '<label class="field"><span>Animaciones e impulsos</span><input type="checkbox" id="motion" ' +
    (getPref('motion', 'on') === 'off' ? '' : 'checked') +
    '></label></div>';

  const panelEstudio =
    '<div id="prefPanel_Estudio" role="tabpanel" class="col"' +
    (activeTab === 'Estudio' ? '' : ' hidden') +
    '>' +
    '<h3>Lienzo y reproducción</h3>' +
    '<label class="field"><span>Formato predeterminado</span><select id="prefFormat">' +
    opts(formatKeys, getPref('defaultFormat', '4:5')) +
    '</select></label>' +
    '<label class="field"><span>FPS predeterminado</span><select id="prefFps">' +
    opts(['24', '30', '60'], String(getPref('defaultFps', 60))) +
    '</select></label>' +
    '<label class="field"><span>BPM predeterminado</span><input type="number" id="prefBpm" min="40" max="240" value="' +
    esc(getPref('defaultBpm', 120)) +
    '"></label>' +
    '<label class="field"><span>Repetir bucle al iniciar</span><input type="checkbox" id="prefLoop" ' +
    (getPref('loop', true) ? 'checked' : '') +
    '></label>' +
    '<h3>Guías y retícula</h3>' +
    '<label class="field"><span>Retícula de referencia</span><input type="checkbox" id="prefGrid" ' +
    (session.grid ? 'checked' : '') +
    '></label>' +
    '<label class="field"><span>Paso de retícula (px)</span><select id="prefGridSize">' +
    opts(['16', '32', '64', '128'], String(session.gridSize || 64)) +
    '</select></label>' +
    '<label class="field"><span>Guías de composición</span><input type="checkbox" id="prefGuide" ' +
    (session.guide ? 'checked' : '') +
    '></label>' +
    '<label class="field"><span>Reglas en el lienzo</span><input type="checkbox" id="prefRules" ' +
    (session.rules ? 'checked' : '') +
    '></label>' +
    '<h3>Grafo y guardado</h3>' +
    '<label class="field"><span>Ajustar nodos a grilla</span><input type="checkbox" id="prefGraphSnap" ' +
    (session.graphSnap ? 'checked' : '') +
    '></label>' +
    '<label class="field"><span>Paso de grilla en grafo</span><select id="prefGraphGrid">' +
    opts(['10', '20', '40'], String(session.graphGridSize || 20)) +
    '</select></label>' +
    '<label class="field"><span>Acumular entradas</span><input type="checkbox" id="prefMulti" ' +
    (session.multiEntradas ? 'checked' : '') +
    '></label>' +
    '<label class="field"><span>Guardado automático</span><input type="checkbox" id="prefAutoSave" ' +
    (session.autoSave ? 'checked' : '') +
    '></label>' +
    '<label class="field"><span>Intervalo de guardado</span><select id="prefAutoSaveMs">' +
    [
      ['1500', '1,5 s'],
      ['5000', '5 s'],
      ['15000', '15 s'],
    ]
      .map(
        ([v, txt]) =>
          `<option value="${v}"${String(session.autoSaveMs) === v ? ' selected' : ''}>${txt}</option>`,
      )
      .join('') +
    '</select></label>' +
    '<label class="field"><span>Calidad de visor (DPR)</span><select id="prefRenderDpr">' +
    [
      ['1', '1× (rápido)'],
      ['auto', 'Automático'],
      ['2', '2× (alta nitidez)'],
    ]
      .map(
        ([v, txt]) =>
          `<option value="${v}"${String(session.renderDpr) === v ? ' selected' : ''}>${txt}</option>`,
      )
      .join('') +
    '</select></label>' +
    '</div>';

  const panelAtajos =
    '<div id="prefPanel_Atajos" role="tabpanel" class="col"' +
    (activeTab === 'Atajos' ? '' : ' hidden') +
    '>' +
    '<h3>Audio de interfaz</h3>' +
    '<label class="field"><span>Sonido de interfaz</span><input type="checkbox" id="prefUiSound" ' +
    (session.muted ? '' : 'checked') +
    '></label>' +
    '<label class="field"><span>Volumen</span><input id="prefUiVolume" type="range" min="0" max="100" value="' +
    Math.round(session.volume * 100) +
    '" style="--fill:' +
    Math.round(session.volume * 100) +
    '%"><span id="prefUiVolumeVal">' +
    Math.round(session.volume * 100) +
    '%</span></label>' +
    '<h3>Atajos de teclado</h3>' +
    '<input id="shortcutFilter" type="search" aria-label="Buscar atajo" placeholder="Filtrar atajo o acción…">' +
    '<div class="scroll" style="max-height:240px"><table><thead><tr><th>Atajo</th><th>Acción</th></tr></thead><tbody id="shortcutTable"></tbody></table></div>' +
    '</div>';

  const footerRow =
    '<div class="row spread" style="border-top:var(--line);padding-top:10px;margin-top:4px">' +
    '<button id="resetPrefs" class="border" type="button">Restablecer</button>' +
    btn('close', '', 'Cerrar', 'primary') +
    '</div>';

  modal(
    'Preferencias',
    tabHeader + panelApariencia + panelEstudio + panelAtajos + footerRow,
    600,
  );

  const tabBtns = [...document.querySelectorAll('[data-pref-tab]')];
  const activateTab = (tabName) => {
    session._prefTab = tabName;
    for (const tb of tabBtns) {
      const active = tb.dataset.prefTab === tabName;
      tb.setAttribute('aria-selected', String(active));
      tb.setAttribute('tabindex', active ? '0' : '-1');
      tb.classList.toggle('selected', active);
      const panel = document.getElementById('prefPanel_' + tb.dataset.prefTab);
      if (panel) panel.hidden = !active;
    }
  };
  for (const tb of tabBtns) {
    tb.onclick = () => activateTab(tb.dataset.prefTab);
    tb.onkeydown = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const idx = tabBtns.indexOf(tb);
      const next =
        tabBtns[
          (idx + (e.key === 'ArrowRight' ? 1 : -1) + tabBtns.length) %
            tabBtns.length
        ];
      next.focus();
      activateTab(next.dataset.prefTab);
    };
  }

  for (const el of document.querySelectorAll('[data-theme-choice]')) {
    el.onclick = () => {
      setPref('theme', el.dataset.themeChoice);
      appearance();
      for (const item of document.querySelectorAll('[data-theme-choice]'))
        item.setAttribute('aria-pressed', String(item === el));
    };
  }

  const accentColor = document.getElementById('prefAccentColor');
  const accentHex = document.getElementById('prefAccentHex');
  const setAccent = (val) => {
    const clean = /^#[a-f0-9]{6}$/i.test(val) ? val.toLowerCase() : '';
    setPref('accent', clean);
    session.accent = clean;
    appearance();
    if (accentHex) accentHex.value = clean ? clean.toUpperCase() : '';
    if (accentColor && clean) accentColor.value = clean;
  };
  accentColor.oninput = (e) => setAccent(e.target.value);
  accentHex.oninput = (e) => {
    const v = e.target.value.trim();
    if (v === '') setAccent('');
    else if (/^#[a-f0-9]{6}$/i.test(v)) setAccent(v);
  };
  document.getElementById('prefAccentReset').onclick = () => setAccent('');

  for (const [id, k] of [
    ['appearanceFont', 'face'],
    ['appearanceSize', 'size'],
    ['motion', 'motion'],
  ]) {
    document.getElementById(id).onchange = (e) => {
      setPref(
        k,
        k === 'motion' ? (e.target.checked ? 'on' : 'off') : e.target.value,
      );
      appearance();
    };
  }

  const bindBoolPref = (id, key, onApply) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.onchange = (e) => {
      const val = Boolean(e.target.checked);
      setPref(key, val);
      onApply(val);
    };
  };
  const bindValPref = (id, key, parse, onApply) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.onchange = (e) => {
      const val = parse(e.target.value);
      setPref(key, val);
      onApply(val);
    };
  };

  bindValPref('prefFormat', 'defaultFormat', String, (v) => {
    session.defaultFormat = v;
  });
  bindValPref('prefFps', 'defaultFps', Number, (v) => {
    session.defaultFps = v;
  });
  bindValPref(
    'prefBpm',
    'defaultBpm',
    (v) => Math.max(40, Math.min(240, Number(v) || 120)),
    (v) => {
      session.defaultBpm = v;
    },
  );
  bindBoolPref('prefLoop', 'loop', (v) => {
    session.loop = v;
    document.querySelector('[data-act="loop"]')?.classList.toggle('on', v);
  });
  bindBoolPref('prefGrid', 'grid', (v) => {
    session.grid = v;
    bars();
    render(true);
  });
  bindValPref('prefGridSize', 'gridSize', Number, (v) => {
    session.gridSize = v;
    bars();
    render(true);
  });
  bindBoolPref('prefGuide', 'guide', (v) => {
    session.guide = v;
    bars();
  });
  bindBoolPref('prefRules', 'rules', (v) => {
    session.rules = v;
    bars();
  });
  bindBoolPref('prefGraphSnap', 'graphSnap', (v) => {
    session.graphSnap = v;
    bars();
  });
  bindValPref('prefGraphGrid', 'graphGridSize', Number, (v) => {
    session.graphGridSize = v;
  });
  bindBoolPref('prefMulti', 'multiEntradas', (v) => {
    session.multiEntradas = v;
    bars();
  });
  bindBoolPref('prefAutoSave', 'autoSave', (v) => {
    session.autoSave = v;
  });
  bindValPref('prefAutoSaveMs', 'autoSaveMs', Number, (v) => {
    session.autoSaveMs = v;
  });
  bindValPref('prefRenderDpr', 'renderDpr', String, (v) => {
    session.renderDpr = v;
    overlay();
  });

  const uiSound = document.getElementById('prefUiSound');
  const uiVol = document.getElementById('prefUiVolume');
  const uiVolVal = document.getElementById('prefUiVolumeVal');
  uiSound.onchange = (e) => {
    session.muted = !e.target.checked;
    audioUpdate();
  };
  uiVol.oninput = (e) => {
    const pct = Number(e.target.value);
    session.volume = pct / 100;
    session.vol = session.volume;
    if (uiVolVal) uiVolVal.textContent = pct + '%';
    e.target.style.setProperty('--fill', pct + '%');
    audioUpdate();
    sound('ui_tick');
  };

  const renderShortcuts = () => {
    const q =
      document.getElementById('shortcutFilter')?.value.toLowerCase() || '';
    const tbody = document.getElementById('shortcutTable');
    if (!tbody) return;
    tbody.innerHTML = shortcutRows
      .filter(([k, desc]) => (k + ' ' + desc).toLowerCase().includes(q))
      .map(
        ([k, desc]) =>
          `<tr><td><strong>${esc(k)}</strong></td><td>${esc(desc)}</td></tr>`,
      )
      .join('');
  };
  document.getElementById('shortcutFilter').oninput = renderShortcuts;
  renderShortcuts();

  const vw = globalThis.innerWidth ?? 1280;
  document.getElementById('resetPrefs').onclick = () => {
    resetPrefs();
    applyPreferences();
    layoutMode(getPref('layout', 'monitor'));
    panelMode(
      getPref('open', '1') === '1' && vw > 900,
      getPref('pin', '1') === '1',
    );
    studioSettings({ modal, btn, opts });
  };
}

export function initWorkspace() {
  const widthNow = () => {
    const iw = globalThis.innerWidth;
    const cw = document?.documentElement?.clientWidth;
    if (Number.isFinite(iw) && Number.isFinite(cw) && cw > 0)
      return Math.min(iw, cw);
    return iw ?? cw ?? 1280;
  };
  const vw = widthNow();
  let compact = vw <= 960;
  applyPreferences();
  layoutMode(getPref('layout', 'monitor'));
  panelMode(
    getPref('open', '1') === '1' && !compact,
    getPref('pin', '1') === '1',
    !compact,
  );
  const syncCompact = () => {
    const curW = widthNow();
    if (curW <= 960 && !compact) {
      compact = true;
      panelMode(false, app ? app.classList.contains('pinned') : true, false);
      document.querySelector('aside')?.classList.remove('open');
    } else if (curW > 960 && compact) {
      compact = false;
      panelMode(getPref('open', '1') === '1', getPref('pin', '1') === '1');
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', syncCompact);
    window
      .matchMedia?.('(max-width: 960px)')
      ?.addEventListener?.('change', syncCompact);
  }
  if (typeof ResizeObserver !== 'undefined' && document?.documentElement) {
    new ResizeObserver(syncCompact).observe(document.documentElement);
  }
  document.addEventListener('pointerdown', (e) => {
    const curW = globalThis.innerWidth ?? 1280;
    if (
      curW <= 760 &&
      !e.target.closest('aside,dialog,#commandMenu,[data-act="right"]')
    )
      document.querySelector('aside')?.classList.remove('open');
    if (
      app?.classList.contains('shelf') &&
      !app.classList.contains('pinned') &&
      !e.target.closest('nav,#rail,dialog,#commandMenu,[data-act="left"]')
    )
      panelMode(false);
  });
}

export function shell({ btn, esc: escapeHtml, project, loop, playing }) {
  const work = Object.entries(layouts)
    .map(([k, v]) =>
      btn('workspace:' + k, '', v).replace(
        '<button ',
        '<button aria-pressed="' + (app.dataset.layout === k) + '" ',
      ),
    )
    .join('');
  const logoMark =
    '<svg class="logo-c" viewBox="0 0 20 20" aria-hidden="true">' +
    '<path d="M14.5 4.5 A6.8 6.8 0 1 0 14.5 15.5" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
    '<circle cx="14.5" cy="4.5" r="2.1" fill="var(--mint)"/>' +
    '<circle cx="5.2" cy="5.2" r="1.7" fill="currentColor"/>' +
    '<circle cx="3.2" cy="10" r="1.7" fill="currentColor"/>' +
    '<circle cx="5.2" cy="14.8" r="1.7" fill="currentColor"/>' +
    '<circle cx="14.5" cy="15.5" r="2.1" fill="var(--mint)"/>' +
    '</svg>';
  document.querySelector('header').innerHTML =
    '<strong class="wordmark">' +
    logoMark +
    '<span>Cinetika</span></strong>' +
    '<div class="row grow"><input aria-label="Título de composición" id="title" value="' +
    escapeHtml(project.title) +
    '">' +
    btn('save', 'save', 'Guardar · Ctrl S') +
    '</div><div class="layouts">' +
    work +
    '</div>' +
    btn(
      'commands',
      'command',
      'Comandos · Ctrl K',
      'shortcut',
      '<span class="wide">Ctrl K</span>',
    ) +
    btn('rail', 'panel', 'Mostrar barra lateral', 'wide') +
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
    ['rail', 'panel', 'Contraer barra lateral', 'Ocultar'],
  ]
    .map(([a, ic, name, txt]) =>
      btn(a, ic, name, '', `<span>${txt || name}</span>`),
    )
    .join('');
  for (const el of document.querySelectorAll('[data-act="rail"]'))
    el.setAttribute('aria-pressed', 'false');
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
    '<span id="num" aria-live="polite"></span><span id="dims"></span><button data-act="prof" id="perf" title="Perfil de nodos"></button><span id="connection"></span>' +
    btn('timeline', 'time', 'Abrir pistas y automatización');
}
