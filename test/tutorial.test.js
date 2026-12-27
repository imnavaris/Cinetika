import test from 'node:test';
import assert from 'node:assert/strict';
import { schemas, types, names } from '../src/grafos.js';
import { validProject } from '../src/proyecto.js';

function createDomStub() {
  const store = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
      clear: () => store.clear(),
    },
    configurable: true,
  });
  globalThis.location ??= { hash: '', search: '' };
  globalThis.devicePixelRatio ??= 1;
  globalThis.innerWidth = 1440;
  globalThis.innerHeight = 900;

  const makeCtx = (canvas) => ({
    canvas,
    imageSmoothingEnabled: true,
    imageSmoothingQuality: 'high',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    filter: 'none',
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    font: '16px Archivo',
    textAlign: 'center',
    textBaseline: 'middle',
    save() {},
    restore() {},
    scale() {},
    translate() {},
    rotate() {},
    setTransform() {},
    resetTransform() {},
    transform() {},
    clearRect() {},
    fillRect() {},
    strokeRect() {},
    rect() {},
    clip() {},
    drawImage() {},
    fillText() {},
    strokeText() {},
    measureText: (t) => ({ width: String(t).length * 8 }),
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    bezierCurveTo() {},
    quadraticCurveTo() {},
    stroke() {},
    arc() {},
    ellipse() {},
    fill() {},
    setLineDash() {},
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createPattern: () => ({}),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData() {},
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  });

  const rectOf = (left, top, width, height) => ({
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
  });

  const classListFor = (el) => {
    const set = new Set();
    return {
      add: (...c) => c.forEach((x) => set.add(x)),
      remove: (...c) => c.forEach((x) => set.delete(x)),
      toggle: (x, force) => {
        if (force === undefined) set.has(x) ? set.delete(x) : set.add(x);
        else force ? set.add(x) : set.delete(x);
      },
      contains: (x) => set.has(x),
      _set: set,
    };
  };

  const makeEl = (tag = 'div', rect = rectOf(0, 0, 100, 30)) => {
    const el = {
      tagName: tag.toUpperCase(),
      style: {
        setProperty(k, v) {
          this[k] = v;
        },
        removeProperty(k) {
          delete this[k];
        },
      },
      dataset: {},
      value: '',
      textContent: '',
      _innerHTML: '',
      options: [],
      clientWidth: rect.width,
      clientHeight: rect.height,
      width: rect.width,
      height: rect.height,
      offsetLeft: rect.left,
      offsetTop: rect.top,
      children: [],
      _rect: rect,
      setAttribute(k, v) {
        this[k] = String(v);
        if (k.startsWith('data-')) {
          const dk = k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
          this.dataset[dk] = String(v);
        }
      },
      getAttribute(k) {
        return this[k] ?? null;
      },
      addEventListener() {},
      removeEventListener() {},
      scrollIntoView() {},
      focus() {},
      select() {},
      blur() {},
      close() {
        this.open = false;
      },
      showModal() {
        this.open = true;
      },
      appendChild(child) {
        this.children.push(child);
        return child;
      },
      remove() {},
      closest() {
        return null;
      },
      querySelector(sel) {
        return querySelector(sel);
      },
      querySelectorAll(sel) {
        const one = querySelector(sel);
        return one ? [one] : [];
      },
      getContext() {
        return (this._c ??= makeCtx(this));
      },
      getBoundingClientRect() {
        if (this.style.left && this.style.top) {
          const l = parseFloat(this.style.left);
          const t = parseFloat(this.style.top);
          if (Number.isFinite(l) && Number.isFinite(t)) {
            return rectOf(l, t, this._rect.width, this._rect.height);
          }
        }
        return this._rect;
      },
    };
    el.classList = classListFor(el);
    Object.defineProperty(el, 'innerHTML', {
      get: () => el._innerHTML,
      set: (v) => {
        el._innerHTML = String(v);
      },
    });
    return el;
  };

  const elements = new Map([
    ['#app', makeEl('div', rectOf(0, 0, 1440, 900))],
    ['dialog', makeEl('dialog', rectOf(400, 200, 500, 400))],
    ['#modalTitle', makeEl('h2')],
    ['#content', makeEl('div')],
    ['header', makeEl('header', rectOf(0, 0, 1440, 48))],
    ['footer', makeEl('footer', rectOf(0, 875, 1440, 25))],
    ['nav', makeEl('nav', rectOf(44, 48, 240, 580))],
    ['aside', makeEl('aside', rectOf(1160, 48, 280, 827))],
    ['main', makeEl('main', rectOf(284, 48, 876, 580))],
    ['#rail', makeEl('div', rectOf(0, 48, 44, 827))],
    ['#sheet', makeEl('canvas', rectOf(460, 90, 500, 500))],
    ['#overlay', makeEl('canvas', rectOf(284, 48, 876, 580))],
    ['#graph', makeEl('div', rectOf(284, 628, 876, 247))],
    ['#world', makeEl('div', rectOf(284, 628, 876, 247))],
    ['#wires', makeEl('svg', rectOf(284, 628, 876, 247))],
    ['#nodes', makeEl('div', rectOf(284, 628, 876, 247))],
    ['#timeline', makeEl('div', rectOf(284, 628, 876, 247))],
    ['#lanes', makeEl('div', rectOf(284, 660, 876, 200))],
    ['#laneInner', makeEl('div', rectOf(284, 660, 876, 200))],
    ['#waveRow', makeEl('div')],
    ['#waveform', makeEl('canvas', rectOf(284, 660, 876, 66))],
    ['#clipName', makeEl('span')],
    ['#inspector', makeEl('div', rectOf(1170, 90, 260, 740))],
    ['#help', makeEl('div')],
    ['#catalog', makeEl('div')],
    ['#filter', makeEl('div')],
    ['#query', makeEl('input')],
    ['#history', makeEl('div')],
    ['#views', makeEl('div', rectOf(296, 60, 120, 32))],
    ['#tools', makeEl('div', rectOf(296, 200, 38, 180))],
    ['#guides', makeEl('div', rectOf(296, 585, 80, 32))],
    ['#zoom', makeEl('div', rectOf(1020, 585, 120, 32))],
    ['#leftTabs', makeEl('div')],
    ['#leftActions', makeEl('div')],
    ['#rightTabs', makeEl('div', rectOf(1160, 48, 280, 41))],
    ['#rightActions', makeEl('div')],
    ['#bottomTabs', makeEl('div', rectOf(284, 628, 876, 39))],
    ['#bottomActions', makeEl('div')],
    ['#tutorial', makeEl('div', rectOf(16, 684, 300, 180))],
    ['#tutorial h2', makeEl('h2')],
    ['#toast', makeEl('div')],
    ['#title', makeEl('input')],
    ['#save', makeEl('button')],
    ['#play', makeEl('button', rectOf(16, 876, 28, 24))],
    ['#scrub', makeEl('input')],
    ['#clock', makeEl('span')],
    ['#frame', makeEl('span')],
    ['#num', makeEl('span')],
    ['#dims', makeEl('span')],
    ['#perf', makeEl('button')],
    ['#connection', makeEl('span')],
    ['#coord', makeEl('span')],
    ['#zl', makeEl('button')],
    ['#gz', makeEl('button')],
    ['[data-act=save]', makeEl('button')],
    ['[data-act=play]', makeEl('button', rectOf(16, 876, 28, 24))],
    ['[data-act=loop]', makeEl('button')],
    ['#trackParam', makeEl('select')],
    ['#seek', makeEl('input')],
    ['#seekTime', makeEl('span')],
    ['#duration', makeEl('input')],
    ['#bpm', makeEl('input')],
    ['#moreTime', makeEl('button')],
    ['#lessTime', makeEl('button')],
    ['#openWave', makeEl('button')],
    ['#waveFile', makeEl('input')],
    ['#removeWave', makeEl('button')],
    ['#eraseKeys', makeEl('button')],
    ['#factor', makeEl('output')],
    ['#tools [data-act="tool:P"]', makeEl('button', rectOf(296, 234, 32, 32))],
    ['#tools [data-act="tool:F"]', makeEl('button', rectOf(296, 300, 32, 32))],
    ['#tools [data-act="tool:V"]', makeEl('button', rectOf(296, 200, 32, 32))],
    [
      '#rightTabs [data-act="rightTab:Datos"]',
      makeEl('button', rectOf(1250, 52, 60, 32)),
    ],
    ['#guides [data-act="guide"]', makeEl('button', rectOf(296, 585, 32, 32))],
    [
      '#timeline [data-act="addkey"]',
      makeEl('button', rectOf(600, 670, 96, 28)),
    ],
    [
      '#inspector [data-act="mapParam"]',
      makeEl('button', rectOf(1180, 420, 180, 28)),
    ],
    [
      '#inspector [data-act="mapFromSignal"]',
      makeEl('button', rectOf(1180, 420, 180, 28)),
    ],
    [
      '#inspector [data-act="extra:anillos"]',
      makeEl('button', rectOf(1180, 240, 180, 28)),
    ],
    [
      '#inspector [data-act="extra:paradas"]',
      makeEl('button', rectOf(1180, 240, 180, 28)),
    ],
    [
      '#inspector [data-act="clear"]',
      makeEl('button', rectOf(1180, 480, 180, 28)),
    ],
    [
      '#inspector [data-act="projection"]',
      makeEl('button', rectOf(1180, 480, 180, 28)),
    ],
    [
      '#inspector [data-act="more"]',
      makeEl('button', rectOf(1400, 96, 28, 28)),
    ],
  ]);

  const dynamicTargets = new Map();
  const rootEl = makeEl('html');
  const bodyEl = makeEl('body');

  const querySelector = (sel) => {
    if (elements.has(sel)) return elements.get(sel);
    if (dynamicTargets.has(sel)) return dynamicTargets.get(sel);
    if (sel.startsWith('#inspector [data-key="')) {
      const m = makeEl('input', rectOf(1180, 160, 180, 26));
      dynamicTargets.set(sel, m);
      return m;
    }
    if (
      sel.startsWith('#nodes .node') ||
      sel.startsWith('#inspector [data-act="ring:') ||
      sel.startsWith('#inspector [data-act^="ring:"]')
    ) {
      const m = makeEl('button', rectOf(520, 700, 40, 24));
      dynamicTargets.set(sel, m);
      return m;
    }
    return null;
  };

  globalThis.document = {
    documentElement: rootEl,
    body: bodyEl,
    activeElement: null,
    fonts: { load: async () => [], add() {}, delete() {} },
    getElementById: (id) => querySelector('#' + id),
    querySelector,
    querySelectorAll: (sel) => {
      if (sel === '.target') {
        const list = [];
        for (const el of [...elements.values(), ...dynamicTargets.values()]) {
          if (el.classList.contains('target')) list.push(el);
        }
        return list;
      }
      const one = querySelector(sel);
      return one ? [one] : [];
    },
    createElement: (tag) => makeEl(tag),
    createElementNS: () => makeEl('svg'),
    addEventListener() {},
  };

  globalThis.window = {
    innerWidth: 1440,
    innerHeight: 900,
    addEventListener() {},
    removeEventListener() {},
  };
  globalThis.getComputedStyle = () => ({
    getPropertyValue: () => '#60e4cc',
  });

  return { elements, dynamicTargets, rectOf, makeEl };
}

const domStub = createDomStub();

const {
  tutorials,
  tutorialVariants,
  labSteps,
  lab,
  showStep,
  stepInfo,
  checkTutorial,
  prevTutorialStep,
  closeTutorial,
} = await import('../src/editor/tutorial.js');
const { session } = await import('../src/session.js');

const ALLOWED_CANONICAL_SELECTORS = [
  '#inspector [data-key="',
  '#inspector .preset-bar',
  '#inspector [data-act="extra:anillos"]',
  '#inspector [data-act="extra:paradas"]',
  '#inspector [data-act="ring:',
  '#inspector [data-act^="ring:"]',
  '#inspector [data-act="mapParam"]',
  '#inspector [data-act="mapFromSignal"]',
  '#inspector [data-act="clear"]',
  '#inspector [data-act="projection"]',
  '#inspector [data-act="more"]',
  '#tools [data-act="tool:',
  '#play',
  '#rightTabs [data-act="rightTab:',
  '#bottomTabs [data-act="',
  '#timeline [data-act="addkey"]',
  '#nodes .node[data-node="',
  '#guides [data-act="guide"]',
  '#sheet',
];

function assertValidTargetSelector(selStr, opIdx, stepKey) {
  const parts = String(selStr)
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  assert(parts.length > 0, `${types[opIdx]}.${stepKey}: selector vacío`);
  for (const part of parts) {
    assert(
      ALLOWED_CANONICAL_SELECTORS.some((prefix) => part.startsWith(prefix)),
      `${types[opIdx]}.${stepKey}: selector no canónico "${part}"`,
    );
    const keyMatch = part.match(/^#inspector \[data-key="([^"]+)"\]$/);
    if (keyMatch) {
      const k = keyMatch[1];
      const allowedCharKeys =
        opIdx === 20 ? ['color', 'pinned', 'dx', 'dy'] : [];
      assert(
        k in schemas[opIdx] || allowedCharKeys.includes(k),
        `${types[opIdx]}.${stepKey}: clave "${k}" no existe en schemas[${opIdx}]`,
      );
    }
  }
}

test('tutorials cubre los 50 operadores con >= 2 variantes y >= 2 pasos válidos por variante', () => {
  assert.equal(tutorials.length, 50);
  assert.equal(labSteps.length, 50);
  const emojiRegex = /[\u{1F300}-\u{1FAFF}]/u;

  for (let i = 0; i < 50; i++) {
    const variants = tutorialVariants(i);
    assert(
      Array.isArray(variants) && variants.length >= 2,
      `Operador ${i} (${names[i]}) requiere >= 2 tutoriales`,
    );
    assert.equal(labSteps[i], tutorials[i][0]);

    for (const [vIdx, variant] of variants.entries()) {
      assert(
        typeof variant.title === 'string' && variant.title.trim().length > 3,
        `Operador ${i} variante ${vIdx} sin título`,
      );
      assert(
        Array.isArray(variant.steps) && variant.steps.length >= 2,
        `Operador ${i} variante ${vIdx} requiere >= 2 pasos`,
      );
      for (const step of variant.steps) {
        assert(
          typeof step.title === 'string' && step.title.trim().length > 0,
          `${types[i]} v${vIdx} paso sin title`,
        );
        assert(
          typeof step.label === 'string' && step.label.trim().length > 5,
          `${types[i]} v${vIdx} paso sin label`,
        );
        assert(
          !emojiRegex.test(step.title) && !emojiRegex.test(step.label),
          `${types[i]} v${vIdx} contiene emoji prohibido`,
        );
        assert.equal(typeof step.apply, 'function');
        assert.equal(typeof step.check, 'function');
        assert(
          typeof step.target === 'function' || typeof step.target === 'string',
          `${types[i]} v${vIdx}.${step.key} sin target`,
        );
      }
    }
  }
});

test('Todos los 100 tutoriales (50 × 2) se ejecutan paso a paso y resuelven targets válidos', () => {
  for (let i = 0; i < 50; i++) {
    const variants = tutorialVariants(i);
    for (let v = 0; v < variants.length; v++) {
      lab(i, v);
      assert.equal(session.tutorial.i, i);
      assert.equal(session.tutorial.variant, v);
      assert(
        validProject(session.project),
        `Proyecto inválido en tutorial ${i}:${v} (${types[i]})`,
      );
      for (const [nid, entry] of session.cache.entries()) {
        assert.equal(
          entry.error || null,
          null,
          `Error de evaluación en tutorial ${i}:${v} nodo ${nid}: ${entry.error}`,
        );
      }

      const expectedCount = variants[v].steps.length;
      for (let sIdx = 0; sIdx < expectedCount; sIdx++) {
        const info = stepInfo();
        assert(info, `${types[i]} v${v} paso ${sIdx} sin stepInfo`);
        const [lbl, passed, applyFn, stepObj] = info;
        assert.equal(lbl, variants[v].steps[sIdx].label);
        assert.equal(
          passed,
          false,
          `${types[i]} v${v} paso ${sIdx} (${stepObj.key}) ya estaba cumplido al iniciar`,
        );

        const targetSel =
          typeof stepObj.target === 'function'
            ? stepObj.target({
                i,
                variant: v,
                id: session.tutorial.id,
                params: session.project.graph.nodes.find(
                  (n) => n.id === session.tutorial.id,
                )?.params,
              })
            : stepObj.target;
        assertValidTargetSelector(targetSel, i, stepObj.key);

        applyFn();
        checkTutorial();
        assert.equal(
          session.tutorial.step,
          sIdx + 1,
          `${types[i]} v${v} paso ${sIdx} (${stepObj.key}) no avanzó tras apply`,
        );
      }
      assert.equal(session.tutorial.step, expectedCount);
      assert.equal(stepInfo(), undefined);
    }
  }
});

test('lab(29, 1) mantiene out_canvas como displayNodeId sin sobrescribirlo con expr_audio_midi', () => {
  lab(29, 1);
  const displayNode = session.project.graph.nodes.find(
    (n) => n.id === session.project.graph.displayNodeId,
  );
  assert.ok(displayNode, 'lab(29, 1) debe conservar un displayNodeId válido');
  assert.equal(displayNode.type, 'out_canvas');
  assert.notEqual(
    session.project.graph.displayNodeId,
    session.tutorial.id,
    'displayNodeId no debe quedar apuntando al nodo de señal expr_audio_midi',
  );
  const dstNode = session.project.graph.nodes.find(
    (n) => n.id === session.tutorial.out,
  );
  assert.equal(dstNode?.type, 'gen_text');
  assert.equal(dstNode?.params?.texto, 'AUDIO ');
});

test('showStep reposiciona #tutorial para evitar solapamiento con .target y despliega secciones colapsadas', () => {
  const tut = domStub.elements.get('#tutorial');
  const playBtn = domStub.elements.get('#play');
  // Situar el botón de reproducción justo sobre la esquina inferior izquierda por defecto
  playBtn._rect = domStub.rectOf(16, 700, 120, 40);

  // Abrir tutorial 25 (comp_feedback) y saltar al paso del botón play
  lab(25, 0);
  session.tutorial.step = 2;
  showStep();

  assert(playBtn.classList.contains('target'));
  const tutRect = tut.getBoundingClientRect();
  const tgtRect = playBtn.getBoundingClientRect();
  const overlapW = Math.max(
    0,
    Math.min(tutRect.right, tgtRect.right) -
      Math.max(tutRect.left, tgtRect.left),
  );
  const overlapH = Math.max(
    0,
    Math.min(tutRect.bottom, tgtRect.bottom) -
      Math.max(tutRect.top, tgtRect.top),
  );
  assert.equal(
    overlapW * overlapH,
    0,
    '#tutorial no debe solaparse con .target',
  );

  // Verificar despliegue de sección colapsada en tutorial de texto
  lab(0, 0);
  session.folded.add('Contenido');
  const foldedSec = domStub.makeEl('div');
  foldedSec.classList.add('section', 'folded');
  const secHead = domStub.makeEl('button');
  secHead.setAttribute('data-act', 'foldSec:Contenido');
  foldedSec.querySelector = (q) => (q === '.sec-head' ? secHead : null);
  const textoField =
    domStub.elements.get('#inspector [data-key="texto"]') ||
    domStub.makeEl('input', domStub.rectOf(1180, 160, 180, 26));
  textoField.closest = (q) => (q === '.section.folded' ? foldedSec : null);
  domStub.dynamicTargets.set('#inspector [data-key="texto"]', textoField);

  showStep();
  assert.equal(
    session.folded.has('Contenido'),
    false,
    'showStep debe desplegar la sección colapsada antes de resaltar',
  );
  assert(textoField.classList.contains('target'));
});

test('tutorial UI usa formato N/M, botón Anterior, sin Pausa/Omitir, y cambio limpio entre tutoriales', () => {
  lab(0, 0);
  const tut = domStub.elements.get('#tutorial');
  assert(tut.innerHTML.includes('>1/3<'), 'Debe mostrar contador 1/3');
  assert(
    tut.innerHTML.includes('data-tutorial-prev'),
    'Debe incluir botón Anterior',
  );
  assert(
    !tut.innerHTML.includes('tutorialPlay'),
    'No debe incluir botón de Pausa redundante',
  );
  assert(
    !tut.innerHTML.includes('>Omitir<'),
    'No debe incluir botón Omitir redundante',
  );

  // Avanzar paso 0 -> paso 1 y verificar contador 2/3 y retroceso con Anterior
  const initialText = session.project.graph.nodes.find(
    (n) => n.id === session.tutorial.id,
  ).params.texto;
  stepInfo()[2]();
  checkTutorial();
  assert.equal(session.tutorial.step, 1);
  assert(tut.innerHTML.includes('>2/3<'), 'Debe mostrar contador 2/3');

  prevTutorialStep();
  assert.equal(session.tutorial.step, 0);
  assert(tut.innerHTML.includes('>1/3<'), 'Anterior debe volver a 1/3');
  const revertedText = session.project.graph.nodes.find(
    (n) => n.id === session.tutorial.id,
  ).params.texto;
  assert.equal(
    revertedText,
    initialText,
    'Anterior debe restaurar el parámetro al estado previo al paso',
  );
  // Verificar que checkTutorial() no rebota hacia adelante tras pulsar Anterior
  checkTutorial();
  assert.equal(session.tutorial.step, 0);

  // Cambiar a otro tutorial debe limpiar el lienzo sin acumular nodos y dejar solo el nuevo seleccionado
  const prevNodeId = session.tutorial.id;
  const prevNodeCount = session.project.graph.nodes.length;
  lab(0, 1);
  assert.equal(session.tutorial.variant, 1);
  assert.equal(session.tutorial.step, 0);
  assert.notEqual(session.tutorial.id, prevNodeId);
  assert.equal(
    session.project.graph.nodes.length,
    prevNodeCount,
    'Cambiar entre tutoriales resetea el lienzo sin acumular nodos',
  );
  assert.equal(session.selected, session.tutorial.id);

  closeTutorial();
  assert.equal(session.tutorial, null);
});
