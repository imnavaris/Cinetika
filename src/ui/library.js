import { session } from '../session.js';
import { store } from '../editor/storage.js';
import { sel } from '../engine/graph.js';
import { modal, confirmar, close, askText } from '../components/dialog.js';
import { def, idx, defaults } from '../grafos.js';
import { libraryTabs } from './gallery.js';
import { btn } from '../components/controls.js';
import { all, html, $, esc, msg, copy, validProject, uid } from './base.js';
import { push, changed } from '../editor/persistence.js';
import { inspect } from './inspector.js';
import { load } from '../editor/project.js';
import { download } from '../media/files.js';
import { pref } from '../editor/preferences.js';

async function library(preset = false) {
  session.records = (await store(+preset))
    .filter((p) => !preset || p.nodeType === sel()?.type)
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  modal(
    preset ? 'Presets · ' + (def(sel())?.name ?? 'Nodo') : 'Biblioteca',
    (preset ? '' : libraryTabs(false)) +
      `<div class="row"><input class="grow" id="libq" placeholder="Buscar por nombre o etiqueta" aria-label="Buscar">${preset ? btn('newPreset', 'plus', 'Guardar preset', 'primary', 'Guardar preset') : btn('new', 'plus', 'Nueva composición', 'border', 'Nueva') + btn('import', '', 'Importar JSON', 'border') + btn('saveNow', '', 'Guardar', 'primary')}</div><div class="${preset ? 'col' : 'grid'}" id="records"></div>`,
    preset ? 510 : 900,
  );
  let libSel = new Set(),
    suppressClick = false;
  const reflect = () =>
    all('#records .tile[data-rec]').forEach((el) =>
      el.classList.toggle('sel', libSel.has(el.dataset.rec)),
    );
  const norm = (s) =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  let list = () => {
    const q = norm($('#libq')?.value || '');
    html(
      '#records',
      session.records
        .map((r, j) => {
          let name = preset ? r.name : r.title,
            s = ':' + j + ':' + +preset;
          return norm([name, ...(r.tags || [])].join(' ')).includes(q)
            ? `<div class="tile col" data-rec="${esc(r.id)}">${preset ? '' : `<img alt="${esc(name)}" src="${esc(r.thumbnailDataUrl || '')}" data-act="open${s}">`}<button class="cut" data-act="open${s}">${esc(name)}</button><div class="row spread">${btn('rename' + s, 'pen', 'Renombrar') + btn('duplicate' + s, 'copy', 'Duplicar') + (preset ? btn('overwrite' + s, 'save', 'Sobrescribir') : btn('download' + s, 'export', 'Exportar JSON') + btn('slot' + s, 'screen', 'Asignar escena rápida')) + btn('delRecord' + s, 'trash', 'Eliminar')}</div></div>`
            : '';
        })
        .join('') || '<p>No hay elementos guardados con estos criterios.</p>',
    );
    reflect();
    let box = $('#records');
    if (!box) return;
    box.onpointerdown = (e) => {
      if (e.button !== 0 || e.target.closest('button, input, textarea')) return;
      e.preventDefault();
      let x0 = e.clientX,
        y0 = e.clientY,
        moved = false,
        base = e.shiftKey ? new Set(libSel) : new Set(),
        marq = document.createElement('div');
      marq.className = 'marquee';
      document.body.appendChild(marq);
      let move = (ev) => {
        let dx = ev.clientX - x0,
          dy = ev.clientY - y0;
        if (!moved && Math.hypot(dx, dy) < 4) return;
        moved = true;
        suppressClick = true;
        let x = Math.min(x0, ev.clientX),
          y = Math.min(y0, ev.clientY),
          w = Math.abs(dx),
          h = Math.abs(dy);
        Object.assign(marq.style, {
          left: x + 'px',
          top: y + 'px',
          width: w + 'px',
          height: h + 'px',
        });
        let next = new Set(base);
        for (let el of all('#records .tile[data-rec]')) {
          let r = el.getBoundingClientRect();
          if (r.left < x + w && r.right > x && r.top < y + h && r.bottom > y)
            next.add(el.dataset.rec);
        }
        libSel = next;
        reflect();
      };
      let up = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        marq.remove();
        if (!moved && !e.shiftKey) {
          libSel.clear();
          reflect();
        }
        if (moved) setTimeout(() => (suppressClick = false), 0);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    };
  };
  $('#libq').oninput = list;
  list();
  $('#records').addEventListener(
    'click',
    (e) => {
      if (!suppressClick) return;
      e.stopPropagation();
      e.preventDefault();
      suppressClick = false;
    },
    true,
  );
  session.dialogDelete = async () => {
    let ids = [...libSel];
    if (!ids.length) return msg('Seleccioná elementos para eliminar');
    if (
      !(await confirmar(
        'Eliminar',
        `¿Eliminar ${ids.length} elemento${ids.length > 1 ? 's' : ''}?`,
      ))
    )
      return;
    for (let id of ids) await store(+preset, 'delete', id);
    libSel.clear();
    await library(preset);
  };
}

async function recordAct(action, j, preset) {
  let p = copy(session.records[j]),
    k = preset ? 'name' : 'title';
  if (action === 'open') {
    close();
    if (preset) {
      push();
      const target = sel();
      if (target)
        target.params = { ...defaults(idx(target)), ...copy(p.params) };
      inspect();
      changed();
    } else {
      delete p.thumbnailDataUrl;
      if (!validProject(p)) return msg('Composición inválida');
      load(p);
    }
    return;
  }
  if (action === 'delRecord') {
    if (await confirmar('Eliminar', '¿Eliminar «' + p[k] + '»?'))
      await store(preset, 'delete', p.id);
  } else if (action === 'download')
    download(JSON.stringify(p), 'json', p.title);
  else if (action === 'slot') {
    let raw = await askText('Ranura rápida', 'Número de ranura (1–9)', '1');
    if (raw === null) return library(!!preset);
    let n = +raw;
    if (n >= 1 && n <= 9) {
      pref('slot' + n, p.id);
      msg('Ranura ' + n + ' asignada');
    }
  } else {
    if (action === 'rename') {
      let s = await askText('Renombrar', preset ? 'Nombre' : 'Título', p[k]);
      if (!s) return library(!!preset);
      p[k] = s;
      if (!preset) {
        let tags = await askText(
          'Etiquetas',
          'Etiquetas separadas por comas',
          p.tags?.join(', ') || '',
        );
        if (tags === null) return library(!!preset);
        p.tags = tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);
      }
      if (p.id === session.project.id) {
        push('rename');
        session.project.title = s;
        session.project.tags = p.tags;
        $('#title').value = s;
        changed();
      }
    }
    if (action === 'duplicate') {
      p.id = uid();
      p[k] += ' · Copia';
    }
    if (action === 'overwrite') {
      if (
        !(await confirmar(
          'Sobrescribir preset',
          '¿Sobrescribir «' + p[k] + '» con los parámetros actuales?',
        ))
      )
        return library(!!preset);
      p.params = copy(sel().params);
    }
    await store(preset, 'put', p);
  }
  library(!!preset);
}

export { recordAct, library };
