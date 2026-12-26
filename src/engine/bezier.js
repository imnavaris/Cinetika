export const defaultHandles = [0.32, 0, 0.68, 1];
export function handles(points) {
  return Array.isArray(points) &&
    points.length === 4 &&
    points.every((x) => Number.isFinite(x) && x >= 0 && x <= 1)
    ? points.slice()
    : defaultHandles.slice();
}
function cubic(t, a, b) {
  const q = 1 - t;
  return 3 * q * q * t * a + 3 * q * t * t * b + t ** 3;
}
export function bezierAt(x, points) {
  if (x <= 0 || x >= 1) return Math.min(1, Math.max(0, x));
  const [x1, y1, x2, y2] = handles(points);
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 22; i++) {
    const t = (lo + hi) / 2;
    if (cubic(t, x1, x2) < x) lo = t;
    else hi = t;
  }
  return cubic((lo + hi) / 2, y1, y2);
}
