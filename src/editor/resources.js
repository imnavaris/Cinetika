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
import { refresh } from './selection.js';
import { blank } from './examples.js';
import { store } from './storage.js';
import { load } from './project.js';
import { confirmar, modal } from '../components/dialog.js';
import { catalog } from '../ui/catalogue.js';

const palettes = [
  'Amanecer|331338|ffb19d|ffe9b7',
  'Río nocturno|091527|4ce6cf|ff8279',
  'Seda|f3c7c0|4b1f43|bb4367',
  'Ultramar|3023dc|f9efde|cdff3a',
  'Prensa|faf5eb|191717|ff3419',
  'Jardín|10291d|cdf357|f1cfe1',
  'Cobalto|07145c|c4deff|fb855e',
  'Anís|f6efb9|224133|f36a39',
  'Circuito|14151a|dfecfc|b4ff40',
  'Lavanda|dad6ff|2c2262|b03542',
  'Litoral|103246|ffb568|7addcb',
  'Cerámica|f5e9de|934539|154957',
  'Negro sobre blanco|ffffff|111111|e63946',
  'Negro sobre papel crema|f4efe6|161616|8c3b2b',
  'Blanco sobre negro|000000|ffffff|9ca3af',
  'Blanco sobre azul cianotipo|0d2b52|f0f6fc|7fb3d5',
  'Azul y rojo|f7f3e9|1e3a8a|ff5a5f',
  'Marrón sobre papel sepia|eae0cc|2b2118|7a5c43',
  'Gris técnico|e5e7eb|111827|2563eb',
  'Negro sobre amarillo|facc15|09090b|ffffff',
  'Claro sobre grafito|18181b|f4f4f5|38bdf8',
  'Crema sobre carbón|231f20|e8d8c3|d96b43',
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
      session.selected = n.id;
      session.selection = [];
      inspect();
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
          session.selected = n.id;
          session.selection = [n.id];
          inspect();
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
