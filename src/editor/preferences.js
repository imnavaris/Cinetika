function pref(k, v) {
  try {
    if (v != null) localStorage.setItem('etn_' + k, v);
    return localStorage.getItem('etn_' + k);
  } catch {
    return null;
  }
}

export { pref };
