import { bezierAt, handles } from './engine/bezier.js';
import { clamp, lerp } from './primitivas.js';
import { ease } from './geometria.js';

export const CURVAS = [
  'Lineal',
  'Bézier',
  'Suave',
  'Acelerar',
  'Desacelerar',
  'Elástica',
  'Rebote',
  'Escalón',
];

const EPS = 1e-9;
const num = (v, fallback) => {
  const x = Number(v);
  return Number.isFinite(x) ? x : fallback;
};

export function normalizarPista(tr, duracion = 10) {
  if (!tr || typeof tr !== 'object' || typeof tr.key !== 'string') return null;
  if (typeof tr.nodeId !== 'string' || !tr.nodeId) return null;
  const dur = num(duracion, 10) > 0 ? num(duracion, 10) : 10;
  const keys = [];
  if (Array.isArray(tr.keys))
    for (const raw of tr.keys) {
      if (!raw || typeof raw !== 'object') continue;
      if (!Number.isFinite(raw.t) || !Number.isFinite(raw.v)) continue;
      keys.push({ t: clamp(raw.t, 0, dur), v: raw.v });
    }
  keys.sort((a, b) => a.t - b.t);
  const dedup = [];
  for (const k of keys) {
    if (dedup.length && Math.abs(dedup.at(-1).t - k.t) <= EPS)
      dedup[dedup.length - 1] = k;
    else dedup.push(k);
  }
  return {
    ...tr,
    curve: CURVAS.includes(tr.curve) ? tr.curve : 'Lineal',
    ...(tr.curve === 'Bézier' ? { handles: handles(tr.handles) } : {}),
    ...(typeof tr.muted === 'boolean' ? { muted: tr.muted } : {}),
    keys: dedup,
  };
}

export function normalizarTimeline(timeline, duracion = 10) {
  const merged = new Map();
  if (Array.isArray(timeline?.tracks))
    for (const raw of timeline.tracks) {
      const tr = normalizarPista(raw, duracion);
      if (!tr) continue;
      const id = tr.nodeId + '\0' + tr.key;
      const prev = merged.get(id);
      if (!prev) merged.set(id, tr);
      else {
        prev.keys = normalizarPista(
          { ...prev, keys: [...prev.keys, ...tr.keys] },
          duracion,
        ).keys;
        if (tr.curve !== 'Lineal') prev.curve = tr.curve;
        if (typeof tr.muted === 'boolean')
          prev.muted = Boolean(prev.muted || tr.muted);
      }
    }
  return {
    ...(timeline || {}),
    tracks: [...merged.values()].filter((tr) => tr.keys.length),
  };
}

export function ponerClave(keys, t, v, duracion = 10) {
  const dur = num(duracion, 10) > 0 ? num(duracion, 10) : 10;
  const tiempo = clamp(num(t, 0), 0, dur);
  const out = [];
  if (Array.isArray(keys))
    for (const k of keys) {
      if (!k || !Number.isFinite(k.t) || !Number.isFinite(k.v)) continue;
      if (Math.abs(k.t - tiempo) <= EPS) continue;
      out.push({ t: clamp(k.t, 0, dur), v: k.v });
    }
  out.push({ t: tiempo, v: num(v, 0) });
  out.sort((a, b) => a.t - b.t);
  return out;
}

export function evaluarPista(track, t, fallback = 0) {
  if (!track || !Array.isArray(track.keys) || !track.keys.length)
    return fallback;
  const a = track.keys;
  const q = Number.isFinite(t) ? t : 0;
  let lo = 0,
    hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid].t < q) lo = mid + 1;
    else hi = mid;
  }
  if (lo < a.length && Math.abs(a[lo].t - q) <= EPS) return a[lo].v;
  if (lo === 0) return a[0].v;
  if (lo === a.length) return a[a.length - 1].v;
  const k0 = a[lo - 1],
    k1 = a[lo],
    dt = k1.t - k0.t;
  if (dt <= EPS) return k1.v;
  const u = clamp((q - k0.t) / dt, 0, 1);
  return lerp(
    k0.v,
    k1.v,
    track.curve === 'Bézier'
      ? bezierAt(u, track.handles)
      : ease(u, track.curve),
  );
}

export function leerLink(raw) {
  if (typeof raw === 'string' && raw)
    return {
      source: raw,
      amount: 1,
      offset: 0,
      mode: 'sum',
      enabled: true,
    };
  if (!raw || typeof raw !== 'object') return null;
  const source = typeof raw.source === 'string' ? raw.source : null;
  if (!source) return null;
  return {
    source,
    amount: num(raw.amount, 1),
    offset: num(raw.offset, 0),
    mode: raw.mode === 'set' ? 'set' : 'sum',
    enabled: raw.enabled !== false,
    ...(raw.delayed === true ? { delayed: true } : {}),
  };
}

export function escribirLink(link) {
  const l = leerLink(link);
  return l ? { ...l } : null;
}

export function normalizarEnlaces(nodo) {
  if (!nodo || !nodo.links || typeof nodo.links !== 'object') return {};
  const out = {};
  for (const [k, raw] of Object.entries(nodo.links)) {
    const l = leerLink(raw);
    if (l) out[k] = l;
  }
  return out;
}

export function evaluarLink(raw, sourceValue, baseValue = 0) {
  const l = leerLink(raw);
  if (!l || !l.enabled) return baseValue;
  const s = Number.isFinite(+sourceValue) ? +sourceValue : 0;
  const delta = l.offset + s * l.amount;
  return l.mode === 'set' ? delta : num(baseValue, 0) + delta;
}

export function evaluarParametros(nodo, t, tracks = [], leerSenal = () => 0) {
  const p = { ...(nodo?.params || {}) };
  if (!nodo) return p;
  for (const tr of tracks)
    if (tr && !tr.muted && tr.nodeId === nodo.id && tr.key in p)
      p[tr.key] = evaluarPista(tr, t, p[tr.key]);
  for (const [k, raw] of Object.entries(nodo.links || {})) {
    const base = Number(p[k]);
    if (!Number.isFinite(base) || typeof p[k] !== 'number') continue;
    const l = leerLink(raw);
    if (!l || !l.enabled) continue;
    const sourceValue = leerSenal(l.source, l.delayed);
    if (sourceValue === undefined || sourceValue === null) continue;
    p[k] = evaluarLink(l, sourceValue, base);
  }
  return p;
}

export function valorBaseEn(nodo, key, t, tracks = []) {
  if (!nodo || typeof nodo.params?.[key] !== 'number') return 0;
  const tr = tracks.find(
    (x) => x && !x.muted && x.nodeId === nodo.id && x.key === key,
  );
  return tr ? evaluarPista(tr, t, nodo.params[key]) : nodo.params[key];
}
