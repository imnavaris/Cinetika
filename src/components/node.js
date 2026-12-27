export const cardWidth = (n) => n.width ?? 232;
export const cardHeight = (n) => n.height ?? 142;
export const portY = (n, list, i) =>
  16 + cardHeight(n) / 2 + (i - (list.length - 1) / 2) * 26;

export function resizeCard(
  event,
  n,
  card,
  zoom,
  { gesture, push, wires, changed },
) {
  const w = cardWidth(n),
    h = cardHeight(n);
  let active = false;
  gesture(
    event,
    (x, y) => {
      if (!active) push();
      active = true;
      n.width = Math.round(Math.min(560, Math.max(164, w + x / zoom)));
      n.height = Math.round(Math.min(420, Math.max(112, h + y / zoom)));
      card.style.width = n.width + 'px';
      card.style.height = n.height + 'px';
      const ins = [...card.querySelectorAll('.port[data-in]')];
      const outs = [...card.querySelectorAll('.port[data-out]')];
      ins.forEach((p, j) => {
        p.style.top = portY(n, ins, j) - 7 + 'px';
      });
      outs.forEach((p, j) => {
        p.style.top = portY(n, outs, j) - 7 + 'px';
      });
      wires();
    },
    () => {
      if (active) changed();
    },
  );
}

export function infoRows(element, values, active, label) {
  const keys = Object.keys(values).filter((k) => typeof values[k] === 'number');
  keys.sort((a, b) => Number(active.has(b)) - Number(active.has(a)));
  const lines = keys.slice(0, 6).map((k) => {
    const row = document.createElement('div');
    row.className = active.has(k) ? 'varying' : '';
    row.textContent = label(k);
    const number = document.createElement('b');
    number.textContent = Number(values[k].toFixed(3)).toString();
    row.append(number);
    return row;
  });
  element.replaceChildren(
    ...(lines.length ? lines : ['Sin valores numéricos']),
  );
}
