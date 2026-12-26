import { esc } from '../ui/base.js';

const ic = (k, c = '') => {
  const id = /^\w+$/.test(k) ? k : 'shape';
  const stroke = ['dots', 'more'].includes(id) ? 3 : 1.8;
  return `<svg class="${esc(c)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="./assets/icons/studio.svg#${id}"></use></svg>`;
};
const btn = (a, i, label, cls = '', txt = '') =>
    `<button data-act="${a}" title="${esc(label)}" aria-label="${esc(label)}" class="${!txt && i ? 'ico ' : ''}${cls}">${i ? ic(i) : ''}${txt || (!i ? label : '')}</button>`,
  sep = '<i class="sep"></i>',
  opts = (list, v) =>
    list
      .map((x) => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`)
      .join('');

export { btn, ic, sep, opts };
