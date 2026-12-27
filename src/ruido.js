import { T, clamp } from './primitivas.js';
const { floor, cos, sin } = Math;

const LUT_SIZE = 1024,
  LUT_MASK = LUT_SIZE - 1,
  COS = new Float64Array(LUT_SIZE),
  SIN = new Float64Array(LUT_SIZE);
for (let i = 0; i < LUT_SIZE; i++) {
  const a = (i / LUT_SIZE) * T;
  COS[i] = cos(a);
  SIN[i] = sin(a);
}

function hashInt(i) {
  let a = (i + 0x6d2b79f5) | 0;
  a = Math.imul(a ^ (a >>> 15), a | 1);
  a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
  return (a ^ (a >>> 14)) >>> 0;
}

export function rng(s) {
  s = Number.isFinite(s) ? s : 0;
  return () => {
    let a = (s += 0x6d2b79f5);
    a = Math.imul(a ^ (a >>> 15), a | 1);
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(i) {
  let a = (Number.isFinite(i) ? i : 0) + 0x6d2b79f5;
  a = Math.imul(a ^ (a >>> 15), a | 1);
  a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
}

export function noise(x, y = 0, z = 0) {
  const s = (x + y) * 0.36602540378,
    i = floor(x + s),
    j = floor(y + s),
    u = (i + j) * 0.2113248654,
    a = x - i + u,
    b = y - j + u,
    i1 = a > b ? 1 : 0,
    j1 = a <= b ? 1 : 0,
    hasZ = z !== 0,
    cz = hasZ ? cos(z) : 1,
    sz = hasZ ? sin(z) : 0;

  let sum = 0;

  let t = 0.5 - a * a - b * b;
  if (t > 0) {
    const t2 = t * t,
      idx = (hashInt(i * 58313 + j * 12791) >>> 22) & LUT_MASK,
      gx = hasZ ? COS[idx] * cz - SIN[idx] * sz : COS[idx],
      gy = hasZ ? SIN[idx] * cz + COS[idx] * sz : SIN[idx];
    sum += t2 * t2 * (gx * a + gy * b);
  }

  const X1 = a - i1 + 0.2113248654,
    Y1 = b - j1 + 0.2113248654;
  t = 0.5 - X1 * X1 - Y1 * Y1;
  if (t > 0) {
    const t2 = t * t,
      idx = (hashInt((i + i1) * 58313 + (j + j1) * 12791) >>> 22) & LUT_MASK,
      gx = hasZ ? COS[idx] * cz - SIN[idx] * sz : COS[idx],
      gy = hasZ ? SIN[idx] * cz + COS[idx] * sz : SIN[idx];
    sum += t2 * t2 * (gx * X1 + gy * Y1);
  }

  const X2 = a - 1 + 0.4226497308,
    Y2 = b - 1 + 0.4226497308;
  t = 0.5 - X2 * X2 - Y2 * Y2;
  if (t > 0) {
    const t2 = t * t,
      idx = (hashInt((i + 1) * 58313 + (j + 1) * 12791) >>> 22) & LUT_MASK,
      gx = hasZ ? COS[idx] * cz - SIN[idx] * sz : COS[idx],
      gy = hasZ ? SIN[idx] * cz + COS[idx] * sz : SIN[idx];
    sum += t2 * t2 * (gx * X2 + gy * Y2);
  }

  return 70 * sum;
}

export function fbm(x, y, o = 3) {
  let r = 0,
    amp = 0.5;
  const oct = clamp(o, 1, 8);
  for (let j = 1; j <= oct; j++, x *= 2, y *= 2, amp *= 0.5)
    r += noise(x, y) * amp;
  return r;
}
