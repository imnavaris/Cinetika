import { floor, cos, sin } from '../ui/base.js';
import { T, clamp } from '../primitivas.js';
import { fbm, hash, noise } from '../ruido.js';

function field(p, t, f) {
  const w = f.width,
    h = f.height,
    d = f.data,
    sx = p.escalaX,
    sy = p.escalaY,
    z = t * p.velocidad + p.semilla,
    contraste = p.contraste,
    octavas = p.octavas,
    alg = p.algoritmo,
    invW = 1 / Math.max(1, w - 1),
    invH = 1 / Math.max(1, h - 1);

  if (!f.colWave || f.colWave.length !== w) f.colWave = new Float32Array(w);
  if (alg === 'Bandas con grietas') {
    for (let col = 0; col < w; col++) {
      const x = col * invW * sx;
      f.colWave[col] =
        0.94 * sin(x * 2 + z) + 0.45 * sin(x * 5 - z) + 0.23 * sin(x * 10);
    }
  }

  const halfX = sx * 0.5,
    halfY = sy * 0.5;
  for (let row = 0; row < h; row++) {
    const v = row * invH,
      y = v * sy,
      yTau = T * y,
      dy = y - halfY,
      dy2 = dy * dy,
      iy = floor(y),
      fy = y - iy,
      rowOff = row * w;

    for (let col = 0; col < w; col++) {
      const u = col * invW,
        x = u * sx;
      let a;
      switch (alg) {
        case 'Bandas con grietas':
          a =
            0.5 +
            0.35 * cos(yTau + f.colWave[col]) +
            fbm(x * 4, y * 6 + z, octavas) * 0.35;
          break;
        case 'Anillos': {
          const dx = x - halfX;
          a = 0.5 + 0.5 * cos(15 * Math.sqrt(dx * dx + dy2) + z);
          break;
        }
        case 'Ondas seno':
          a = 0.5 + 0.5 * sin(T * x + z + sin(yTau));
          break;
        case 'Gradiente lineal':
          a = u;
          break;
        case 'Voronoi': {
          const ix = floor(x),
            fx = x - ix;
          let minSq = 4;
          for (let j = -1; j < 2; j++) {
            const cellX = (ix + j) * 100 + p.semilla;
            for (let k = -1; k < 2; k++) {
              const hv = cellX + iy + k,
                px = 0.5 + 0.42 * sin(z + hash(hv) * T),
                py = 0.5 + 0.42 * Math.cos(z * 0.9 + hash(hv + 999) * T),
                dx = fx - j - px,
                dyv = fy - k - py,
                sq = dx * dx + dyv * dyv;
              if (sq < minSq) minSq = sq;
            }
          }
          a = Math.sqrt(minSq);
          break;
        }
        case 'FBM':
          a = 0.5 + fbm(x + z, y, octavas);
          break;
        default:
          a = 0.5 + noise(x + z, y) * 0.6;
      }
      d[rowOff + col] = clamp((a - 0.5) * contraste + 0.5);
    }
  }
  f.sdf = null;
  f.picDirty = true;
  return f;
}

export { field };
