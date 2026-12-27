import { session } from '../session.js';
import { copy, msg, stage, $ } from '../ui/base.js';
import { thumb } from '../ui/gallery.js';
import { sound } from '../media/audio.js';
import { sync } from '../media/projection.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const dbReady = new Promise((resolve) => {
  try {
    let r = indexedDB.open('EditorTipograficoDB', 1);
    r.onupgradeneeded = () => {
      for (let k of session.stores)
        if (!r.result.objectStoreNames.contains(k))
          r.result.createObjectStore(k, { keyPath: 'id' });
    };
    r.onsuccess = () => {
      session.db = r.result;
      resolve();
    };
    r.onerror = () => resolve();
  } catch {
    resolve();
  }
});

async function store(i, method = 'getAll', v) {
  await dbReady;
  let name = session.stores[i],
    m = (session.mem[i] ??= new Map());
  if (method === 'put') m.set(v.id, copy(v));
  if (method === 'delete') m.delete(v);
  if (session.db)
    try {
      let r = await new Promise((ok) => {
        let s = session.db.transaction(name, 'readwrite').objectStore(name),
          q = method === 'getAll' ? s.getAll() : s[method](v);
        q.onsuccess = () => ok({ v: method === 'put' ? true : q.result });
        q.onerror = () => ok(null);
      });
      if (r) return r.v;
      msg('No se pudo acceder al almacenamiento local');
      if (method === 'put') return false;
    } catch {
      msg('No se pudo acceder al almacenamiento local');
      if (method === 'put') return false;
    }
  return method === 'getAll' ? [...m.values()] : m.get(v);
}

async function save(explicit = false) {
  if (session.tutorial || stage) return;
  clearTimeout(session.auto);
  session.project.updatedAt = new Date().toISOString();
  let snap = copy(session.project);
  snap.thumbnailDataUrl = thumb();
  let ok = await store(0, 'put', snap);
  mirror(snap);
  if ($('#save')) {
    $('#save').title = ok && session.db ? 'Guardado' : 'Guardado en memoria';
    $('#save').style.color = 'var(--mint)';
  }
  if (explicit) {
    sound('save_ok');
    msg(
      ok && session.db
        ? 'Composición guardada'
        : 'Almacenamiento restringido: solo en memoria',
    );
  }
  sync('PROJECT_SAVED', { id: session.project.id, snap });
}

const MIRROR = 'cinetika:last';

function mirror(s) {
  try {
    if (!s || typeof s !== 'object') return;
    const sinMiniatura = { ...s };
    delete sinMiniatura.thumbnailDataUrl;
    localStorage.setItem(MIRROR, JSON.stringify(sinMiniatura));
  } catch {}
}

function restoreMirror() {
  try {
    let s = localStorage.getItem(MIRROR),
      p = s && JSON.parse(s);
    if (p?.graph?.nodes && p?.canvas) return p;
  } catch {}
  return null;
}

export { save, mirror, wait, store, restoreMirror };
