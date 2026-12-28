const CAT = '3D y proyecciones';

function matrix3D(
  api,
  {
    texto,
    filas,
    columnas,
    fuente = 'Inter',
    tamaño = 20,
    peso = 600,
    color = '#164cde',
    mayúsculas = false,
  },
  expr,
  colorParams = null,
) {
  const g = api.addNode(1, 0, 0, {
    texto,
    filas,
    columnas,
    llenarLienzo: false,
    tracking: 0,
    interlineado: Math.max(18, Math.round(tamaño * 1.15)),
    alineación: 'centro',
    desfaseFila: 0,
    fuente,
    tamaño,
    peso,
    color,
    mayúsculas,
  });
  const m = api.addNode(26, 330, 0, expr);
  api.connect(g.id, m.id, 0);
  if (colorParams) {
    const c = api.addNode(19, 660, 0, colorParams);
    api.connect(m.id, c.id, 0);
    return c.id;
  }
  return m.id;
}

function proj3D({
  px,
  py,
  pz,
  ax,
  ay,
  fov = 920,
  cx = 540,
  cy = 675,
  scale = 1,
  scaleYMul = 1,
  depthRange = 640,
  alphaMin = 0.14,
  alphaMax = 1,
  rot = 'rot',
  extraScale = '1',
}) {
  const y1 = `(${py})*cos(${ax})-(${pz})*sin(${ax})`;
  const z1 = `(${py})*sin(${ax})+(${pz})*cos(${ax})`;
  const x2 = `(${px})*cos(${ay})+(${z1})*sin(${ay})`;
  const z2 = `-(${px})*sin(${ay})+(${z1})*cos(${ay})`;
  const p = `(${fov})/max(120,(${fov})+(${z2}))`;
  const aSpan = (alphaMax - alphaMin).toFixed(3);
  const out = {
    x: `${cx}+(${x2})*${p}`,
    y: `${cy}+(${y1})*${p}`,
    scaleX: `${scale}*${p}*(${extraScale})`,
    scaleY: `${(scale * scaleYMul).toFixed(3)}*${p}*(${extraScale})`,
    alpha: `clamp(${alphaMin}+${aSpan}*(0.5-(${z2})/${depthRange}),${alphaMin},${alphaMax})`,
  };
  if (rot !== 'rot') out.rot = rot;
  return out;
}

const edgeSelect = (e, cases) => {
  let out = cases[cases.length - 1];
  for (let idx = cases.length - 2; idx >= 0; idx--) {
    out = `(${e}==${idx}?(${cases[idx]}):(${out}))`;
  }
  return out;
};

const cubeE = 'mod(row,12)';
const cubeS = '(col/23)';
const cubeL = `lerp(-230,230,${cubeS})`;
const cubePx = edgeSelect(cubeE, [
  cubeL,
  '230',
  cubeL,
  '-230',
  cubeL,
  '230',
  cubeL,
  '-230',
  '-230',
  '230',
  '230',
  '-230',
]);
const cubePy = edgeSelect(cubeE, [
  '-230',
  '-230',
  '230',
  '230',
  '-230',
  '-230',
  '230',
  '230',
  cubeL,
  cubeL,
  cubeL,
  cubeL,
]);
const cubePz = edgeSelect(cubeE, [
  '-230',
  '-230',
  '-230',
  '-230',
  '230',
  '230',
  '230',
  '230',
  '-230',
  '-230',
  '230',
  '230',
]);

const prismE = 'mod(row,9)';
const prismS = '(col/23)';
const prismX0 = '0';
const prismY0 = '-250';
const prismX1 = '220';
const prismY1 = '180';
const prismX2 = '-220';
const prismY2 = '180';
const prismPx = edgeSelect(prismE, [
  `lerp(${prismX0},${prismX1},${prismS})`,
  `lerp(${prismX1},${prismX2},${prismS})`,
  `lerp(${prismX2},${prismX0},${prismS})`,
  `lerp(${prismX0},${prismX1},${prismS})`,
  `lerp(${prismX1},${prismX2},${prismS})`,
  `lerp(${prismX2},${prismX0},${prismS})`,
  prismX0,
  prismX1,
  prismX2,
]);
const prismPy = edgeSelect(prismE, [
  `lerp(${prismY0},${prismY1},${prismS})`,
  `lerp(${prismY1},${prismY2},${prismS})`,
  `lerp(${prismY2},${prismY0},${prismS})`,
  `lerp(${prismY0},${prismY1},${prismS})`,
  `lerp(${prismY1},${prismY2},${prismS})`,
  `lerp(${prismY2},${prismY0},${prismS})`,
  prismY0,
  prismY1,
  prismY2,
]);
const prismPz = edgeSelect(prismE, [
  '-190',
  '-190',
  '-190',
  '190',
  '190',
  '190',
  `lerp(-190,190,${prismS})`,
  `lerp(-190,190,${prismS})`,
  `lerp(-190,190,${prismS})`,
]);

const pyrE = 'mod(row,8)';
const pyrS = '(col/23)';
const pyrL = `lerp(-240,240,${pyrS})`;
const pyrPx = edgeSelect(pyrE, [
  pyrL,
  '240',
  pyrL,
  '-240',
  `lerp(-240,0,${pyrS})`,
  `lerp(240,0,${pyrS})`,
  `lerp(240,0,${pyrS})`,
  `lerp(-240,0,${pyrS})`,
]);
const pyrPy = edgeSelect(pyrE, [
  '210',
  '210',
  '210',
  '210',
  `lerp(210,-250,${pyrS})`,
  `lerp(210,-250,${pyrS})`,
  `lerp(210,-250,${pyrS})`,
  `lerp(210,-250,${pyrS})`,
]);
const pyrPz = edgeSelect(pyrE, [
  '-240',
  pyrL,
  '240',
  pyrL,
  `lerp(-240,0,${pyrS})`,
  `lerp(-240,0,${pyrS})`,
  `lerp(240,0,${pyrS})`,
  `lerp(240,0,${pyrS})`,
]);

export const proyecciones3dDemos = [
  {
    title: 'Toroide',
    category: CAT,
    bg: {
      colorFondo: '#f4efe6',
      textura: 'Papel algodón',
      opacidadTextura: 0.08,
    },
    build(api) {
      const A = '((col/36)*TAU+t*0.42)';
      const B = '((row/22)*TAU+t*0.88)';
      return matrix3D(
        api,
        {
          texto: 'TOROIDE·',
          filas: 22,
          columnas: 36,
          tamaño: 22,
          peso: 700,
          color: '#164cde',
          mayúsculas: true,
        },
        proj3D({
          px: `(255+108*cos(${B}))*cos(${A})`,
          py: `108*sin(${B})`,
          pz: `(255+108*cos(${B}))*sin(${A})`,
          ax: '0.62+0.18*sin(t*0.55)',
          ay: 't*0.36',
          fov: 940,
          depthRange: 720,
          alphaMin: 0.14,
          alphaMax: 1,
          scale: 1.08,
          rot: `0.28*sin(${A}+t*0.5)`,
        }),
      );
    },
  },
  {
    title: 'Esfera geodésica 3D',
    category: CAT,
    bg: {
      colorFondo: '#0e1116',
      textura: 'Grano fílmico',
      opacidadTextura: 0.06,
    },
    build(api) {
      const phi = '((row/19)*PI-PI*0.5)';
      const lam = '((col/34)*TAU+t*0.55)';
      return matrix3D(
        api,
        {
          texto: '+·○•',
          filas: 20,
          columnas: 34,
          fuente: 'IBM Plex Mono',
          tamaño: 20,
          peso: 600,
          color: '#60e4cc',
        },
        proj3D({
          px: `335*cos(${phi})*cos(${lam})`,
          py: `335*sin(${phi})`,
          pz: `335*cos(${phi})*sin(${lam})`,
          ax: '0.35+0.25*sin(t*0.4)',
          ay: 't*0.42',
          fov: 960,
          depthRange: 660,
          alphaMin: 0.12,
          alphaMax: 1,
          scale: 1.05,
        }),
      );
    },
  },
  {
    title: 'Cubo wireframe en rotación',
    category: CAT,
    bg: {
      colorFondo: '#f5f2eb',
      textura: 'Cuadrícula',
      opacidadTextura: 0.07,
    },
    build(api) {
      return matrix3D(
        api,
        {
          texto: '■·+',
          filas: 12,
          columnas: 24,
          fuente: 'IBM Plex Mono',
          tamaño: 22,
          peso: 700,
          color: '#111111',
        },
        proj3D({
          px: cubePx,
          py: cubePy,
          pz: cubePz,
          ax: '0.52+t*0.48',
          ay: 't*0.64',
          fov: 980,
          depthRange: 680,
          alphaMin: 0.2,
          alphaMax: 1,
          scale: 1.15,
          rot: 't*0.35',
        }),
      );
    },
  },
  {
    title: 'Doble hélice 3D',
    category: CAT,
    bg: {
      colorFondo: '#0d1320',
      textura: 'Ninguna',
      opacidadTextura: 0,
    },
    build(api) {
      const s = '(col/35)';
      const strand = '(mod(row,2)*PI)';
      const rung = `(floor(row/2)-5)*38`;
      const ang = `(${s}*TAU*2.6+t*1.25+${strand})`;
      return matrix3D(
        api,
        {
          texto: 'ATCG·',
          filas: 12,
          columnas: 36,
          fuente: 'IBM Plex Mono',
          tamaño: 20,
          peso: 700,
          color: '#93c5fd',
        },
        proj3D({
          px: `195*cos(${ang})`,
          py: `(${s}-0.5)*920+${rung}*0.08`,
          pz: `195*sin(${ang})`,
          ax: '0.18*sin(t*0.5)',
          ay: 't*0.38',
          fov: 940,
          depthRange: 480,
          alphaMin: 0.16,
          alphaMax: 1,
          scale: 1.08,
        }),
        {
          modo: 'Por fila',
          paradas: ['#38bdf8', '#f472b6'],
          ángulo: 90,
          trazoColor: '#000000',
          trazoGrosor: 0,
          soloContorno: false,
        },
      );
    },
  },
  {
    title: 'Cilindro de texto giratorio',
    category: CAT,
    bg: {
      colorFondo: '#f4efe4',
      textura: 'Papel prensa',
      opacidadTextura: 0.08,
    },
    build(api) {
      const ang = '((col/32)*TAU+t*0.85+row*0.08)';
      return matrix3D(
        api,
        {
          texto: 'ROTACIÓN·3D·',
          filas: 16,
          columnas: 32,
          tamaño: 24,
          peso: 800,
          color: '#1b1b1e',
          mayúsculas: true,
        },
        proj3D({
          px: `310*sin(${ang})`,
          py: '(row-7.5)*50',
          pz: `310*cos(${ang})`,
          ax: '0.24*sin(t*0.4)',
          ay: '0.0',
          fov: 900,
          depthRange: 640,
          alphaMin: 0.1,
          alphaMax: 1,
          scale: 1.02,
          extraScale: `0.55+0.45*max(0,cos(${ang}))`,
        }),
      );
    },
  },
  {
    title: 'Cinta de Möbius',
    category: CAT,
    bg: {
      colorFondo: '#efe9dc',
      textura: 'Papel algodón',
      opacidadTextura: 0.09,
    },
    build(api) {
      const A = '((col/44)*TAU+t*0.35)';
      const w = '((row/11-0.5)*150)';
      const R = `(280+${w}*cos(${A}*0.5))`;
      return matrix3D(
        api,
        {
          texto: 'MÖBIUS·∞',
          filas: 12,
          columnas: 44,
          tamaño: 20,
          peso: 700,
          color: '#b91c1c',
          mayúsculas: true,
        },
        proj3D({
          px: `${R}*cos(${A})`,
          py: `${w}*sin(${A}*0.5)`,
          pz: `${R}*sin(${A})`,
          ax: '0.68+0.25*sin(t*0.48)',
          ay: 't*0.52',
          fov: 920,
          depthRange: 720,
          alphaMin: 0.16,
          alphaMax: 1,
          scale: 1.06,
          rot: `${A}*0.5`,
        }),
      );
    },
  },
  {
    title: 'Túnel hiperbólico',
    category: CAT,
    bg: {
      colorFondo: '#090b10',
      textura: 'Líneas CRT',
      opacidadTextura: 0.07,
    },
    build(api) {
      const ang = '((col/32)*TAU+t*0.4+row*0.09)';
      const z = 'mod((row/20)*980-t*260,980)-280';
      const rad = `(115+0.00072*(${z}-120)*(${z}-120))`;
      return matrix3D(
        api,
        {
          texto: '◎·○+',
          filas: 20,
          columnas: 32,
          fuente: 'IBM Plex Mono',
          tamaño: 22,
          peso: 700,
          color: '#e2e8f0',
        },
        proj3D({
          px: `${rad}*cos(${ang})`,
          py: `${rad}*sin(${ang})`,
          pz: z,
          ax: '0.0',
          ay: '0.0',
          fov: 520,
          depthRange: 980,
          alphaMin: 0.08,
          alphaMax: 1,
          scale: 0.92,
          rot: `${ang}+PI*0.5`,
        }),
      );
    },
  },
  {
    title: 'Plano en perspectiva con fuga',
    category: CAT,
    bg: {
      colorFondo: '#f6f3ee',
      textura: 'Papel algodón',
      opacidadTextura: 0.06,
    },
    build(api) {
      const gx = '((col/29-0.5)*1120)';
      const gz = 'mod((row/21)*1280-t*210,1280)-180';
      return matrix3D(
        api,
        {
          texto: 'FUGA·+·',
          filas: 22,
          columnas: 30,
          fuente: 'IBM Plex Mono',
          tamaño: 22,
          peso: 600,
          color: '#1e3a8a',
        },
        proj3D({
          px: gx,
          py: '220+32*sin(col*0.45+t*1.6)',
          pz: gz,
          ax: '0.18',
          ay: '0.12*sin(t*0.45)',
          fov: 540,
          cy: 640,
          depthRange: 1200,
          alphaMin: 0.1,
          alphaMax: 1,
          scale: 0.95,
        }),
      );
    },
  },
  {
    title: 'Nudo Lissajous 3D',
    category: CAT,
    bg: {
      colorFondo: '#111015',
      textura: 'Grano fílmico',
      opacidadTextura: 0.06,
    },
    build(api) {
      const A = '((col/48)*TAU+t*0.42+row*0.035)';
      return matrix3D(
        api,
        {
          texto: 'LISSAJOUS·',
          filas: 12,
          columnas: 48,
          tamaño: 18,
          peso: 600,
          color: '#fbbf24',
        },
        proj3D({
          px: `290*sin(3*${A})`,
          py: `290*sin(2*${A}+0.6)`,
          pz: `250*sin(5*${A})`,
          ax: '0.45+0.25*sin(t*0.5)',
          ay: 't*0.46',
          fov: 940,
          depthRange: 560,
          alphaMin: 0.18,
          alphaMax: 1,
          scale: 1.05,
        }),
        {
          modo: 'Por índice u',
          paradas: ['#fbbf24', '#f97316', '#ef4444'],
          ángulo: 0,
          trazoColor: '#000000',
          trazoGrosor: 0,
          soloContorno: false,
        },
      );
    },
  },
  {
    title: 'Anillo planetario inclinado',
    category: CAT,
    bg: {
      colorFondo: '#0b0e14',
      textura: 'Ninguna',
      opacidadTextura: 0,
    },
    build(api) {
      const isCore = '(row<8)';
      const phi = '((row/7)*PI-PI*0.5)';
      const lam = '((col/35)*TAU+t*0.4)';
      const rr = '(215+(row-8)*22)';
      const rang = '((col/35)*TAU+t*0.7+row*0.05)';
      return matrix3D(
        api,
        {
          texto: '•·◦○',
          filas: 18,
          columnas: 36,
          fuente: 'IBM Plex Mono',
          tamaño: 20,
          peso: 600,
          color: '#f5deb3',
        },
        proj3D({
          px: `(${isCore}?138*cos(${phi})*cos(${lam}):${rr}*cos(${rang}))`,
          py: `(${isCore}?138*sin(${phi}):0)`,
          pz: `(${isCore}?138*cos(${phi})*sin(${lam}):${rr}*sin(${rang}))`,
          ax: '0.48+0.12*sin(t*0.4)',
          ay: 't*0.28',
          fov: 980,
          depthRange: 760,
          alphaMin: 0.14,
          alphaMax: 1,
          scale: 1.04,
        }),
      );
    },
  },
  {
    title: 'Cono espiral ascendente',
    category: CAT,
    bg: {
      colorFondo: '#f5efe6',
      textura: 'Risografía',
      opacidadTextura: 0.06,
    },
    build(api) {
      const s = '(row/21)';
      const ang = `((col/27)*TAU+${s}*TAU*3.5-t*1.15)`;
      const rad = `(32+${s}*315)`;
      return matrix3D(
        api,
        {
          texto: 'ESPIRAL·',
          filas: 22,
          columnas: 28,
          tamaño: 20,
          peso: 700,
          color: '#0f766e',
          mayúsculas: true,
        },
        proj3D({
          px: `${rad}*cos(${ang})`,
          py: `(${s}-0.5)*760`,
          pz: `${rad}*sin(${ang})`,
          ax: '0.32+0.15*sin(t*0.5)',
          ay: 't*0.36',
          fov: 960,
          depthRange: 660,
          alphaMin: 0.16,
          alphaMax: 1,
          scale: 1.04,
        }),
      );
    },
  },
  {
    title: 'Prisma triangular rotatorio',
    category: CAT,
    bg: {
      colorFondo: '#f2f1ed',
      textura: 'Papel prensa',
      opacidadTextura: 0.07,
    },
    build(api) {
      return matrix3D(
        api,
        {
          texto: '▲·∆',
          filas: 9,
          columnas: 24,
          fuente: 'IBM Plex Mono',
          tamaño: 24,
          peso: 700,
          color: '#dc2626',
        },
        proj3D({
          px: prismPx,
          py: prismPy,
          pz: prismPz,
          ax: '0.42+0.35*sin(t*0.55)',
          ay: 't*0.72',
          fov: 960,
          depthRange: 640,
          alphaMin: 0.22,
          alphaMax: 1,
          scale: 1.12,
        }),
      );
    },
  },
  {
    title: 'Superficie senoidal 3D',
    category: CAT,
    bg: {
      colorFondo: '#0d1520',
      textura: 'Ninguna',
      opacidadTextura: 0,
    },
    build(api) {
      const gx = '((col/31-0.5)*680)';
      const gz = '((row/21-0.5)*680)';
      const gy = `115*sin(${gx}*0.011+t*1.6)*cos(${gz}*0.011-t*1.2)`;
      return matrix3D(
        api,
        {
          texto: '~≈·-',
          filas: 22,
          columnas: 32,
          fuente: 'IBM Plex Mono',
          tamaño: 20,
          peso: 600,
          color: '#38bdf8',
        },
        proj3D({
          px: gx,
          py: gy,
          pz: gz,
          ax: '0.68+0.14*sin(t*0.4)',
          ay: '0.45+t*0.28',
          fov: 960,
          depthRange: 800,
          alphaMin: 0.16,
          alphaMax: 1,
          scale: 1.05,
        }),
      );
    },
  },
  {
    title: 'Vórtice cónico',
    category: CAT,
    bg: {
      colorFondo: '#141118',
      textura: 'Grano fílmico',
      opacidadTextura: 0.06,
    },
    build(api) {
      const s = '(row/23)';
      const rad = `(40+340*pow(${s},1.35))`;
      const ang = `((col/31)*TAU+t*1.2+1.8*(1-${s}))`;
      return matrix3D(
        api,
        {
          texto: '>>··',
          filas: 24,
          columnas: 32,
          fuente: 'IBM Plex Mono',
          tamaño: 18,
          peso: 700,
          color: '#c084fc',
        },
        proj3D({
          px: `${rad}*cos(${ang})`,
          py: `(0.5-${s})*740`,
          pz: `${rad}*sin(${ang})`,
          ax: '0.46+0.15*sin(t*0.42)',
          ay: 't*0.32',
          fov: 920,
          depthRange: 720,
          alphaMin: 0.14,
          alphaMax: 1,
          scale: 1.05,
          rot: `${ang}`,
        }),
      );
    },
  },
  {
    title: 'Toroide invertido',
    category: CAT,
    bg: {
      colorFondo: '#0e1726',
      textura: 'Cianotipo',
      opacidadTextura: 0.09,
    },
    build(api) {
      const A = '((col/36)*TAU-t*0.48)';
      const B = '((row/22)*TAU-t*1.05)';
      const horn = `(165+185*cos(${B}))`;
      return matrix3D(
        api,
        {
          texto: 'INV·○·',
          filas: 22,
          columnas: 36,
          tamaño: 20,
          peso: 600,
          color: '#e0f2fe',
          mayúsculas: true,
        },
        proj3D({
          px: `${horn}*cos(${A})`,
          py: `215*sin(${B})`,
          pz: `${horn}*sin(${A})`,
          ax: '0.52+0.24*cos(t*0.5)',
          ay: '-t*0.38',
          fov: 900,
          depthRange: 720,
          alphaMin: 0.14,
          alphaMax: 1,
          scale: 1.06,
        }),
      );
    },
  },
  {
    title: 'Órbita elíptica 3D',
    category: CAT,
    bg: {
      colorFondo: '#0f1014',
      textura: 'Ninguna',
      opacidadTextura: 0,
    },
    build(api) {
      const ring = '(row/11)';
      const ang = `((col/35)*TAU+t*(0.55+0.35*${ring}))`;
      const tilt = `(${ring}-0.5)*1.9`;
      const px0 = `(360-row*14)*cos(${ang})`;
      const py0 = `(220-row*8)*sin(${ang})*sin(${tilt})`;
      const pz0 = `(220-row*8)*sin(${ang})*cos(${tilt})`;
      return matrix3D(
        api,
        {
          texto: '•·◦°',
          filas: 12,
          columnas: 36,
          fuente: 'IBM Plex Mono',
          tamaño: 20,
          peso: 700,
          color: '#fde68a',
        },
        proj3D({
          px: px0,
          py: py0,
          pz: pz0,
          ax: '0.35+0.2*sin(t*0.38)',
          ay: 't*0.35',
          fov: 940,
          depthRange: 640,
          alphaMin: 0.18,
          alphaMax: 1,
          scale: 1.1,
        }),
      );
    },
  },
  {
    title: 'Reloj de arena paramétrico',
    category: CAT,
    bg: {
      colorFondo: '#f4ece1',
      textura: 'Papel kraft',
      opacidadTextura: 0.08,
    },
    build(api) {
      const s = '(row/23-0.5)*2';
      const ang = '((col/32)*TAU+t*0.62)';
      const rad = `(48+250*abs(${s})+24*sin(t*1.2+${s}*3))`;
      return matrix3D(
        api,
        {
          texto: 'HORA·:',
          filas: 24,
          columnas: 32,
          tamaño: 18,
          peso: 700,
          color: '#7c2d12',
          mayúsculas: true,
        },
        proj3D({
          px: `${rad}*cos(${ang})`,
          py: `${s}*385`,
          pz: `${rad}*sin(${ang})`,
          ax: '0.28+0.18*sin(t*0.45)',
          ay: 't*0.4',
          fov: 960,
          depthRange: 620,
          alphaMin: 0.14,
          alphaMax: 1,
          scale: 1.06,
        }),
      );
    },
  },
  {
    title: 'Silla de montar hiperbólica',
    category: CAT,
    bg: {
      colorFondo: '#f4f4f1',
      textura: 'Papel algodón',
      opacidadTextura: 0.07,
    },
    build(api) {
      const gx = '((col/29-0.5)*2)';
      const gz = '((row/21-0.5)*2)';
      const gy = `210*(${gx}*${gx}-${gz}*${gz})`;
      return matrix3D(
        api,
        {
          texto: 'x²-y²·',
          filas: 22,
          columnas: 30,
          fuente: 'IBM Plex Mono',
          tamaño: 18,
          peso: 600,
          color: '#1d4ed8',
        },
        proj3D({
          px: `${gx}*310`,
          py: gy,
          pz: `${gz}*310`,
          ax: '0.62+0.16*sin(t*0.5)',
          ay: 't*0.44',
          fov: 960,
          depthRange: 760,
          alphaMin: 0.16,
          alphaMax: 1,
          scale: 1.05,
        }),
      );
    },
  },
  {
    title: 'Galaxia espiral inclinada',
    category: CAT,
    bg: {
      colorFondo: '#07090f',
      textura: 'Ninguna',
      opacidadTextura: 0,
    },
    build(api) {
      const arm = 'mod(row,4)';
      const rNorm = '(col/39)';
      const rad = `(24+${rNorm}*380)`;
      const ang = `(${arm}*PI*0.5+${rNorm}*TAU*1.65+t*0.52)`;
      const thick = `(hash(i)-0.5)*58*(1-${rNorm}*0.65)`;
      return matrix3D(
        api,
        {
          texto: '*·•+◦',
          filas: 16,
          columnas: 40,
          fuente: 'IBM Plex Mono',
          tamaño: 18,
          peso: 600,
          color: '#e2e8f0',
        },
        proj3D({
          px: `${rad}*cos(${ang})`,
          py: thick,
          pz: `${rad}*sin(${ang})`,
          ax: '0.78+0.14*sin(t*0.3)',
          ay: 't*0.18',
          fov: 940,
          depthRange: 780,
          alphaMin: 0.16,
          alphaMax: 1,
          scale: 1.08,
        }),
        {
          modo: 'Por índice u',
          paradas: ['#fef08a', '#93c5fd', '#c4b5fd'],
          ángulo: 0,
          trazoColor: '#000000',
          trazoGrosor: 0,
          soloContorno: false,
        },
      );
    },
  },
  {
    title: 'Pirámide de puntos',
    category: CAT,
    bg: {
      colorFondo: '#f7f3eb',
      textura: 'Diario viejo',
      opacidadTextura: 0.08,
    },
    build(api) {
      return matrix3D(
        api,
        {
          texto: '●•·',
          filas: 8,
          columnas: 24,
          tamaño: 24,
          peso: 700,
          color: '#18181b',
        },
        proj3D({
          px: pyrPx,
          py: pyrPy,
          pz: pyrPz,
          ax: '0.26+0.18*sin(t*0.55)',
          ay: 't*0.65',
          fov: 960,
          depthRange: 640,
          alphaMin: 0.22,
          alphaMax: 1,
          scale: 1.15,
        }),
      );
    },
  },
  {
    title: 'Onda radial en perspectiva',
    category: CAT,
    bg: {
      colorFondo: '#0e131b',
      textura: 'Fósforo verde',
      opacidadTextura: 0.06,
    },
    build(api) {
      const rr = '(34+row*19)';
      const ang = '((col/39)*TAU+t*0.25)';
      return matrix3D(
        api,
        {
          texto: '○·+•',
          filas: 19,
          columnas: 40,
          fuente: 'IBM Plex Mono',
          tamaño: 18,
          peso: 600,
          color: '#4ade80',
        },
        proj3D({
          px: `${rr}*cos(${ang})`,
          py: `78*sin(${rr}*0.042-t*3.1)`,
          pz: `${rr}*sin(${ang})`,
          ax: '0.72+0.12*sin(t*0.4)',
          ay: 't*0.2',
          fov: 940,
          depthRange: 780,
          alphaMin: 0.14,
          alphaMax: 1,
          scale: 1.06,
        }),
      );
    },
  },
  {
    title: 'Cúpula reticular',
    category: CAT,
    bg: {
      colorFondo: '#f2f5f9',
      textura: 'Cuadrícula',
      opacidadTextura: 0.06,
    },
    build(api) {
      const elev = '((row/15)*PI*0.52)';
      const az = '((col/35)*TAU+t*0.32)';
      return matrix3D(
        api,
        {
          texto: '┼─│·',
          filas: 16,
          columnas: 36,
          fuente: 'IBM Plex Mono',
          tamaño: 20,
          peso: 600,
          color: '#0f172a',
        },
        proj3D({
          px: `360*cos(${elev})*cos(${az})`,
          py: `190-335*sin(${elev})`,
          pz: `360*cos(${elev})*sin(${az})`,
          ax: '0.28+0.1*sin(t*0.4)',
          ay: 't*0.35',
          fov: 960,
          depthRange: 740,
          alphaMin: 0.16,
          alphaMax: 1,
          scale: 1.06,
        }),
      );
    },
  },
  {
    title: 'Bóveda de arcos',
    category: CAT,
    bg: {
      colorFondo: '#efeae2',
      textura: 'Papel algodón',
      opacidadTextura: 0.09,
    },
    build(api) {
      const arch = '((col/35)*PI)';
      const z = '((row/15-0.5)*760)';
      return matrix3D(
        api,
        {
          texto: 'ARCO·∩',
          filas: 16,
          columnas: 36,
          tamaño: 20,
          peso: 700,
          color: '#3f3f46',
          mayúsculas: true,
        },
        proj3D({
          px: `320*cos(${arch})`,
          py: `165-320*sin(${arch})`,
          pz: z,
          ax: '0.16+0.08*sin(t*0.45)',
          ay: '0.32*sin(t*0.5)',
          fov: 680,
          depthRange: 800,
          alphaMin: 0.14,
          alphaMax: 1,
          scale: 1.04,
        }),
      );
    },
  },
  {
    title: 'Cadena de aros entrelazados',
    category: CAT,
    bg: {
      colorFondo: '#101218',
      textura: 'Grano fílmico',
      opacidadTextura: 0.05,
    },
    build(api) {
      const ang = '((col/31)*TAU+t*0.65)';
      const isOdd = 'mod(row,2)';
      const ox = '(row-2)*148';
      return matrix3D(
        api,
        {
          texto: '○·◎',
          filas: 5,
          columnas: 32,
          fuente: 'IBM Plex Mono',
          tamaño: 24,
          peso: 700,
          color: '#60e4cc',
        },
        proj3D({
          px: `${ox}+118*cos(${ang})`,
          py: `(${isOdd}?118*sin(${ang}):0)`,
          pz: `(${isOdd}?0:118*sin(${ang}))`,
          ax: '0.54+0.2*sin(t*0.5)',
          ay: 't*0.38',
          fov: 960,
          depthRange: 720,
          alphaMin: 0.22,
          alphaMax: 1,
          scale: 1.12,
        }),
      );
    },
  },
];
