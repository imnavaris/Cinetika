import { T, clamp } from './primitivas.js';
const { floor, cos, sin } = Math;
export function rng(s) {
  s = Number.isFinite(s) ? s : 0;
  return () => {
    let a = (s += 0x6d2b79f5);
    a = Math.imul(a ^ (a >>> 15), a | 1);
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash = (i) => rng(i)();
export function noise(x, y = 0, z = 0) {
  let s = (x + y) * 0.36602540378,
    i = floor(x + s),
    j = floor(y + s),
    u = (i + j) * 0.2113248654,
    a = x - i + u,
    b = y - j + u;
  function g(m, n) {
    let X = a - m + (m + n) * 0.2113248654,
      Y = b - n + (m + n) * 0.2113248654,
      t = 0.5 - X * X - Y * Y;
    if (t <= 0) return 0;
    let h = hash((i + m) * 58313 + (j + n) * 12791) * T + z;
    return t ** 4 * (cos(h) * X + sin(h) * Y);
  }
  return 70 * (g(0, 0) + g(+(a > b), +(a <= b)) + g(1, 1));
}
export function fbm(x, y, o = 3) {
  let r = 0;
  for (let j = 1; j <= clamp(o, 1, 8); j++, x *= 2, y *= 2)
    r += noise(x, y) / 2 ** j;
  return r;
}
