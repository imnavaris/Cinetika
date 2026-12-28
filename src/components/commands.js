import { names } from '../grafos.js';
import { session } from '../session.js';

export function installCommands({ act, ic, selectNode, sel, idx }) {
  const popup = document.createElement('div');
  popup.id = 'commandMenu';
  popup.hidden = true;
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-label', 'Comandos');
  document.body.append(popup);
  const base = [
    ['graph', 'Grafo', 'nodes'],
    ['timeline', 'Línea de tiempo', 'time'],
    ['zen', 'Modo zen', 'fit'],
    ['autoLayout', 'Ordenar grafo', 'grid'],
    ['alignNodes:x', 'Alinear nodos (X)', 'ruler'],
    ['alignNodes:y', 'Alinear nodos (Y)', 'ruler'],
    ['graphSnap', 'Ajustar a grilla de nodos', 'grid'],
    ['presets', 'Presets del nodo', 'lib'],
    ['lab', 'Tutorial interactivo del nodo', 'help'],
    ['library', 'Biblioteca', 'lib'],
    ['reference', 'Manual', 'book'],
    ['theme', 'Preferencias', 'settings'],
    ['undo', 'Deshacer', 'undo'],
    ['redo', 'Rehacer', 'redo'],
    ['fullCanvas', 'Pantalla completa', 'fit'],
    ['fullGraph', 'Ampliar grafo', 'nodes'],
    ['workspace:monitor', 'Espacio · Monitor', 'screen'],
    ['workspace:patch', 'Espacio · Grafo', 'grid'],
    ['workspace:edit', 'Espacio · Edición', 'pen'],
    ['save', 'Guardar', 'save'],
    ['export', 'Exportar', 'export'],
    ['projection', 'Proyección', 'screen'],
    ['shelf:Recursos', 'Recursos y paletas', 'img'],
    ['play', 'Reproducción', 'play'],
  ];
  const ops = names.map((name, i) => ['add:' + i, name, 'op' + i]);
  let origin = null;
  function hide() {
    if (popup.hidden) return;
    popup.hidden = true;
    popup.replaceChildren();
    origin?.focus?.({ preventScroll: true });
  }
  const shortcuts = {
    save: 'Ctrl+S',
    undo: 'Ctrl+Z',
    redo: 'Ctrl+Y / Ctrl+Shift+Z',
    copy: 'Ctrl+D',
    delete: 'Supr',
    display: 'D',
    lock: 'L',
    export: 'Ctrl+E',
  };
  function open(items, x, y, search = false) {
    if (!popup.hidden) hide();
    origin = document.activeElement;
    const parent = document.querySelector('dialog[open]') || document.body;
    parent.append(popup);
    popup.hidden = false;
    popup.className = search ? 'finder' : 'context';
    popup.innerHTML =
      (search
        ? '<input type="search" aria-label="Buscar acción" placeholder="Buscar acciones u operadores…">'
        : '') + '<div class="choices"></div>';
    const list = popup.querySelector('.choices'),
      field = popup.querySelector('input');
    const clean = (s) =>
      s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
    function draw() {
      const query = clean(field?.value || '');
      list.replaceChildren();
      for (const [action, label, key] of items) {
        if (!clean(label).includes(query)) continue;
        const button = document.createElement('button');
        button.type = 'button';
        button.innerHTML = ic(key);
        button.append(label);
        const verb = action.split(':')[0];
        button.dataset.command = verb;
        if (Object.hasOwn(shortcuts, verb)) {
          const hint = document.createElement('kbd');
          hint.textContent = shortcuts[verb];
          button.append(hint);
        }
        button.onclick = (e) => {
          e.stopPropagation();
          hide();
          act(...action.split(':'));
        };
        list.append(button);
      }
      if (!list.children.length) list.textContent = 'Sin resultados';
    }
    draw();
    if (field) field.oninput = draw;
    popup.style.left =
      Math.max(8, Math.min(x, innerWidth - popup.offsetWidth - 12)) + 'px';
    popup.style.top =
      Math.max(8, Math.min(y, innerHeight - popup.offsetHeight - 12)) + 'px';
    (field || list.firstElementChild)?.focus();
  }
  const palette = () =>
    open(
      [...base, ...ops],
      innerWidth / 2 - Math.min(265, innerWidth / 2 - 12),
      innerHeight * 0.13,
      true,
    );
  document.addEventListener(
    'keydown',
    (e) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        palette();
        return;
      }
      if (popup.hidden) return;
      if (e.key === 'Tab') return;
      e.stopImmediatePropagation();
      const buttons = [...popup.querySelectorAll('button')],
        i = buttons.indexOf(document.activeElement);
      if (e.key === 'Escape') {
        e.preventDefault();
        hide();
      }
      if (e.key === 'Enter' && i < 0) {
        e.preventDefault();
        buttons[0]?.click();
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        const dir = e.key === 'ArrowUp' ? -1 : 1;
        if (i === 0 && dir === -1 && popup.querySelector('input'))
          popup.querySelector('input').focus();
        else
          buttons[
            (Math.max(-1, i) + dir + buttons.length) % buttons.length
          ]?.focus();
      }
    },
    true,
  );
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!popup.contains(e.target)) hide();
    },
    true,
  );
  document.addEventListener(
    'contextmenu',
    (e) => {
      const target = e.target;
      if (
        target.closest(
          'input:not([data-key]),textarea,select,[contenteditable=true]',
        )
      )
        return;
      e.preventDefault();
      e.stopPropagation();
      // En fondo de grafo o lienzo, el menú contextual se abre en pointerup si NO hubo arrastre (para permitir selección con clic derecho)
      if (
        (target.closest('#graph') &&
          !target.closest('[data-node],[data-edge]')) ||
        target.closest('main #overlay')
      ) {
        return;
      }
      openContextFor(target, e.clientX, e.clientY);
    },
    true,
  );
  function openContextFor(target, x, y) {
    const n = target.closest('[data-node]'),
      edge = target.closest('[data-edge]'),
      op = target.closest('[data-op]'),
      key = target.closest('[data-key]'),
      keyframe = target.closest('.key');
    let items;
    if (target.closest('dialog')) {
      const recEl = target.closest('[data-rec]');
      if (recEl) {
        const recIdx = +recEl.dataset.recIdx;
        const isPreset = recEl.dataset.recPreset === '1';
        const s = ':' + recIdx + ':' + (isPreset ? 1 : 0);
        items = [
          ['open' + s, 'Abrir', 'eye'],
          ['rename' + s, 'Renombrar', 'pen'],
          ['duplicate' + s, 'Duplicar', 'copy'],
          ...(isPreset
            ? [['overwrite' + s, 'Sobrescribir', 'save']]
            : [
                ['download' + s, 'Exportar JSON', 'export'],
                ['slot' + s, 'Asignar escena rápida', 'screen'],
              ]),
          ['delRecord' + s, 'Eliminar', 'trash'],
        ];
      } else {
        items = [['close', 'Cerrar', 'down']];
      }
    } else if (n) {
      const id = n.dataset.node;
      const multi = session.graphSel.size > 1 && session.graphSel.has(id);
      if (!multi) selectNode(id);
      else session.selected = id;
      const opIdx = idx(sel());
      items = [
        ['display:' + id, 'Ver salida', 'eye'],
        ['nodeInfo:' + id, 'Valores en vivo', 'info'],
        ['bypass:' + id, 'Omitir', 'loop'],
        ['lock:' + id, 'Congelar', 'pause'],
        ...(multi
          ? [
              ['alignNodes:x', 'Alinear nodos (X)', 'ruler'],
              ['alignNodes:y', 'Alinear nodos (Y)', 'ruler'],
            ]
          : []),
        ['presets', 'Presets del nodo', 'lib'],
        ['lab:' + opIdx, 'Tutorial interactivo', 'help'],
        ['doc:' + opIdx, 'Ver documentación', 'book'],
        ['copy', 'Duplicar', 'copy'],
        ['delete', 'Eliminar', 'trash'],
      ];
    } else if (edge)
      items = [['disconnect:' + edge.dataset.edge, 'Desconectar', 'cross']];
    else if (op)
      items = [
        ops[+op.dataset.op],
        ['doc:' + op.dataset.op, 'Consultar operador', 'book'],
      ];
    else if (key)
      items = [
        [
          'paramActions:' + key.dataset.key,
          'Acciones del parámetro',
          'settings',
        ],
        ['key:' + key.dataset.key, 'Insertar clave', 'plus'],
        ['mapParam:' + key.dataset.key, 'Mapear señal', 'mapping'],
      ];
    else if (keyframe)
      items = [
        [keyframe.dataset.act, 'Editar clave', 'pen'],
        [
          'borrarKey:' + keyframe.dataset.act.split(':').slice(1).join(':'),
          'Eliminar clave',
          'trash',
        ],
      ];
    else if (target.closest('#graph'))
      items = [
        ['quick', 'Añadir operador', 'plus'],
        ['autoLayout', 'Ordenar grafo', 'grid'],
        ['alignNodes:x', 'Alinear nodos (X)', 'ruler'],
        ['alignNodes:y', 'Alinear nodos (Y)', 'ruler'],
        ['graphSnap', 'Ajustar a grilla de nodos', 'grid'],
        ['gfit', 'Encuadrar', 'fit'],
        ['fullGraph', 'Ampliar grafo', 'nodes'],
        ['undo', 'Deshacer', 'undo'],
      ];
    else if (target.closest('main'))
      items = [
        ['fit', 'Encuadrar', 'fit'],
        ['grid', 'Grilla de píxeles', 'grid'],
        ['guide', 'Guías', 'guide'],
        ['rules', 'Reglas', 'ruler'],
        ['fullCanvas', 'Pantalla completa', 'fit'],
        ['export', 'Exportar', 'export'],
      ];
    else if (target.closest('footer,#timeline'))
      items = [
        ['play', 'Reproducir o pausar', 'play'],
        ['zero', 'Ir al inicio', 'prev'],
        ['loop', 'Repetir', 'loop'],
        ['timeline', 'Ver pistas', 'time'],
      ];
    else items = base.slice(0, 8);
    open(items, x, y);
  }
  window.__openContextMenu = openContextFor;
  window.addEventListener('resize', hide);
  return palette;
}
