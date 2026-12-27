import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const OBSCURA_BIN =
  process.env.OBSCURA_BIN || '/home/navaris/.local/bin/obscura';
const capturesDir =
  process.env.QA_CAPTURES_DIR || path.join(os.tmpdir(), 'cinetika-captures');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close((err) => (err ? reject(err) : resolve(port)));
    });
  });
}

async function waitForHttp(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch {}
    await sleep(100);
  }
  throw new Error(`Timeout esperando ${url}`);
}

async function waitForCdpVersion(cdpBaseUrl, timeoutMs = 15000) {
  const res = await waitForHttp(`${cdpBaseUrl}/json/version`, timeoutMs);
  const data = await res.json();
  if (!data?.webSocketDebuggerUrl) {
    throw new Error('Respuesta /json/version sin webSocketDebuggerUrl');
  }
  return data.webSocketDebuggerUrl;
}

function killChild(child) {
  if (!child || child.killed || child.exitCode !== null) return;
  try {
    child.kill('SIGTERM');
  } catch {}
  setTimeout(() => {
    if (child.exitCode === null) {
      try {
        child.kill('SIGKILL');
      } catch {}
    }
  }, 500).unref();
}

function createCdpClient(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let nextId = 1;
  const pending = new Map();
  const runtimeErrors = [];
  const consoleErrors = [];

  const ready = new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener(
      'error',
      (e) => reject(e.error || new Error('WS error')),
      { once: true },
    );
  });

  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id !== undefined) {
      const entry = pending.get(msg.id);
      if (!entry) return;
      pending.delete(msg.id);
      if (msg.error) {
        entry.reject(
          new Error(`CDP ${entry.method}: ${JSON.stringify(msg.error)}`),
        );
      } else {
        entry.resolve(msg.result);
      }
      return;
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      const details = msg.params?.exceptionDetails;
      const text =
        details?.exception?.description ||
        details?.text ||
        JSON.stringify(msg.params);
      runtimeErrors.push(text);
    } else if (
      msg.method === 'Runtime.consoleAPICalled' &&
      msg.params?.type === 'error'
    ) {
      const args = (msg.params.args || [])
        .map((a) => a.value ?? a.description ?? a.type)
        .join(' ');
      consoleErrors.push(args);
    }
  });

  function send(method, params = {}, sessionId = undefined) {
    return new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject, method });
      const payload = sessionId
        ? { id, method, params, sessionId }
        : { id, method, params };
      ws.send(JSON.stringify(payload));
    });
  }

  return {
    ws,
    ready,
    send,
    runtimeErrors,
    consoleErrors,
    close() {
      for (const { reject } of pending.values()) {
        reject(new Error('CDP cerrado'));
      }
      pending.clear();
      try {
        ws.close();
      } catch {}
    },
  };
}

async function runQa() {
  await mkdir(capturesDir, { recursive: true });

  const cdpUrlEnv = process.env.CDP_URL || '';
  const appUrlEnv = process.env.APP_URL || '';

  let srvChild = null;
  let obscuraChild = null;
  let client = null;

  try {
    let appUrl = appUrlEnv;
    if (!appUrl) {
      const httpPort = await getFreePort();
      appUrl = `http://127.0.0.1:${httpPort}/`;
      srvChild = spawn('python3', ['servidor.py', String(httpPort)], {
        stdio: ['ignore', 'ignore', 'pipe'],
      });
      await waitForHttp(appUrl, 10000);
    }

    let wsUrl = cdpUrlEnv;
    if (!wsUrl) {
      const cdpPort = await getFreePort();
      obscuraChild = spawn(
        OBSCURA_BIN,
        [
          'serve',
          '-p',
          String(cdpPort),
          '--allow-private-network',
          '--font-dir',
          './fonts',
        ],
        { stdio: ['ignore', 'ignore', 'pipe'] },
      );
      wsUrl = await waitForCdpVersion(`http://127.0.0.1:${cdpPort}`, 15000);
    } else if (wsUrl.startsWith('http://') || wsUrl.startsWith('https://')) {
      wsUrl = await waitForCdpVersion(wsUrl.replace(/\/$/, ''), 15000);
    }

    client = createCdpClient(wsUrl);
    await client.ready;

    // Handshake real de obscura serve
    const { targetId } = await client.send('Target.createTarget', {
      url: 'about:blank',
    });
    const { sessionId } = await client.send('Target.attachToTarget', {
      targetId,
      flatten: true,
    });

    const cdp = (method, params = {}) => client.send(method, params, sessionId);

    const evalJs = async (expression) => {
      const res = await cdp('Runtime.evaluate', {
        expression: `(async () => { ${expression} })()`,
        awaitPromise: true,
        returnByValue: true,
      });
      if (res.exceptionDetails) {
        throw new Error(
          res.exceptionDetails.exception?.description ||
            res.exceptionDetails.text ||
            'Runtime.evaluate exception',
        );
      }
      return res.result?.value;
    };

    const waitFor = async (predicateExpr, timeoutMs = 15000, label = '') => {
      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        const ok = await evalJs(`return Boolean(${predicateExpr});`);
        if (ok) return;
        await sleep(80);
      }
      throw new Error(`Timeout esperando condición: ${label || predicateExpr}`);
    };

    const waitForBoot = async () => {
      for (let attempt = 0; attempt < 3; attempt++) {
        if (attempt > 0) {
          await cdp('Page.navigate', { url: 'about:blank' });
          await cdp('Page.navigate', { url: appUrl });
        }
        await sleep(2000);
        const deadline = Date.now() + 8000;
        while (Date.now() < deadline) {
          const ready = await evalJs(`
            return Boolean(
              document.querySelectorAll('.node').length > 0 &&
              document.querySelector('#dims')?.textContent?.trim().length > 0 &&
              document.querySelector('#num')?.textContent?.trim().length > 0 &&
              window.__ETN_DIAG__ &&
              Array.isArray(window.__qaErrors)
            );
          `);
          if (ready) {
            await evalJs('await document.fonts.ready;');
            return;
          }
          await sleep(100);
        }
      }
      throw new Error('Timeout esperando arranque completo de Cinetika');
    };

    const reloadPage = async () => {
      await evalJs('window.__qaPreReload = true;');
      await cdp('Page.reload', {});
      for (let i = 0; i < 60; i++) {
        await sleep(150);
        const ok = await evalJs(`
          return Boolean(
            !window.__qaPreReload &&
            document.querySelectorAll('.node').length > 0 &&
            window.__ETN_DIAG__ &&
            Array.isArray(window.__qaErrors)
          );
        `);
        if (ok) {
          await evalJs('await document.fonts.ready;');
          return;
        }
      }
      await cdp('Page.navigate', { url: 'about:blank' });
      await cdp('Page.navigate', { url: appUrl });
      await waitForBoot();
    };

    const setViewport = async (width, height, mobile = false) => {
      await cdp('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 1,
        mobile,
      });
      await evalJs(
        'await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));',
      );
      await sleep(80);
    };

    const screenshot = async (filename) => {
      await evalJs(
        'await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));',
      );
      const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
      const outPath = path.join(capturesDir, filename);
      await writeFile(outPath, Buffer.from(data, 'base64'));
      return outPath;
    };

    const clickCenter = async (selector) => {
      const pt = await evalJs(`
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
      `);
      assert.ok(
        pt && pt.w > 0 && pt.h > 0,
        `Elemento no visible para clic: ${selector}`,
      );
      await cdp('Input.dispatchMouseEvent', {
        type: 'mouseMoved',
        x: pt.x,
        y: pt.y,
      });
      await cdp('Input.dispatchMouseEvent', {
        type: 'mousePressed',
        x: pt.x,
        y: pt.y,
        button: 'left',
        clickCount: 1,
      });
      await cdp('Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        x: pt.x,
        y: pt.y,
        button: 'left',
        clickCount: 1,
      });
      await sleep(80);
    };

    await cdp('Page.enable');
    await cdp('Runtime.enable');
    await cdp('Page.addScriptToEvaluateOnNewDocument', {
      source: `
        window.__qaErrors = [];
        window.addEventListener('error', (e) => {
          window.__qaErrors.push(e.message || String(e.error || 'Error'));
        });
        window.addEventListener('unhandledrejection', (e) => {
          window.__qaErrors.push(e.reason?.message || String(e.reason || 'UnhandledRejection'));
        });
      `,
    });

    const logStep = (msg) => {
      if (process.env.QA_VERBOSE) console.error('[qa]', msg);
    };
    await setViewport(1600, 900, false);
    await cdp('Page.navigate', { url: appUrl });
    await waitForBoot();
    logStep('booted');
    await sleep(150);

    // 1. Arranque y reproducción
    const bootState = await evalJs(`
      return {
        dims: document.querySelector('#dims')?.textContent.trim(),
        num: document.querySelector('#num')?.textContent.trim(),
        frame: document.querySelector('#frame')?.textContent.trim(),
        nodes: document.querySelectorAll('.node').length,
        errors: window.__qaErrors.slice(),
      };
    `);
    assert.ok(bootState.dims.includes('×'), 'dims vacío');
    assert.ok(bootState.num.includes('glifos'), 'num vacío');
    assert.ok(bootState.nodes > 0, 'sin nodos en el grafo');
    assert.deepEqual(bootState.errors, [], 'errores JS en el arranque');

    const screenshots = [];
    screenshots.push(await screenshot('monitor.png'));

    await clickCenter('#play');
    await waitFor(
      `document.querySelector('#frame')?.textContent.trim() !== 'F 0000'`,
      6000,
      'avance de cuadros en reproducción',
    );
    await clickCenter('#play');

    // Captura línea de tiempo
    await clickCenter('footer [data-act="timeline"]');
    await waitFor(
      `document.querySelector('#lanes') !== null`,
      5000,
      'apertura de línea de tiempo',
    );
    await clickCenter('#timeline [data-act="addkey"]');
    await evalJs(`
      const sel = document.querySelector('[data-curve="0"]');
      if (sel) {
        sel.value = 'Bézier';
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    `);
    await waitFor(
      `document.querySelector('.bezier svg') !== null`,
      5000,
      'curva Bézier en línea de tiempo',
    );
    screenshots.push(await screenshot('timeline.png'));
    await clickCenter('#bottomTabs [data-act="graph"]');

    // 2. Matriz de diseño, espaciado y cumplimiento visual
    const checkLayoutAndDesign = async (tag) => {
      const report = await evalJs(`
        const isVisible = (el) => {
          if (!el) return false;
          const st = getComputedStyle(el);
          if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return false;
          const r = el.getBoundingClientRect();
          return r.width > 0.5 && r.height > 0.5;
        };
        const overflow = [];
        for (const [name, el] of [
          ['documentElement', document.documentElement],
          ['header', document.querySelector('header')],
          ['footer', document.querySelector('footer')],
        ]) {
          if (el && isVisible(el)) {
            if (el.scrollWidth > el.clientWidth + 1) {
              overflow.push({ name, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth });
            }
          }
        }
        document.querySelectorAll('.tablist-wrap').forEach((el, idx) => {
          if (!isVisible(el)) return;
          if (el.scrollWidth > el.clientWidth + 1) {
            overflow.push({
              name: 'tablist-wrap:' + (el.querySelector('[id]')?.id || idx),
              scrollWidth: el.scrollWidth,
              clientWidth: el.clientWidth,
            });
          }
        });
        const tutEl = document.querySelector('#tutorial');
        if (tutEl && isVisible(tutEl)) {
          if (tutEl.scrollWidth > tutEl.clientWidth + 1) {
            overflow.push({
              name: 'tutorial',
              scrollWidth: tutEl.scrollWidth,
              clientWidth: tutEl.clientWidth,
            });
          }
          const tutRect = tutEl.getBoundingClientRect();
          for (const btn of tutEl.querySelectorAll('button')) {
            if (!isVisible(btn)) continue;
            const r = btn.getBoundingClientRect();
            if (r.right > tutRect.right + 1 || r.left < tutRect.left - 1) {
              overflow.push({
                name: 'tutorial-button',
                text: btn.textContent?.trim() || btn.getAttribute('aria-label') || '',
                left: r.left,
                right: r.right,
                tutLeft: tutRect.left,
                tutRight: tutRect.right,
              });
            }
          }
        }
        const ids = ['#views', '#history', '#tools', '#guides', '#zoom', '#sheet'];
        const rects = [];
        for (const sel of ids) {
          const el = document.querySelector(sel);
          if (isVisible(el)) {
            const r = el.getBoundingClientRect();
            rects.push({ sel, left: r.left, top: r.top, right: r.right, bottom: r.bottom });
          }
        }
        const overlaps = [];
        for (let i = 0; i < rects.length; i++) {
          for (let j = i + 1; j < rects.length; j++) {
            const a = rects[i], b = rects[j];
            const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (ox > 1 && oy > 1) {
              overlaps.push({ a: a.sel, b: b.sel, ox, oy });
            }
          }
        }
        const radiusViolations = [];
        for (const sel of ['.node', 'button', 'dialog', '#tutorial']) {
          for (const el of document.querySelectorAll(sel)) {
            if (!isVisible(el)) continue;
            const br = getComputedStyle(el).borderRadius;
            if (br && br !== '0px') {
              radiusViolations.push({ sel, br });
              break;
            }
          }
        }
        const monoViolations = [];
        for (const sel of ['body', 'button', 'input', 'select', '.node', '#tutorial', 'dialog']) {
          for (const el of document.querySelectorAll(sel)) {
            if (!isVisible(el)) continue;
            const ff = getComputedStyle(el).fontFamily || '';
            if (/monospace/i.test(ff)) {
              monoViolations.push({ sel, ff });
              break;
            }
          }
        }
        const enc = document.querySelector('dialog.encyclopedia[open]');
        let encyclopediaIssue = null;
        if (enc) {
          const appEl = document.querySelector('#app');
          const appVis = appEl ? getComputedStyle(appEl).visibility : '';
          if (appVis !== 'hidden') {
            encyclopediaIssue = { reason: 'app_not_hidden', visibility: appVis };
          } else {
            for (const sel of ['#refq', '#refList']) {
              const el = document.querySelector(sel);
              if (!el) {
                encyclopediaIssue = { reason: 'missing_el', sel };
                break;
              }
              const r = el.getBoundingClientRect();
              const cx = Math.min(
                window.innerWidth - 2,
                Math.max(1, r.left + r.width / 2),
              );
              const cy = Math.min(
                window.innerHeight - 2,
                Math.max(
                  1,
                  Math.min(
                    r.bottom - 2,
                    r.top + Math.min(r.height, window.innerHeight - r.top) / 2,
                  ),
                ),
              );
              const hit = document.elementFromPoint(cx, cy);
              if (!hit || !enc.contains(hit)) {
                encyclopediaIssue = {
                  reason: 'occluded',
                  sel,
                  cx,
                  cy,
                  hitTag: hit?.tagName || null,
                  hitId: hit?.id || null,
                  hitClass: hit?.className || null,
                };
                break;
              }
            }
          }
        }
        const mobileDrawerIssues = [];
        if (${JSON.stringify(
          tag.startsWith('390x844:') &&
            ['monitor', 'patch', 'edit'].includes(tag.split(':')[1]),
        )}) {
          const appEl = document.querySelector('#app');
          const sheetEl = document.querySelector('#sheet');
          const sr = sheetEl ? sheetEl.getBoundingClientRect() : null;
          if (appEl?.classList.contains('shelf')) {
            mobileDrawerIssues.push({ reason: 'shelf_open' });
          }
          for (const sel of ['#app > nav', '#app > aside']) {
            const el = document.querySelector(sel);
            if (!el) continue;
            if (el.classList.contains('open')) {
              mobileDrawerIssues.push({ reason: 'class_open', sel });
            }
            const r = el.getBoundingClientRect();
            if (isVisible(el) || r.width > 0.5 || r.height > 0.5) {
              const overlapSheet =
                sr &&
                Math.min(r.right, sr.right) - Math.max(r.left, sr.left) > 1 &&
                Math.min(r.bottom, sr.bottom) - Math.max(r.top, sr.top) > 1;
              mobileDrawerIssues.push({
                reason: 'visible_drawer_rect',
                sel,
                rect: {
                  left: r.left,
                  top: r.top,
                  width: r.width,
                  height: r.height,
                },
                overlapSheet: Boolean(overlapSheet),
              });
            }
          }
        }
        return {
          overflow,
          overlaps,
          radiusViolations,
          monoViolations,
          encyclopediaIssue,
          mobileDrawerIssues,
        };
      `);
      assert.deepEqual(
        report.overflow,
        [],
        `Overflow horizontal en ${tag}: ${JSON.stringify(report.overflow)}`,
      );
      assert.deepEqual(
        report.overlaps,
        [],
        `Solapamientos en ${tag}: ${JSON.stringify(report.overlaps)}`,
      );
      assert.deepEqual(
        report.radiusViolations,
        [],
        `border-radius distinto de 0px en ${tag}: ${JSON.stringify(report.radiusViolations)}`,
      );
      assert.deepEqual(
        report.monoViolations,
        [],
        `monospace en font-family en ${tag}: ${JSON.stringify(report.monoViolations)}`,
      );
      assert.equal(
        report.encyclopediaIssue,
        null,
        `Fallo en diálogo enciclopedia en ${tag}: ${JSON.stringify(report.encyclopediaIssue)}`,
      );
      assert.deepEqual(
        report.mobileDrawerIssues,
        [],
        `Drawer móvil abierto/solapado en ${tag}: ${JSON.stringify(report.mobileDrawerIssues)}`,
      );
    };

    const viewports = [
      { name: '1600x900', w: 1600, h: 900, mobile: false },
      { name: '1280x720', w: 1280, h: 720, mobile: false },
      { name: '390x844', w: 390, h: 844, mobile: true },
    ];

    for (const vp of viewports) {
      await setViewport(vp.w, vp.h, vp.mobile);
      for (const mode of ['monitor', 'patch', 'edit']) {
        await clickCenter(`header [data-act="workspace:${mode}"]`);
        await waitFor(
          `document.querySelector('#app')?.dataset.layout === ${JSON.stringify(mode)}`,
          4000,
          `${vp.name} ${mode}`,
        );
        await checkLayoutAndDesign(`${vp.name}:${mode}`);
        if (vp.name === '1600x900' && (mode === 'patch' || mode === 'edit')) {
          screenshots.push(await screenshot(`${mode}.png`));
        }
        if (vp.name === '1280x720' && mode === 'patch') {
          screenshots.push(await screenshot('compact.png'));
        }
        if (vp.name === '390x844' && mode === 'monitor') {
          screenshots.push(await screenshot('mobile.png'));
        }
      }

      for (const cls of ['clean', 'full-comp', 'full-graph']) {
        await evalJs(`
          document.body.classList.add(${JSON.stringify(cls)});
          window.dispatchEvent(new Event('resize'));
        `);
        await sleep(80);
        await checkLayoutAndDesign(`${vp.name}:${cls}`);
        await evalJs(`
          document.body.classList.remove(${JSON.stringify(cls)});
          window.dispatchEvent(new Event('resize'));
        `);
      }
    }

    // Volver a 1600x900 monitor y probar todos los diálogos
    await setViewport(1600, 900, false);
    await clickCenter('header [data-act="workspace:monitor"]');

    await clickCenter('#rail [data-act="theme"]');
    await waitFor(
      `document.querySelector('dialog[open]') && document.querySelector('#modalTitle')?.textContent === 'Preferencias'`,
      4000,
      'dialog Preferencias',
    );
    await checkLayoutAndDesign('dialog:Preferencias');
    screenshots.push(await screenshot('preferences.png'));
    await clickCenter('dialog [data-act="close"]');

    await clickCenter('header [data-act="export"]');
    await waitFor(
      `document.querySelector('dialog[open]') && document.querySelector('#modalTitle')?.textContent === 'Exportar composición'`,
      4000,
      'dialog Exportar',
    );
    await checkLayoutAndDesign('dialog:Exportar');
    await clickCenter('dialog [data-act="close"]');

    await clickCenter('#rail [data-act="library"]');
    await waitFor(
      `document.querySelector('dialog[open]') && document.querySelector('#modalTitle')?.textContent === 'Biblioteca'`,
      4000,
      'dialog Biblioteca',
    );
    await checkLayoutAndDesign('dialog:Biblioteca');
    await clickCenter('dialog [data-act="close"]');

    await clickCenter('#rail [data-act="reference"]');
    await waitFor(
      `document.querySelector('dialog.encyclopedia[open]') !== null`,
      4000,
      'dialog Enciclopedia',
    );
    await checkLayoutAndDesign('dialog:Enciclopedia');
    screenshots.push(await screenshot('encyclopedia.png'));
    // Verificar vista de operador del Manual: sin ∅ → ∅, sin "curados", presets clicables con color e imagen
    await clickCenter('#refList [data-act="doc:0"]');
    await waitFor(
      `document.querySelector('.doc-hero') !== null && document.querySelectorAll('.doc-preset').length >= 3`,
      5000,
      'doc operador 0 en Manual',
    );
    await waitFor(
      `document.querySelector('#docPreviewWrap img') !== null`,
      5000,
      'imagen de vista previa en Manual',
    );
    const manualCheck = await evalJs(`
      const txt = document.querySelector('dialog.encyclopedia #content')?.textContent || '';
      const img = document.querySelector('#docPreviewWrap img');
      return {
        hasEmptyArrow: txt.includes('∅'),
        hasCurados: /curados/i.test(txt),
        presetCount: document.querySelectorAll('.doc-preset').length,
        hasPreviewImg: Boolean(img && img.src.startsWith('data:image/png')),
      };
    `);
    assert.equal(
      manualCheck.hasEmptyArrow,
      false,
      'El manual no debe mostrar ∅',
    );
    assert.equal(
      manualCheck.hasCurados,
      false,
      'El manual no debe decir curados',
    );
    assert.ok(
      manualCheck.presetCount >= 3,
      'El manual debe mostrar presets clicables',
    );
    assert.equal(
      manualCheck.hasPreviewImg,
      true,
      'El manual debe renderizar vista previa',
    );
    screenshots.push(await screenshot('manual-doc.png'));
    await clickCenter('dialog [data-act="close"]');

    await evalJs(`
      const { projection } = await import('/src/media/projection.js');
      projection();
    `);
    await waitFor(
      `document.querySelector('dialog[open]') && document.querySelector('#modalTitle')?.textContent === 'Proyección'`,
      4000,
      'dialog Proyección',
    );
    await checkLayoutAndDesign('dialog:Proyección');
    await clickCenter('dialog [data-act="close"]');

    logStep('dialogs-done');
    // 3. Persistencia y preferencias tras recarga
    await clickCenter('#rail [data-act="theme"]');
    await waitFor(`document.querySelector('#appearanceSize') !== null`);
    await clickCenter('[data-theme-choice="Patch"]');
    await evalJs(`
      const sizeSel = document.querySelector('#appearanceSize');
      sizeSel.value = '17';
      sizeSel.dispatchEvent(new Event('change', { bubbles: true }));
    `);
    await clickCenter('[data-pref-tab="Estudio"]');
    await waitFor(`document.querySelector('#prefGrid') !== null`);
    await evalJs(`
      const g = document.querySelector('#prefGrid');
      if (!g.checked) {
        g.checked = true;
        g.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const s = document.querySelector('#prefGraphSnap');
      if (!s.checked) {
        s.checked = true;
        s.dispatchEvent(new Event('change', { bubbles: true }));
      }
    `);
    await clickCenter('dialog [data-act="close"]');

    const addedNodeId = await evalJs(`
      return window.grafo.crear('mod_transform', { tx: 77, rotación: 19 });
    `);
    assert.ok(addedNodeId, 'no se pudo crear nodo de prueba');
    await clickCenter('#save');
    await sleep(300);

    await reloadPage();

    const persisted = await evalJs(`
      const { getPref } = await import('/src/editor/preferences.js');
      const found = window.grafo.listar().find((n) => n.id === ${JSON.stringify(addedNodeId)});
      const p = found ? window.grafo.params(found.id) : null;
      return {
        theme: document.documentElement.dataset.theme,
        uiVar: getComputedStyle(document.documentElement).getPropertyValue('--ui').trim(),
        grid: getPref('grid'),
        graphSnap: getPref('graphSnap'),
        nodeFound: Boolean(found),
        tx: p?.tx,
        rot: p?.rotación,
      };
    `);
    assert.equal(persisted.theme, 'Patch', 'tema no persistió tras reload');
    assert.equal(persisted.uiVar, '17px', 'tamaño UI no persistió tras reload');
    assert.equal(persisted.grid, true, 'grid no persistió tras reload');
    assert.equal(
      persisted.graphSnap,
      true,
      'graphSnap no persistió tras reload',
    );
    assert.equal(persisted.nodeFound, true, 'nodo agregado no persistió');
    assert.equal(persisted.tx, 77, 'parámetro tx del nodo no persistió');
    assert.equal(persisted.rot, 19, 'parámetro rotación del nodo no persistió');

    logStep('persistence-done');
    // 4. Evaluación de los 50 operadores y 150+ presets en el navegador
    const diagReport = await evalJs(`
      const diag = window.__ETN_DIAG__.runSmokeTests();
      const { presetsFor } = await import('/src/editor/presets.js');
      const { types } = await import('/src/grafos.js');
      const { isolated } = await import('/src/ui/gallery.js');
      const { blank, finish } = await import('/src/editor/examples.js');
      const { make } = await import('/src/engine/graph.js');
      const { run } = await import('/src/engine/render.js');
      const { session } = await import('/src/session.js');

      const presetFailures = [];
      let totalPresetsApplied = 0;
      for (let i = 0; i < types.length; i++) {
        const list = presetsFor(i);
        for (const pr of list) {
          totalPresetsApplied++;
          const ok = isolated(blank('Preset ' + i), () => {
            const n = make(i, { ...pr.params });
            if (i === 33 || i === 34) session.project.graph.displayNodeId = n.id;
            else finish(n);
            run(true);
            for (const c of session.cache.values()) {
              if (!c || typeof c !== 'object') continue;
              for (const val of Object.values(c)) {
                if (val && typeof val.getContext === 'function' && 'width' in val) {
                  val.width = 0;
                  val.height = 0;
                }
                if (val?.pic && typeof val.pic.getContext === 'function') {
                  val.pic.width = 0;
                  val.pic.height = 0;
                }
              }
            }
            const hasErr = [...session.cache.values()].some((c) => Boolean(c.error));
            const g = session.finalG;
            const finite = !g || !g.count || ['x', 'y', 'rot', 'size'].every((k) =>
              g[k].subarray(0, g.count).every(Number.isFinite)
            );
            return !hasErr && finite;
          });
          if (!ok) presetFailures.push({ op: types[i], preset: pr.nombre });
        }
      }
      return {
        ok: diag.ok,
        operators: diag.operators,
        docs: diag.docs,
        presets: diag.presets,
        tutorials: diag.tutorials,
        examples: diag.examples,
        loopBoundsOk: diag.loopBoundsOk,
        preferenciasOk: diag.preferencias.ok,
        failedOps: diag.operatorChecks.filter((r) => !r.ok),
        failedRefs: diag.references.filter((r) => !r.ok),
        totalPresetsApplied,
        presetFailures,
      };
    `);
    assert.equal(
      diagReport.ok,
      true,
      `runSmokeTests falló: ops=${JSON.stringify(diagReport.failedOps)} refs=${JSON.stringify(diagReport.failedRefs)}`,
    );
    assert.equal(diagReport.operators, 50);
    assert.ok(diagReport.presets >= 150);
    assert.ok(diagReport.tutorials >= 100);
    assert.equal(diagReport.examples, 26);
    assert.deepEqual(
      diagReport.presetFailures,
      [],
      `Presets con error: ${JSON.stringify(diagReport.presetFailures)}`,
    );

    logStep('diag-done');
    // 5. Todos los 100 tutoriales interactivos paso a paso
    const tutFailures = [];
    let totalStepsChecked = 0;
    for (let i = 0; i < 50; i++) {
      logStep('tut:' + i);
      const res = await evalJs(`
        const { tutorials, lab } = await import('/src/editor/tutorial.js');
        const { session } = await import('/src/session.js');
        const failures = [];
        let steps = 0;
        for (let v = 0; v < tutorials[${i}].length; v++) {
          for (const el of document.querySelectorAll('#nodes canvas')) {
            el.width = 0;
            el.height = 0;
          }
          lab(${i}, v);
          const count = tutorials[${i}][v].steps.length;
          for (let s = 0; s < count; s++) {
            const tutEl = document.querySelector('#tutorial');
            const tgtEl = document.querySelector('.target');
            if (!tutEl || tutEl.classList.contains('hide')) {
              failures.push({ i: ${i}, v, s, err: '#tutorial oculto' });
              break;
            }
            if (!tgtEl) {
              failures.push({ i: ${i}, v, s, err: 'sin .target', key: tutorials[${i}][v].steps[s].key });
              break;
            }
            const tr = tgtEl.getBoundingClientRect();
            const br = tutEl.getBoundingClientRect();
            if (tr.width <= 0 || tr.height <= 0) {
              failures.push({ i: ${i}, v, s, err: '.target sin área', key: tutorials[${i}][v].steps[s].key, tr });
            }
            if (
              tr.left < -1 ||
              tr.top < -1 ||
              tr.right > window.innerWidth + 1 ||
              tr.bottom > window.innerHeight + 1
            ) {
              failures.push({
                i: ${i},
                v,
                s,
                err: '.target fuera de viewport',
                key: tutorials[${i}][v].steps[s].key,
                tr: { left: tr.left, top: tr.top, right: tr.right, bottom: tr.bottom },
                vw: window.innerWidth,
                vh: window.innerHeight,
              });
            }
            const ox = Math.min(br.right, tr.right) - Math.max(br.left, tr.left);
            const oy = Math.min(br.bottom, tr.bottom) - Math.max(br.top, tr.top);
            if (ox > 0.5 && oy > 0.5) {
              failures.push({
                i: ${i},
                v,
                s,
                err: '#tutorial solapa .target',
                key: tutorials[${i}][v].steps[s].key,
                ox,
                oy,
              });
            }
            steps++;
            const stepBtn = document.querySelector('#tutorial [data-act="step"]');
            if (!stepBtn) {
              failures.push({ i: ${i}, v, s, err: 'sin botón Aplicar paso' });
              break;
            }
            stepBtn.click();
            if (session.tutorial.step !== s + 1) {
              failures.push({ i: ${i}, v, s, err: 'el paso no avanzó tras aplicar' });
              break;
            }
          }
          for (const c of session.cache.values()) {
            if (!c || typeof c !== 'object') continue;
            for (const val of Object.values(c)) {
              if (val && typeof val.getContext === 'function' && 'width' in val) {
                val.width = 0;
                val.height = 0;
              }
              if (val?.pic && typeof val.pic.getContext === 'function') {
                val.pic.width = 0;
                val.pic.height = 0;
              }
            }
          }
        }
        return { steps, failures };
      `);
      totalStepsChecked += res.steps;
      tutFailures.push(...res.failures);
    }
    assert.ok(
      totalStepsChecked >= 250,
      `Pasos verificados insuficientes: ${totalStepsChecked}`,
    );
    assert.deepEqual(
      tutFailures,
      [],
      `Fallos en tutoriales: ${JSON.stringify(tutFailures.slice(0, 5))}`,
    );

    logStep('tutorials-done');
    // Captura de tutorial.png con un tutorial abierto en una página limpia
    await reloadPage();
    await evalJs(`
      const { lab } = await import('/src/editor/tutorial.js');
      lab(0, 0);
    `);
    await waitFor(
      `document.querySelector('#tutorial:not(.hide)') && document.querySelector('.target')`,
      4000,
      'tutorial visible para captura',
    );
    const tutUiCheck = await evalJs(`
      const el = document.querySelector('#tutorial');
      return {
        counter: el?.querySelector('.tut-counter')?.textContent?.trim() || '',
        hasPrev: Boolean(el?.querySelector('[data-tutorial-prev]')),
        hasPause: Boolean(el?.querySelector('[data-act="tutorialPlay"]')),
        hasOmitir: (el?.textContent || '').includes('Omitir'),
      };
    `);
    assert.equal(
      tutUiCheck.counter,
      '1/3',
      'El tutorial debe mostrar paso 1/3',
    );
    assert.equal(
      tutUiCheck.hasPrev,
      true,
      'El tutorial debe tener botón Anterior',
    );
    assert.equal(
      tutUiCheck.hasPause,
      false,
      'El tutorial no debe tener botón Pausa',
    );
    assert.equal(
      tutUiCheck.hasOmitir,
      false,
      'El tutorial no debe tener botón Omitir',
    );
    await checkLayoutAndDesign('tutorial:0:0');
    screenshots.push(await screenshot('tutorial.png'));
    await clickCenter('#tutorial [data-act="return"]');

    // 6. Exportaciones (SVG, CSV, JSON, GIF, PNG 1x & 2x, WebM/MP4 graceful fallback) y métricas
    await evalJs(`
      window.__qaRunExport = async (extName, opts = {}) => {
        const { exportMenu } = await import('/src/media/export.js');
        const { doExport } = await import('/src/media/encode.js');
        const { close } = await import('/src/components/dialog.js');
        const origCreate = URL.createObjectURL;
        const origRevoke = URL.revokeObjectURL;
        const origClick = HTMLAnchorElement.prototype.click;
        let capturedBlob = null;
        URL.createObjectURL = (b) => { capturedBlob = b; return 'blob:qa'; };
        URL.revokeObjectURL = () => {};
        HTMLAnchorElement.prototype.click = () => {};
        try {
          exportMenu();
          const sel = document.querySelector('#ext');
          sel.value = extName;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          for (const [id, val] of Object.entries(opts)) {
            const el = document.querySelector('#' + id);
            if (!el) continue;
            if (el.type === 'checkbox') el.checked = Boolean(val);
            else el.value = String(val);
          }
          await doExport();
          const info = document.querySelector('#exportInfo')?.textContent || '';
          const blob = capturedBlob;
          close();
          return { blob, info };
        } finally {
          URL.createObjectURL = origCreate;
          URL.revokeObjectURL = origRevoke;
          HTMLAnchorElement.prototype.click = origClick;
        }
      };
    `);

    const svgOk = await evalJs(`
      const r = await window.__qaRunExport('SVG', { paths: true });
      const text = await r.blob.text();
      return text.startsWith('<svg') && text.includes('</svg>');
    `);
    assert.equal(svgOk, true, 'SVG export inválido');

    const csvOk = await evalJs(`
      const r = await window.__qaRunExport('CSV');
      const text = await r.blob.text();
      return text.startsWith('index,char,wordId,lineId');
    `);
    assert.equal(csvOk, true, 'CSV export inválido');

    const jsonOk = await evalJs(`
      const r = await window.__qaRunExport('JSON', { pack: false });
      const obj = JSON.parse(await r.blob.text());
      return Boolean(obj?.graph?.nodes?.length);
    `);
    assert.equal(jsonOk, true, 'JSON export inválido');

    const gifReport = await evalJs(`
      const t0 = performance.now();
      const r = await window.__qaRunExport('GIF', { rate: '12', seconds: '0.25', gifW: '240', colors: '64' });
      const ms = performance.now() - t0;
      const u = new Uint8Array(await r.blob.arrayBuffer());
      return {
        ok: String.fromCharCode(...u.slice(0, 6)) === 'GIF89a' && u[u.length - 1] === 59 && u.length > 100,
        ms,
        bytes: u.length,
      };
    `);
    assert.equal(gifReport.ok, true, 'GIF export inválido');

    const png1Report = await evalJs(`
      const r = await window.__qaRunExport('PNG', { factor: '1×' });
      const u = new Uint8Array(await r.blob.arrayBuffer());
      const dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
      return {
        ok: u.length > 24 && u[0] === 137 && u[1] === 80 && u[2] === 78 && u[3] === 71,
        w: dv.getUint32(16),
        h: dv.getUint32(20),
      };
    `);
    assert.equal(png1Report.ok, true, 'PNG 1x inválido');

    const png2Report = await evalJs(`
      const r = await window.__qaRunExport('PNG', { factor: '2×' });
      const u = new Uint8Array(await r.blob.arrayBuffer());
      const dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
      return {
        ok: u.length > 24 && u[0] === 137 && u[1] === 80 && u[2] === 78 && u[3] === 71,
        w: dv.getUint32(16),
        h: dv.getUint32(20),
      };
    `);
    assert.equal(png2Report.ok, true, 'PNG 2x inválido');
    assert.equal(png2Report.w, png1Report.w * 2, 'PNG 2x ancho != 2x');
    assert.equal(png2Report.h, png1Report.h * 2, 'PNG 2x alto != 2x');

    const videoReport = await evalJs(`
      const origVE = window.VideoEncoder;
      const origMR = window.MediaRecorder;
      window.VideoEncoder = undefined;
      window.MediaRecorder = undefined;
      try {
        const wRes = await window.__qaRunExport('WebM', { seconds: '0.2', rate: '24' });
        const mRes = await window.__qaRunExport('MP4', { seconds: '0.2', rate: '24' });
        return { webmMsg: wRes.info, mp4Msg: mRes.info };
      } finally {
        window.VideoEncoder = origVE;
        window.MediaRecorder = origMR;
      }
    `);
    assert.match(videoReport.webmMsg, /no disponible/i);
    assert.match(videoReport.mp4Msg, /no est[áa]n disponibles/i);

    const bench = await evalJs(
      `return window.__ETN_DIAG__.benchmark(3000, 60);`,
    );

    // Verificar cero errores runtime / consola acumulados
    const finalErrors = await evalJs('return window.__qaErrors.slice();');
    assert.deepEqual(finalErrors, [], `window.__qaErrors: ${finalErrors}`);
    assert.deepEqual(
      client.runtimeErrors,
      [],
      `CDP Runtime.exceptionThrown: ${client.runtimeErrors}`,
    );
    assert.deepEqual(
      client.consoleErrors,
      [],
      `CDP Console errors: ${client.consoleErrors}`,
    );

    const metrics = {
      timestamp: new Date().toISOString(),
      capturesDir,
      screenshots,
      benchmark3000x60: bench,
      gifEncodeMs: Math.round(gifReport.ms * 100) / 100,
      gifBytes: gifReport.bytes,
      png1x: { w: png1Report.w, h: png1Report.h },
      png2x: { w: png2Report.w, h: png2Report.h },
      tutorialsChecked: totalStepsChecked,
      operatorsChecked: diagReport.operators,
      presetsChecked: diagReport.totalPresetsApplied,
    };
    const metricsPath = path.join(capturesDir, 'metrics.json');
    await writeFile(metricsPath, JSON.stringify(metrics, null, 2));

    console.log(
      JSON.stringify(
        {
          ok: true,
          capturesDir,
          metricsPath,
          screenshots,
          benchmark3000x60: bench,
          gifEncodeMs: metrics.gifEncodeMs,
          tutorialsChecked: metrics.tutorialsChecked,
        },
        null,
        2,
      ),
    );
  } finally {
    client?.close();
    killChild(obscuraChild);
    killChild(srvChild);
  }
}

await runQa();
