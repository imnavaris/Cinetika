import { clamp, lerp, mod, T } from './primitivas.js';
import { noise, fbm, hash } from './ruido.js';
const { PI } = Math;
export const funcs = {
  clamp,
  lerp,
  mod,
  fract: (x) => mod(x, 1),
  invLerp: (a, b, x) => (x - a) / (b - a || 1),
  map: (x, a, b, c, d) => lerp(c, d, (x - a) / (b - a || 1)),
  smoothstep: (a, b, x) => {
    let u = clamp((x - a) / (b - a || 1));
    return u * u * (3 - 2 * u);
  },
  step: (a, x) => +(x >= a),
  pulse: (a, b, x) => +(a <= x && x < b),
  if: (c, a, b) => (c ? a : b),
  between: (x, a, b) => +(x >= a && x <= b),
  noise,
  noise3: noise,
  fbm,
  rand: hash,
  hash,
};
for (let f of 'sin cos tan asin acos atan atan2 sinh cosh tanh sqrt pow exp log abs sign floor ceil round trunc min max hypot'.split(
  ' ',
))
  funcs[f] = Math[f];
funcs.min = (...a) => (a.length ? Math.min(...a) : 0);
funcs.max = (...a) => (a.length ? Math.max(...a) : 0);
export const ops = {
  '||': (a, b) => +(a || b),
  '&&': (a, b) => +(a && b),
  '==': (a, b) => +(a === b),
  '!=': (a, b) => +(a !== b),
  '<': (a, b) => +(a < b),
  '>': (a, b) => +(a > b),
  '<=': (a, b) => +(a <= b),
  '>=': (a, b) => +(a >= b),
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
  '%': (a, b) => a % b,
  '^': (a, b) => a ** b,
};
export const vars =
  'i n u row col word x y nx ny r theta t dt frame beat mx my luma charCode sig rot size alpha visible scaleX scaleY'.split(
    ' ',
  );
export const exprCache = new Map();
export function compile(src) {
  if (exprCache.has(src)) return exprCache.get(src);
  let a = [
      ...String(src).matchAll(
        /(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[A-Za-z_]\w*|&&|\|\||[!<>=]=|\S/g,
      ),
    ],
    j = 0,
    tok = () => a[j]?.[0],
    error = (m) => {
      throw Error(
        `Error de sintaxis en columna ${(a[j]?.index ?? src.length) + 1}: ${m}`,
      );
    },
    eat = (s) => {
      if (tok() !== s) error(`se esperaba «${s}»`);
      j++;
    };
  function parse(min = 0) {
    let k = tok(),
      l;
    if (!k) error('falta un valor');
    j++;
    if (k === '(') {
      l = parse();
      eat(')');
    } else if (['+', '-', '!'].includes(k)) {
      let r = parse(9);
      l = (e) => (k === '-' ? -r(e) : k === '!' ? +!r(e) : +r(e));
    } else if (!Number.isNaN(+k)) l = () => +k;
    else if (vars.includes(k)) l = (e) => e[k];
    else if (['PI', 'TAU', 'E', 'PHI'].includes(k))
      l = () => ({ PI, TAU: T, E: Math.E, PHI: 1.61803398875 })[k];
    else if (Object.hasOwn(funcs, k)) {
      eat('(');
      let args = [];
      if (tok() !== ')') args.push(parse());
      while (tok() === ',') {
        j++;
        args.push(parse());
      }
      eat(')');
      l = (e) => funcs[k](...args.map((f) => f(e)));
    } else {
      j--;
      error('símbolo no reconocido: ' + k);
    }
    while (tok()) {
      let o = tok(),
        p = [
          '',
          '||',
          '&&',
          '== !=',
          '< > <= >=',
          '+ -',
          '* / %',
          '^',
        ].findIndex((s) => s.split(' ').includes(o));
      if (p < min || p < 1) break;
      j++;
      let r = parse(p + +(o !== '^')),
        left = l;
      l = (e) => ops[o](left(e), r(e));
    }
    if (!min && tok() === '?') {
      j++;
      let yes = parse();
      eat(':');
      let no = parse(),
        c = l;
      l = (e) => (c(e) ? yes(e) : no(e));
    }
    return l;
  }
  let f = parse();
  if (tok()) error('operador inesperado');
  if (exprCache.size > 512) exprCache.clear();
  exprCache.set(src, f);
  return f;
}
