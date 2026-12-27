import { rememberSize, panelMode } from '../components/workspace.js';
import { session } from '../session.js';
import { $, all } from './base.js';
import { position } from './canvas.js';
import { fitGraph } from './graph.js';
import { gesture } from '../editor/gestures.js';
import { clamp } from '../primitivas.js';

function resizePanel(k, v) {
  if (v > 42) rememberSize(k, v);
  let val = Math.max(k === 'b' ? 40 : 0, v) + 'px';
  document.documentElement.style.setProperty('--' + k, val);
  if (k === 'b') {
    session.bottomHeight = val;
    $('#app').style.setProperty('--b', val);
  } else {
    let el = $(k === 'l' ? 'nav' : 'aside');
    el.style.overflow = v ? 'visible' : 'hidden';
  }
  const btnAct = { l: 'left', r: 'right', b: 'timeline' }[k];
  if (btnAct) {
    const timelineOpen = !document
      .querySelector('#timeline')
      ?.classList.contains('hide');
    if (k !== 'b' || timelineOpen) {
      for (const selector of [
        `header [data-act="${btnAct}"]`,
        `footer [data-act="${btnAct}"]`,
        `#views [data-act="${btnAct}"]`,
      ]) {
        document
          .querySelector(selector)
          ?.setAttribute('aria-pressed', String(v > 42));
      }
    }
  }
  position();
  fitGraph();
}

function togglePanel(k) {
  if (k === 'l') {
    panelMode(!$('#app').classList.contains('shelf'));
    return;
  }
  const vw = globalThis.innerWidth ?? 1280;
  if ($('#app').dataset.layout === 'patch' && vw > 960) {
    const wide = $('#app').classList.toggle('patchWide');
    document
      .querySelector('header [data-act="right"]')
      ?.setAttribute('aria-pressed', String(!wide));
    position();
    fitGraph();
    return;
  }
  let el = $(k === 'r' ? 'aside' : '#lower');
  if (vw <= 760 && k !== 'b') {
    panelMode(false);
    const opening = !el.classList.contains('open');

    el.classList.toggle('open', opening);
    return;
  }
  let a = k === 'b' ? el.clientHeight : el.clientWidth;
  if (a > 42) {
    session.sizes[k] = a;
    resizePanel(k, k === 'b' ? 40 : 0);
  } else {
    resizePanel(k, session.sizes[k] || 240);
  }
}

function bindDividers() {
  all('.split,#verticalSplit').forEach((el) => {
    let k = el.dataset.size;
    el.setAttribute('role', 'separator');
    el.tabIndex = 0;
    el.setAttribute(
      'aria-label',
      { l: 'Operadores', r: 'Inspector', b: 'División horizontal' }[k],
    );
    el.setAttribute('aria-orientation', k === 'b' ? 'horizontal' : 'vertical');
    el.onkeydown = (e) => {
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      e.stopPropagation();
      const delta = ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -16 : 16;
      const next =
        k === 'b'
          ? el.parentNode.clientHeight - delta
          : el.parentNode.clientWidth + (k === 'l' ? delta : -delta);
      resizePanel(
        k,
        clamp(next, 120, k === 'b' ? innerHeight * 0.6 : innerWidth * 0.42),
      );
    };
    el.onpointerdown = (e) => {
      let panel =
        k === 'b' && $('#app').dataset.layout === 'patch'
          ? $('aside')
          : el.parentNode;
      let a = k === 'b' ? panel.clientHeight : el.parentNode.clientWidth;
      gesture(e, (x, y) =>
        resizePanel(
          k,
          clamp(
            a + (k === 'l' ? x : k === 'r' ? -x : -y),
            k === 'b' ? 40 : 165,
            k === 'b' ? innerHeight - 255 : innerWidth * 0.42,
          ),
        ),
      );
    };
    el.ondblclick = () => togglePanel(k);
  });
}

export { bindDividers, togglePanel };
