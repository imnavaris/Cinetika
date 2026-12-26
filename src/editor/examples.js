import { uid, copy, PI } from '../ui/base.js';
import { corners, def } from '../grafos.js';
import { nodes, order, edges, make } from '../engine/graph.js';
import { cardHeight } from '../components/node.js';
import { session } from '../session.js';

const titles = [
  'Ref. 1 — Curva continua con bucle',
  'Ref. 2 — Anillos concéntricos con dial 360°',
  'Ref. 3 — Espirales en simetría cuádruple',
  'Ref. 4 — Grilla con tracking sinusoidal',
  'Ref. 5 — Campo denso con máscara de umbral',
  'Curva de Lissajous (3:4)',
  'Proyección de toroide',
  'Polígonos concéntricos (9 niveles)',
  'Espiral logarítmica áurea',
  'Doble hélice de dos cadenas',
  'Espiral de 5 brazos',
  'Silueta de ave (relleno y contorno)',
  'Silueta de pez con campo Curl',
  'Simetría bilateral de mariposa',
  'Curva sinusoidal con estrechamiento',
  'Tres capas en modo Multiplicar',
  'Dos bloques en modo Diferencia con feedback',
  'Simulación de gravedad, resortes y retorno elástico',
];

function blank(title) {
  return {
    schemaVersion: '1.0.0',
    id: uid(),
    title,
    author: '',
    notes: '',
    tags: [],
    createdAt: new Date().toISOString(),
    canvas: {
      width: 1080,
      height: 1350,
      preset: '4:5',
      fps: 60,
      bpm: 120,
      loopDuration: 10,
      seed: 42,
    },
    graph: { nodes: [], connections: [] },
    charOverrides: {},
    timeline: { tracks: [] },
    projection: {
      corners: copy(corners),
      softEdge: 0,
      invert: false,
      fadeSec: 0.4,
    },
    midiBindings: [],
  };
}

function layout() {
  let depth = {},
    groups = [],
    h = Math.max(142, ...nodes().map(cardHeight)) + 32;
  for (let n of order() || []) {
    let d = (depth[n.id] = Math.max(
      0,
      ...edges()
        .filter((e) => !e.delayed && e.toNode === n.id)
        .map((e) => depth[e.fromNode] + 1),
    ));
    (groups[d] ??= []).push(n);
  }
  groups.forEach((a, j) =>
    a.forEach((n, i) => {
      n.x = j * 330;
      n.y = (i - (a.length - 1) / 2) * h;
    }),
  );
}

function finish(a, p = {}) {
  if (!def(a).outputs.includes('I') || Object.keys(p).length)
    a = make(31, p, [a]);
  let { width: ancho, height: alto, preset: formato } = session.project.canvas;
  session.project.graph.displayNodeId = make(33, { ancho, alto, formato }, [
    a,
  ]).id;
  layout();
}

function example(j) {
  let previous = session.project;
  session.project = blank(titles[j]);
  let p = session.project,
    q = {},
    a,
    b,
    c,
    d,
    txt = (texto = 'TIPOGRAFÍA · ', tamaño = 21, params = {}) =>
      make(0, { texto, tamaño, repetir: true, copias: 60, ...params }),
    grid = (texto = 'FORMA Y ESPACIO ', params = {}) =>
      make(1, {
        texto,
        llenarLienzo: true,
        tamaño: 18,
        interlineado: 22,
        ...params,
      }),
    path = (a, b, params = {}) => make(8, params, [a, b]);
  try {
    if (j >= 2 && j <= 4) {
      p.canvas.height = j === 2 ? 1500 : 1400;
      p.canvas.preset = 'Personalizado';
    }
    switch (j) {
      case 0:
        a = path(
          txt('LOVE YOU ', 18, {
            fuente: 'Archivo Black',
            copias: 46,
            color: '#161616',
            mayúsculas: true,
          }),
          make(6, { suavizado: 0.85, subdivisiones: 1024 }),
          { espaciado: 1.2, compensarCurvatura: 0.65 },
        );
        q = {
          colorFondo: '#F4EFE6',
          textura: 'Papel algodón',
          opacidadTextura: 0.07,
          viñeta: 0.04,
        };
        break;
      case 1:
        a = make(
          15,
          {
            copias: 2,
            dx: 410,
            dy: 380,
            dRot: 12,
            origenX: -270,
            origenY: -265,
          },
          [
            make(21, {}, [
              make(2, { radio: 330, tamaño: 22, fuente: 'Archivo', peso: 700 }),
              make(9),
            ]),
          ],
        );
        break;
      case 2:
        a = make(14, { modo: 'Cuádruple XY' }, [
          path(
            txt(
              'YO SÍ QUE ME ALEGRO DE HABER CONOCIDO · LA ARMONÍA, EL TEMPO, EL ADAGIO · CON LA MÚSICA DE VIVALDI · LA TOCATA Y FUGA EN RE MENOR · ',
              14,
              {
                copias: 4,
                fuente: 'IBM Plex Sans Condensed',
                mayúsculas: true,
                color: '#1A1A1A',
              },
            ),
            make(7, {
              tipo: 'Cadena de volutas',
              vueltas: 1.65,
              radioInicio: 135,
              radioFin: 26,
              sentido: 'alternado',
            }),
            { compensarCurvatura: 0.75, escalaPorCurvatura: -0.12 },
          ),
        ]);
        break;
      case 3:
        a = make(
          13,
          {
            objetivo: 'Tracking por fila',
            variableEje: 'row',
            amplitud: 26,
            frecuencia: 0.24,
            velocidad: 1.2,
          },
          [
            make(1, {
              texto: 'A SORT OF TYPOGRAPHIC PRACTICE.',
              filas: 48,
              tamaño: 13,
              fuente: 'Space Mono',
              color: '#181818',
            }),
          ],
        );
        break;
      case 4:
        a = make(
          23,
          { umbralMin: 0.46, granularidad: 'Palabra', deshilachadoBorde: 0.22 },
          [
            grid('YES OR NO ', {
              filas: 46,
              tracking: 1.5,
              interlineado: 29,
              desfaseFila: 38,
              fuente: 'Archivo Black',
              tamaño: 26,
              peso: 900,
              mayúsculas: true,
              color: '#FFFFFF',
            }),
            make(4, {
              algoritmo: 'Bandas con grietas',
              escalaX: 3.2,
              velocidad: 0.35,
              contraste: 1.8,
            }),
          ],
        );
        q = { colorFondo: '#000000' };
        break;
      case 5:
        a = make(26, { scaleY: '1+0.4*sin(u*TAU*8+t)' }, [
          path(txt(), make(5, { primitiva: 'Lissajous', radio: 460 })),
        ]);
        break;
      case 6:
        a = make(
          26,
          {
            x: '540+(350+120*cos(row*TAU/24+t))*cos(col*TAU/48)',
            y: '675+(350+120*cos(row*TAU/24+t))*sin(col*TAU/48)*0.6+120*sin(row*TAU/24+t)',
            rot: 'col*TAU/48+PI/2',
          },
          [
            make(1, {
              texto: 'TOROIDE '.repeat(6),
              columnas: 48,
              filas: 24,
              tamaño: 15,
            }),
          ],
        );
        break;
      case 7:
        for (let k = 0; k < 9; k++) {
          b = make(12, { rotación: (k % 2) * 15 }, [
            path(
              txt('HEXÁGONO ', 18, { peso: 100 + k * 100 }),
              make(5, { primitiva: 'Polígono', radio: 80 + 51 * k }),
            ),
          ]);
          a = a ? make(21, {}, [a, b]) : b;
        }
        break;
      case 8:
        a = make(26, { size: '12+u*28' }, [
          path(txt(), make(7, { tipo: 'Áurea', vueltas: 5 })),
        ]);
        break;
      case 9:
        a = make(
          21,
          {},
          [0, 1].map((i) =>
            make(
              26,
              {
                x: `540+340*sin(18*u+t+${i}*PI)`,
                y: '80+1190*u',
                rot: 'atan2(1190,6120*cos(18*u+t+' + i + '*PI))',
              },
              [
                txt('HÉLICE · ', 22, {
                  copias: 26,
                  color: i ? '#164cde' : '#e54040',
                }),
              ],
            ),
          ),
        );
        break;
      case 10:
        a = make(18, { varX: 3, varY: 4 }, [
          make(14, { modo: 'Radial', segmentos: 5 }, [
            path(txt(), make(7, { vueltas: 1.4 })),
          ]),
        ]);
        break;
      case 11:
        b = make(5, { primitiva: 'Ave', radio: 475 });
        a = make(21, {}, [
          path(
            txt('AVE ', 25, { color: '#ed312a' }),
            make(10, { modo: 'Todos' }, [b]),
          ),
          make(11, {}, [grid('AVE '), b]),
        ]);
        break;
      case 12:
        a = make(16, { modoVector: 'Curl', fuerzaX: 16, fuerzaY: 16 }, [
          make(11, {}, [
            grid('PEZ ', { color: '#034ca4' }),
            make(5, { primitiva: 'Pez', radio: 495 }),
          ]),
          make(4),
        ]);
        break;
      case 13:
        a = make(14, {}, [
          path(
            txt('MARIPOSA ', 24, { fuente: 'Georgia' }),
            make(5, { primitiva: 'Mariposa', radio: 464 }),
          ),
        ]);
        break;
      case 14:
        a = make(
          26,
          {
            x: '540+360*sin(u*18+t)',
            y: '70+1210*u',
            scaleX: '1.4-1.1*u',
            scaleY: '1.4-1.1*u',
          },
          [txt('SINUSOIDE ', 33, { copias: 15 })],
        );
        break;
      case 15:
      case 16:
        for (let k = 0; k < (j === 15 ? 3 : 2); k++) {
          b = make(12, { rotación: k * 25 - 18, ty: 140 * (k - 1) }, [
            make(0, {
              texto: 'TIPO\nGRA\nFÍA',
              peso: 900,
              tamaño: 342,
              color: ['#1E3A8A', '#FF5A5F', '#D97706'][k],
            }),
          ]);
          if (j === 16)
            b = make(13, { fase: k * PI, frecuencia: 0, amplitud: 200 }, [b]);
          a = a
            ? make(22, { modo: j === 15 ? 'Multiplicar' : 'Diferencia' }, [
                a,
                b,
              ])
            : b;
        }
        if (j === 16) a = make(25, { decaimiento: 0.82, dx: 3 }, [a]);
        q = { textura: 'Papel prensa' };
        break;
      case 17:
        a = make(17, { colisiónGlifos: true, rigidezResortes: 50 }, [
          make(1, {
            texto: 'GRAVEDAD Y RETORNO',
            filas: 16,
            interlineado: 62,
            tamaño: 63,
            peso: 700,
          }),
        ]);
        break;
      default:
        a = make(0);
    }
    finish(a, q);
  } finally {
    session.project = previous;
  }
  return p;
}

export { layout, example, titles, blank, finish };
