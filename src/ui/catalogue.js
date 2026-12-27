import { $, show, html, esc } from './base.js';
import { session } from '../session.js';
import { resources } from '../editor/resources.js';
import { order, sel } from '../engine/graph.js';
import { ic, btn } from '../components/controls.js';
import { symbols, families } from '../engine/fonts.js';
import { idx, def, registry, fam, colors } from '../grafos.js';

const norm = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

function catalog() {
  let rawQ = $('#query').value,
    q = norm(rawQ);
  show('#filter', session.tab !== 'Recursos');
  if (session.tab === 'Recursos') {
    resources();
    return;
  }
  if (session.tab === 'Pila') {
    html(
      '#catalog',
      '<div class="col pad">' +
        (order() || [])
          .filter((n) => norm(def(n).name).includes(q))
          .map(
            (n) =>
              `<div draggable="true" data-stack="${n.id}" class="row border" style="padding:4px"><button data-act="sel:${n.id}" class="grow cut ${n.id === session.selected ? 'on' : ''}">${ic(symbols[idx(n)])}${def(n).name}</button>${btn('bypass:' + n.id, 'eye', 'Omitir', n.bypass ? 'warn' : '')}</div>`,
          )
          .join('') +
        btn('quick', 'plus', 'Operador', 'border', 'Operador') +
        '</div>',
    );
    return;
  }
  html(
    '#catalog',
    families
      .map((s, j) => {
        let list = registry
          .map((d, i) => ({ ...d, i }))
          .filter(
            (d) =>
              d.family === fam[j] &&
              norm([d.name, d.type, s].join(' ')).includes(q),
          );
        return list.length
          ? `<div class="family" style="--c:${colors[j]}"><button class="cat" data-act="fold:${j}">${ic(session.collapsed.has(j) && !q ? 'right' : 'down')}${s}<small class="end">${list.length}</small></button>${session.collapsed.has(j) && !q ? '' : list.map((d) => `<button class="op ${idx(sel()) === d.i ? 'current' : ''}" draggable="true" data-op="${d.i}" data-act="add:${d.i}" title="Añadir ${esc(d.name)}">${ic(symbols[d.i])}${esc(d.name)}<span class="end">+</span></button>`).join('')}</div>`
          : '';
      })
      .join('') ||
      '<div class="empty">Sin resultados para «' +
        esc(rawQ) +
        '»' +
        btn('clearQuery', 'reset', 'Limpiar búsqueda', 'border') +
        '</div>',
  );
}

export { catalog };
