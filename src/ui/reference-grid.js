function drawReferenceGrid(q, W, H, step, scale, color) {
  let px = 1 / scale,
    line = (x, y, u, v) => {
      q.beginPath();
      q.moveTo(x, y);
      q.lineTo(u, v);
      q.stroke();
    };
  q.save();
  q.strokeStyle = color;
  q.lineWidth = px;
  for (let x = 0, i = 0; x <= W; x += step, i++) {
    q.globalAlpha = i % 4 === 0 ? 0.5 : 0.2;
    line(x, 0, x, H);
  }
  for (let y = 0, i = 0; y <= H; y += step, i++) {
    q.globalAlpha = i % 4 === 0 ? 0.5 : 0.2;
    line(0, y, W, y);
  }
  q.globalAlpha = 0.85;
  q.fillStyle = color;
  q.font = `${10 * px}px 'Archivo', sans-serif`;
  for (let x = 0; x <= W; x += step * 4)
    q.fillText(String(x), x + 3 * px, -6 * px);
  for (let y = 0; y <= H; y += step * 4)
    q.fillText(String(y), 4 * px, y - 4 * px);
  q.fillText(`RETÍCULA ${step} px`, 4 * px, H + 14 * px);
  q.restore();
}

export { drawReferenceGrid };
