import { schemas, defaults, label, range } from '../grafos.js';
import { esc } from './base.js';
import { fonts } from '../engine/fonts.js';
import { images } from '../engine/generate.js';
import { sel, pistaDe } from '../engine/graph.js';
import { leerLink } from '../automatizacion.js';
import { resumenLink } from './mapping.js';
import { clamp } from '../primitivas.js';
import { opts, btn, ic } from '../components/controls.js';
import { session } from '../session.js';

function control(k, v, i, schema = schemas[i]?.[k]) {
  let attr = `data-key="${esc(k)}" aria-label="${label(k)}"`,
    field = '',
    l = label(k),
    marca = '',
    special =
      k === 'fuente' && i !== 29
        ? fonts
        : k === 'recursoId'
          ? ['Círculo', 'Rombo', ...images.keys()]
          : null;
  if (typeof v === 'boolean')
    field = `<input type="checkbox" ${attr} ${v ? 'checked' : ''}>`;
  else if (typeof v === 'number') {
    let [min, max, step, unit] = range(k, i),
      span = max - min,
      pct = span > 0 ? clamp((v - min) / span) * 100 : 0,
      attrs = `min="${min}" max="${max}" step="${step}" value="${v}" ${attr}`,
      n = sel(),
      tr = n && i >= 0 && pistaDe(n.id, k),
      link = n && i >= 0 && leerLink(n.links?.[k]),
      defVal = i >= 0 ? defaults(i)?.[k] : undefined,
      modified =
        i === -1
          ? Object.hasOwn(
              session.project.charOverrides[session.selection[0]] || {},
              k,
            )
          : defVal !== undefined &&
            JSON.stringify(v) !== JSON.stringify(defVal),
      actions = `<span class="field-actions"><button class="ico field-reset" data-act="paramReset:${esc(k)}" title="Restablecer ${esc(l)}" aria-label="Restablecer ${esc(l)}"${modified ? '' : ' hidden'}>↺</button>${
        i >= 0
          ? `<button class="ico field-key${tr ? ' on' : ''}" data-act="toggleKey:${esc(k)}" title="${tr ? 'Alternar cuadro clave en este tiempo' : 'Añadir cuadro clave'}" aria-label="Cuadro clave de ${esc(l)}" aria-pressed="${Boolean(tr)}">◆</button>`
          : ''
      }</span>`;
    marca = link
      ? ` <small class="param-mark${link.enabled ? '' : ' off'}" title="${esc(resumenLink(link))}">↯</small>`
      : '';
    field = `<input type="range" ${attrs} style="--fill:${pct}%"><input type="number" ${attrs}>${unit ? `<small>${unit}</small>` : ''}${actions}`;
  } else if (special || (typeof schema === 'string' && schema.includes('|')))
    field = `<select ${attr}>${opts(special || schema.split('|'), v)}</select>`;
  else if (/^#[a-f0-9]{6}$/i.test(v))
    field = `<div class="row" style="width:58%"><input type="color" ${attr} value="${v}" style="background:${esc(v)};color:transparent"><input class="grow" ${attr} value="${v.toUpperCase()}" maxlength="7"></div>`;
  else if (['texto', 'cuerpo'].includes(k) || Array.isArray(v)) {
    if (k === 'anillos' || k === 'paradas')
      return `<div class="col"><div class="row spread">${l}${btn('extra:' + k, 'plus', 'Añadir')}</div>${v.map((x, j) => `<div class="row">${k === 'anillos' ? btn('ring:' + j, 'rings', 'Anillo ' + (j + 1), 'border grow', 'Anillo ' + (j + 1) + ' · ' + x.radio + ' px') : `<input type="color" data-stop="${j}" value="${x}" style="background:${esc(x)};color:transparent">`}${btn('remove:' + k + ':' + j, 'trash', 'Eliminar')}</div>`).join('')}</div>`;
    return `<div class="col" style="gap:7px"><span class="lbl">${l}</span><textarea spellcheck="false" ${attr}>${esc(Array.isArray(v) ? JSON.stringify(v) : v)}</textarea></div>`;
  } else
    field = `<input ${attr} value="${esc(v)}" ${k === 'separador' ? 'placeholder="Espacio"' : ''}>`;
  return `<div class="field"><span class="${typeof v === 'number' ? 'scrub' : ''}" title="${esc(l)}">${esc(l)}${marca}</span>${field}</div>`;
}

const section = (title, body, key = title) => {
  let open = !session.folded.has(key);
  return `<div class="section${open ? '' : ' folded'}">${
    title
      ? `<button class="sec-head" data-act="foldSec:${esc(key)}" aria-expanded="${open}">${ic(open ? 'down' : 'right')}${title}</button>`
      : ''
  }<div class="sec-body">${body}</div></div>`;
};

export { section, control };
