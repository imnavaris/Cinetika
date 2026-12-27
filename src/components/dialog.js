import { $, html, esc } from '../ui/base.js';
import { syncTrack } from './timeline.js';
import { session } from '../session.js';
import { btn, ic } from './controls.js';
import { symbols } from '../engine/fonts.js';
import { names, registry, fits, inputsOf, outputsOf, def } from '../grafos.js';
import { make, node, connect } from '../engine/graph.js';
import { push, changed } from '../editor/persistence.js';
import { selectNode } from '../editor/selection.js';
import { add } from '../editor/operators.js';
import { sound } from '../media/audio.js';

const dialog = $('dialog');

function modal(title, body, w = null, cls = '') {
  dialog.className = cls ? String(cls) : '';
  syncTrack(0, false);
  session.dialogDelete = null;
  session.modalOk = session.modalCancel = null;
  $('#modalTitle').textContent = title;
  html('#content', body);
  dialog.style.width =
    w && !dialog.classList.contains('encyclopedia') ? `min(94vw,${w}px)` : '';
  if (!dialog.open) dialog.showModal();
  else
    $(
      '#content button, #content input, #content select, #content textarea',
    )?.focus();
  dialog.scrollTop = 0;
}

function close() {
  session.galleryToken++;
  session.dialogDelete = null;
  session.modalOk = session.modalCancel = null;
  let cb = dialog.onclose;
  dialog.onclose = null;
  if (dialog.open) dialog.close();
  cb?.();
}

function ask({
  title,
  label = '',
  value = '',
  ok = 'Aceptar',
  cancel = 'Cancelar',
  html: body = '',
}) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (v) => {
      if (settled) return;
      settled = true;
      session.modalOk = session.modalCancel = null;
      dialog.onclose = null;
      if (dialog.open) dialog.close();
      resolve(v);
    };
    let field =
      body ||
      `<label class="field"><span>${esc(label)}</span><input id="modalInput" value="${esc(value)}" autocomplete="off" spellcheck="false"></label>`;
    modal(
      title,
      field +
        `<div class="row end">${btn('modalCancel', '', cancel, 'border')}${btn('modalOk', '', ok, 'primary')}</div>`,
      400,
    );
    let input = $('#modalInput');
    dialog.onclose = () => {
      if (settled || dialog.open) return;
      settled = true;
      session.modalOk = session.modalCancel = null;
      resolve(null);
    };
    session.modalOk = () => done(input ? input.value : true);
    session.modalCancel = () => done(null);
    $('#content [data-act="modalOk"]').onclick = session.modalOk;
    $('#content [data-act="modalCancel"]').onclick = session.modalCancel;
    if (input) {
      input.focus();
      input.select?.();
    }
  });
}

const askText = (title, label, value = '', ok = 'Aceptar') =>
  ask({ title, label, value, ok });

const confirmar = (title, message, ok = 'Aceptar') =>
  ask({ title, html: `<p>${esc(message)}</p>`, ok }).then((v) => v !== null);

const clean = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const snapCoord = (v) => {
  if (!session.graphSnap) return Math.round(v);
  const step = Math.max(4, session.graphGridSize || 20);
  return Math.round(v / step) * step;
};

function quick(wx = null, wy = null, pendingWire = null) {
  const pw = pendingWire
    ? {
        nodeId: pendingWire.nodeId,
        isOutput:
          pendingWire.isOutput !== undefined
            ? Boolean(pendingWire.isOutput)
            : pendingWire.portKind === 'out',
        portIndex: pendingWire.portIndex ?? pendingWire.portIdx ?? 0,
        kind: pendingWire.kind ?? pendingWire.type,
        x: pendingWire.x ?? wx,
        y: pendingWire.y ?? wy,
        onPick: pendingWire.onPick,
      }
    : null;
  const allowed = names.map((_, i) => {
    if (!pw) return true;
    const d = registry[i];
    if (!d) return false;
    return pw.isOutput
      ? [...d.inputs].some((t) => fits(pw.kind, t))
      : [...d.outputs].some((t) => fits(t, pw.kind));
  });
  modal(
    pw ? 'Conectar operador' : 'Añadir operador',
    '<input id="filterList" placeholder="Buscar…" aria-label="Buscar"><div class="list" id="list"></div>',
  );
  const input = $('#filterList');
  const pick = (i) => {
    close();
    if (pw?.onPick) {
      pw.onPick(i);
      return;
    }
    if (pw) {
      const other = node(pw.nodeId);
      const px = Number.isFinite(pw.x) ? snapCoord(pw.x) : 0;
      const py = Number.isFinite(pw.y) ? snapCoord(pw.y) : 0;
      push();
      const n = make(i);
      n.x = px;
      n.y = py;
      if (i === 33) {
        n.params.ancho = session.project.canvas.width;
        n.params.alto = session.project.canvas.height;
        n.params.formato = session.project.canvas.preset;
      }
      if (other) {
        if (pw.isOutput) {
          const inIdx = [...inputsOf(n)].findIndex((t) => fits(pw.kind, t));
          if (inIdx >= 0)
            connect(
              other,
              n,
              inIdx,
              pw.portIndex,
              false,
              session.multiEntradas,
            );
        } else {
          const outIdx = [...outputsOf(n)].findIndex((t) => fits(t, pw.kind));
          if (outIdx >= 0)
            connect(
              n,
              other,
              pw.portIndex,
              outIdx,
              false,
              session.multiEntradas,
            );
        }
      }
      if (
        !session.project.graph.displayNodeId &&
        [...def(n).outputs].some((t) => t === 'G' || t === 'I')
      )
        session.project.graph.displayNodeId = n.id;
      selectNode(n.id);
      changed();
      sound('node_add');
      return;
    }
    if (Number.isFinite(wx) && Number.isFinite(wy))
      add(i, snapCoord(wx), snapCoord(wy));
    else add(i);
  };
  const filter = () => {
    const q = clean(input.value);
    const items = names
      .map((s, i) => {
        if (!allowed[i]) return '';
        if (!clean(s + ' ' + (registry[i]?.type || '')).includes(q)) return '';
        return `<button data-quick-op="${i}" title="${esc(s)}" aria-label="${esc(s)}">${ic(symbols[i])}${esc(s)}</button>`;
      })
      .filter(Boolean);
    html(
      '#list',
      items.join('') || '<div class="empty">Sin operadores compatibles.</div>',
    );
    for (const el of document.querySelectorAll('#list [data-quick-op]')) {
      el.onclick = () => pick(+el.dataset.quickOp);
    }
  };
  input.oninput = filter;
  input.onkeydown = (e) => {
    if (e.key === 'Enter') $('#list [data-quick-op]')?.click();
  };
  filter();
  input.focus();
}

function bindDialog() {
  dialog.onclick = (e) => {
    if (e.target === dialog) {
      let r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        close();
    }
  };
}

export { modal, close, dialog, confirmar, askText, bindDialog, quick };
