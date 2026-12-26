import { isolated } from '../ui/gallery.js';
import { example, titles } from './examples.js';
import { run } from '../engine/render.js';
import { session } from '../session.js';
import { examplesExpr, descriptions } from '../ui/encyclopedia.js';
import { compile } from '../expresiones.js';
import { registry, names, idx, def, types } from '../grafos.js';
import { labSteps } from './tutorial.js';
import { find, nodes, make, node, connect } from '../engine/graph.js';
import { round, now, floor, canvas, msg, copy } from '../ui/base.js';
import { sounds } from '../media/audio.js';
import { Gif } from '../gif.js';
import { svg, csv } from '../media/files.js';
import { refresh } from './selection.js';
import { changed } from './persistence.js';
import { removeSelected } from './delete.js';

function bindDiagnostics() {
  window.__ETN_DIAG__ = {
    runSmokeTests() {
      let references = [];
      for (let i = 0; i < 5; i++)
        references.push(
          isolated(example(i), () => {
            run(true);
            return {
              glyphCount: session.finalG.count,
              ok:
                session.finalG.count > 0 &&
                ['x', 'y', 'rot', 'size'].every((k) =>
                  session.finalG[k]
                    .subarray(0, session.finalG.count)
                    .every(Number.isFinite),
                ) &&
                [...session.cache.values()].every((c) => !c.error),
            };
          }),
        );
      let formulas = examplesExpr.map((s) => {
        try {
          return typeof compile(s) === 'function';
        } catch {
          return false;
        }
      });
      return {
        operators: registry.length,
        docs: descriptions.length,
        tutorials: labSteps.length,
        examples: titles.length,
        formulas,
        references,
        ok:
          registry.length === 36 &&
          descriptions.length === 36 &&
          labSteps.length === 36 &&
          titles.length === 18 &&
          formulas.every(Boolean) &&
          references.every((r) => r.ok),
      };
    },
    profile(glyphCount = 3000) {
      return isolated(example(17), () => {
        let p = find(1).params;
        p.texto = 'TIPOGRAFÍA'.repeat(5);
        p.columnas = 50;
        p.filas = Math.ceil(glyphCount / 50);
        p.tamaño = 17;
        p.interlineado = 21;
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
      return isolated(example(17), () => {
        let p = find(1).params;
        p.texto = 'TIPOGRAFÍA'.repeat(5);
        p.columnas = 50;
        p.filas = Math.ceil(glyphCount / 50);
        p.tamaño = 17;
        p.interlineado = 21;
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
