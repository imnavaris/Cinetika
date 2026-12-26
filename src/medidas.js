export function safeMeasure(q, c, size) {
  let measured = q.measureText(c).width,
    space = q.measureText(' ').width;
  return Number.isFinite(measured) &&
    measured > 0 &&
    measured <= size * 4 &&
    space < size
    ? measured
    : size * 0.6;
}
