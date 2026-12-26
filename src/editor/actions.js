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
} from '../engine/graph.js';
import { graph, wires, fitGraph, graphZoom } from '../ui/graph.js';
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
import { example, layout } from './examples.js';
import { session } from '../session.js';
import { $, uid, msg, show, round, copy, esc, all } from '../ui/base.js';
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
      load(example(18));
      session.project.title = 'Sin título';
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
    case 'lab':
      lab(i);
      break;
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
      const { snapshot: back, restore: r } = session.tutorial;
      show('#tutorial', false);
      load(back);
      session.tutorial = null;
      if (r) {
        undo.push(...r.undo);
        redo.push(...r.redo);
        historiaT.push(...r.history);
        ({
          frame: session.frame,
          selected: session.selected,
          gx: session.gx,
          gy: session.gy,
          gz: session.gz,
          zoom: session.zoom,
          panX: session.panX,
          panY: session.panY,
          tab: session.tab,
          right: session.right,
          bottom: session.bottom,
        } = r);
        refresh();
        play(r.playing);
        session.dirty = true;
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
        `<label class="field">Volumen <input id="vol" type="range" min="0" max="100" value="${session.volume * 100}" style="--fill:${session.volume * 100}%"><span id="volValue">${round(session.volume * 100)}%</span></label><label class="field">Silencio (M)<input type="checkbox" id="mute" ${session.muted ? 'checked' : ''}></label><small>Muestra: Kenney · Interface Sounds · CC0</small>`,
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
    case 'pixel':
      session.pixelView = !session.pixelView;
      $('#sheet').classList.toggle('pixel', session.pixelView);
      bars();
      session.dirty = true;
      render(true);
      break;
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
      close();
      if (!target || !srcId || !dst || !ajustes) break;
      push();
      let prev = target.links ? copy(target.links) : null,
        ok = aplicarLink(target, dst, { source: srcId, ...ajustes });
      if (ok && oldKey && oldKey !== dst) delete target.links[oldKey];
      if (!ok) {
        if (prev) target.links = prev;
        else delete target.links;
        msg('Revisá la fuente y el parámetro de destino');
      } else {
        if (!Object.keys(target.links || {}).length) delete target.links;
        msg('Mapeo guardado: ' + def(node(srcId)).name + ' → ' + label(dst));
      }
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
      close();
      if (!src || !target || !dst || !ajustes) break;
      push();
      if (aplicarLink(target, dst, { source: src.id, ...ajustes }))
        msg('Mapeo creado: ' + def(src).name + ' → ' + label(dst));
      else msg('Revisá la fuente y el parámetro de destino');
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
    case 'resetSignal':
      session.cache.get(session.selected).history = [];
      session.dirty = true;
      break;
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
      if (p && b in p) {
        let dv = defaults(idx(n))?.[b];
        close();
        if (dv !== undefined) {
          push();
          setParam(b, copy(dv));
          inspect();
        }
      }
      break;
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
      editorCurva(i, c);
      break;
    case 'guardarKey': {
      let t = session.project.timeline.tracks[i],
        k = t?.keys[c],
        v = +$('#keyval').value,
        nt = +$('#keytime').value;
      if (!k) return close();
      if (!Number.isFinite(v) || !Number.isFinite(nt))
        return msg('Tiempo o valor inválido');
      push();
      let curve = $('#keyCurve')?.value;
      if (curves.includes(curve)) t.curve = curve;
      t.keys = ponerClave(
        t.keys.filter((_, j) => j !== c),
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
      let t = session.project.timeline.tracks[i];
      if (!t) return close();
      push();
      t.keys.splice(c, 1);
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
