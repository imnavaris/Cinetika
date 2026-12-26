import { validProject as validProjectBase } from '../proyecto.js';
import { idx } from '../grafos.js';
import { session } from '../session.js';

const validProject = (p) => validProjectBase(p, idx);

const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  html = (s, v) => ($(s).innerHTML = v),
  esc = (s) =>
    String(s ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;'),
  copy = structuredClone,
  { sin, cos, PI, hypot, atan2, abs, floor, round } = Math,
  now = () => performance.now(),
  stage = location.hash === '#stage' || location.search.includes('stage=1'),
  canvas = (w, h) =>
    Object.assign(document.createElement('canvas'), { width: w, height: h }),
  ctx = (c) => c.getContext('2d'),
  show = (s, v) => $(s).classList.toggle('hide', !v),
  uid = () => `n${Date.now()}_${++session.serial}`;

function msg(s) {
  $('#toast').hidden = false;
  $('#toast').textContent = s;
  clearTimeout(session.timer);
  session.timer = setTimeout(() => ($('#toast').hidden = true), 2600);
}

const setText = (s, v) => {
  let el = $(s);
  if (el && el.textContent !== v) el.textContent = v;
};

export {
  esc,
  ctx,
  canvas,
  hypot,
  PI,
  cos,
  sin,
  round,
  uid,
  copy,
  floor,
  abs,
  atan2,
  now,
  msg,
  stage,
  $,
  html,
  setText,
  all,
  show,
  validProject,
};
