import { uid, copy, PI } from '../ui/base.js';
import { corners, def, formats } from '../grafos.js';
import { nodes, order, edges, make } from '../engine/graph.js';
import { cardHeight } from '../components/node.js';
import { session } from '../session.js';
import { getPref } from './preferences.js';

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
  'Fuente de partículas con estela',
  'Constelación Voronoi con atractor y trama',
  'Caleidoscopio tipográfico y mosaico espejado',
  'Cascada temporal con envolvente ADSR',
  'Morfología de trazos y forma rasterizada',
  'Cartel duotono con marco editorial',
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
      case 18: {
        let lfo = make(27, {
          forma: 'Pulso',
          modoFrecuencia: 'División BPM',
          división: '1',
          amplitud: 1,
          offset: 0.2,
        });
        let noise = make(4, {
          algoritmo: 'Simplex',
          escalaX: 2.5,
          escalaY: 2.5,
          velocidad: 0.3,
        });
        let particles = make(
          36,
          {
            texto: 'CINETIKA ',
            patrón: 'Fuente',
            cantidad: 84,
            velocidad: 240,
            gravedad: 160,
            dispersión: 52,
            vida: 3.2,
            fuente: 'Archivo Black',
            tamaño: 24,
            color: '#f0f1f2',
          },
          [lfo, noise],
        );
        let echo = make(
          41,
          {
            copias: 6,
            pasoPx: 14,
            ángulo: 110,
            escalaPaso: -0.06,
            opacidadInicio: 0.72,
            opacidadFin: 0.08,
            colorFinal: '#60e4cc',
          },
          [particles],
        );
        let paper = make(
          31,
          {
            colorFondo: '#0e0f11',
            textura: 'Grano fílmico',
            opacidadTextura: 0.1,
          },
          [echo],
        );
        a = make(
          49,
          {
            forma: 'Marco',
            margen: 56,
            grosorBorde: 2,
            colorMarco: '#0e0f11',
            colorBorde: '#60e4cc',
            marcasRegistro: true,
          },
          [paper],
        );
        break;
      }
      case 19: {
        let noise = make(4, {
          algoritmo: 'Voronoi',
          escalaX: 3.4,
          escalaY: 3.4,
          velocidad: 0.22,
          contraste: 1.5,
        });
        let voronoi = make(
          37,
          {
            texto: 'CONSTELACIÓN ',
            patrón: 'Filotaxis',
            cantidad: 140,
            radio: 440,
            umbral: 0.35,
            fuente: 'Space Grotesk',
            tamaño: 20,
            peso: 700,
            color: '#111111',
          },
          [noise],
        );
        let lfo = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.4,
          amplitud: 0.85,
          offset: 0.15,
        });
        let attractor = make(
          43,
          {
            modo: 'Vórtice',
            radio: 380,
            fuerza: 0.75,
            rotarTangente: 48,
            escalarProximidad: 0.5,
          },
          [voronoi, lfo],
        );
        let paper = make(
          31,
          {
            colorFondo: '#f4efe6',
            textura: 'Papel algodón',
            opacidadTextura: 0.06,
          },
          [attractor],
        );
        a = make(
          45,
          {
            modo: 'Puntos',
            tamañoCelda: 10,
            ángulo: 30,
            colorClaro: '#f4efe6',
            colorOscuro: '#111111',
            contraste: 1.3,
          },
          [paper],
        );
        break;
      }
      case 20: {
        let tNode = txt('ESPEJO · SIMETRÍA · ', 38, {
          copias: 14,
          fuente: 'Syne',
          peso: 800,
          color: '#60e4cc',
          mayúsculas: true,
        });
        let kaleido = make(
          42,
          {
            sectores: 8,
            reflejarAlternos: true,
            torsión: 24,
            radioOffset: 90,
          },
          [tNode],
        );
        let paper = make(31, { colorFondo: '#111316', textura: 'Ninguna' }, [
          kaleido,
        ]);
        let tile = make(
          46,
          {
            modo: 'Espejo XY',
            repeticionesX: 2,
            repeticionesY: 2,
            rotación: 0,
            desfase: 0,
          },
          [paper],
        );
        a = make(
          49,
          {
            forma: 'Círculo',
            margen: 72,
            grosorBorde: 2,
            colorMarco: '#0e0f11',
            colorBorde: '#60e4cc',
            marcasRegistro: false,
          },
          [tile],
        );
        break;
      }
      case 21: {
        let env = make(47, {
          ataque: 0.08,
          decaimiento: 0.28,
          sostenido: 0.55,
          liberación: 0.35,
          cicloBPM: true,
          división: '2',
          amplitud: 1,
        });
        let cond = make(
          48,
          {
            entradaMin: 0,
            entradaMax: 1,
            salidaMin: 0,
            salidaMax: 1,
            suavizadoSubida: 0.35,
            suavizadoBajada: 0.78,
            cuantizarPasos: 0,
            modoFuera: 'Recortar',
          },
          [env],
        );
        let matrix = make(1, {
          texto: 'PULSO CINÉTICO ',
          filas: 14,
          columnas: 18,
          tamaño: 24,
          interlineado: 38,
          alineación: 'centro',
          fuente: 'Archivo Black',
          color: '#f0f1f2',
        });
        a = make(
          44,
          {
            progreso: 0.5,
            ventana: 0.35,
            curva: 'Elástica',
            orden: 'Centro',
            desplazamientoY: 56,
            escalaInicial: 0.2,
            rotaciónInicial: 20,
            opacidadInicial: 0,
          },
          [matrix],
        );
        a.links = {
          progreso: {
            source: cond.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        q = {
          colorFondo: '#0e0f11',
          textura: 'Líneas CRT',
          opacidadTextura: 0.08,
        };
        break;
      }
      case 22: {
        let shapeA = make(5, {
          primitiva: 'Lissajous',
          radio: 410,
          paramA: 3,
          paramB: 4,
          resolución: 512,
        });
        let shapeB = make(5, {
          primitiva: 'Estrella',
          radio: 390,
          lados: 8,
          paramA: 2,
          resolución: 512,
        });
        let noise = make(4, {
          algoritmo: 'Simplex',
          escalaX: 2,
          escalaY: 2,
          velocidad: 0.35,
        });
        let warped = make(
          39,
          {
            modo: 'Onda',
            amplitud: 28,
            frecuencia: 0.02,
            velocidad: 1.5,
          },
          [shapeA, noise],
        );
        let morph = make(40, { progreso: 0.45, cerrar: true, muestras: 256 }, [
          warped,
          shapeB,
        ]);
        let raster = make(
          38,
          {
            colorRelleno: '#15171a',
            colorTrazo: '#60e4cc',
            grosorTrazo: 5,
            rellenar: true,
            suavizadoBorde: 2,
            cerrar: true,
          },
          [morph],
        );
        let tNode = txt('MORFOLOGÍA VECTORIAL · ', 22, {
          copias: 16,
          fuente: 'Archivo',
          peso: 700,
          color: '#f0f1f2',
        });
        let onPath = path(tNode, morph, {
          espaciado: 1.5,
          alinearTangente: true,
          compensarCurvatura: 0.7,
          bucle: true,
        });
        a = make(22, { modo: 'Pantalla', opacidadB: 1 }, [raster, onPath]);
        q = { colorFondo: '#0e0f11' };
        break;
      }
      case 23: {
        let voronoi = make(37, {
          texto: 'DUOTONO ',
          patrón: 'Hexagonal',
          cantidad: 96,
          radio: 420,
          fuente: 'Bebas Neue',
          tamaño: 44,
          color: '#f4efe6',
        });
        let echo = make(
          41,
          {
            copias: 5,
            pasoPx: 16,
            ángulo: 45,
            escalaPaso: -0.05,
            opacidadInicio: 0.75,
            opacidadFin: 0.1,
            colorFinal: '#60e4cc',
          },
          [voronoi],
        );
        let paper = make(
          31,
          {
            colorFondo: '#111111',
            gradiente: 'Radial',
            colorSecundario: '#262a32',
          },
          [echo],
        );
        let halftone = make(
          45,
          {
            modo: 'Duotono',
            tamañoCelda: 8,
            colorClaro: '#60e4cc',
            colorOscuro: '#0e0f11',
            contraste: 1.3,
          },
          [paper],
        );
        a = make(
          49,
          {
            forma: 'Marco',
            margen: 64,
            grosorBorde: 2,
            colorMarco: '#0e0f11',
            colorBorde: '#f4efe6',
            marcasRegistro: true,
            opacidad: 1,
          },
          [halftone],
        );
        break;
      }
      default:
        a = make(0);
    }
    finish(a, q);
  } finally {
    session.project = previous;
  }
  return p;
}

function blankProject(title = 'Sin título') {
  let previous = session.project;
  const p = blank(title);
  const format = getPref('defaultFormat', '4:5');
  const dims = formats[format];
  if (Array.isArray(dims) && dims.length === 2) {
    p.canvas.preset = format;
    p.canvas.width = dims[0];
    p.canvas.height = dims[1];
  }
  const fps = Number(getPref('defaultFps', 60));
  if (Number.isFinite(fps) && fps > 0) p.canvas.fps = fps;
  const bpm = Number(getPref('defaultBpm', 120));
  if (Number.isFinite(bpm) && bpm > 0) p.canvas.bpm = bpm;
  session.project = p;
  try {
    finish(make(0));
  } finally {
    session.project = previous;
  }
  return p;
}

export { layout, example, titles, blank, finish, blankProject };
