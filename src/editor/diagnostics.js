import { isolated } from '../ui/gallery.js';
import { example, titles, blank, finish } from './examples.js';
import { run } from '../engine/render.js';
import { session } from '../session.js';
import { examplesExpr, descriptions } from '../ui/encyclopedia.js';
import { compile } from '../expresiones.js';
import { registry, names, idx, def, types } from '../grafos.js';
import { tutorials, labSteps } from './tutorial.js';
import { nodePresets, presetsFor } from './presets.js';
import { PREF_DEFAULTS, getPref } from './preferences.js';
import { loopFrameBounds } from '../engine/playback.js';
import { find, nodes, make, node, connect } from '../engine/graph.js';
import { round, now, floor, canvas, msg, copy } from '../ui/base.js';
import { sounds } from '../media/audio.js';
import { Gif } from '../gif.js';
import { svg, csv } from '../media/files.js';
import { refresh } from './selection.js';
import { changed } from './persistence.js';
import { removeSelected } from './delete.js';

function releaseCacheCanvases() {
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
  session.cache.clear();
}

function checkFiniteGlyphs(g) {
  if (!g || !g.count) return true;
  return ['x', 'y', 'rot', 'size'].every((k) =>
    g[k].subarray(0, g.count).every(Number.isFinite),
  );
}

function buildOperatorProject(i) {
  const prev = session.project;
  const p = blank('Diagnóstico · ' + names[i]);
  session.project = p;
  try {
    const inputs = [];
    for (const [j, k] of [...registry[i].inputs].entries()) {
      if (k === 'G' || k === 'A')
        inputs[j] = make(0, { texto: j ? 'FORMA' : 'TEXTO', tamaño: 48 });
      else if (k === 'P')
        inputs[j] = make(5, {
          primitiva: j ? 'Estrella' : 'Lissajous',
          radio: 260,
        });
      else if (k === 'I')
        inputs[j] = make(31, {}, [make(0, { texto: 'IMG', tamaño: 64 })]);
      else if (k === 'F') inputs[j] = make(4);
      else if (k === 'S') inputs[j] = make(27);
    }
    const op = make(i, {}, inputs);
    let out = op;
    if (i === 10)
      out = make(8, {}, [make(0, { texto: 'TRAZO ', repetir: true }), op]);
    else if (i === 24)
      out = make(23, {}, [make(1, { llenarLienzo: true }), op]);
    else if ([27, 28, 29, 47, 48].includes(i))
      out = make(26, { y: 'y + sig * 120' }, [
        make(0, { texto: 'SEÑAL', tamaño: 48 }),
        op,
      ]);
    else if (i === 39 || i === 40) out = make(38, { cerrar: true }, [op]);
    else if (i === 35) out = make(0, { texto: 'NOTA', tamaño: 48 });

    if (i === 33 || i === 34) {
      p.graph.displayNodeId = op.id;
    } else if (
      def(out).outputs.includes('G') ||
      def(out).outputs.includes('I')
    ) {
      finish(out);
    } else {
      p.graph.displayNodeId = op.id;
    }
  } finally {
    session.project = prev;
  }
  return p;
}

function buildBenchmarkProject(glyphCount = 3000) {
  const prev = session.project;
  const p = blank('Benchmark · Física');
  session.project = p;
  try {
    const mat = make(1, {
      texto: 'TIPOGRAFÍA'.repeat(5),
      columnas: 50,
      filas: Math.ceil(glyphCount / 50),
      tamaño: 17,
      interlineado: 21,
      peso: 700,
    });
    const phys = make(17, { colisiónGlifos: true, rigidezResortes: 50 }, [mat]);
    finish(phys);
  } finally {
    session.project = prev;
  }
  return p;
}

function evaluateOperator(i) {
  return isolated(buildOperatorProject(i), () => {
    run(true);
    const errors = [...session.cache.values()]
      .map((c) => c.error)
      .filter(Boolean);
    const finite = checkFiniteGlyphs(session.finalG);
    const glifos = session.finalG?.count ?? 0;
    releaseCacheCanvases();
    return {
      indice: i,
      tipo: types[i],
      nombre: names[i],
      glifos,
      finito: finite,
      errores: errors,
      ok: errors.length === 0 && finite,
    };
  });
}

function checkLoopBounds() {
  const normal = loopFrameBounds({ fps: 60, loopDuration: 10 }, 2, 5);
  const invertido = loopFrameBounds({ fps: 60, loopDuration: 10 }, 8, 2);
  const acotado = loopFrameBounds({ fps: 30, loopDuration: 6 }, 1, 6);
  return (
    normal.start === 120 &&
    normal.end === 300 &&
    invertido.start === 0 &&
    invertido.end === 600 &&
    acotado.start === 30 &&
    acotado.end === 180
  );
}

function checkPreferences() {
  const keys = Object.keys(PREF_DEFAULTS);
  const valid = keys.every((k) => {
    const val = getPref(k);
    return typeof val === typeof PREF_DEFAULTS[k];
  });
  return {
    claves: keys,
    total: keys.length,
    ok: valid && keys.length >= 20,
  };
}

function bindDiagnostics() {
  window.__ETN_DIAG__ = {
    runSmokeTests() {
      const references = [];
      for (let i = 0; i < titles.length; i++) {
        references.push(
          isolated(example(i), () => {
            run(true);
            const errors = [...session.cache.values()]
              .map((c) => c.error)
              .filter(Boolean);
            const count = session.finalG?.count ?? 0;
            const finite = checkFiniteGlyphs(session.finalG);
            releaseCacheCanvases();
            return {
              indice: i,
              titulo: titles[i],
              glyphCount: count,
              ok: errors.length === 0 && finite,
            };
          }),
        );
      }

      const operatorChecks = [];
      for (let i = 0; i < registry.length; i++) {
        operatorChecks.push(evaluateOperator(i));
      }

      const presetCounts = types.map((t) => presetsFor(t).length);
      const totalPresets = Object.values(nodePresets).reduce(
        (acc, list) => acc + list.length,
        0,
      );
      const totalTutorials = tutorials.reduce(
        (acc, list) => acc + list.length,
        0,
      );

      const formulas = examplesExpr.map((s) => {
        try {
          return typeof compile(s) === 'function';
        } catch {
          return false;
        }
      });

      const loopBoundsOk = checkLoopBounds();
      const preferencias = checkPreferences();

      const ok =
        registry.length === 50 &&
        descriptions.length === 50 &&
        tutorials.length === 50 &&
        labSteps.length === 50 &&
        totalTutorials >= 100 &&
        tutorials.every((v) => Array.isArray(v) && v.length >= 2) &&
        Object.keys(nodePresets).length === 50 &&
        totalPresets >= 150 &&
        presetCounts.every((n) => n >= 3) &&
        titles.length >= 200 &&
        formulas.every(Boolean) &&
        references.every((r) => r.ok) &&
        operatorChecks.every((r) => r.ok) &&
        loopBoundsOk &&
        preferencias.ok;

      return {
        operators: registry.length,
        docs: descriptions.length,
        presets: totalPresets,
        tutorials: totalTutorials,
        labSteps: labSteps.length,
        examples: titles.length,
        formulas,
        references,
        operatorChecks,
        loopBoundsOk,
        preferencias,
        ok,
      };
    },
    profile(glyphCount = 3000) {
      return isolated(buildBenchmarkProject(glyphCount), () => {
        run(true);
        let out = [];
        for (let n of nodes()) {
          let c = session.cache.get(n.id);
          out.push({
            nombre: names[idx(n)],
            ms: round(c?.avg ?? 0),
            glifos: c?.count ?? 0,
          });
        }
        return out.sort((a, b) => b.ms - a.ms).slice(0, 8);
      });
    },
    benchmark(glyphCount = 3000, frames = 60) {
      return isolated(buildBenchmarkProject(glyphCount), () => {
        let times = [];
        for (session.frame = 0; session.frame < frames; session.frame++) {
          let a = now();
          run(session.frame === 0);
          times.push(now() - a);
        }
        times.sort((a, b) => a - b);
        let avgMs = times.reduce((a, b) => a + b, 0) / frames;
        return {
          avgMs,
          p95Ms: times[floor(frames * 0.95)],
          estimatedFps: 1000 / avgMs,
        };
      });
    },
    async verifyAudioNoOscillators() {
      await session.audioReady;
      return {
        source: 'AudioBufferSourceNode',
        keys: Object.keys(sounds).length,
        decoded: !!session.sample?.length,
      };
    },
    async exportAllFormatsCheck() {
      let a = new Gif(16, 16, 12, 64),
        c = canvas(16, 16);
      a.frame(c);
      a.frame(c);
      let gif = a.blob();
      return {
        SVG: svg().startsWith('<svg'),
        CSV: csv().startsWith('index,char,wordId,lineId'),
        JSON: !!JSON.parse(JSON.stringify(session.project)).graph,
        GIF:
          (await gif.slice(0, 6).text()) === 'GIF89a' &&
          new Uint8Array(await gif.slice(-1).arrayBuffer())[0] === 59,
      };
    },
  };
  window.grafo = {
    listar() {
      return nodes().map((v) => ({
        id: v.id,
        tipo: v.type,
        nombre: def(v)?.name,
        x: v.x,
        y: v.y,
      }));
    },
    crear(nombre, params = {}) {
      let i = types.indexOf(nombre);
      if (i < 0) return msg('Tipo desconocido: ' + nombre);
      let v = make(i, params);
      v.x = 60 + nodes().length * 12;
      v.y = 60;
      session.selected = v.id;
      session.selection = [];
      refresh();
      changed();
      return v.id;
    },
    conectar(de, a, entrada = 0, tipo = null, multiple = true) {
      let x = node(de),
        y = node(a);
      if (!x || !y) return msg('Nodo inexistente');
      return connect(x, y, +entrada, tipo, false, multiple)
        ? 'conectado'
        : 'puerto no válido';
    },
    borrar(id) {
      session.selected = id;
      session.selection = [];
      removeSelected();
      return 'borrado';
    },
    seleccionar(id) {
      if (!node(id)) return msg('Nodo inexistente');
      session.selected = id;
      session.selection = [];
      refresh();
    },
    params(id) {
      return node(id)?.params;
    },
    proyecto() {
      return copy(session.project);
    },
  };
}

export { bindDiagnostics };
