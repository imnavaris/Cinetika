import { html, esc, msg, validProject } from '../ui/base.js';
import { section } from '../ui/fields.js';
import { btn } from '../components/controls.js';
import { fonts } from '../engine/fonts.js';
import { custom, images } from '../engine/generate.js';
import { sel, find, node, connect, edges } from '../engine/graph.js';
import { idx, defaults, outType, inputIndex, def, modes } from '../grafos.js';
import { metrics } from '../engine/glyphs.js';
import { glyphBits } from '../engine/raster.js';
import { session } from '../session.js';
import { add } from './operators.js';
import { push, changed } from './persistence.js';
import { inspect } from '../ui/inspector.js';
import { refresh, selectNode } from './selection.js';
import { blank } from './examples.js';
import { store } from './storage.js';
import { load } from './project.js';
import { confirmar, modal } from '../components/dialog.js';
import { catalog } from '../ui/catalogue.js';

const palettes = [
  'Monocromo claro|ffffff|111111|e63946',
  'Monocromo oscuro|000000|ffffff|9ca3af',
  'Hueso y tinta|f4efe6|161616|8c3b2b',
  'Cobalto y hueso|f2f1ed|0019ff|0a0a0c',
  'Cianotipo técnico|0d2b52|f0f6fc|7fb3d5',
  'Fósforo CRT|050c08|5cff8a|186e34',
  'Diario envejecido|e8ddc5|231c14|8a5f32',
  'Risografía rojo y azul|faf5eb|0035c8|ff2d55',
  'Risografía verde y rosa|f5f3ec|00875a|ff4f79',
  'Termografía|0b0618|ffae00|ff2266',
  'Grafito industrial|18181b|f4f4f5|38bdf8',
  'Alta visibilidad|facc15|09090b|ffffff',
  'Azul marino y crema|07145c|c4deff|fb855e',
  'Prensa bicolor|faf5eb|191717|ff3419',
  'Terminal ámbar|120d05|ffb000|ff6600',
  'Sodio nocturno|091527|4ce6cf|ff8279',
  'Papel kraft|d2b48c|21170e|7b3f00',
  'Acero frío|e5e7eb|111827|2563eb',
  'Carbón y ocre|231f20|e8d8c3|d96b43',
  'Ultramar y lima|3023dc|f9efde|cdff3a',
  'Botánico oscuro|10291d|cdf357|f1cfe1',
  'Bicolor azul y rojo|f7f3e9|1e3a8a|ff5a5f',
  'Espectro CMY|ffffff|00b4e6|ff008c',
  'Óxido y ceniza|1e1d1c|d6d1c8|c94a2a',
].map((x) => x.split('|'));

function resources() {
  html(
    '#catalog',
    section(
      'Tipografías',
      btn(
        'uploadFont',
        'plus',
        'Cargar tipografía',
        'border',
        'Cargar tipografía',
      ) +
        fonts
          .map(
            (f, j) =>
              `<div class="row spread"><button data-act="font:${j}">${esc(f)}</button>${custom.has(f) ? btn('rmFont:' + j, 'trash', 'Eliminar') : ''}</div>`,
          )
          .join(''),
    ) +
      section(
        'Imágenes',
        btn('uploadImage', 'plus', 'Cargar imagen', 'border', 'Cargar imagen') +
          [...images.keys()]
            .map(
              (k, j) =>
                `<div class="row spread"><button data-act="img:${j}">${esc(k)}</button>${btn('rmImage:' + j, 'trash', 'Eliminar')}</div>`,
            )
            .join(''),
      ) +
      section(
        'Paletas',
        palettes
          .map(
            ([s, a, b, c], j) =>
              `<button data-act="palette:${j}" class="palette"><span style="background:#${a};color:#${b}">Aa<i style="background:#${c}"></i></span>${s}</button>`,
          )
          .join(''),
      ),
  );
}

function targetFont() {
  return sel()?.params.fuente && idx(sel()) !== 29
    ? sel()
    : find(0) || find(1) || find(9);
}

async function register(r, i) {
  if (i === 2) {
    let face = await new FontFace(r.id, r.dataArrayBuffer).load();
    document.fonts.add(face);
    if (!fonts.includes(r.id)) fonts.push(r.id);
    custom.set(r.id, face);
    metrics.clear();
    glyphBits.clear();
  } else {
    let img = new Image(),
      url = URL.createObjectURL(r.dataBlob);
    img.src = url;
    try {
      await img.decode();
      images.set(r.id, img);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  session.dirty = true;
}

async function asset(file) {
  let id = file.name.replace(/\.[^.]+$/, '').replace(/[^\p{L}\d _-]/gu, ''),
    ext = file.name.split('.').at(-1).toLowerCase();
  try {
    if (ext === 'csv' || ext === 'txt') {
      let texto = (await file.text()).trim();
      if (!texto) throw 1;
      let n = sel() && idx(sel()) === 0 ? sel() : find(0) || add(0);
      push();
      n.params.texto = texto;
      selectNode(n.id);
      refresh();
      changed();
      msg('Texto importado · ' + id);
      return;
    }
    if (ext === 'json') {
      let p = JSON.parse(await file.text());
      if (!p.schemaVersion) {
        if (Array.isArray(p) && p.every((v) => typeof v === 'string')) {
          let n = sel() && idx(sel()) === 0 ? sel() : find(0) || add(0);
          push();
          n.params.texto = p.join('\n');
          selectNode(n.id);
          refresh();
          changed();
          msg('Texto importado · ' + id);
          return;
        }
        throw 1;
      }
      let base = blank(p.title);
      p = {
        ...base,
        ...p,
        canvas: { ...base.canvas, ...p.canvas },
        projection: { ...base.projection, ...p.projection },
      };
      for (let n of p.graph.nodes) {
        let d = defaults(idx(n));
        n.params = Object.fromEntries(
          Object.entries(d).map(([k, v]) => [
            k,
            typeof n.params?.[k] === typeof v ? n.params[k] : v,
          ]),
        );
      }
      let old = session.project,
        arr = p.graph.connections;
      p.graph.connections = [];
      session.project = p;
      try {
        for (let e of arr) {
          let a = node(e.fromNode),
            b = node(e.toNode);
          if (a && b && outType(a, e) && inputIndex(b, e) >= 0)
            connect(a, b, inputIndex(b, e), outType(a, e), true, true);
        }
      } finally {
        session.project = old;
      }
      if (!validProject(p)) throw 1;
      for (let i of [2, 3])
        for (let item of (i === 2 ? p.embeddedFonts : p.embeddedImages) || []) {
          let raw = Uint8Array.from(atob(item.data), (c) => c.charCodeAt(0)),
            r =
              i === 2
                ? { id: item.id, dataArrayBuffer: raw.buffer }
                : {
                    id: item.id,
                    dataBlob: new Blob([raw], { type: item.mimeType }),
                  };
          await register(r, i);
          await store(i, 'put', r);
        }
      delete p.embeddedFonts;
      delete p.embeddedImages;
      load(p);
      msg(
        'Proyecto importado · ' +
          (arr.length - edges().length) +
          ' conexiones descartadas',
      );
      return;
    }
    let i = ['woff', 'woff2', 'ttf', 'otf'].includes(ext) ? 2 : 3,
      r =
        i === 2
          ? { id, dataArrayBuffer: await file.arrayBuffer() }
          : { id, dataBlob: file };
    await register(r, i);
    await store(i, 'put', r);
    if (i === 2) {
      let n = targetFont();
      if (
        n &&
        (await confirmar(
          'Aplicar tipografía',
          '¿Aplicar ' + id + ' a ' + def(n).name + '?',
        ))
      ) {
        push();
        n.params.fuente = id;
        changed();
      }
    } else {
      let n = add(3);
      n.params.recursoId = id;
      modal(
        'Texto sobre imagen',
        modes
          .split('|')
          .map((s, j) => btn('imgMode:' + j, '', s, 'border'))
          .join('') + btn('close', '', 'Mantener imagen sin conectar'),
      );
    }
    inspect();
    catalog();
  } catch {
    msg('Formato de archivo no válido o no compatible');
  }
}

export { resources, register, targetFont, palettes, asset };
