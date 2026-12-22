export const hex = (g, i, s = '') =>
  '#' +
  [g[s + 'r'][i], g[s + 'g'][i], g[s + 'b'][i]]
    .map((v) =>
      (Number.isFinite(v) ? Math.max(0, Math.min(255, Math.round(v))) : 0)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
