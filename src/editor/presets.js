import { types, idx } from '../grafos.js';

const nodePresets = {
  gen_text: [
    {
      nombre: 'Titular brutalista',
      nota: 'Mayúsculas compactas en Archivo Black de alto cuerpo.',
      params: {
        texto: 'SISTEMA CINETIKA',
        repetir: false,
        fuente: 'Archivo Black',
        tamaño: 112,
        peso: 900,
        mayúsculas: true,
        color: '#111111',
      },
    },
    {
      nombre: 'Cinta continua',
      nota: 'Cadena repetida separada por punto medio para recorridos.',
      params: {
        texto: 'RITMO Y FORMA · ',
        repetir: true,
        copias: 24,
        separador: '',
        unidad: 'Carácter',
        fuente: 'IBM Plex Sans Condensed',
        tamaño: 24,
        peso: 600,
        mayúsculas: true,
      },
    },
    {
      nombre: 'Editorial serif',
      nota: 'Bloque por palabras con contraste tipográfico clásico.',
      params: {
        texto: 'Arquitectura de movimiento tipográfico',
        repetir: false,
        unidad: 'Palabra',
        fuente: 'Cormorant Garamond',
        tamaño: 54,
        peso: 600,
        mayúsculas: false,
        color: '#1F1F1F',
      },
    },
  ],
  gen_matrix: [
    {
      nombre: 'Tapiz suizo denso',
      nota: 'Cobertura completa del lienzo con desfase alternado.',
      params: {
        texto: 'RETÍCULA ',
        llenarLienzo: true,
        tamaño: 18,
        interlineado: 22,
        tracking: 1.5,
        desfaseFila: 24,
        fuente: 'Archivo',
        peso: 700,
        mayúsculas: true,
      },
    },
    {
      nombre: 'Matriz técnica monoespaciada',
      nota: 'Bloque uniforme de alta lectura en filas y columnas fijas.',
      params: {
        texto: '01·A·B ',
        llenarLienzo: false,
        filas: 28,
        columnas: 36,
        tamaño: 14,
        interlineado: 26,
        tracking: 2,
        alineación: 'centro',
        fuente: 'Space Mono',
      },
    },
    {
      nombre: 'Cartel expandido',
      nota: 'Pocas filas de gran cuerpo con tracking abierto.',
      params: {
        texto: 'FORMA ',
        llenarLienzo: false,
        filas: 10,
        columnas: 14,
        tamaño: 56,
        interlineado: 74,
        tracking: 12,
        alineación: 'justificada',
        fuente: 'Syne',
        peso: 800,
      },
    },
  ],
  gen_dial: [
    {
      nombre: 'Brújula 360°',
      nota: 'Marcas cada 15 grados con lectura tangente.',
      params: {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 15,
        radio: 340,
        formato: 'grados',
        orientación: 'tangente',
        fuente: 'Archivo',
        tamaño: 18,
        peso: 700,
      },
    },
    {
      nombre: 'Reloj numérico radial',
      nota: 'Doce divisiones horarias orientadas hacia el centro.',
      params: {
        inicioGrados: -90,
        finGrados: 270,
        pasoGrados: 30,
        radio: 300,
        formato: 'numérico',
        orientación: 'radial',
        fuente: 'Space Grotesk',
        tamaño: 26,
        peso: 700,
      },
    },
    {
      nombre: 'Semicírculo alfabético',
      nota: 'Arco superior con lista personalizada de glifos.',
      params: {
        inicioGrados: 180,
        finGrados: 360,
        pasoGrados: 20,
        radio: 380,
        formato: 'lista',
        lista: 'A,E,I,O,U,X,Y,Z,K',
        orientación: 'horizontal',
        fuente: 'Bebas Neue',
        tamaño: 32,
      },
    },
  ],
  gen_image: [
    {
      nombre: 'Silueta alto contraste',
      nota: 'Recorte duro para extraer máscaras y contornos nítidos.',
      params: {
        recursoId: 'Círculo',
        escala: 1,
        ajuste: 'contener',
        contraste: 3.2,
        umbral: 0.52,
        desenfoque: 0,
        invertir: false,
      },
    },
    {
      nombre: 'Rombo suave invertido',
      nota: 'Gradiente suavizado ideal para modular tamaño tipográfico.',
      params: {
        recursoId: 'Rombo',
        escala: 1.2,
        ajuste: 'contener',
        invertir: true,
        contraste: 1.4,
        desenfoque: 8,
      },
    },
    {
      nombre: 'Campo de luminancia amplio',
      nota: 'Cobertura total con brillo elevado para rellenos densos.',
      params: {
        recursoId: 'Círculo',
        escala: 1.6,
        ajuste: 'cubrir',
        brillo: 0.15,
        contraste: 1.8,
        desenfoque: 4,
      },
    },
  ],
  gen_noise_field: [
    {
      nombre: 'Turbulencia orgánica FBM',
      nota: 'Ruido fractal animado para desplazamientos fluidos.',
      params: {
        algoritmo: 'FBM',
        escalaX: 2.8,
        escalaY: 2.8,
        octavas: 4,
        velocidad: 0.4,
        contraste: 1.4,
      },
    },
    {
      nombre: 'Grietas tectónicas',
      nota: 'Bandas de alto contraste para máscaras booleanas.',
      params: {
        algoritmo: 'Bandas con grietas',
        escalaX: 3.6,
        escalaY: 1.8,
        octavas: 3,
        velocidad: 0.25,
        contraste: 2.2,
      },
    },
    {
      nombre: 'Ondas celulares Voronoi',
      nota: 'Celdas nítidas de baja frecuencia con animación lenta.',
      params: {
        algoritmo: 'Voronoi',
        escalaX: 4.5,
        escalaY: 4.5,
        octavas: 1,
        velocidad: 0.18,
        contraste: 1.6,
      },
    },
  ],
  gen_svg_shape: [
    {
      nombre: 'Órbita Lissajous 3:4',
      nota: 'Curva armónica cerrada de alta resolución.',
      params: {
        primitiva: 'Lissajous',
        radio: 420,
        paramA: 3,
        paramB: 4,
        resolución: 640,
      },
    },
    {
      nombre: 'Superelipse arquitectónica',
      nota: 'Cuadrado orgánico con esquinas moduladas.',
      params: {
        primitiva: 'Superelipse',
        radio: 380,
        paramA: 3,
        paramB: 3,
        resolución: 512,
      },
    },
    {
      nombre: 'Estrella de doce puntas',
      nota: 'Contorno radial agudo para recorridos cerrados.',
      params: {
        primitiva: 'Estrella',
        radio: 400,
        lados: 12,
        paramA: 2,
        resolución: 512,
      },
    },
  ],
  geo_freehand: [
    {
      nombre: 'Trazo orgánico fluido',
      nota: 'Suavizado alto con subdivisión densa para texto fluido.',
      params: {
        cerrada: false,
        suavizado: 0.9,
        tensión: 0.5,
        subdivisiones: 768,
      },
    },
    {
      nombre: 'Bucle cerrado tenso',
      nota: 'Contorno continuo con vértices más marcados.',
      params: {
        cerrada: true,
        suavizado: 0.35,
        tensión: 0.85,
        subdivisiones: 640,
      },
    },
    {
      nombre: 'Caligrafía poligonal',
      nota: 'Tensión mínima para trazos angulares y directos.',
      params: {
        cerrada: false,
        suavizado: 0.1,
        tensión: 0.1,
        subdivisiones: 256,
      },
    },
  ],
  geo_spiral: [
    {
      nombre: 'Espiral áurea editorial',
      nota: 'Expansión proporcional continua desde el centro.',
      params: {
        tipo: 'Áurea',
        vueltas: 4.5,
        radioInicio: 20,
        radioFin: 460,
        sentido: 'horario',
      },
    },
    {
      nombre: 'Cadena de volutas alternadas',
      nota: 'Serie en S invertida ideal para simetría radial.',
      params: {
        tipo: 'Cadena de volutas',
        vueltas: 1.8,
        radioInicio: 130,
        radioFin: 30,
        sentido: 'alternado',
        segmentosCadena: 4,
      },
    },
    {
      nombre: 'Doble S densa',
      nota: 'Trayectoria en S simétrica de radio controlado.',
      params: {
        tipo: 'Doble S',
        vueltas: 2.5,
        radioInicio: 40,
        radioFin: 380,
        sentido: 'antihorario',
      },
    },
  ],
  geo_text_on_path: [
    {
      nombre: 'Lectura tangente compensada',
      nota: 'Evita choques en curvas cerradas manteniendo escala uniforme.',
      params: {
        alinearTangente: true,
        compensarCurvatura: 0.75,
        escalaPorCurvatura: 0,
        espaciado: 1.5,
        bucle: true,
      },
    },
    {
      nombre: 'Cinta respirando en curva',
      nota: 'Reduce el cuerpo en vértices cerrados para mayor legibilidad.',
      params: {
        alinearTangente: true,
        compensarCurvatura: 0.6,
        escalaPorCurvatura: -0.25,
        offsetNormal: 12,
        bucle: true,
      },
    },
    {
      nombre: 'Desfile vertical sin rotación',
      nota: 'Mantiene caracteres erguidos sobre la trayectoria.',
      params: {
        alinearTangente: false,
        offsetNormal: -18,
        espaciado: 4,
        bucle: false,
      },
    },
  ],
  geo_polar_rings: [
    {
      nombre: 'Sello técnico triple',
      nota: 'Tres anillos concéntricos con lectura superior e inferior.',
      params: {
        centroX: 0.5,
        centroY: 0.5,
        rotaciónGlobal: 0,
        fuente: 'Archivo',
        color: '#111111',
      },
    },
    {
      nombre: 'Sello girado 45 grados',
      nota: 'Desplaza el eje de lectura hacia la diagonal superior.',
      params: {
        centroX: 0.5,
        centroY: 0.5,
        rotaciónGlobal: 45,
        fuente: 'IBM Plex Sans Condensed',
        color: '#1D2025',
      },
    },
    {
      nombre: 'Órbita descentrada',
      nota: 'Mueve el foco polar hacia el tercio inferior derecho.',
      params: {
        centroX: 0.62,
        centroY: 0.58,
        rotaciónGlobal: -30,
        fuente: 'Space Grotesk',
        color: '#111111',
      },
    },
  ],
  geo_image_contour: [
    {
      nombre: 'Silueta exterior limpia',
      nota: 'Extrae únicamente el perímetro principal simplificado.',
      params: {
        modo: 'Borde exterior',
        umbral: 0.5,
        simplificación: 3.5,
        iteracionesSuavizado: 3,
        longitudMínima: 60,
      },
    },
    {
      nombre: 'Mapa topográfico de 6 niveles',
      nota: 'Curvas de nivel múltiples para tipografía por capas.',
      params: {
        modo: 'Isolíneas',
        niveles: 6,
        simplificación: 1.5,
        iteracionesSuavizado: 2,
        longitudMínima: 40,
      },
    },
    {
      nombre: 'Contornos detallados',
      nota: 'Conserva islas internas y detalles finos de la forma.',
      params: {
        modo: 'Todos',
        umbral: 0.45,
        simplificación: 0.8,
        iteracionesSuavizado: 1,
        longitudMínima: 20,
      },
    },
  ],
  geo_image_fill: [
    {
      nombre: 'Relleno por densidad lumínica',
      nota: 'Escala cada glifo proporcionalmente a la intensidad del campo.',
      params: {
        modo: 'Densidad por luminancia',
        umbral: 0.35,
        escalaMin: 0.25,
        escalaMax: 2.2,
        granularidad: 'Carácter',
      },
    },
    {
      nombre: 'Envoltura por campo',
      nota: 'Desplaza palabras alrededor de la silueta con margen amplio.',
      params: {
        modo: 'Envolver alrededor',
        umbral: 0.5,
        margenEnvoltura: 28,
        granularidad: 'Palabra',
      },
    },
    {
      nombre: 'Recorte interior estricto',
      nota: 'Mantiene solo caracteres dentro de la zona activa.',
      params: {
        modo: 'Rellenar forma',
        umbral: 0.55,
        granularidad: 'Carácter',
      },
    },
  ],
  mod_transform: [
    {
      nombre: 'Giro por carácter 45°',
      nota: 'Rota cada glifo sobre su propio eje sin desplazar la masa.',
      params: {
        tx: 0,
        ty: 0,
        rotación: 45,
        escalaX: 1,
        escalaY: 1,
        pivote: 'Por carácter',
      },
    },
    {
      nombre: 'Itálica cinética extrema',
      nota: 'Sesgo horizontal pronunciado con escala vertical estirada.',
      params: {
        sesgoX: -0.35,
        sesgoY: 0,
        escalaX: 0.9,
        escalaY: 1.35,
        pivote: 'Centro de límites',
      },
    },
    {
      nombre: 'Espejo vertical invertido',
      nota: 'Invierte la composición respecto al centro del lienzo.',
      params: {
        escalaX: 1,
        escalaY: -1,
        rotación: 0,
        pivote: 'Centro del lienzo',
      },
    },
  ],
  mod_wave: [
    {
      nombre: 'Oleaje vertical fluido',
      nota: 'Desplaza cada glifo en Y siguiendo una onda senoidal continua.',
      params: {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 38,
        frecuencia: 0.28,
        velocidad: 2.2,
        variableEje: 'i',
      },
    },
    {
      nombre: 'Acordeón de tracking por fila',
      nota: 'Expande y contrae el espaciado entre filas como respiradero.',
      params: {
        objetivo: 'Tracking por fila',
        forma: 'Coseno',
        amplitud: 24,
        frecuencia: 0.22,
        velocidad: 1.4,
        variableEje: 'row',
      },
    },
    {
      nombre: 'Pulso de escala radial',
      nota: 'Modula el tamaño desde el centro hacia los bordes.',
      params: {
        objetivo: 'Escala',
        forma: 'Pulso',
        amplitud: 0.6,
        frecuencia: 0.02,
        velocidad: 2.5,
        variableEje: 'r',
      },
    },
  ],
  mod_symmetry: [
    {
      nombre: 'Mandala hexagonal',
      nota: 'Seis sectores radiales con espejado tipográfico.',
      params: {
        modo: 'Radial',
        segmentos: 6,
        ejeX: 0.5,
        ejeY: 0.5,
        espejarGlifos: true,
        ánguloBase: 0,
      },
    },
    {
      nombre: 'Espejo cuádruple exacto',
      nota: 'Refleja los cuatro cuadrantes alrededor del centro.',
      params: {
        modo: 'Cuádruple XY',
        ejeX: 0.5,
        ejeY: 0.5,
        espejarGlifos: true,
      },
    },
    {
      nombre: 'Reflexión vertical paralela',
      nota: 'Duplica sobre el eje X manteniendo lectura derecha.',
      params: {
        modo: 'Espejo X',
        ejeX: 0.5,
        espejarGlifos: false,
      },
    },
  ],
  mod_clone: [
    {
      nombre: 'Torre en perspectiva',
      nota: 'Ocho copias escalonadas con reducción de escala y alfa.',
      params: {
        copias: 8,
        distribución: 'Lineal',
        dx: 0,
        dy: -28,
        dEscala: -0.08,
        dOpacidad: -0.1,
      },
    },
    {
      nombre: 'Corona rotacional',
      nota: 'Doce instancias en círculo giradas 30 grados por paso.',
      params: {
        copias: 12,
        distribución: 'Circular',
        dx: 240,
        dy: 0,
        dRot: 30,
        dOpacidad: -0.04,
      },
    },
    {
      nombre: 'Espiral de ecos',
      nota: 'Dieciséis copias en espiral expansiva.',
      params: {
        copias: 16,
        distribución: 'Espiral',
        dx: 18,
        dy: 18,
        dRot: 22,
        dEscala: -0.04,
        dOpacidad: -0.05,
      },
    },
  ],
  mod_displace: [
    {
      nombre: 'Flujo Curl sin choques',
      nota: 'Desvío tangencial suave guiado por el rotacional del campo.',
      params: {
        modoVector: 'Curl',
        fuerzaX: 65,
        fuerzaY: 65,
        rotarPorCampo: 15,
        escalarPorCampo: 0.2,
      },
    },
    {
      nombre: 'Empuje por gradiente',
      nota: 'Separa los glifos siguiendo las pendientes del campo.',
      params: {
        modoVector: 'Gradiente',
        fuerzaX: 90,
        fuerzaY: 90,
        rotarPorCampo: 0,
        opacidadPorCampo: false,
      },
    },
    {
      nombre: 'Modulación escalar pura',
      nota: 'Usa el campo para variar escala y opacidad sin desplazar.',
      params: {
        modoVector: 'Escalar',
        fuerzaX: 10,
        fuerzaY: 10,
        escalarPorCampo: 0.85,
        opacidadPorCampo: true,
      },
    },
  ],
  mod_physics: [
    {
      nombre: 'Lluvia con rebote en piso',
      nota: 'Gravedad activa, colisiones entre glifos y rebote elástico.',
      params: {
        gravedadY: 650,
        amortiguación: 0.97,
        retornoOrigen: 0,
        colisiónGlifos: true,
        restitución: 0.72,
        límitesLienzo: 'rebote',
      },
    },
    {
      nombre: 'Malla elástica interactiva',
      nota: 'Resortes rígidos que devuelven las letras tras repeler el puntero.',
      params: {
        gravedadY: 0,
        rigidezResortes: 60,
        retornoOrigen: 45,
        amortiguación: 0.92,
        punteroModo: 'repeler',
        punteroRadio: 240,
        punteroFuerza: 4500,
      },
    },
    {
      nombre: 'Vórtice en gravedad cero',
      nota: 'Turbulencia suave con atracción en espiral al cursor.',
      params: {
        gravedadX: 0,
        gravedadY: 0,
        turbulencia: 80,
        amortiguación: 0.95,
        retornoOrigen: 8,
        punteroModo: 'vórtice',
        punteroRadio: 320,
        punteroFuerza: 3500,
      },
    },
  ],
  mod_scatter: [
    {
      nombre: 'Micro-temblor tipográfico',
      nota: 'Perturbación sutil inspirada en impresión analógica.',
      params: {
        varX: 3,
        varY: 3,
        varRot: 4,
        varEscala: 0.05,
        distribución: 'Gaussiana',
        animarSemilla: false,
      },
    },
    {
      nombre: 'Estallido animado',
      nota: 'Dispersión amplia cambiando de semilla en cada cuadro.',
      params: {
        varX: 85,
        varY: 85,
        varRot: 45,
        varEscala: 0.35,
        distribución: 'Uniforme',
        animarSemilla: true,
      },
    },
    {
      nombre: 'Deriva vertical orgánica',
      nota: 'Desalinea alturas conservando la lectura horizontal.',
      params: {
        varX: 2,
        varY: 36,
        varRot: 0,
        varEscala: 0.12,
        distribución: 'Gaussiana',
        animarSemilla: false,
      },
    },
  ],
  mod_color: [
    {
      nombre: 'Espectro por índice',
      nota: 'Recorre las paradas cromáticas a lo largo de la cadena.',
      params: {
        modo: 'Por índice u',
        paradas: ['#60e4cc', '#4cc9f0', '#e07a6a'],
        soloContorno: false,
        trazoGrosor: 0,
      },
    },
    {
      nombre: 'Contorno técnico menta',
      nota: 'Glifos huecos con línea fina sobre fondo oscuro.',
      params: {
        modo: 'Sólido',
        paradas: ['#111111', '#111111'],
        trazoColor: '#60e4cc',
        trazoGrosor: 2.2,
        soloContorno: true,
      },
    },
    {
      nombre: 'Gradiente diagonal cálido',
      nota: 'Transición lineal a 45 grados entre ámbar y carmesí.',
      params: {
        modo: 'Gradiente lineal',
        paradas: ['#f59e0b', '#ef4444'],
        ángulo: 45,
        soloContorno: false,
      },
    },
  ],
  mod_char_override: [
    {
      nombre: 'Énfasis completo',
      nota: 'Aplica el 100 % de las ediciones manuales por carácter.',
      params: { factorGlobal: 1 },
    },
    {
      nombre: 'Mezcla sutil al 35 %',
      nota: 'Atenúa desplazamientos y rotaciones manuales a un tercio.',
      params: { factorGlobal: 0.35 },
    },
    {
      nombre: 'Anulación neutral',
      nota: 'Desactiva temporalmente los ajustes por carácter sin borrarlos.',
      params: { factorGlobal: 0 },
    },
  ],
  comp_merge_glyphs: [
    {
      nombre: 'Superposición estándar',
      nota: 'Dibuja la rama B encima de A a opacidad plena.',
      params: { orden: 'B sobre A', opacidadA: 1, opacidadB: 1 },
    },
    {
      nombre: 'Sombra fantasma',
      nota: 'Mantiene la rama B detrás con opacidad reducida.',
      params: { orden: 'A sobre B', opacidadA: 1, opacidadB: 0.32 },
    },
    {
      nombre: 'Alternancia intercalada',
      nota: 'Entrelaza glifos de ambas ramas uno a uno.',
      params: { orden: 'Intercalado', opacidadA: 0.9, opacidadB: 0.9 },
    },
  ],
  comp_blend: [
    {
      nombre: 'Multiplicación de tintas',
      nota: 'Mezcla sustractiva ideal para sobreimpresión sobre papel claro.',
      params: { modo: 'Multiplicar', opacidadB: 1 },
    },
    {
      nombre: 'Diferencia cromática',
      nota: 'Invierte zonas superpuestas para contraste gráfico extremo.',
      params: { modo: 'Diferencia', opacidadB: 1 },
    },
    {
      nombre: 'Pantalla luminosa',
      nota: 'Suma luz de dos capas tipográficas sobre fondo oscuro.',
      params: { modo: 'Pantalla', opacidadB: 0.85 },
    },
  ],
  comp_boolean_mask: [
    {
      nombre: 'Corte por umbral medio',
      nota: 'Muestra caracteres solo donde el campo supera 0.5.',
      params: {
        operador: 'UMBRAL >',
        umbralMin: 0.5,
        granularidad: 'Carácter',
        acciónOcultar: 'Ocultar',
      },
    },
    {
      nombre: 'Banda de contorno por palabra',
      nota: 'Conserva palabras dentro de una franja estrecha de luminancia.',
      params: {
        operador: 'EN RANGO',
        umbralMin: 0.35,
        umbralMax: 0.65,
        granularidad: 'Palabra',
        deshilachadoBorde: 0.15,
        acciónOcultar: 'Alfa',
      },
    },
    {
      nombre: 'Máscara inversa suave',
      nota: 'Reduce escala a cero en las regiones más brillantes.',
      params: {
        operador: 'UMBRAL <',
        umbralMin: 0.45,
        deshilachadoBorde: 0.25,
        acciónOcultar: 'Escala 0',
      },
    },
  ],
  comp_field_logic: [
    {
      nombre: 'Intersección mínima (AND)',
      nota: 'Conserva únicamente las zonas activas en ambos campos.',
      params: { operación: 'MIN (AND)', recortar01: true },
    },
    {
      nombre: 'Mezcla lineal equilibrada',
      nota: 'Interpola al 50 % entre ambos campos de entrada.',
      params: { operación: 'LERP', peso: 0.5, recortar01: true },
    },
    {
      nombre: 'Diferencia simétrica (XOR)',
      nota: 'Resalta bordes donde un campo domina sobre el otro.',
      params: { operación: 'DIFF (XOR)', recortar01: true },
    },
  ],
  comp_feedback: [
    {
      nombre: 'Estela limpia',
      nota: 'Decaimiento rápido sin deformación geométrica.',
      params: {
        decaimiento: 0.78,
        zoom: 1,
        rotación: 0,
        dx: 0,
        dy: 0,
        modoFusión: 'Normal',
      },
    },
    {
      nombre: 'Túnel expansivo',
      nota: 'Amplía el cuadro anterior hacia los bordes con rotación sutil.',
      params: {
        decaimiento: 0.9,
        zoom: 1.015,
        rotación: 0.8,
        dx: 0,
        dy: 0,
        modoFusión: 'Pantalla',
      },
    },
    {
      nombre: 'Arrastre diagonal persistente',
      nota: 'Desplaza el eco cuadro a cuadro creando una sombra cinética.',
      params: {
        decaimiento: 0.88,
        zoom: 0.995,
        dx: 4,
        dy: -3,
        modoFusión: 'Añadir',
      },
    },
  ],
  expr_math_glyph: [
    {
      nombre: 'Respiración por onda',
      nota: 'Modula escala Y de cada glifo con fase progresiva.',
      params: {
        scaleY: '1 + 0.35 * sin(u * TAU * 4 + t * 2.5)',
        alpha: '0.6 + 0.4 * cos(u * TAU * 2 - t)',
      },
    },
    {
      nombre: 'Lluvia escalonada en bucle',
      nota: 'Desplazamiento vertical continuo con envolvente cíclica.',
      params: {
        y: 'mod(y + t * (120 + hash(col) * 140), 1350)',
        rot: '0.15 * sin(t * 2 + i)',
      },
    },
    {
      nombre: 'Atracción magnética al puntero',
      nota: 'Acerca letras al cursor mediante interpolación suave.',
      params: {
        x: 'x + (mx * 540 + 540 - x) * smoothstep(280, 0, hypot(x - (mx*540+540), y - (my*675+675))) * 0.4',
        y: 'y + (my * 675 + 675 - y) * smoothstep(280, 0, hypot(x - (mx*540+540), y - (my*675+675))) * 0.4',
      },
    },
  ],
  expr_lfo: [
    {
      nombre: 'Pulso musical al beat',
      nota: 'Onda senoidal sincronizada en negras del tempo.',
      params: {
        forma: 'Seno',
        modoFrecuencia: 'División BPM',
        división: '1',
        amplitud: 1,
        offset: 0,
      },
    },
    {
      nombre: 'Rampa en sierra rápida',
      nota: 'Ascenso lineal periódico en corcheas.',
      params: {
        forma: 'Sierra',
        modoFrecuencia: 'División BPM',
        división: '1/2',
        amplitud: 0.5,
        offset: 0.5,
      },
    },
    {
      nombre: 'Deriva orgánica lenta',
      nota: 'Ruido suave de baja frecuencia para modulaciones sutiles.',
      params: {
        forma: 'Ruido suave',
        modoFrecuencia: 'Hz',
        frecuencia: 0.25,
        amplitud: 1,
        offset: 0,
      },
    },
  ],
  expr_logic_gate: [
    {
      nombre: 'Comparador estricto >',
      nota: 'Emite 1 cuando la primera señal supera a la segunda.',
      params: {
        operador: '>',
        salidaVerdadera: 1,
        salidaFalsa: 0,
        suavizado: 0,
      },
    },
    {
      nombre: 'Conmutador suavizado',
      nota: 'Transición amortiguada entre dos niveles de salida.',
      params: {
        operador: '>=',
        salidaVerdadera: 1,
        salidaFalsa: 0.2,
        suavizado: 0.85,
      },
    },
    {
      nombre: 'Inversor lógico NOT',
      nota: 'Invierte el estado binario de la señal entrante.',
      params: {
        operador: 'NOT',
        salidaVerdadera: 1,
        salidaFalsa: 0,
        suavizado: 0.2,
      },
    },
  ],
  expr_audio_midi: [
    {
      nombre: 'Seguimiento de graves',
      nota: 'Extrae energía subgrave del micrófono con respuesta ágil.',
      params: {
        fuente: 'Micrófono Graves',
        ganancia: 1.8,
        suavizado: 0.55,
        rangoMin: 0,
        rangoMax: 1,
      },
    },
    {
      nombre: 'Velocidad del puntero',
      nota: 'Convierte la rapidez del cursor en señal amortiguada.',
      params: {
        fuente: 'Velocidad cursor',
        ganancia: 1.5,
        suavizado: 0.72,
        rangoMin: 0,
        rangoMax: 1,
      },
    },
    {
      nombre: 'Controlador MIDI CC 1',
      nota: 'Mapea la rueda de modulación MIDI al intervalo normalizado.',
      params: {
        fuente: 'Web MIDI CC',
        canalCC: 1,
        ganancia: 1,
        suavizado: 0.4,
      },
    },
  ],
  expr_text_mutate: [
    {
      nombre: 'Revelado progresivo a mitad',
      nota: 'Descubre la frase con glifo sustituto neutro.',
      params: {
        operación: 'Revelado progresivo',
        progreso: 0.5,
        sustituto: '·',
      },
    },
    {
      nombre: 'Cifrado César dinámico',
      nota: 'Desplaza alfabéticamente cada carácter según progreso.',
      params: {
        operación: 'Desplazamiento César',
        progreso: 0.25,
        semilla: 42,
      },
    },
    {
      nombre: 'Glitch alfabético por semilla',
      nota: 'Inyecta caracteres aleatorios controlados por progreso.',
      params: {
        operación: 'Ruido alfabético',
        progreso: 0.35,
        semilla: 108,
      },
    },
  ],
  out_paper: [
    {
      nombre: 'Papel algodón cálido',
      nota: 'Superficie marfil con textura sutil y viñeta mínima.',
      params: {
        colorFondo: '#f4efe6',
        gradiente: 'Ninguno',
        textura: 'Papel algodón',
        opacidadTextura: 0.08,
        viñeta: 0.05,
      },
    },
    {
      nombre: 'Negro estudio con grano',
      nota: 'Fondo oscuro neutro para tipografía blanca o luminosa.',
      params: {
        colorFondo: '#0e0f11',
        gradiente: 'Radial',
        colorSecundario: '#1a1d24',
        textura: 'Grano fílmico',
        opacidadTextura: 0.1,
        viñeta: 0.18,
      },
    },
    {
      nombre: 'Monitor CRT técnico',
      nota: 'Líneas de barrido horizontales sobre grafito profundo.',
      params: {
        colorFondo: '#111316',
        gradiente: 'Ninguno',
        textura: 'Líneas CRT',
        opacidadTextura: 0.14,
        escalaTextura: 1.5,
      },
    },
  ],
  out_postfx: [
    {
      nombre: 'Prisma cromático sutil',
      nota: 'Desfase RGB leve con resplandor suave en altas luces.',
      params: {
        resplandor: 0.35,
        aberraciónCromática: 5,
        desenfoqueDireccional: 0,
        ditheringBayer: false,
      },
    },
    {
      nombre: 'Impresión Bayer 1-bit',
      nota: 'Tramado ordenado binario para estética serigráfica.',
      params: {
        umbralBinario: true,
        nivel: 0.5,
        ditheringBayer: true,
        resplandor: 0,
        aberraciónCromática: 0,
      },
    },
    {
      nombre: 'Barrido cinético horizontal',
      nota: 'Desenfoque direccional con inversión tonal opcional.',
      params: {
        ángulo: 0,
        desenfoqueDireccional: 8,
        resplandor: 0.2,
        invertir: false,
      },
    },
  ],
  out_canvas: [
    {
      nombre: 'Cartel vertical 4:5',
      nota: 'Formato estándar de publicación vertical con tercios.',
      params: {
        formato: '4:5',
        ancho: 1080,
        alto: 1350,
        transparente: false,
        guías: 'Tercios',
      },
    },
    {
      nombre: 'Cuadrado 1:1 limpio',
      nota: 'Lienzo cuadrado de alta resolución sin guías activas.',
      params: {
        formato: '1:1',
        ancho: 1080,
        alto: 1080,
        transparente: false,
        guías: 'Ninguna',
      },
    },
    {
      nombre: 'Pantalla panorámica 16:9',
      nota: 'Salida Full HD con fondo transparente para superposición.',
      params: {
        formato: '16:9',
        ancho: 1920,
        alto: 1080,
        transparente: true,
        guías: 'Centro',
      },
    },
  ],
  out_projection: [
    {
      nombre: 'Calibración de escena',
      nota: 'Activa retícula de ajuste para alinear esquinas en vivo.',
      params: {
        patrónCalibración: true,
        blackout: false,
        suavizadoBordes: 0.05,
      },
    },
    {
      nombre: 'Espejo con fundido suave',
      nota: 'Invierte eje horizontal con bordes atenuados al 12 %.',
      params: {
        patrónCalibración: false,
        espejoHorizontal: true,
        fundidoSeg: 0.8,
        suavizadoBordes: 0.12,
      },
    },
    {
      nombre: 'Apagón en espera',
      nota: 'Corte instantáneo a negro manteniendo el grafo activo.',
      params: { blackout: true, fundidoSeg: 0.3 },
    },
  ],
  out_note: [
    {
      nombre: 'Bloque de generadores',
      nota: 'Etiqueta de sección en cian para identificar fuentes.',
      params: {
        título: 'Generadores',
        cuerpo: 'Fuentes de texto y campos de entrada',
        colorBorde: '#6fb3d9',
      },
    },
    {
      nombre: 'Bloque de modulación',
      nota: 'Etiqueta verde para operadores cinéticos y física.',
      params: {
        título: 'Modulación',
        cuerpo: 'Deformación y movimiento temporal',
        colorBorde: '#6fc79a',
      },
    },
    {
      nombre: 'Alerta de exportación',
      nota: 'Nota ámbar para revisar resolución o guías antes de exportar.',
      params: {
        título: 'Salida',
        cuerpo: 'Verificar formato y márgenes finales',
        colorBorde: '#d9a441',
      },
    },
  ],
  gen_particles: [
    {
      nombre: 'Fuente ascendente',
      nota: 'Chorro vertical continuo que cae bajo gravedad moderada.',
      params: {
        texto: 'CINETIKA ',
        cantidad: 72,
        patrón: 'Fuente',
        ángulo: -90,
        dispersión: 48,
        velocidad: 260,
        gravedad: 180,
        vida: 3.2,
      },
    },
    {
      nombre: 'Lluvia tipográfica',
      nota: 'Emisión descendente distribuida en todo el ancho del lienzo.',
      params: {
        texto: 'LLUVIA ',
        cantidad: 90,
        patrón: 'Lluvia',
        ángulo: 90,
        dispersión: 12,
        velocidad: 150,
        gravedad: 80,
        vida: 4,
      },
    },
    {
      nombre: 'Explosión orbital',
      nota: 'Partículas girando sin gravedad alrededor del emisor central.',
      params: {
        texto: 'ÓRBITA ',
        cantidad: 64,
        patrón: 'Órbita',
        dispersión: 360,
        velocidad: 140,
        gravedad: 0,
        vida: 4.5,
      },
    },
  ],
  gen_voronoi_type: [
    {
      nombre: 'Filotaxis áurea',
      nota: 'Espiral botánica de densidad constante en el centro.',
      params: {
        texto: 'BOTÁNICA ',
        patrón: 'Filotaxis',
        cantidad: 140,
        radio: 440,
        tamaño: 20,
      },
    },
    {
      nombre: 'Malla hexagonal regular',
      nota: 'Empaquetamiento triangular compacto sin solapamientos.',
      params: {
        texto: 'HEX ',
        patrón: 'Hexagonal',
        cantidad: 110,
        radio: 420,
        tamaño: 22,
      },
    },
    {
      nombre: 'Constelación por campo',
      nota: 'Filtra puntos según la intensidad de un campo de entrada.',
      params: {
        texto: 'CAMPO ',
        patrón: 'Muestreo por campo',
        cantidad: 180,
        radio: 460,
        umbral: 0.42,
      },
    },
  ],
  gen_shape_raster: [
    {
      nombre: 'Máscara sólida pura',
      nota: 'Relleno opaco sin trazo para alimentar campos o recortes.',
      params: {
        colorRelleno: '#ffffff',
        grosorTrazo: 0,
        rellenar: true,
        suavizadoBorde: 0,
        cerrar: true,
      },
    },
    {
      nombre: 'Contorno neón suave',
      nota: 'Solo trazo con desenfoque sutil alrededor de la silueta.',
      params: {
        colorTrazo: '#60e4cc',
        grosorTrazo: 6,
        rellenar: false,
        suavizadoBorde: 4,
        cerrar: true,
      },
    },
    {
      nombre: 'Sello bicolor',
      nota: 'Interior oscuro combinado con borde menta nítido.',
      params: {
        colorRelleno: '#15171a',
        colorTrazo: '#60e4cc',
        grosorTrazo: 4,
        rellenar: true,
        suavizadoBorde: 0,
        cerrar: true,
      },
    },
  ],
  geo_warp_path: [
    {
      nombre: 'Onda sinusoidal viajera',
      nota: 'Ondulación periódica perpendicular al trazo original.',
      params: {
        modo: 'Onda',
        amplitud: 36,
        frecuencia: 0.025,
        velocidad: 1.8,
      },
    },
    {
      nombre: 'Turbulencia orgánica',
      nota: 'Deformación continua mediante ruido espacial.',
      params: {
        modo: 'Ruido',
        amplitud: 55,
        frecuencia: 0.012,
        velocidad: 1.2,
        semilla: 77,
      },
    },
    {
      nombre: 'Torsión en espiral',
      nota: 'Gira progresivamente los vértices según la distancia al centro.',
      params: {
        modo: 'Torsión',
        amplitud: 75,
        frecuencia: 0.01,
        velocidad: 0.8,
      },
    },
  ],
  geo_morph_paths: [
    {
      nombre: 'Mitad exacta',
      nota: 'Promedio geométrico equilibrado entre ambos trazos.',
      params: { progreso: 0.5, cerrar: false, muestras: 256 },
    },
    {
      nombre: 'Transición de alta precisión',
      nota: 'Remuestreo denso a 512 puntos para curvas complejas.',
      params: { progreso: 0.35, cerrar: true, muestras: 512 },
    },
    {
      nombre: 'Boceto poligonal rápido',
      nota: 'Pocos vértices para interpolaciones geométricas angulosas.',
      params: { progreso: 0.65, cerrar: true, muestras: 48 },
    },
  ],
  mod_time_echo: [
    {
      nombre: 'Estela diagonal luminosa',
      nota: 'Seis ecos descendentes que viran hacia el color menta.',
      params: {
        copias: 6,
        pasoPx: 20,
        ángulo: 135,
        escalaPaso: -0.05,
        opacidadInicio: 0.72,
        opacidadFin: 0.08,
        colorFinal: '#60e4cc',
      },
    },
    {
      nombre: 'Profundidad telescópica',
      nota: 'Copias centradas con reducción progresiva de tamaño.',
      params: {
        copias: 10,
        pasoPx: 0,
        escalaPaso: -0.07,
        opacidadInicio: 0.8,
        opacidadFin: 0.05,
        colorFinal: '#4cc9f0',
      },
    },
    {
      nombre: 'Barrido horizontal denso',
      nota: 'Doce repeticiones muy próximas para simular movimiento rápido.',
      params: {
        copias: 12,
        pasoPx: 8,
        ángulo: 180,
        escalaPaso: 0,
        opacidadInicio: 0.55,
        opacidadFin: 0.04,
        colorFinal: '#e07a6a',
      },
    },
  ],
  mod_kaleidoscope: [
    {
      nombre: 'Prisma de 6 sectores',
      nota: 'Simetría clásica de seis cuñas con reflexión alternada.',
      params: {
        sectores: 6,
        reflejarAlternos: true,
        torsión: 0,
        radioOffset: 0,
      },
    },
    {
      nombre: 'Turbina de 12 aspas',
      nota: 'Doce sectores sin espejo y con torsión radial.',
      params: {
        sectores: 12,
        reflejarAlternos: false,
        torsión: 35,
        radioOffset: 60,
      },
    },
    {
      nombre: 'Rosetón abierto',
      nota: 'Ocho sectores desplazados radialmente para liberar el centro.',
      params: {
        sectores: 8,
        reflejarAlternos: true,
        torsión: 0,
        radioOffset: 120,
      },
    },
  ],
  mod_attractor: [
    {
      nombre: 'Lente de aumento central',
      nota: 'Expande los glifos cercanos manteniendo su posición relativa.',
      params: {
        modo: 'Lente',
        centroX: 0.5,
        centroY: 0.5,
        radio: 340,
        fuerza: 0.55,
        rotarTangente: 0,
        escalarProximidad: 0.85,
      },
    },
    {
      nombre: 'Vórtice centrífugo',
      nota: 'Gira tangencialmente los glifos alrededor del núcleo.',
      params: {
        modo: 'Vórtice',
        radio: 420,
        fuerza: 0.8,
        rotarTangente: 65,
        escalarProximidad: -0.25,
      },
    },
    {
      nombre: 'Vacío repulsor',
      nota: 'Despeja un área circular empujando los caracteres hacia afuera.',
      params: {
        modo: 'Repeler',
        radio: 300,
        fuerza: 0.9,
        rotarTangente: 10,
        escalarProximidad: -0.4,
      },
    },
  ],
  mod_stagger: [
    {
      nombre: 'Entrada elástica desde el centro',
      nota: 'Aparición escalonada desde la mitad hacia los extremos.',
      params: {
        progreso: 0.6,
        ventana: 0.35,
        curva: 'Elástica',
        orden: 'Centro',
        desplazamientoY: 64,
        escalaInicial: 0.15,
        rotaciónInicial: 18,
        opacidadInicial: 0,
      },
    },
    {
      nombre: 'Cascada editorial por palabra',
      nota: 'Ascenso suave por palabras sin rotación ni cambio de escala.',
      params: {
        progreso: 0.5,
        ventana: 0.4,
        curva: 'Suave',
        orden: 'Palabra',
        desplazamientoY: 42,
        escalaInicial: 1,
        rotaciónInicial: 0,
        opacidadInicial: 0,
      },
    },
    {
      nombre: 'Rebote aleatorio',
      nota: 'Dispersión desordenada que aterriza con rebote físico.',
      params: {
        progreso: 0.7,
        ventana: 0.3,
        curva: 'Rebote',
        orden: 'Aleatorio',
        desplazamientoY: -90,
        escalaInicial: 0.4,
        rotaciónInicial: -35,
        opacidadInicial: 0,
      },
    },
  ],
  comp_halftone: [
    {
      nombre: 'Trama de periódico',
      nota: 'Puntos inclinados a 45 grados en papel crema y tinta negra.',
      params: {
        modo: 'Puntos',
        tamañoCelda: 10,
        ángulo: 45,
        colorClaro: '#f4efe6',
        colorOscuro: '#111111',
        contraste: 1.35,
      },
    },
    {
      nombre: 'Grabado en líneas',
      nota: 'Trama lineal de grosor modulado por luminancia.',
      params: {
        modo: 'Líneas',
        tamañoCelda: 9,
        ángulo: 15,
        colorClaro: '#f0f1f2',
        colorOscuro: '#15171a',
        contraste: 1.5,
      },
    },
    {
      nombre: 'Duotono menta sobre grafito',
      nota: 'Mapeo tonal directo a dos tintas de estudio.',
      params: {
        modo: 'Duotono',
        tamañoCelda: 8,
        colorClaro: '#60e4cc',
        colorOscuro: '#0e0f11',
        contraste: 1.25,
      },
    },
  ],
  comp_mirror_tile: [
    {
      nombre: 'Mosaico espejado 3×3',
      nota: 'Alterna reflexión horizontal y vertical sin costuras.',
      params: {
        modo: 'Espejo XY',
        repeticionesX: 3,
        repeticionesY: 3,
        rotación: 0,
        desfase: 0,
      },
    },
    {
      nombre: 'Bandas desplazadas',
      nota: 'Franjas paralelas con desfase alternado en cada fila.',
      params: {
        modo: 'Bandas',
        repeticionesX: 2,
        repeticionesY: 6,
        rotación: 0,
        desfase: 0.35,
      },
    },
    {
      nombre: 'Caleidoscopio de cuadro 4×4',
      nota: 'Retícula densa girada 15 grados sobre el plano de imagen.',
      params: {
        modo: 'Caleidoscopio',
        repeticionesX: 4,
        repeticionesY: 4,
        rotación: 15,
        desfase: 0,
      },
    },
  ],
  expr_envelope: [
    {
      nombre: 'Golpe percusivo al beat',
      nota: 'Ataque instantáneo y caída rápida sincronizada con el tempo.',
      params: {
        ataque: 0.02,
        decaimiento: 0.18,
        sostenido: 0,
        liberación: 0.12,
        cicloBPM: true,
        división: '1',
        amplitud: 1,
      },
    },
    {
      nombre: 'Respiración lenta (Pad)',
      nota: 'Subida gradual con meseta alta y liberación prolongada.',
      params: {
        ataque: 0.45,
        decaimiento: 0.35,
        sostenido: 0.72,
        liberación: 0.85,
        cicloBPM: true,
        división: '2',
        amplitud: 1,
      },
    },
    {
      nombre: 'Disparo por señal externa',
      nota: 'Espera que la entrada supere 0.5 para iniciar la envolvente.',
      params: {
        ataque: 0.08,
        decaimiento: 0.25,
        sostenido: 0.4,
        liberación: 0.45,
        cicloBPM: false,
        umbralDisparo: 0.5,
        amplitud: 1,
      },
    },
  ],
  expr_smooth_range: [
    {
      nombre: 'Seguidor de picos (Peak Hold)',
      nota: 'Sube rápido y cae lentamente para evitar parpadeos.',
      params: {
        entradaMin: 0,
        entradaMax: 1,
        salidaMin: 0,
        salidaMax: 1,
        suavizadoSubida: 0.15,
        suavizadoBajada: 0.92,
        cuantizarPasos: 0,
        modoFuera: 'Recortar',
      },
    },
    {
      nombre: 'Cuantizador de 8 escalones',
      nota: 'Convierte una señal continua en ocho niveles discretos.',
      params: {
        entradaMin: 0,
        entradaMax: 1,
        salidaMin: 0,
        salidaMax: 1,
        suavizadoSubida: 0.4,
        suavizadoBajada: 0.4,
        cuantizarPasos: 8,
        modoFuera: 'Recortar',
      },
    },
    {
      nombre: 'Amplificador en rebote',
      nota: 'Reescala al intervalo 0–100 rebotando en los extremos.',
      params: {
        entradaMin: 0,
        entradaMax: 1,
        salidaMin: 0,
        salidaMax: 100,
        suavizadoSubida: 0.5,
        suavizadoBajada: 0.5,
        cuantizarPasos: 0,
        modoFuera: 'Rebotar',
      },
    },
  ],
  out_frame_matte: [
    {
      nombre: 'Passe-partout técnico',
      nota: 'Marco sólido de 72 px con filete menta y marcas de registro.',
      params: {
        forma: 'Marco',
        margen: 72,
        grosorBorde: 2,
        colorMarco: '#0e0f11',
        colorBorde: '#60e4cc',
        marcasRegistro: true,
        opacidad: 1,
      },
    },
    {
      nombre: 'Óculo editorial',
      nota: 'Recorte circular centrado con borde blanco fino.',
      params: {
        forma: 'Círculo',
        margen: 96,
        grosorBorde: 3,
        colorMarco: '#111111',
        colorBorde: '#f0f1f2',
        marcasRegistro: false,
        opacidad: 1,
      },
    },
    {
      nombre: 'Franjas panorámicas',
      nota: 'Barras horizontales superior e inferior tipo formato cine.',
      params: {
        forma: 'Franjas',
        margen: 110,
        grosorBorde: 1.5,
        colorMarco: '#000000',
        colorBorde: '#60e4cc',
        marcasRegistro: true,
        opacidad: 0.96,
      },
    },
  ],
};

function presetsFor(typeOrIdx) {
  let type =
    typeof typeOrIdx === 'number'
      ? types[typeOrIdx]
      : typeof typeOrIdx === 'string'
        ? typeOrIdx
        : types[idx(typeOrIdx)];
  return nodePresets[type] || [];
}

export { nodePresets, presetsFor };
