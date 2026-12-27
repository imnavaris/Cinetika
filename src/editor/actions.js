import {
  sel,
  node,
  nodes,
  edges,
  connect,
  curves,
  duracion,
  limpiarPistasVacias,
  find,
  time,
  pistaDe,
} from '../engine/graph.js';
import * as graphUi from '../ui/graph.js';
import { graph, wires, fitGraph, graphZoom, gTransform } from '../ui/graph.js';
import { changed, push } from './persistence.js';
import { recordAct, library } from '../ui/library.js';
import {
  close,
  askText,
  modal,
  quick,
  confirmar,
} from '../components/dialog.js';
import { load, history } from './project.js';
import { example, layout, blankProject } from './examples.js';
import { presetsFor } from './presets.js';
import { setPref } from './preferences.js';
import { session } from '../session.js';
import {
  $,
  uid,
  msg,
  show,
  round,
  copy,
  esc,
  all,
  now,
  validProject,
} from '../ui/base.js';
import { save, store } from './storage.js';
import { gallery } from '../ui/gallery.js';
import { reference, manual, examplesExpr, doc } from '../ui/encyclopedia.js';
import {
  idx,
  corners,
  def,
  label,
  inputsOf,
  defaults,
  rings,
  modes,
  formats,
} from '../grafos.js';
import { lab, showStep, stepInfo, checkTutorial } from './tutorial.js';
import { play, seek, setTool } from './transport.js';
import { refresh, selectNode } from './selection.js';
import { undo, redo, historiaT, historial, saltarHistoria } from './history.js';
import {
  studioSettings,
  layoutMode,
  panelMode,
} from '../components/workspace.js';
import { btn, opts } from '../components/controls.js';
import { bars, toggleFull } from '../ui/toolbar.js';
import { catalog } from '../ui/catalogue.js';
import { paramMenu } from '../ui/parameter-menu.js';
import { audioUpdate, sound, microphone } from '../media/audio.js';
import { exportMenu } from '../media/export.js';
import { doExport } from '../media/encode.js';
import { projection, sync } from '../media/projection.js';
import { minis } from '../ui/previews.js';
import { inspect, setParam } from '../ui/inspector.js';
import { render, position, overlay } from '../ui/canvas.js';
import {
  camposFuenteParam,
  camposAjustesLink,
  leerAjustesLink,
  aplicarLink,
} from '../ui/mapping.js';
import { leerLink, ponerClave } from '../automatizacion.js';
import { togglePanel } from '../ui/dividers.js';
import { canvasZoom } from './canvas-input.js';
import { add } from './operators.js';
import { symbols, fonts } from '../engine/fonts.js';
import { removeSelected, clearOverrides } from './delete.js';
import { dataPanel } from '../ui/data.js';
import { control } from '../ui/fields.js';
import { keyframe, timeline } from './timeline.js';
import { copySelectedKeys, pasteKeys } from '../components/timeline.js';
import { editorCurva } from '../ui/keyframe.js';
import { clamp } from '../primitivas.js';
import { midiStart } from '../media/midi.js';
import { targetFont, palettes } from './resources.js';
import { images, custom } from '../engine/generate.js';
import { metrics } from '../engine/glyphs.js';
import { glyphBits } from '../engine/raster.js';

async function act(a, b, c, d) {
  let i = +b,
    n = sel(),
    p = n?.params;
  if (a === 'nodeInfo') {
    const item = node(b);
    if (item) {
      item.info = !item.info;
      graph();
      changed();
    }
    return;
  }
  if (
    [
      'open',
      'duplicate',
      'delRecord',
      'download',
      'slot',
      'rename',
      'overwrite',
    ].includes(a)
  )
    return recordAct(a, i, +c);
  switch (a) {
    case 'close':
      close();
      break;
    case 'new':
      close();
      load(blankProject());
      $('#title').value = session.project.title;
      break;
    case 'library':
      library();
      break;
    case 'save':
      save(true);
      break;
    case 'saveNow':
      await save(true);
      library();
      break;
    case 'presets':
      library(true);
      break;
    case 'newPreset': {
      if (!n) {
        msg('Seleccioná un nodo primero');
        break;
      }
      let name = await askText(
        'Guardar preset',
        'Nombre del preset',
        '',
        'Guardar',
      );
      if (name) {
        await store(1, 'put', {
          id: uid(),
          name,
          nodeType: n.type,
          params: p,
          createdAt: new Date().toISOString(),
        });
        library(true);
      }
      break;
    }
    case 'gallery':
      gallery();
      break;
    case 'example':
      close();
      load(example(i));
      break;
    case 'reference':
      reference();
      break;
    case 'manual':
      manual(i);
      break;
    case 'formula':
      try {
        await navigator.clipboard.writeText(examplesExpr[i]);
        msg('Fórmula copiada');
      } catch {
        await askText('Copiar fórmula', 'Fórmula', examplesExpr[i], 'Cerrar');
      }
      break;
    case 'doc':
      doc(b == null ? idx(n) : i);
      break;
    case 'lab': {
      const prevState = !session.tutorial
        ? { guide: session.guide, tool: session.tool, grid: session.grid }
        : session.tutorialState;
      lab(b == null ? idx(n) : i, +c || 0);
      if (session.tutorial) session.tutorialState = prevState;
      break;
    }
    case 'tutorialPlay':
      play();
      showStep();
      break;
    case 'step': {
      let s = session.tutorial.step;
      stepInfo()?.[2]();
      if (session.tutorial.step === s) checkTutorial();
      refresh();
      showStep();
      session.dirty = true;
      break;
    }
    case 'return': {
      if (!session.tutorial) break;
      const { snapshot: back, restore: r } = session.tutorial;
      const ts = session.tutorialState;
      session.tutorialState = null;
      show('#tutorial', false);
      all('.target').forEach((el) => el.classList.remove('target'));
      load(validProject(back) ? copy(back) : blankProject());
      session.tutorial = null;
      const guide = ts?.guide ?? r?.guide;
      const grid = ts?.grid ?? r?.grid;
      const tool = ts?.tool ?? r?.tool;
      if (typeof guide === 'boolean') session.guide = guide;
      if (typeof grid === 'boolean') session.grid = grid;
      if (tool) session.tool = tool;
      if (r) {
        undo.length = 0;
        redo.length = 0;
        historiaT.length = 0;
        if (Array.isArray(r.undo))
          undo.push(...r.undo.filter(validProject).map((x) => copy(x)));
        if (Array.isArray(r.redo))
          redo.push(...r.redo.filter(validProject).map((x) => copy(x)));
        if (Array.isArray(r.history)) historiaT.push(...r.history);
        if (Number.isFinite(r.frame)) session.frame = Math.max(0, r.frame);
        session.selected = node(r.selected) ? r.selected : nodes()[0]?.id;
        if (Number.isFinite(r.gx)) session.gx = r.gx;
        if (Number.isFinite(r.gy)) session.gy = r.gy;
        if (Number.isFinite(r.gz)) session.gz = r.gz;
        if (Number.isFinite(r.zoom)) session.zoom = r.zoom;
        if (Number.isFinite(r.panX)) session.panX = r.panX;
        if (Number.isFinite(r.panY)) session.panY = r.panY;
        if (r.tab) session.tab = r.tab;
        if (r.right) session.right = r.right;
        if (r.bottom) session.bottom = r.bottom;
        refresh();
        overlay();
        gTransform();
        render(true);
        play(Boolean(r.playing));
        sync('FULL_STATE');
        session.dirty = true;
      } else if (ts) {
        bars();
        overlay();
        render(true);
      }

      break;
    }
    case 'theme':
      studioSettings({ modal, btn, opts });
      break;
    case 'workspace':
      layoutMode(b);
      session.bottomHeight = '';
      bars();
      fitGraph();
      break;
    case 'pin':
      panelMode(true, !$('#app').classList.contains('pinned'));
      break;
    case 'shelf':
      panelMode(session.tab !== b || !$('#app').classList.contains('shelf'));
      if ($('#app').classList.contains('shelf'))
        $('aside').classList.remove('open');
      session.tab = b;
      bars();
      catalog();
      break;
    case 'clearQuery':
      $('#query').value = '';
      catalog();
      break;
    case 'commands':
      session.paletteMenu();
      break;
    case 'paramActions':
      paramMenu(b);
      break;
    case 'stop':
      seek(0);
      break;

    case 'audio':
      modal(
        'Audio de interfaz',
        `<label class="field">Volumen <input id="vol" type="range" min="0" max="100" value="${session.volume * 100}" style="--fill:${session.volume * 100}%"><span id="volValue">${round(session.volume * 100)}%</span></label><label class="field">Silencio (M)<input type="checkbox" id="mute" ${session.muted ? 'checked' : ''}></label><small>Muestra: assets/ui_click.ogg · Kenney · Interface Sounds · CC0</small>`,
      );
      $('#vol').oninput = (e) => {
        session.volume = e.target.value / 100;
        $('#volValue').textContent = e.target.value + '%';
        e.target.style.setProperty('--fill', e.target.value + '%');
        audioUpdate();
        sound('ui_tick');
      };
      $('#mute').onchange = (e) => {
        session.muted = e.target.checked;
        audioUpdate();
      };
      break;
    case 'export':
      exportMenu();
      break;
    case 'doExport':
      doExport();
      break;
    case 'projection':
      projection();
      break;
    case 'openStage':
      session.stageWin = window.open(
        location.href.split('#')[0] + '#stage',
        'etn_stage',
        'popup,width=1100,height=750',
      );
      if (!session.stageWin) msg('Ventana bloqueada por el navegador');
      else sync('FULL_STATE');
      break;
    case 'resetCorners':
      session.project.projection.corners = copy(corners);
      sync('STAGE_FLAGS');
      projection();
      checkTutorial();
      break;
    case 'prof':
      session.prof = !session.prof;
      minis(true);
      break;
    case 'play':
      play();
      break;
    case 'prev':
      seek(session.frame - 1);
      break;
    case 'next':
      seek(session.frame + 1);
      break;
    case 'zero':
      seek(0);
      break;
    case 'loop':
      session.loop = !session.loop;
      $('[data-act=loop]').classList.toggle('on', session.loop);
      break;
    case 'tool':
      setTool(b);
      break;
    case 'undo':
      history(true);
      break;
    case 'historial':
      historial();
      break;
    case 'saltar':
      saltarHistoria(+b);
      break;
    case 'redo':
      history(false);
      break;
    case 'view':
      session.view = 'Nodos';
      session.tab = 'Operadores';
      bars();
      catalog();
      fitGraph();
      break;
    case 'foldSec':
      session.folded.has(b) ? session.folded.delete(b) : session.folded.add(b);
      catalog();
      inspect();
      break;
    case 'grid':
      session.grid = !session.grid;
      bars();
      session.dirty = true;
      render(true);
      break;
    case 'gridSize': {
      const sizes = [16, 32, 64, 128];
      session.gridSize =
        sizes[(sizes.indexOf(session.gridSize) + 1) % sizes.length];
      bars();
      session.dirty = true;
      render(true);
      break;
    }
    case 'fullCanvas':
    case 'fullGraph':
      toggleFull(a === 'fullCanvas' ? 'comp' : 'graph');
      break;
    case 'fullExit':
      if (session.fullMode) toggleFull(session.fullMode);
      break;
    case 'mapParam': {
      if (!n) break;
      let sigs = nodes().filter(
          (v) => v.id !== n.id && [...def(v).outputs].includes('S'),
        ),
        numeric = Object.keys(p).filter((k) => typeof p[k] === 'number');
      if (!sigs.length || !numeric.length) {
        msg(
          'Hace falta un operador con salida de señal y un parámetro numérico',
        );
        break;
      }
      modal(
        'Nuevo mapeo · ' + def(n).name,
        camposFuenteParam(n) +
          camposAjustesLink() +
          `<div class="row end">${btn('close', '', 'Cancelar', 'border')}${btn('saveMap', '', 'Crear mapeo', 'primary')}</div>`,
      );
      break;
    }
    case 'editMap': {
      if (!n) break;
      let l = leerLink(n.links?.[b]);
      if (!l) {
        msg('Mapeo no encontrado');
        break;
      }
      modal(
        'Editar mapeo · ' + label(b) + ' · ' + def(n).name,
        camposFuenteParam(n, b, l.source) +
          camposAjustesLink(l) +
          `<div class="row end">${btn('close', '', 'Cancelar', 'border')}${btn('saveMap:' + b, '', 'Guardar mapeo', 'primary')}</div>`,
      );
      break;
    }
    case 'saveMap': {
      let oldKey = b || '',
        target = n,
        srcId = $('#mapSrc')?.value,
        dst = $('#mapDst')?.value,
        ajustes = leerAjustesLink();
      if (!target || !srcId || !dst || !ajustes) {
        msg('Revisá la fuente y el parámetro de destino');
        $('#mapSrc')?.focus();
        break;
      }
      let prev = target.links ? copy(target.links) : null,
        ok = aplicarLink(target, dst, { source: srcId, ...ajustes });
      if (prev) target.links = prev;
      else delete target.links;
      if (!ok) {
        msg('Revisá la fuente y el parámetro de destino');
        $('#mapAmount')?.focus();
        break;
      }
      push();
      aplicarLink(target, dst, { source: srcId, ...ajustes });
      if (oldKey && oldKey !== dst) delete target.links[oldKey];
      if (!Object.keys(target.links || {}).length) delete target.links;
      close();
      msg('Mapeo guardado: ' + def(node(srcId)).name + ' → ' + label(dst));
      changed();
      wires();
      inspect();
      break;
    }
    case 'mapFromSignal': {
      if (!n || !def(n).outputs.includes('S')) break;
      let sourceNode = n,
        targets = nodes().filter(
          (v) =>
            v.id !== sourceNode.id &&
            Object.keys(v.params).some((k) => typeof v.params[k] === 'number'),
        );
      if (!targets.length) {
        msg('No hay operadores con parámetros numéricos');
        break;
      }
      modal(
        'Mapear señal · ' + def(sourceNode).name,
        `<small>Señal origen: <strong>${esc(def(sourceNode).name)}</strong></small>` +
          `<label class="field"><span>Operador destino</span><select id="mapDstNode">${targets.map((v) => `<option value="${esc(v.id)}">${esc(def(v).name)}</option>`).join('')}</select></label>` +
          '<label class="field"><span>Parámetro destino</span><select id="mapDstParam"></select></label>' +
          camposAjustesLink() +
          `<div class="row end">${btn('close', '', 'Cancelar', 'border')}${btn('addMapTo', '', 'Crear mapeo', 'primary')}</div>`,
      );
      let nodeSel = $('#mapDstNode'),
        paramSel = $('#mapDstParam'),
        fill = () => {
          let t = node(nodeSel.value);
          paramSel.innerHTML = t
            ? Object.keys(t.params)
                .filter((k) => typeof t.params[k] === 'number')
                .map((k) => `<option value="${esc(k)}">${label(k)}</option>`)
                .join('')
            : '';
        };
      nodeSel.onchange = fill;
      fill();
      break;
    }
    case 'addMapTo': {
      let src = n,
        target = node($('#mapDstNode')?.value),
        dst = $('#mapDstParam')?.value,
        ajustes = leerAjustesLink();
      if (!src || !target || !dst || !ajustes) {
        msg('Revisá la fuente y el parámetro de destino');
        $('#mapDstNode')?.focus();
        break;
      }
      let prev = target.links ? copy(target.links) : null,
        ok = aplicarLink(target, dst, { source: src.id, ...ajustes });
      if (prev) target.links = prev;
      else delete target.links;
      if (!ok) {
        msg('Revisá la fuente y el parámetro de destino');
        $('#mapAmount')?.focus();
        break;
      }
      push();
      aplicarLink(target, dst, { source: src.id, ...ajustes });
      close();
      msg('Mapeo creado: ' + def(src).name + ' → ' + label(dst));
      changed();
      wires();
      inspect();
      break;
    }
    case 'tab':
      session.tab = b;
      bars();
      catalog();
      break;
    case 'rightTab':
      session.right = b;
      bars();
      inspect();
      checkTutorial();
      break;
    case 'left':
    case 'right':
      togglePanel(a[0]);
      break;
    case 'rail': {
      let off = document.body.classList.toggle('rail-off');
      for (const el of document.querySelectorAll('[data-act="rail"]'))
        el.setAttribute('aria-pressed', String(off));
      position();
      fitGraph();
      break;
    }
    case 'autoLayout': {
      const prevUndo = undo.length,
        beforeSnap = copy(session.project),
        beforePos = nodes()
          .map((v) => `${v.id}:${v.x}:${v.y}`)
          .join('|');
      if (typeof graphUi.autoLayoutGraph === 'function')
        graphUi.autoLayoutGraph();
      else {
        layout();
        graph();
        fitGraph();
      }
      const afterPos = nodes()
        .map((v) => `${v.id}:${v.x}:${v.y}`)
        .join('|');
      if (beforePos !== afterPos && undo.length === prevUndo) {
        undo.push(beforeSnap);
        historiaT.push(now());
        redo.length = 0;
      }
      changed();
      break;
    }
    case 'alignNodes':
    case 'alignX':
    case 'alignY': {
      const axis = a === 'alignY' || b === 'y' ? 'y' : 'x';
      const ids = session.graphSel.size ? [...session.graphSel] : [];
      if (ids.length < 2) {
        msg('Seleccioná al menos 2 nodos para alinear');
        break;
      }
      const prevUndo = undo.length,
        beforeSnap = copy(session.project),
        beforePos = nodes()
          .map((v) => `${v.id}:${v.x}:${v.y}`)
          .join('|');
      if (typeof graphUi.alignSelectedNodes === 'function')
        graphUi.alignSelectedNodes(axis);
      else {
        const list = ids.map((id) => node(id)).filter(Boolean);
        const avg = list.reduce((s, v) => s + v[axis], 0) / list.length;
        for (const v of list) v[axis] = Math.round(avg);
        graph();
      }
      const afterPos = nodes()
        .map((v) => `${v.id}:${v.x}:${v.y}`)
        .join('|');
      if (beforePos !== afterPos && undo.length === prevUndo) {
        undo.push(beforeSnap);
        historiaT.push(now());
        redo.length = 0;
      }
      changed();
      break;
    }
    case 'graphSnap':
    case 'toggleGraphSnap':
      session.graphSnap = !session.graphSnap;
      setPref('graphSnap', session.graphSnap);
      bars();
      msg(
        session.graphSnap
          ? 'Ajuste a grilla del grafo activado'
          : 'Ajuste a grilla del grafo desactivado',
      );
      break;
    case 'collapse':
      togglePanel('b');
      break;
    case 'fold':
      session.collapsed.has(i)
        ? session.collapsed.delete(i)
        : session.collapsed.add(i);
      catalog();
      break;
    case 'fit':
      session.zoom = 1;
      session.panX = session.panY = 0;
      position();
      break;
    case 'plus':
    case 'minus':
      canvasZoom(a === 'plus' ? 1.2 : 1 / 1.2);
      break;
    case 'guide':
      session.guide = !session.guide;
      bars();
      break;
    case 'rules':
      session.rules = !session.rules;
      bars();
      break;
    case 'graph':
    case 'timeline':
      if (session.view === 'Pila') session.view = 'Dividida';
      session.bottom = a === 'graph' ? 'Grafo nodal' : 'Línea de tiempo';
      if (session.bottomHeight === '40px') togglePanel('b');
      bars();
      fitGraph();
      break;
    case 'gfit':
      fitGraph();
      break;
    case 'gplus':
    case 'gminus':
      graphZoom(a === 'gplus' ? 1.15 : 1 / 1.15);
      break;
    case 'quick':
      quick();
      break;
    case 'multiEntradas':
      session.multiEntradas = !session.multiEntradas;
      bars();
      msg(
        session.multiEntradas
          ? 'Entradas múltiples activadas'
          : 'Cada conexión reemplaza la anterior',
      );
      break;
    case 'add':
      close();
      add(i);
      break;
    case 'sel':
      selectNode(b);
      break;
    case 'disconnect':
      push();
      session.project.graph.connections = edges().filter((e) => e.id !== b);
      if (session.wire === b) session.wire = null;
      refresh();
      changed();
      close();
      break;
    case 'connectInput': {
      let target = node(b),
        j = +c;
      if (!target || j < 0 || j >= inputsOf(target).length) break;
      let options = nodes();

      modal(
        'Conectar · ' + def(target).name + ' · entrada ' + (j + 1),
        options.length
          ? options
              .map((v) =>
                btn(
                  'connectNodes:' + v.id + ':' + target.id + ':' + j,
                  symbols[idx(v)],
                  def(v).name,
                  'border grow',
                  def(v).name,
                ),
              )
              .join('')
          : '<p>No hay orígenes compatibles.</p>',
      );
      break;
    }
    case 'connectNodes': {
      let source = node(b),
        target = node(c),
        j = +d;
      if (!source || !target) break;
      push();
      if (connect(source, target, j, null, false, true)) {
        close();
        refresh();
        changed();
      } else msg('No se encontró el puerto');
      break;
    }
    case 'copy':
      close();
      if (n) add(idx(n), null, null, n);
      break;
    case 'delete':
      close();
      removeSelected();
      break;
    case 'more':
      if (!n) break;
      modal(
        def(n).name,
        btn('presets', '', 'Presets del nodo', 'border') +
          btn('copy', '', 'Duplicar nodo · Ctrl+D', 'border') +
          btn('bypass:' + n.id, '', 'Omitir · B', 'border') +
          btn('display:' + n.id, '', 'Visualizar aquí · D', 'border') +
          btn('lock:' + n.id, '', 'Bloquear · L', 'border') +
          btn('delete', '', 'Eliminar nodo', 'border'),
      );
      break;
    case 'bypass':
    case 'display':
    case 'lock': {
      close();
      let v = node(b || session.selected);
      if (!v) return;
      push();
      if (a === 'display') session.project.graph.displayNodeId = v.id;
      else {
        let k = a === 'lock' ? 'locked' : 'bypass';
        v[k] = !v[k];
      }
      catalog();
      graph();
      changed();
      break;
    }
    case 'glyph':
      session.selection = [i];
      overlay();
      inspect();
      break;
    case 'deselect':
      session.selection = [];
      session.box = null;
      inspect();
      overlay();
      break;
    case 'normals':
      session.normals = !session.normals;
      overlay();
      dataPanel();
      break;
    case 'heat':
      session.heat = !session.heat;
      dataPanel();
      break;
    case 'resetSignal': {
      const entry = session.selected
        ? session.cache.get(session.selected)
        : null;
      if (entry) entry.history = [];
      session.dirty = true;
      break;
    }
    case 'clear':
      clearOverrides();
      break;
    case 'paramCopy':
      if (p && b in p) {
        session.paramClip = copy(p[b]);
        close();
        msg('Valor copiado');
      } else msg('Este parámetro no se puede copiar');
      break;
    case 'paramPaste':
      if (session.paramClip === undefined) msg('No hay valor copiado');
      else if (p && b in p) {
        close();
        push();
        setParam(b, copy(session.paramClip));
        inspect();
      }
      break;
    case 'paramReset':
      if (session.selection.length) {
        close();
        push();
        for (const j of session.selection)
          if (session.project.charOverrides[j])
            delete session.project.charOverrides[j][b];
        inspect();
        changed();
      } else if (p && b in p) {
        let dv = defaults(idx(n))?.[b];
        close();
        if (dv !== undefined) {
          push();
          setParam(b, copy(dv));
          inspect();
        }
      }
      break;
    case 'applyPreset': {
      const target = c != null && node(b) ? node(b) : n,
        presetIdx = c != null && node(b) ? +c : i,
        list = target ? presetsFor(target.type) : [],
        preset = list[presetIdx];
      if (!target || !preset) break;
      push();
      target.params = { ...target.params, ...copy(preset.params) };
      const opIdx = idx(target);
      if (
        [0, 1].includes(opIdx) &&
        [
          'texto',
          'copias',
          'separador',
          'mayúsculas',
          'filas',
          'columnas',
        ].some((k) => k in preset.params)
      )
        session.project.charOverrides = {};
      if (opIdx === 33) {
        if (preset.params.formato && formats?.[preset.params.formato]) {
          const [w, h] = formats[preset.params.formato];
          target.params.ancho = w;
          target.params.alto = h;
        }
        Object.assign(session.project.canvas, {
          width: target.params.ancho,
          height: target.params.alto,
          preset: target.params.formato,
        });
        position();
      }
      inspect();
      changed();
      sound('ui_tick');
      msg('Preset aplicado: ' + preset.nombre);
      break;
    }
    case 'toggleKey': {
      if (!n || typeof p?.[b] !== 'number') break;
      const t = clamp(time(), 0, duracion()),
        tr = pistaDe(n.id, b),
        hit = tr?.keys.findIndex((k) => Math.abs(k.t - t) <= 1e-4) ?? -1;
      push();
      if (hit >= 0) {
        tr.keys.splice(hit, 1);
        limpiarPistasVacias();
      } else {
        keyframe(b);
      }
      inspect();
      if (session.bottom !== 'Grafo nodal') timeline();
      changed();
      break;
    }
    case 'timelineSnap':
      session.timelineSnap = !session.timelineSnap;
      setPref('timelineSnap', session.timelineSnap);
      if (session.bottom !== 'Grafo nodal') timeline();
      msg(
        session.timelineSnap
          ? 'Ajuste temporal activado'
          : 'Ajuste temporal desactivado',
      );
      break;
    case 'copyKeys': {
      const count = copySelectedKeys(session.project.timeline.tracks);
      msg(
        count
          ? `${count} ${count === 1 ? 'cuadro clave copiado' : 'cuadros clave copiados'}`
          : 'Seleccioná cuadros clave primero',
      );
      break;
    }
    case 'pasteKeys': {
      if (!session.timelineClip?.items?.length) {
        msg('No hay cuadros clave copiados');
        break;
      }
      push();
      const count = pasteKeys(
        session.project.timeline.tracks,
        time(),
        duracion(),
        session.project.canvas.fps || 60,
        node,
      );
      if (!count) {
        undo.pop();
        historiaT.pop();
        msg('No hay pistas compatibles para pegar');
        break;
      }
      if (session.bottom !== 'Grafo nodal') timeline();
      changed();
      msg(
        `${count} ${count === 1 ? 'cuadro clave pegado' : 'cuadros clave pegados'}`,
      );
      break;
    }
    case 'setLoopIn': {
      const cv = session.project.canvas,
        dur = duracion(),
        step = 1 / (cv.fps || 60),
        val = clamp(
          b != null && Number.isFinite(+b) ? +b : time(),
          0,
          Math.max(0, dur - step),
        );
      push();
      cv.loopIn = +val.toFixed(4);
      if (cv.loopOut != null && cv.loopOut <= cv.loopIn) delete cv.loopOut;
      session.timelineLoopIn = cv.loopIn;
      session.timelineLoopOut = cv.loopOut ?? null;
      if (session.bottom !== 'Grafo nodal') timeline();
      changed();
      sync('TRANSPORT_SYNC');
      break;
    }
    case 'setLoopOut': {
      const cv = session.project.canvas,
        dur = duracion(),
        step = 1 / (cv.fps || 60),
        val = clamp(
          b != null && Number.isFinite(+b) ? +b : time(),
          Math.min(dur, step),
          dur,
        );
      push();
      cv.loopOut = +val.toFixed(4);
      if (cv.loopIn != null && cv.loopIn >= cv.loopOut) delete cv.loopIn;
      session.timelineLoopIn = cv.loopIn ?? null;
      session.timelineLoopOut = cv.loopOut;
      if (session.bottom !== 'Grafo nodal') timeline();
      changed();
      sync('TRANSPORT_SYNC');
      break;
    }
    case 'clearLoopRange': {
      const cv = session.project.canvas;
      if (
        cv.loopIn == null &&
        cv.loopOut == null &&
        session.timelineLoopIn == null &&
        session.timelineLoopOut == null
      )
        break;
      push();
      delete cv.loopIn;
      delete cv.loopOut;
      session.timelineLoopIn = null;
      session.timelineLoopOut = null;
      if (session.bottom !== 'Grafo nodal') timeline();
      changed();
      sync('TRANSPORT_SYNC');
      break;
    }
    case 'toggleTrackMute': {
      const tr = session.project.timeline.tracks[i];
      if (!tr) break;
      push();
      tr.muted = !tr.muted;
      if (session.bottom !== 'Grafo nodal') timeline();
      changed();
      break;
    }
    case 'extra':
      push();
      if (b === 'paradas') {
        if (p.paradas.length < 8) p.paradas.push('#12ceab');
      } else p.anillos.push({ ...rings[0], radio: 200 });
      inspect();
      changed();
      break;
    case 'remove':
      if (p[b].length > (b === 'paradas' ? 2 : 1)) {
        push();
        p[b].splice(+c, 1);
        inspect();
        changed();
      }
      break;
    case 'ring': {
      let r = p.anillos[i];
      modal(
        'Anillo ' + (i + 1),
        Object.entries(r)
          .map(([k, x]) => control(k, x, 9))
          .join(''),
      );
      all('#content [data-key]').forEach(
        (el) =>
          (el.oninput = () => {
            push('ring');
            r[el.dataset.key] =
              el.type === 'checkbox'
                ? el.checked
                : el.type === 'number' || el.type === 'range'
                  ? +el.value
                  : el.value;
            changed();
            inspect();
          }),
      );
      break;
    }
    case 'addkey': {
      if (!p) {
        msg('Seleccioná un nodo primero');
        break;
      }
      let k = $('#trackParam')?.value;
      if (!k || typeof p[k] !== 'number') {
        msg('El nodo no tiene parámetros numéricos');
        break;
      }
      push();
      keyframe(k);
      break;
    }
    case 'key':
      close();
      push();
      keyframe(b);
      break;
    case 'editKey':
      editorCurva(Number(b), Number(c));
      break;
    case 'guardarKey': {
      const trackIdx = Number(b),
        kIdx = Number(c);
      let t = session.project.timeline.tracks[trackIdx],
        k = t?.keys[kIdx],
        v = +$('#keyval').value,
        nt = +$('#keytime').value;
      if (!k) return close();
      if (!Number.isFinite(v) || !Number.isFinite(nt))
        return msg('Tiempo o valor inválido');
      push();
      let curve = $('#keyCurve')?.value;
      if (curves.includes(curve)) t.curve = curve;
      t.keys = ponerClave(
        t.keys.filter((_, j) => j !== kIdx),
        clamp(nt, 0, duracion()),
        v,
        duracion(),
      );
      close();
      timeline();
      changed();
      break;
    }
    case 'borrarKey': {
      const trackIdx = Number(b),
        kIdx = Number(c);
      let t = session.project.timeline.tracks[trackIdx];
      if (!t || !Number.isInteger(kIdx) || kIdx < 0 || kIdx >= t.keys.length)
        return close();
      push();
      t.keys.splice(kIdx, 1);
      limpiarPistasVacias();
      close();
      timeline();
      changed();
      break;
    }
    case 'delTrack':
      close();
      push();
      session.project.timeline.tracks.splice(i, 1);
      timeline();
      changed();
      break;
    case 'link': {
      close();
      if (!n) break;
      push();
      let prev = n.links ? copy(n.links) : null;
      if (aplicarLink(n, b, { source: c }))
        msg('Mapeo creado: ' + def(node(c)).name + ' → ' + label(b));
      else {
        if (prev) n.links = prev;
        else delete n.links;
        msg('Revisá la fuente y el parámetro de destino');
      }
      changed();
      wires();
      inspect();
      break;
    }
    case 'unlink':
      close();
      if (!n) break;
      push();
      if (n.links) delete n.links[b];
      if (n.links && !Object.keys(n.links).length) delete n.links;
      session.project.midiBindings = session.project.midiBindings.filter(
        (m) => m.nodeId !== n.id || m.key !== b,
      );
      changed();
      wires();
      inspect();
      break;
    case 'learn':
      close();
      session.learn = { nodeId: session.selected, key: b };
      midiStart();
      break;
    case 'midi':
      midiStart();
      break;
    case 'mic':
      microphone();
      break;
    case 'import':
    case 'uploadFont':
    case 'uploadImage':
      close();
      $('#file').accept =
        a === 'import'
          ? '.json,.csv,.txt'
          : a === 'uploadFont'
            ? '.woff,.woff2,.ttf,.otf'
            : '.png,.jpg,.jpeg,.webp,.svg';
      $('#file').click();
      break;
    case 'imgMode': {
      close();
      let src = find(1) || add(1),
        image = find(3),
        v = add(11);
      v.params.modo = modes.split('|')[i];
      connect(src, v, 0);
      connect(image, v, 1);
      if (find(31)) connect(v, find(31));
      session.project.graph.displayNodeId = find(33)?.id || v.id;
      layout();
      refresh();
      fitGraph();
      changed();
      break;
    }
    case 'font': {
      let v = targetFont();
      if (v) {
        push();
        v.params.fuente = fonts[i];
        inspect();
        changed();
      }
      break;
    }
    case 'img': {
      let v = add(3);
      v.params.recursoId = [...images.keys()][i];
      inspect();
      changed();
      break;
    }
    case 'rmFont':
    case 'rmImage': {
      let font = a === 'rmFont',
        id = font ? fonts[i] : [...images.keys()][i];
      if (!(await confirmar('Eliminar recurso', '¿Eliminar ' + id + '?')))
        break;
      if (font) {
        let f = custom.get(id);
        if (f) document.fonts.delete(f);
        fonts.splice(i, 1);
        custom.delete(id);
        metrics.clear();
        glyphBits.clear();
      } else images.delete(id);
      await store(font ? 2 : 3, 'delete', id);
      inspect();
      catalog();
      changed();
      break;
    }
    case 'palette': {
      push();
      let [, bg, fg, accent] = palettes[i],
        z = 0;
      for (let v of nodes()) {
        if (idx(v) === 31) v.params.colorFondo = '#' + bg;
        if (v.params.color) v.params.color = '#' + (z++ ? accent : fg);
      }
      inspect();
      changed();
      break;
    }
  }
}

export { act };
