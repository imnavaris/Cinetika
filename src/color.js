export const hex = (g, i, s = '') =>
  '#' +
  ((g[s + 'r'][i] << 16) + (g[s + 'g'][i] << 8) + g[s + 'b'][i])
    .toString(16)
    .padStart(6, '0');
