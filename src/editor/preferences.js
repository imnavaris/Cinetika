const PREF_DEFAULTS = {
  theme: 'Orbit',
  accent: '',
  face: 'Archivo',
  size: 15,
  motion: 'on',
  layout: 'monitor',
  pin: '1',
  open: '1',
  grid: false,
  gridSize: 64,
  guide: false,
  rules: false,
  multiEntradas: true,
  loop: true,
  graphSnap: false,
  graphGridSize: 20,
  autoSave: true,
  autoSaveMs: 1500,
  renderDpr: 'auto',
  timelineSnap: false,
  uiSound: true,
  uiVolume: 0.25,
  defaultFormat: '4:5',
  defaultFps: 60,
  defaultBpm: 120,
};

const memPrefs = new Map();

function storageGet(key) {
  if (memPrefs.has(key)) return memPrefs.get(key);
  try {
    if (typeof localStorage !== 'undefined') return localStorage.getItem(key);
  } catch {}
  return null;
}

function storageSet(key, val) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, val);
      memPrefs.delete(key);
      return;
    }
  } catch {}
  memPrefs.set(key, val);
}

function storageRemove(key) {
  memPrefs.delete(key);
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
  } catch {}
}

function pref(k, v) {
  if (v != null) storageSet('etn_' + k, String(v));
  return storageGet('etn_' + k);
}

function parseValue(raw, defaultValue) {
  if (raw == null) return defaultValue;
  if (typeof defaultValue === 'boolean') {
    if (raw === 'true' || raw === '1') return true;
    if (raw === 'false' || raw === '0') return false;
    return defaultValue;
  }
  if (typeof defaultValue === 'number') {
    const n = Number(raw);
    return Number.isFinite(n) ? n : defaultValue;
  }
  return String(raw);
}

function getPref(k, fallback) {
  const def = fallback !== undefined ? fallback : PREF_DEFAULTS[k];
  let raw = storageGet('etn_' + k);
  if (raw == null) raw = storageGet('ck:' + k);
  if (raw == null) return def;
  return parseValue(raw, def);
}

function setPref(k, v) {
  if (v === undefined || v === null) {
    storageRemove('etn_' + k);
    storageRemove('ck:' + k);
    return PREF_DEFAULTS[k];
  }
  const s = String(v);
  storageSet('etn_' + k, s);
  if (k in PREF_DEFAULTS) storageSet('ck:' + k, s);
  return parseValue(s, PREF_DEFAULTS[k]);
}

function resetPrefs() {
  memPrefs.clear();
  for (const k of Object.keys(PREF_DEFAULTS)) {
    storageRemove('etn_' + k);
    storageRemove('ck:' + k);
  }
  storageRemove('etn_volume');
  storageRemove('etn_mute');
  return { ...PREF_DEFAULTS };
}

export { PREF_DEFAULTS, pref, getPref, setPref, resetPrefs };
