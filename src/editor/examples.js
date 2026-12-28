import { uid, copy, PI } from '../ui/base.js';
import { corners, def, formats } from '../grafos.js';
import { nodes, order, edges, make } from '../engine/graph.js';
import { cardHeight } from '../components/node.js';
import { session } from '../session.js';
import { getPref } from './preferences.js';

const titles = [
  'Serpiente de tinta',
  'Marea de renglones',
  'Toroide en deriva',
  'Nudo armónico 3:4',
  'Falla tectónica',
  'Doble hélice en disputa',
  'Cardumen de papel',
  'Péndulo líquido',
  'Dos bloques en choque',
  'Llueve sobre la imprenta',
  'Chispa de taller',
  'Constelación que respira',
  'Pulso en cascada',
  'De estrella a onda',
  'Prisma de ocho caras',
  'Afiche de dos tintas',
  'Vértigo de espiral',
  'Ruido en la señal',
  'Astrolabio en órbita',
  'Salón de espejos',
  'Mapa de viento',
  'Tinta con tensión',
  'Dos mares en fase',
  'Vuelo entre especies',
  'Latido de concreto',
  'Órbita en tres tiempos',
  'Respiro de puntos',
  'Reloj que se derrite',
  'Eco de medianoche',
  'Sismógrafo de palabras',
  'Mosaico de ceniza',
  'Humo en contracorriente',
  'Lámpara de trama',
  'Catedral de ecos',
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
  session.project = blank(titles[j] || titles[0]);
  let p = session.project,
    q = {},
    a,
    b,
    txt = (texto = 'CINETIKA · ', tamaño = 22, params = {}) =>
      make(0, { texto, tamaño, repetir: true, copias: 52, ...params }),
    grid = (texto = 'FORMA Y ESPACIO ', params = {}) =>
      make(1, {
        texto,
        llenarLienzo: true,
        tamaño: 18,
        interlineado: 22,
        ...params,
      }),
    path = (x, y, params = {}) => make(8, params, [x, y]);
  try {
    if (j === 4) {
      p.canvas.height = 1400;
      p.canvas.preset = 'Personalizado';
    }
    switch (j) {
      case 0: {
        // Cinta viva en curva Bézier (animada + entrega glifos reales)
        let lfo = make(27, {
          forma: 'Sierra',
          modoFrecuencia: 'Hz',
          frecuencia: 0.14,
          amplitud: 50,
          offset: 50,
        });
        let onPath = path(
          txt('BRUTALISMO · CINETIKA · ', 38, {
            fuente: 'Archivo Black',
            copias: 18,
            color: '#001aff',
            mayúsculas: true,
          }),
          make(6, { suavizado: 0.88, subdivisiones: 1024 }),
          { espaciado: 1.6, compensarCurvatura: 0.72, bucle: true },
        );
        onPath.links = {
          inicioPorc: {
            source: lfo.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        a = make(
          13,
          {
            objetivo: 'Escala',
            forma: 'Seno',
            amplitud: 0.28,
            frecuencia: 0.22,
            velocidad: 2.1,
            variableEje: 'i',
          },
          [onPath],
        );
        q = {
          colorFondo: '#ebebe7',
          textura: 'Papel algodón',
          opacidadTextura: 0.07,
          viñeta: 0.04,
        };
        break;
      }
      case 1:
        // Grilla respirante · Tracking sinusoidal
        a = make(
          13,
          {
            objetivo: 'Tracking por fila',
            variableEje: 'row',
            amplitud: 28,
            frecuencia: 0.24,
            velocidad: 1.45,
          },
          [
            make(1, {
              texto: 'A SORT OF TYPOGRAPHIC PRACTICE.',
              filas: 48,
              tamaño: 14,
              fuente: 'Space Mono',
              color: '#0b0b0d',
            }),
          ],
        );
        q = { colorFondo: '#f5f5f2' };
        break;
      case 2:
        // Toroide 3D en rotación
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
              color: '#001aff',
            }),
          ],
        );
        q = { colorFondo: '#ebebe7' };
        break;
      case 3:
        // Curva de Lissajous armónica (3:4)
        a = make(
          26,
          { scaleY: '1+0.45*sin(u*TAU*8+t*2)', rot: 'rot+0.2*sin(t+u*TAU)' },
          [
            path(
              txt('LISSAJOUS · ', 22, { color: '#0b0b0d', fuente: 'Syne' }),
              make(5, { primitiva: 'Lissajous', radio: 460 }),
            ),
          ],
        );
        q = { colorFondo: '#f5f5f2' };
        break;
      case 4:
        // Grietas tectónicas en vivo (mantiene benchmark rápido en índice 4)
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
        // Doble hélice cromática
        a = make(
          21,
          {},
          [0, 1].map((i) =>
            make(
              26,
              {
                x: `540+340*sin(18*u+t*1.8+${i}*PI)`,
                y: '80+1190*u',
                rot: 'atan2(1190,6120*cos(18*u+t*1.8+' + i + '*PI))',
              },
              [
                txt('HÉLICE · ', 22, {
                  copias: 26,
                  fuente: 'Archivo Black',
                  color: i ? '#001aff' : '#e01e00',
                }),
              ],
            ),
          ),
        );
        q = { colorFondo: '#ebebe7' };
        break;
      case 6:
        // Cardumen en corriente Curl
        a = make(
          16,
          { modoVector: 'Curl', fuerzaX: 28, fuerzaY: 28, rotarPorCampo: 18 },
          [
            make(11, {}, [
              grid('PEZ ', { color: '#001aff', fuente: 'Archivo Black' }),
              make(5, { primitiva: 'Pez', radio: 495 }),
            ]),
            make(4, {
              algoritmo: 'Simplex',
              velocidad: 0.45,
              escalaX: 2.6,
              escalaY: 2.6,
            }),
          ],
        );
        q = { colorFondo: '#f5f5f2' };
        break;
      case 7:
        // Sinusoide líquida en fuga
        a = make(
          26,
          {
            x: '540+360*sin(u*18+t*2.4)',
            y: '70+1210*u',
            scaleX: '1.4-1.05*u',
            scaleY: '1.4-1.05*u',
          },
          [
            txt('SINUSOIDE ', 33, {
              copias: 15,
              fuente: 'Archivo Black',
              color: '#0b0b0d',
            }),
          ],
        );
        q = { colorFondo: '#ebebe7' };
        break;
      case 8:
        // Colisión Diferencia con feedback
        for (let k = 0; k < 2; k++) {
          b = make(12, { rotación: k * 25 - 18, ty: 140 * (k - 1) }, [
            make(0, {
              texto: 'TIPO\nGRA\nFÍA',
              peso: 900,
              fuente: 'Archivo Black',
              tamaño: 342,
              color: ['#001aff', '#e01e00'][k],
            }),
          ]);
          b = make(
            13,
            { fase: k * PI, frecuencia: 0, amplitud: 210, velocidad: 1.9 },
            [b],
          );
          a = a ? make(22, { modo: 'Diferencia' }, [a, b]) : b;
        }
        a = make(25, { decaimiento: 0.84, dx: 4, rotación: 0.5 }, [a]);
        q = { colorFondo: '#f5f5f2', textura: 'Papel prensa' };
        break;
      case 9:
        // Gravedad, choques y retorno elástico
        a = make(
          17,
          { colisiónGlifos: true, rigidezResortes: 52, turbulencia: 60 },
          [
            make(1, {
              texto: 'GRAVEDAD Y RETORNO',
              filas: 16,
              interlineado: 62,
              tamaño: 63,
              fuente: 'Bebas Neue',
              color: '#0b0b0d',
            }),
          ],
        );
        q = { colorFondo: '#ebebe7' };
        break;
      case 10: {
        // Fuente de partículas con estela
        let lfo = make(27, {
          forma: 'Pulso',
          modoFrecuencia: 'División BPM',
          división: '1',
          amplitud: 1,
          offset: 0.25,
        });
        let noise = make(4, {
          algoritmo: 'Simplex',
          escalaX: 2.5,
          escalaY: 2.5,
          velocidad: 0.35,
        });
        let particles = make(
          36,
          {
            texto: 'CINETIKA ',
            patrón: 'Fuente',
            cantidad: 96,
            velocidad: 260,
            gravedad: 150,
            dispersión: 58,
            vida: 3.2,
            fuente: 'Archivo Black',
            tamaño: 26,
            color: '#f3f3ee',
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
            opacidadInicio: 0.78,
            opacidadFin: 0.08,
            colorFinal: '#c8ff00',
          },
          [particles],
        );
        let paperNode = make(
          31,
          {
            colorFondo: '#0a0a0d',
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
            colorMarco: '#0a0a0d',
            colorBorde: '#c8ff00',
            marcasRegistro: true,
          },
          [paperNode],
        );
        break;
      }
      case 11: {
        // Constelación Voronoi en vórtice
        let noise = make(4, {
          algoritmo: 'Voronoi',
          escalaX: 3.4,
          escalaY: 3.4,
          velocidad: 0.3,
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
            tamaño: 22,
            peso: 700,
            color: '#0b0b0d',
          },
          [noise],
        );
        let lfo = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.45,
          amplitud: 0.9,
          offset: 0.15,
        });
        let attractor = make(
          43,
          {
            modo: 'Vórtice',
            radio: 390,
            fuerza: 0.85,
            rotarTangente: 52,
            escalarProximidad: 0.5,
          },
          [voronoi, lfo],
        );
        let paperNode = make(
          31,
          {
            colorFondo: '#ebebe7',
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
            colorClaro: '#ebebe7',
            colorOscuro: '#001aff',
            contraste: 1.35,
          },
          [paperNode],
        );
        break;
      }
      case 12: {
        // Cascada ADSR sincronizada al BPM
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
          color: '#f3f3ee',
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
          colorFondo: '#0a0a0d',
          textura: 'Líneas CRT',
          opacidadTextura: 0.08,
        };
        break;
      }
      case 13: {
        // Morfología Lissajous ↔ Estrella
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
          velocidad: 0.4,
        });
        let lfo = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.25,
          amplitud: 0.5,
          offset: 0.5,
        });
        let warped = make(
          39,
          {
            modo: 'Onda',
            amplitud: 32,
            frecuencia: 0.02,
            velocidad: 1.8,
          },
          [shapeA, noise],
        );
        let morph = make(40, { progreso: 0.5, cerrar: true, muestras: 256 }, [
          warped,
          shapeB,
        ]);
        morph.links = {
          progreso: {
            source: lfo.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        let raster = make(
          38,
          {
            colorRelleno: '#111115',
            colorTrazo: '#001aff',
            grosorTrazo: 6,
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
          color: '#f3f3ee',
        });
        let onPath = path(tNode, morph, {
          espaciado: 1.5,
          alinearTangente: true,
          compensarCurvatura: 0.7,
          bucle: true,
        });
        a = make(22, { modo: 'Pantalla', opacidadB: 1 }, [raster, onPath]);
        q = { colorFondo: '#0a0a0d' };
        break;
      }
      case 14: {
        // Caleidoscopio óptico en torsión (100% animado con LFO + onda)
        let lfo = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.22,
          amplitud: 90,
          offset: 0,
        });
        let tNode = make(
          13,
          {
            objetivo: 'Posición Y',
            amplitud: 64,
            frecuencia: 0.35,
            velocidad: 2.2,
          },
          [
            txt('ESPEJO · ÓPTICA · ', 42, {
              copias: 12,
              fuente: 'Syne',
              color: '#c8ff00',
              mayúsculas: true,
            }),
          ],
        );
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
        kaleido.links = {
          torsión: {
            source: lfo.id,
            amount: 1,
            offset: 24,
            mode: 'set',
            enabled: true,
          },
        };
        let paperNode = make(
          31,
          { colorFondo: '#0a0a0d', textura: 'Ninguna' },
          [kaleido],
        );
        let tile = make(
          46,
          {
            modo: 'Espejo XY',
            repeticionesX: 2,
            repeticionesY: 2,
            rotación: 0,
            desfase: 0,
          },
          [paperNode],
        );
        a = make(
          49,
          {
            forma: 'Círculo',
            margen: 68,
            grosorBorde: 3,
            colorMarco: '#0a0a0d',
            colorBorde: '#c8ff00',
            marcasRegistro: true,
          },
          [tile],
        );
        break;
      }
      case 15: {
        // Cartel brutalista duotono cinético
        let voronoi = make(37, {
          texto: 'BRUTAL ',
          patrón: 'Hexagonal',
          cantidad: 96,
          radio: 430,
          fuente: 'Bebas Neue',
          tamaño: 52,
          color: '#f5f5f2',
        });
        let wave = make(
          13,
          {
            objetivo: 'Escala',
            amplitud: 0.45,
            frecuencia: 0.18,
            velocidad: 2.4,
            variableEje: 'r',
          },
          [voronoi],
        );
        let echo = make(
          41,
          {
            copias: 5,
            pasoPx: 18,
            ángulo: 45,
            escalaPaso: -0.05,
            opacidadInicio: 0.8,
            opacidadFin: 0.12,
            colorFinal: '#001aff',
          },
          [wave],
        );
        let paperNode = make(
          31,
          {
            colorFondo: '#0b0b0d',
            gradiente: 'Radial',
            colorSecundario: '#1f2338',
          },
          [echo],
        );
        let halftone = make(
          45,
          {
            modo: 'Duotono',
            tamañoCelda: 8,
            colorClaro: '#001aff',
            colorOscuro: '#ebebe7',
            contraste: 1.45,
          },
          [paperNode],
        );
        a = make(
          49,
          {
            forma: 'Marco',
            margen: 56,
            grosorBorde: 2,
            colorMarco: '#0b0b0d',
            colorBorde: '#ebebe7',
            marcasRegistro: true,
            opacidad: 1,
          },
          [halftone],
        );
        break;
      }
      case 16: {
        // Túnel espiral psicodélico con feedback
        let lfo = make(27, {
          forma: 'Sierra',
          modoFrecuencia: 'Hz',
          frecuencia: 0.18,
          amplitud: 100,
          offset: 0,
        });
        let spiral = make(7, {
          tipo: 'Áurea',
          vueltas: 4.5,
          radioInicio: 24,
          radioFin: 480,
          sentido: 'horario',
        });
        let onSpiral = path(
          txt('HIPNOSIS · ESPIRAL · ', 26, {
            copias: 34,
            fuente: 'Archivo Black',
            color: '#f3f3ee',
          }),
          spiral,
          { bucle: true, compensarCurvatura: 0.7 },
        );
        onSpiral.links = {
          inicioPorc: {
            source: lfo.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        let colored = make(
          19,
          {
            modo: 'Por índice u',
            paradas: ['#001aff', '#d9006c', '#c8ff00'],
          },
          [onSpiral],
        );
        let echo = make(
          41,
          {
            copias: 5,
            pasoPx: 10,
            ángulo: 90,
            escalaPaso: -0.04,
            opacidadInicio: 0.7,
            opacidadFin: 0.08,
            colorFinal: '#d9006c',
          },
          [colored],
        );
        let paperNode = make(31, { colorFondo: '#0a0a0d' }, [echo]);
        a = make(
          25,
          {
            decaimiento: 0.86,
            zoom: 1.018,
            rotación: 1.4,
            modoFusión: 'Pantalla',
          },
          [paperNode],
        );
        break;
      }
      case 17: {
        // Glitch cromático y tramado Bayer
        let lfo = make(27, {
          forma: 'Triángulo',
          modoFrecuencia: 'División BPM',
          división: '1',
          amplitud: 0.5,
          offset: 0.5,
        });
        let mat = make(1, {
          texto: 'SEÑAL BRUTA // 01 ',
          filas: 22,
          columnas: 20,
          tamaño: 36,
          interlineado: 48,
          fuente: 'Archivo Black',
          alineación: 'centro',
          color: '#f3f3ee',
        });
        let mut = make(
          30,
          {
            operación: 'Ruido alfabético',
            progreso: 0.4,
            semilla: 19,
          },
          [mat],
        );
        mut.links = {
          progreso: {
            source: lfo.id,
            amount: 0.85,
            offset: 0.08,
            mode: 'set',
            enabled: true,
          },
        };
        let scat = make(
          18,
          {
            varX: 16,
            varY: 6,
            varRot: 5,
            varEscala: 0.14,
            animarSemilla: true,
          },
          [mut],
        );
        let paperNode = make(
          31,
          {
            colorFondo: '#0a0a0d',
            textura: 'Líneas CRT',
            opacidadTextura: 0.14,
          },
          [scat],
        );
        a = make(
          32,
          {
            aberraciónCromática: 0,
            resplandor: 0,
            ditheringBayer: true,
          },
          [paperNode],
        );
        break;
      }
      case 18: {
        // Órbita gravitatoria de anillos polares
        let lfoRot = make(27, {
          forma: 'Sierra',
          modoFrecuencia: 'Hz',
          frecuencia: 0.1,
          amplitud: 360,
          offset: 0,
        });
        let lfoLens = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.5,
          amplitud: 0.7,
          offset: 0.3,
        });
        let ringsNode = make(9, {
          rotaciónGlobal: 0,
          fuente: 'Archivo Black',
          color: '#0b0b0d',
        });
        ringsNode.links = {
          rotaciónGlobal: {
            source: lfoRot.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        let dial = make(2, {
          radio: 410,
          pasoGrados: 15,
          tamaño: 24,
          fuente: 'Bebas Neue',
          color: '#001aff',
        });
        let merged = make(21, {}, [dial, ringsNode]);
        a = make(
          43,
          {
            modo: 'Lente',
            radio: 340,
            fuerza: 0.75,
            escalarProximidad: 0.75,
          },
          [merged, lfoLens],
        );
        q = {
          colorFondo: '#ebebe7',
          textura: 'Cuadrícula',
          opacidadTextura: 0.08,
        };
        break;
      }
      case 19: {
        // Mosaico de espejos líquidos
        let tNode = txt('LIQUIDO · REFLEJO · ', 48, {
          copias: 10,
          fuente: 'Syne',
          color: '#001aff',
          mayúsculas: true,
        });
        let wave = make(
          13,
          {
            objetivo: 'Rotación',
            amplitud: 1.2,
            frecuencia: 0.3,
            velocidad: 2.0,
          },
          [tNode],
        );
        let kaleido = make(
          42,
          {
            sectores: 6,
            reflejarAlternos: true,
            torsión: 40,
            radioOffset: 110,
          },
          [wave],
        );
        let paperNode = make(
          31,
          {
            colorFondo: '#ebebe7',
            gradiente: 'Radial',
            colorSecundario: '#d8def8',
          },
          [kaleido],
        );
        let tile = make(
          46,
          {
            modo: 'Caleidoscopio',
            repeticionesX: 3,
            repeticionesY: 3,
            rotación: 15,
            desfase: 0.25,
          },
          [paperNode],
        );
        a = make(
          25,
          {
            decaimiento: 0.76,
            zoom: 0.992,
            rotación: 0.6,
            modoFusión: 'Multiplicar',
          },
          [tile],
        );
        break;
      }
      case 20: {
        // Mapa topográfico mutante en isolíneas
        let field = make(4, {
          algoritmo: 'FBM',
          escalaX: 2.4,
          escalaY: 2.4,
          octavas: 3,
          velocidad: 0.45,
          contraste: 1.5,
        });
        let contour = make(
          10,
          {
            modo: 'Isolíneas',
            niveles: 5,
            simplificación: 2.5,
            iteracionesSuavizado: 2,
          },
          [field],
        );
        let onIso = path(
          txt('TOPOGRAFÍA VIVA · ', 18, {
            copias: 80,
            fuente: 'IBM Plex Sans Condensed',
            peso: 700,
            color: '#0b0b0d',
          }),
          contour,
          { espaciado: 1.2, compensarCurvatura: 0.65 },
        );
        a = make(
          19,
          {
            modo: 'Por índice u',
            paradas: ['#001aff', '#0b0b0d', '#e01e00'],
          },
          [onIso],
        );
        q = {
          colorFondo: '#f5f5f2',
          textura: 'Papel algodón',
          opacidadTextura: 0.08,
        };
        break;
      }
      case 21: {
        // Tipografía líquida metaball
        let shape = make(5, {
          primitiva: 'Estrella',
          radio: 420,
          lados: 10,
          resolución: 512,
        });
        let noise = make(4, {
          algoritmo: 'Simplex',
          escalaX: 2.2,
          escalaY: 2.2,
          velocidad: 0.55,
        });
        let warped = make(
          39,
          {
            modo: 'Ruido',
            amplitud: 72,
            frecuencia: 0.025,
            velocidad: 2.0,
          },
          [shape, noise],
        );
        let raster = make(
          38,
          {
            colorRelleno: '#001aff',
            colorTrazo: '#0b0b0d',
            grosorTrazo: 4,
            rellenar: true,
            cerrar: true,
          },
          [warped],
        );
        let mat = make(1, {
          texto: 'METABALL ',
          filas: 20,
          columnas: 14,
          tamaño: 44,
          interlineado: 58,
          fuente: 'Archivo Black',
          color: '#f5f5f2',
        });
        let blended = make(22, { modo: 'Exclusión', opacidadB: 1 }, [
          raster,
          mat,
        ]);
        a = make(
          45,
          {
            modo: 'Trama cruzada',
            tamañoCelda: 9,
            ángulo: 45,
            colorClaro: '#f5f5f2',
            colorOscuro: '#0b0b0d',
            contraste: 1.5,
          },
          [blended],
        );
        break;
      }
      case 22: {
        // Interferencia de campos en fase
        let fA = make(4, {
          algoritmo: 'Ondas seno',
          escalaX: 4.5,
          escalaY: 2.5,
          velocidad: 0.7,
        });
        let fB = make(4, {
          algoritmo: 'Anillos',
          escalaX: 4.0,
          escalaY: 4.0,
          velocidad: 0.55,
        });
        let mathF = make(24, { operación: 'DIFF (XOR)', recortar01: true }, [
          fA,
          fB,
        ]);
        let mat = grid('FASE ', {
          filas: 34,
          tamaño: 24,
          interlineado: 36,
          fuente: 'Archivo Black',
          color: '#0b0b0d',
        });
        let disp = make(
          16,
          {
            modoVector: 'Gradiente',
            fuerzaX: 75,
            fuerzaY: 75,
            escalarPorCampo: 0.9,
            rotarPorCampo: 30,
          },
          [mat, mathF],
        );
        a = make(
          19,
          {
            modo: 'Por campo',
            paradas: ['#0b0b0d', '#001aff', '#e01e00'],
          },
          [disp, mathF],
        );
        q = { colorFondo: '#ebebe7' };
        break;
      }
      case 23: {
        // Metamorfosis de siluetas con inercia
        let ave = make(5, { primitiva: 'Ave', radio: 450, resolución: 512 });
        let mariposa = make(5, {
          primitiva: 'Mariposa',
          radio: 450,
          resolución: 512,
        });
        let lfo = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.45,
          amplitud: 0.5,
          offset: 0.5,
        });
        let smooth = make(
          48,
          {
            entradaMin: 0,
            entradaMax: 1,
            salidaMin: 0,
            salidaMax: 1,
            suavizadoSubida: 0.45,
            suavizadoBajada: 0.72,
          },
          [lfo],
        );
        let morph = make(40, { progreso: 0.5, cerrar: true, muestras: 320 }, [
          ave,
          mariposa,
        ]);
        morph.links = {
          progreso: {
            source: smooth.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        let onMorph = path(
          txt('METAMORFOSIS · ', 22, {
            copias: 42,
            fuente: 'Syne',
            color: '#0b0b0d',
          }),
          morph,
          { bucle: true, compensarCurvatura: 0.7 },
        );
        a = make(
          19,
          {
            modo: 'Por índice u',
            paradas: ['#001aff', '#6d00ff', '#e01e00'],
          },
          [onMorph],
        );
        q = { colorFondo: '#f5f5f2' };
        break;
      }
      case 24: {
        // Latido de matriz brutalista en franjas
        let env = make(47, {
          ataque: 0.05,
          decaimiento: 0.22,
          sostenido: 0.45,
          liberación: 0.3,
          cicloBPM: true,
          división: '1',
          amplitud: 1,
        });
        let vor = make(37, {
          texto: 'BETON ',
          patrón: 'Hexagonal',
          cantidad: 110,
          radio: 460,
          fuente: 'Archivo Black',
          tamaño: 46,
          color: '#0b0b0d',
        });
        let stag = make(
          44,
          {
            progreso: 0.5,
            ventana: 0.4,
            curva: 'Rebote',
            orden: 'Aleatorio',
            desplazamientoY: 72,
            escalaInicial: 0.15,
            rotaciónInicial: -35,
            opacidadInicial: 0.1,
          },
          [vor],
        );
        stag.links = {
          progreso: {
            source: env.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        let hollow = make(
          19,
          {
            modo: 'Sólido',
            paradas: ['#001aff', '#001aff'],
            trazoColor: '#001aff',
            trazoGrosor: 2.4,
            soloContorno: true,
          },
          [stag],
        );
        let paperNode = make(31, { colorFondo: '#ebebe7' }, [hollow]);
        a = make(
          49,
          {
            forma: 'Franjas',
            margen: 48,
            grosorBorde: 2,
            colorMarco: '#0b0b0d',
            colorBorde: '#001aff',
            marcasRegistro: true,
          },
          [paperNode],
        );
        break;
      }
      case 25: {
        // Ecos hiperdimensionales 3D
        let tNode = txt('HIPERESPACIO ', 38, {
          copias: 12,
          fuente: 'Archivo Black',
          color: '#f3f3ee',
          mayúsculas: true,
        });
        let orbit = make(
          26,
          {
            x: '540 + 360 * cos(u * TAU * 2 + t * 1.4) / (1.4 + 0.5 * sin(u * TAU + t))',
            y: '675 + 420 * sin(u * TAU * 3 + t * 1.1) / (1.4 + 0.5 * cos(u * TAU - t))',
            size: '20 + 28 * (0.5 + 0.5 * cos(u * TAU + t * 1.8))',
            rot: 'sin(u * TAU + t * 1.6) * 0.8',
          },
          [tNode],
        );
        let cloned = make(
          15,
          {
            copias: 4,
            distribución: 'Espiral',
            dx: 24,
            dy: 24,
            dRot: 28,
            dEscala: -0.06,
            dOpacidad: -0.14,
          },
          [orbit],
        );
        let echo = make(
          41,
          {
            copias: 6,
            pasoPx: 14,
            ángulo: 135,
            escalaPaso: -0.05,
            opacidadInicio: 0.72,
            opacidadFin: 0.08,
            colorFinal: '#d9006c',
          },
          [cloned],
        );
        let paperNode = make(
          31,
          {
            colorFondo: '#0a0a0d',
            gradiente: 'Radial',
            colorSecundario: '#1a1038',
          },
          [echo],
        );
        a = make(
          32,
          {
            resplandor: 0.45,
            aberraciónCromática: 8,
            ditheringBayer: false,
          },
          [paperNode],
        );
        break;
      }
      case 26: {
        // Respiro de puntos — constelación Filotaxis + trama de puntos
        let lfo = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.38,
          amplitud: 0.85,
          offset: 0.15,
        });
        let field = make(4, {
          algoritmo: 'Anillos',
          escalaX: 3.2,
          escalaY: 3.2,
          velocidad: 0.55,
        });
        let vor = make(
          37,
          {
            texto: 'RESPIRO ',
            patrón: 'Filotaxis',
            cantidad: 180,
            radio: 450,
            umbral: 0.25,
            fuente: 'Archivo Black',
            tamaño: 28,
            color: '#0b0b0d',
          },
          [field],
        );
        let disp = make(
          43,
          {
            modo: 'Repeler',
            radio: 420,
            fuerza: 0.72,
            escalarProximidad: 0.65,
          },
          [vor, lfo],
        );
        let paperNode = make(31, { colorFondo: '#ebebe7' }, [disp]);
        a = make(
          45,
          {
            modo: 'Puntos',
            tamañoCelda: 12,
            ángulo: 25,
            colorClaro: '#ebebe7',
            colorOscuro: '#0b0b0d',
            contraste: 1.4,
          },
          [paperNode],
        );
        break;
      }
      case 27: {
        // Reloj que se derrite — regla angular con desplazamiento Curl
        let dial = make(2, {
          radio: 360,
          pasoGrados: 10,
          tamaño: 32,
          fuente: 'Bebas Neue',
          color: '#0b0b0d',
          orientación: 'radial',
        });
        let noise = make(4, {
          algoritmo: 'FBM',
          escalaX: 2.2,
          escalaY: 2.2,
          velocidad: 0.6,
          octavas: 3,
        });
        let warp = make(
          16,
          {
            modoVector: 'Curl',
            fuerzaX: 68,
            fuerzaY: 96,
            rotarPorCampo: 45,
          },
          [dial, noise],
        );
        a = make(
          41,
          {
            copias: 4,
            pasoPx: 14,
            ángulo: 90,
            escalaPaso: -0.04,
            opacidadInicio: 0.65,
            opacidadFin: 0.1,
            colorFinal: '#001aff',
          },
          [warp],
        );
        q = { colorFondo: '#f5f5f2' };
        break;
      }
      case 28: {
        // Eco de medianoche — explosión de partículas con espejo XY
        let lfo = make(27, {
          forma: 'Pulso',
          modoFrecuencia: 'División BPM',
          división: '1/2',
          amplitud: 1,
          offset: 0.3,
        });
        let burst = make(
          36,
          {
            texto: 'NOCHE ',
            patrón: 'Explosión',
            cantidad: 80,
            velocidad: 210,
            gravedad: 40,
            vida: 2.8,
            fuente: 'Syne',
            tamaño: 30,
            color: '#f3f3ee',
          },
          [lfo],
        );
        let paperNode = make(31, { colorFondo: '#0a0a0d' }, [burst]);
        a = make(
          46,
          {
            modo: 'Espejo XY',
            repeticionesX: 2,
            repeticionesY: 2,
          },
          [paperNode],
        );
        break;
      }
      case 29: {
        // Sismógrafo de palabras — onda de alta frecuencia en filas
        let lines = make(1, {
          texto: 'TEMBLOR · ',
          filas: 28,
          columnas: 22,
          tamaño: 18,
          interlineado: 36,
          fuente: 'IBM Plex Sans Condensed',
          peso: 700,
          color: '#0b0b0d',
        });
        let waveY = make(
          13,
          {
            objetivo: 'Posición Y',
            forma: 'Triángulo',
            amplitud: 34,
            frecuencia: 0.42,
            velocidad: 3.1,
            variableEje: 'col',
          },
          [lines],
        );
        a = make(
          13,
          {
            objetivo: 'Rotación',
            forma: 'Seno',
            amplitud: 0.25,
            frecuencia: 0.18,
            velocidad: 1.7,
            variableEje: 'row',
          },
          [waveY],
        );
        q = { colorFondo: '#ebebe7' };
        break;
      }
      case 30: {
        // Mosaico de ceniza — ruido + dispersión + líneas
        let mat = make(1, {
          texto: 'CENIZA ',
          filas: 20,
          columnas: 14,
          tamaño: 36,
          interlineado: 52,
          fuente: 'Archivo Black',
          color: '#0b0b0d',
        });
        let scat = make(
          18,
          {
            varX: 22,
            varY: 22,
            varRot: 28,
            varEscala: 0.25,
            animarSemilla: true,
          },
          [mat],
        );
        let paperNode = make(31, { colorFondo: '#f5f5f2' }, [scat]);
        a = make(
          45,
          {
            modo: 'Líneas',
            tamañoCelda: 10,
            ángulo: 45,
            colorClaro: '#f5f5f2',
            colorOscuro: '#0b0b0d',
            contraste: 1.5,
          },
          [paperNode],
        );
        break;
      }
      case 31: {
        // Humo en contracorriente — dos capas en Diferencia con ondas opuestas
        let aTxt = make(
          13,
          {
            objetivo: 'Posición X',
            amplitud: 120,
            frecuencia: 0.25,
            velocidad: 1.4,
            variableEje: 'row',
          },
          [
            make(1, {
              texto: 'HUMO ',
              filas: 20,
              columnas: 12,
              tamaño: 58,
              interlineado: 64,
              fuente: 'Archivo Black',
              color: '#001aff',
            }),
          ],
        );
        let bTxt = make(
          13,
          {
            objetivo: 'Posición X',
            amplitud: -120,
            frecuencia: 0.25,
            velocidad: 1.4,
            variableEje: 'row',
            fase: PI,
          },
          [
            make(1, {
              texto: 'AGUA ',
              filas: 20,
              columnas: 12,
              tamaño: 58,
              interlineado: 64,
              fuente: 'Archivo Black',
              color: '#e01e00',
            }),
          ],
        );
        let blend = make(22, { modo: 'Diferencia', opacidadB: 1 }, [
          aTxt,
          bTxt,
        ]);
        let paperNode = make(31, { colorFondo: '#ebebe7' }, [blend]);
        a = make(
          49,
          {
            forma: 'Arco',
            margen: 64,
            grosorBorde: 2,
            colorMarco: '#0b0b0d',
            colorBorde: '#001aff',
            marcasRegistro: true,
          },
          [paperNode],
        );
        break;
      }
      case 32: {
        // Lámpara de trama — órbita de partículas + duotono editorial
        let orbit = make(36, {
          texto: 'LUZ ',
          patrón: 'Órbita',
          cantidad: 110,
          velocidad: 160,
          dispersión: 48,
          vida: 4.5,
          fuente: 'Bebas Neue',
          tamaño: 52,
          color: '#f5f5f2',
        });
        let paperNode = make(31, { colorFondo: '#0a0a0d' }, [orbit]);
        a = make(
          45,
          {
            modo: 'Duotono',
            tamañoCelda: 8,
            colorClaro: '#c8ff00',
            colorOscuro: '#0a0a0d',
            contraste: 1.5,
          },
          [paperNode],
        );
        break;
      }
      case 33: {
        // Catedral de ecos — simetría radial con escala pulsante y feedback
        let lfo = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.25,
          amplitud: 0.5,
          offset: 0.85,
        });
        let base = make(12, { rotación: 0, escalaX: 1, escalaY: 1 }, [
          txt('CATEDRAL ', 40, {
            copias: 6,
            fuente: 'Syne',
            color: '#0b0b0d',
          }),
        ]);
        base.links = {
          escalaX: {
            source: lfo.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
          escalaY: {
            source: lfo.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        let sym = make(
          14,
          { modo: 'Radial', segmentos: 6, espejarGlifos: true },
          [base],
        );
        let echo = make(
          41,
          {
            copias: 5,
            pasoPx: 16,
            ángulo: 45,
            escalaPaso: -0.06,
            opacidadInicio: 0.72,
            opacidadFin: 0.08,
            colorFinal: '#001aff',
          },
          [sym],
        );
        let paperNode = make(31, { colorFondo: '#f5f5f2' }, [echo]);
        a = make(
          25,
          {
            decaimiento: 0.78,
            zoom: 1.012,
            rotación: 0.5,
            modoFusión: 'Multiplicar',
          },
          [paperNode],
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
