import { basicasDemos } from './demos/basicas.js';
import { asciiYCodigoDemos } from './demos/ascii-y-codigo.js';
import { proyecciones3dDemos } from './demos/3d-y-proyecciones.js';
import { imagenYSiluetasDemos } from './demos/imagen-y-siluetas.js';
import { grillasYSistemasDemos } from './demos/grillas-y-sistemas.js';
import { fisicaYFlujoDemos } from './demos/fisica-y-flujo.js';
import { ruidoYPostprocesoDemos } from './demos/ruido-y-postproceso.js';
import { narrativaYEscenasDemos } from './demos/narrativa-y-escenas.js';
import { algoritmicasYAudioDemos } from './demos/algoritmicas-y-audio.js';

const DEMO_SPECS = [
  ...basicasDemos,
  ...asciiYCodigoDemos,
  ...proyecciones3dDemos,
  ...imagenYSiluetasDemos,
  ...grillasYSistemasDemos,
  ...fisicaYFlujoDemos,
  ...ruidoYPostprocesoDemos,
  ...narrativaYEscenasDemos,
  ...algoritmicasYAudioDemos,
];

export { DEMO_SPECS };
