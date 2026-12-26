import { $, html, esc } from '../ui/base.js';
import { syncTrack } from './timeline.js';
import { session } from '../session.js';
import { btn } from './controls.js';
import { symbols } from '../engine/fonts.js';
import { names } from '../grafos.js';

const dialog = $('dialog');

function modal(title, body, w = 480) {
  dialog.classList.remove('encyclopedia');
  syncTrack(0, false);
  session.dialogDelete = null;
  session.modalOk = session.modalCancel = null;
  $('#modalTitle').textContent = title;
  html('#content', body);
  dialog.style.width = `min(94vw,${w}px)`;
  if (!dialog.open) dialog.showModal();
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

function searchList(title, items, action) {
  modal(
    title,
    '<input id="filterList" placeholder="Buscar…" aria-label="Buscar"><div class="list" id="list"></div>',
  );
  let input = $('#filterList'),
    filter = () =>
      html(
        '#list',
        items
          .map((s, i) =>
            s.toLowerCase().includes(input.value.toLowerCase())
              ? btn(action + ':' + i, symbols[i], s, '', s)
              : '',
          )
          .join(''),
      );
  input.oninput = filter;
  input.onkeydown = (e) => {
    if (e.key === 'Enter') $('#list button')?.click();
  };
  filter();
  input.focus();
}

function quick() {
  searchList('Añadir operador', names, 'add');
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
