import { floor, cos, sin, hypot } from '../ui/base.js';
import { T, clamp } from '../primitivas.js';
import { fbm, hash, noise } from '../ruido.js';

function field(p, t, f) {
  let d = f.data;
  if (!f.uv) {
    f.uv = new Float32Array(d.length * 2);
    for (let i = 0; i < d.length; i++) {
      f.uv[2 * i] = (i % 256) / 255;
      f.uv[2 * i + 1] = floor(i / 256) / 255;
    }
  }
  for (let i = 0; i < d.length; i++) {
    let u = f.uv[2 * i],
      v = f.uv[2 * i + 1],
      x = u * p.escalaX,
      y = v * p.escalaY,
      z = t * p.velocidad + p.semilla,
      a;
    switch (p.algoritmo) {
      case 'Bandas con grietas':
        a =
          0.5 +
          0.35 *
            cos(
              T * y +
                0.94 * sin(x * 2 + z) +
                0.45 * sin(x * 5 - z) +
                0.23 * sin(x * 10),
            ) +
          fbm(x * 4, y * 6 + z, p.octavas) * 0.35;
        break;
      case 'Anillos':
        a =
          0.5 + 0.5 * cos(15 * hypot(x - p.escalaX / 2, y - p.escalaY / 2) + z);
        break;
      case 'Ondas seno':
        a = 0.5 + 0.5 * sin(T * x + z + sin(T * y));
        break;
      case 'Gradiente lineal':
        a = u;
        break;
      case 'Voronoi':
        a = 2;
        for (let j = -1; j < 2; j++)
          for (let k = -1; k < 2; k++) {
            let h = (floor(x) + j) * 100 + floor(y) + k + p.semilla;
            a = Math.min(
              a,
              hypot(
                x - floor(x) - j - hash(h),
                y - floor(y) - k - hash(h + 999),
              ),
            );
          }
        break;
      case 'FBM':
        a = 0.5 + fbm(x + z, y, p.octavas);
        break;
      default:
        a = 0.5 + noise(x + z, y) * 0.6;
    }
    d[i] = clamp((a - 0.5) * p.contraste + 0.5);
  }
  f.sdf = null;
  f.picDirty = true;
  return f;
}

export { field };
