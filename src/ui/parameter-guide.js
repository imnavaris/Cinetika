// Kept separate from parameter labels: the same controls can describe
// different units in the oscillator, geometry and expression operators.
const notes = {
  texto:
    'Contenido que se convierte en glifos. Probá dos palabras para comparar la separación con el ritmo de una sola letra.',
  repetir:
    'Extiende el texto con copias consecutivas. Desactivalo para conservar la longitud original.',
  copias:
    'Cantidad de repeticiones. Aumentá de a poco para comprobar el costo de generar más glifos.',
  separador:
    'Cadena insertada entre copias. Un espacio evita que se junten la última y la primera letra.',
  unidad:
    'Divide el contenido antes de distribuirlo. Elegí la unidad según quieras mantener juntas letras o palabras.',
  fuente:
    'Familia usada para dibujar la composición. Cambiarla modifica los anchos medidos y el recorrido del texto.',
  tamaño:
    'Altura tipográfica de referencia en píxeles del lienzo. Si se superponen líneas, revisá el interlineado.',
  peso: 'Grosor tipográfico solicitado. Su efecto depende de los pesos disponibles en la fuente.',
  color:
    'Tinta de los glifos antes de aplicar modificadores de color o de composición.',
  mayúsculas:
    'Transforma el texto al generarlo, conservando el contenido editable.',
  filas:
    'Cantidad de líneas de la grilla. La cobertura automática puede recalcularla.',
  columnas:
    'Cantidad de posiciones horizontales. Aumentarla permite repetir más caracteres por fila.',
  llenarLienzo:
    'Calcula la cobertura en función del tamaño del lienzo y de los caracteres.',
  tracking:
    'Espacio adicional entre glifos. Los valores negativos compactan el texto.',
  interlineado:
    'Separación vertical entre filas. Comparalo con el tamaño de la letra para evitar solapamientos.',
  alineación:
    'Distribuye el espacio sobrante de la fila a partir del margen o del centro.',
  desfaseFila:
    'Desplazamiento entre filas sucesivas. Usalo para construir un patrón escalonado.',
  inicioGrados: 'Primer ángulo del recorrido circular en grados.',
  finGrados:
    'Límite angular. Una separación de 360 grados completa una vuelta.',
  pasoGrados:
    'Distancia angular entre marcas. Al bajar el paso aparecen más marcas.',
  radio:
    'Distancia desde el centro hasta el recorrido. Comprobá que entre en el lado corto del lienzo.',
  formato: 'Convención para representar los valores del dial.',
  lista: 'Contenido personalizado que se distribuye sobre el dial.',
  orientación: 'Dirección de lectura con respecto al recorrido.',
  recursoId:
    'Imagen de la biblioteca que alimenta el nodo. Cargá un recurso o elegí una figura de prueba.',
  escala:
    'Multiplica el tamaño de la imagen en relación con el ajuste elegido.',
  ajuste:
    'Determina cómo resolver la diferencia de proporciones entre imagen y lienzo.',
  invertir:
    'Intercambia claros y oscuros antes de utilizar la intensidad como campo.',
  contraste: 'Separa o acerca las intensidades alrededor de los tonos medios.',
  brillo:
    'Eleva o reduce la luminosidad. Revisá el umbral después de cambiarlo.',
  umbral:
    'Nivel que separa la zona activa del fondo. Desplazalo para recuperar o descartar detalle.',
  desenfoque:
    'Suaviza cambios vecinos y elimina detalle fino antes de extraer información.',
  algoritmo:
    'Método usado para producir el patrón. Compará las variantes manteniendo fija la semilla.',
  escalaX: 'Modifica la extensión horizontal del patrón.',
  escalaY: 'Modifica la extensión vertical del patrón.',
  octavas:
    'Cantidad de capas de detalle del ruido. Más capas aumentan el costo por muestra.',
  velocidad:
    'Ritmo de cambio temporal. Usá cero para estudiar el patrón detenido.',
  semilla:
    'Punto de partida del generador aleatorio. Repetí el número para recuperar una variante.',
  primitiva: 'Familia de figura que define el contorno de partida.',
  lados: 'Número de segmentos principales de la figura poligonal.',
  paramA:
    'Primer control geométrico de la primitiva. Su interpretación depende de la figura seleccionada.',
  paramB:
    'Segundo control geométrico. Variá uno por vez para comparar el perfil resultante.',
  resolución:
    'Cantidad de muestras usadas para aproximar el trazado. Subila si las curvas se ven facetadas.',
  trazoD:
    'Descripción vectorial del trazado. Probá una ruta sencilla antes de importar contornos complejos.',
  puntosControl:
    'Posiciones de anclas y manejadores de la curva. Editalos con la pluma en el lienzo.',
  rama: 'Puntos de la rama adicional del trazado.',
  cerrada: 'Une el final con el inicio para formar un contorno continuo.',
  suavizado:
    'Reduce cambios bruscos. Un valor alto puede ocultar detalles o volver más lenta la respuesta.',
  tensión:
    'Cambia el arco entre puntos y la proximidad al polígono de control.',
  subdivisiones:
    'Muestras intermedias de la curva. Aumentalas si las letras saltan entre segmentos.',
  tipo: 'Variante geométrica empleada para construir el recorrido.',
  vueltas:
    'Número de revoluciones de la espiral. Más vueltas acercan los anillos.',
  radioInicio: 'Distancia al centro en el primer punto.',
  radioFin: 'Distancia al centro al terminar el recorrido.',
  sentido: 'Orden de avance angular del recorrido.',
  segmentosCadena:
    'Cantidad de segmentos de la cadena usada para aproximar la trayectoria.',
  inicioPorc:
    'Fracción del trayecto desde la que comienza la distribución del texto.',
  espaciado:
    'Distancia de avance sobre el trazado. Reducila si se pierde el final de la frase.',
  alinearTangente: 'Gira cada glifo según la dirección local de la ruta.',
  offsetNormal: 'Separa el texto de la curva en dirección perpendicular.',
  compensarCurvatura:
    'Corrige el avance en curvas pronunciadas para limitar choques entre caracteres.',
  invertirLado: 'Cambia el lado del recorrido sobre el que se ubica el texto.',
  escalaPorCurvatura:
    'Modula el tamaño en función del giro local de la trayectoria.',
  bucle: 'Vuelve al inicio al superar el largo disponible de la ruta.',
  anillos:
    'Conjunto de recorridos concéntricos que distribuyen los caracteres.',
  centroX: 'Coordenada horizontal del centro de construcción.',
  centroY: 'Coordenada vertical del centro de construcción.',
  rotaciónGlobal:
    'Gira el conjunto alrededor del centro sin editar los anillos por separado.',
  modo: 'Estrategia de interpretación o combinación de las entradas. Compará las opciones con los mismos datos.',
  niveles: 'Cantidad de cortes de intensidad usados para extraer contornos.',
  simplificación:
    'Tolerancia al quitar puntos. Más simplificación reduce el detalle de los bordes.',
  iteracionesSuavizado: 'Pasadas sucesivas de suavizado sobre los vértices.',
  longitudMínima: 'Descarta recorridos más cortos que el valor indicado.',
  margenEnvoltura:
    'Distancia de reserva alrededor de la región que envuelve al texto.',
  escalaMin: 'Escala en el extremo inferior de la intensidad muestreada.',
  escalaMax: 'Escala en el extremo superior de la intensidad muestreada.',
  granularidad: 'Tamaño de las unidades que responden al modificador.',
  tx: 'Traslación horizontal. Un desplazamiento positivo mueve el conjunto a la derecha.',
  ty: 'Traslación vertical. Un desplazamiento positivo mueve el conjunto hacia abajo.',
  rotación: 'Giro alrededor del pivote definido.',
  sesgoX: 'Inclina el eje horizontal conservando la referencia vertical.',
  sesgoY: 'Inclina el eje vertical conservando la referencia horizontal.',
  pivote: 'Punto fijo desde el que se aplican el giro y la escala.',
  objetivo:
    'Propiedad que recibe la variación. Elegí posición para observar el cambio de inmediato.',
  forma:
    'Perfil de la onda. La forma determina si la transición es progresiva o abrupta.',
  amplitud:
    'Magnitud de la oscilación. Ponela en cero para aislar el valor base.',
  frecuencia:
    'Rapidez con la que se repite la onda sobre la variable de entrada.',
  fase: 'Desplaza el punto inicial del ciclo sin modificar su frecuencia.',
  variableEje:
    'Coordenada que alimenta la onda. Usá fila para mover líneas completas.',
  segmentos: 'Cantidad de divisiones que repiten la simetría.',
  ejeX: 'Posición horizontal del eje de simetría.',
  ejeY: 'Posición vertical del eje de simetría.',
  espejarGlifos: 'Refleja también la orientación de los caracteres.',
  ánguloBase: 'Orientación del primer segmento de simetría.',
  distribución: 'Patrón espacial que ordena las copias.',
  dx: 'Desplazamiento horizontal adicional por copia.',
  dy: 'Desplazamiento vertical adicional por copia.',
  dRot: 'Giro acumulado entre copias sucesivas.',
  dEscala: 'Cambio de escala entre repeticiones.',
  dOpacidad:
    'Variación acumulada de transparencia. Un valor negativo crea una estela.',
  dFase: 'Desfase angular inicial de la distribución.',
  origenX: 'Centro horizontal del patrón de repetición.',
  origenY: 'Centro vertical del patrón de repetición.',
  fuerzaX: 'Intensidad horizontal de la deformación producida por el campo.',
  fuerzaY: 'Intensidad vertical de la deformación producida por el campo.',
  modoVector:
    'Convierte el valor del campo en dirección y magnitud de desplazamiento.',
  rotarPorCampo: 'Usa la muestra del campo para variar el ángulo.',
  escalarPorCampo: 'Usa la intensidad del campo para cambiar el tamaño.',
  opacidadPorCampo: 'Interpreta la intensidad muestreada como transparencia.',
  gravedadX: 'Aceleración constante horizontal de la simulación.',
  gravedadY: 'Aceleración vertical. Invertí el signo para invertir la caída.',
  viento: 'Empuje sostenido que se agrega al movimiento.',
  turbulencia:
    'Componente irregular de las fuerzas. Usá cero para observar solo fuerzas estables.',
  amortiguación: 'Disipa movimiento entre pasos de la simulación.',
  rigidezResortes:
    'Intensidad de la fuerza que conserva la separación entre glifos.',
  retornoOrigen: 'Atracción de cada glifo hacia su posición de referencia.',
  colisiónGlifos:
    'Activa la separación entre glifos cercanos. Puede aumentar el costo de cálculo.',
  restitución: 'Proporción de velocidad recuperada después de una colisión.',
  límitesLienzo: 'Tratamiento de partículas al alcanzar los bordes.',
  punteroModo: 'Interacción entre el puntero y los glifos de la simulación.',
  punteroRadio: 'Alcance del efecto alrededor del puntero.',
  punteroFuerza: 'Intensidad de la interacción dentro del radio.',
  varX: 'Variación aleatoria en la posición horizontal.',
  varY: 'Variación aleatoria en la posición vertical.',
  varRot: 'Dispersión aleatoria del giro de cada letra.',
  varEscala: 'Dispersión aleatoria del tamaño de cada letra.',
  animarSemilla: 'Cambia el patrón de aleatoriedad a lo largo del tiempo.',
  paradas: 'Colores que delimitan los tramos de la interpolación.',
  ángulo: 'Dirección del recorrido del color.',
  trazoColor: 'Color del contorno de los glifos.',
  trazoGrosor: 'Ancho de línea del contorno. Cero elimina el borde.',
  soloContorno: 'Omite el relleno. Activá un trazo visible antes de usarlo.',
  factorGlobal: 'Intensidad general de las ediciones por carácter.',
  orden: 'Orden de incorporación de los glifos de ambas entradas.',
  opacidadA: 'Peso visual de la primera entrada.',
  opacidadB: 'Peso visual de la segunda entrada.',
  operador: 'Regla de comparación o combinación entre las entradas.',
  umbralMin: 'Límite inferior del intervalo de selección.',
  umbralMax: 'Límite superior del intervalo de selección.',
  deshilachadoBorde: 'Suavidad de la transición en el límite de la máscara.',
  acciónOcultar: 'Tratamiento aplicado a caracteres excluidos por la máscara.',
  operación: 'Regla matemática para combinar los campos.',
  recortar01: 'Limita el resultado al intervalo entre cero y uno.',
  decaimiento:
    'Persistencia del fotograma anterior. Bajalo para acortar la estela.',
  zoom: 'Cambio de escala al reutilizar el fotograma anterior.',
  modoFusión: 'Regla de mezcla de los píxeles superpuestos.',
  x: 'Expresión que determina la posición horizontal de cada glifo.',
  y: 'Expresión que determina la posición vertical de cada glifo.',
  rot: 'Expresión del giro del glifo.',
  scaleX: 'Expresión de la escala horizontal. Uno conserva el ancho.',
  scaleY: 'Expresión de la escala vertical. Uno conserva la altura.',
  size: 'Expresión del cuerpo tipográfico.',
  alpha: 'Expresión de opacidad. Cero es invisible y uno es opaco.',
  visible: 'Condición que decide si se dibuja el carácter.',
  modoFrecuencia:
    'Elige ciclos por segundo o sincronización con el tempo del proyecto.',
  división:
    'Subdivisión temporal utilizada al sincronizar el oscilador con el tempo.',
  offset:
    'Valor constante sumado a la oscilación. Ajusta el centro de la señal.',
  salidaVerdadera: 'Valor enviado cuando se cumple la comparación.',
  salidaFalsa: 'Valor enviado cuando la comparación no se cumple.',
  canalCC: 'Número de controlador MIDI que se utiliza como entrada.',
  ganancia: 'Multiplicador de la señal recibida.',
  rangoMin: 'Valor de salida asignado al mínimo de entrada.',
  rangoMax: 'Valor de salida asignado al máximo de entrada.',
  progreso: 'Avance de la transformación de caracteres.',
  sustituto:
    'Caracteres alternativos utilizados por el proceso de sustitución.',
  colorFondo: 'Tinta base de la superficie detrás de los glifos.',
  gradiente: 'Activa la transición entre los dos colores de fondo.',
  colorSecundario: 'Segundo extremo de la transición de fondo.',
  textura: 'Patrón superficial aplicado al fondo.',
  opacidadTextura: 'Intensidad del patrón sobre el color base.',
  escalaTextura: 'Tamaño aparente del patrón.',
  viñeta: 'Oscurecimiento progresivo hacia los bordes.',
  resplandor: 'Intensidad del halo luminoso alrededor de la imagen.',
  aberraciónCromática:
    'Separa los canales de color para crear franjas en los bordes.',
  desenfoqueDireccional:
    'Extensión del arrastre de píxeles en la dirección seleccionada.',
  umbralBinario: 'Activa la separación del resultado en dos tonos.',
  nivel: 'Punto de corte de la conversión binaria.',
  ditheringBayer:
    'Simula tonos intermedios mediante una matriz de puntos ordenada.',
  ancho: 'Resolución horizontal del resultado en píxeles.',
  alto: 'Resolución vertical del resultado en píxeles.',
  transparente: 'Conserva el canal alfa al componer la salida.',
  guías: 'Referencias de alineación superpuestas a la vista del lienzo.',
  esquinas: 'Cuatro puntos de destino de la transformación de proyección.',
  patrónCalibración:
    'Muestra una referencia para alinear la superficie de proyección.',
  blackout: 'Oculta temporalmente la señal proyectada sin desmontar el grafo.',
  fundidoSeg: 'Duración en segundos de la transición de proyección.',
  espejoHorizontal: 'Invierte la dirección horizontal de la imagen proyectada.',
  suavizadoBordes: 'Atenuación hacia el límite del área proyectada.',
  título: 'Nombre visible de la anotación en el grafo.',
  cuerpo: 'Texto libre para documentar el propósito del grupo.',
  colorBorde: 'Identificador visual del marco o anotación.',
  cantidad: 'Número total de glifos o partículas generados por el operador.',
  patrón:
    'Distribución espacial o cinemática que ordena los puntos de emisión.',
  dispersión:
    'Apertura angular en grados alrededor de la dirección principal de emisión.',
  gravedad:
    'Aceleración vertical en píxeles por segundo al cuadrado aplicada a cada partícula.',
  vida: 'Duración del ciclo de cada partícula antes de reaparecer en el emisor.',
  colorRelleno: 'Tinta interior aplicada al polígono rasterizado.',
  colorTrazo: 'Tinta del contorno vectorial rasterizado.',
  grosorTrazo: 'Espesor del contorno en píxeles. Cero desactiva la línea.',
  rellenar: 'Activa el relleno sólido dentro del contorno cerrado.',
  suavizadoBorde:
    'Desenfoque en píxeles aplicado al borde de la máscara rasterizada.',
  cerrar: 'Conecta el último vértice con el primero antes de procesar.',
  muestras: 'Cantidad de puntos remuestreados para emparejar ambos trazos.',
  pasoPx: 'Distancia en píxeles entre copias consecutivas de la estela.',
  escalaPaso:
    'Variación incremental de escala aplicada en cada paso de la estela.',
  opacidadInicio: 'Transparencia asignada a la primera copia de la estela.',
  opacidadFin:
    'Transparencia final hacia la cual convergen las copias más lejanas.',
  colorFinal:
    'Tinta destino con la que se interpola el color al final de la estela.',
  sectores: 'Cantidad de cuñas radiales en las que se divide el caleidoscopio.',
  reflejarAlternos:
    'Invierte la simetría en los sectores impares para crear reflexión continua.',
  torsión:
    'Rotación progresiva aplicada en función de la distancia radial al centro.',
  radioOffset:
    'Desplazamiento radial desde el centro antes de duplicar por sector.',
  fuerza: 'Intensidad del desplazamiento hacia el atractor o vórtice.',
  rotarTangente:
    'Giro adicional alineado con la tangente alrededor del atractor.',
  escalarProximidad:
    'Variación de tamaño aplicada según la cercanía al centro de influencia.',
  ventana:
    'Fracción del intervalo total que ocupa la animación individual de cada glifo.',
  curva:
    'Perfil de aceleración aplicado dentro de la ventana de cada elemento.',
  orden: 'Secuencia según la cual los glifos inician su transición escalonada.',
  desplazamientoY:
    'Desplazamiento vertical inicial en píxeles antes de completar la cascada.',
  escalaInicial: 'Escala de partida de cada glifo al comienzo de su ventana.',
  rotaciónInicial:
    'Ángulo inicial en grados antes de volver a la orientación final.',
  opacidadInicial: 'Transparencia inicial del glifo al arrancar la transición.',
  tamañoCelda:
    'Paso de la retícula de trama en píxeles. Valores altos producen puntos gruesos.',
  colorClaro: 'Tinta asignada a las luminancias altas del duotono o trama.',
  colorOscuro: 'Tinta asignada a las luminancias bajas del duotono o trama.',
  repeticionesX:
    'Cantidad de repeticiones horizontales dentro del cuadro de salida.',
  repeticionesY:
    'Cantidad de repeticiones verticales dentro del cuadro de salida.',
  desfase:
    'Desplazamiento fraccional alternado entre filas o bandas del mosaico.',
  ataque: 'Tiempo en segundos que tarda la envolvente en subir hasta el pico.',
  sostenido:
    'Nivel normalizado que mantiene la envolvente mientras dura el pulso.',
  liberación: 'Tiempo en segundos de caída tras finalizar el sostenido.',
  cicloBPM:
    'Dispara la envolvente automáticamente siguiendo el tempo del proyecto.',
  umbralDisparo:
    'Nivel mínimo de la señal de entrada necesario para iniciar el ataque.',
  entradaMin:
    'Valor inferior esperado de la señal entrante antes de reescalar.',
  entradaMax:
    'Valor superior esperado de la señal entrante antes de reescalar.',
  salidaMin: 'Límite inferior del intervalo de salida reescalado.',
  salidaMax: 'Límite superior del intervalo de salida reescalado.',
  suavizadoSubida:
    'Inercia aplicada cuando la señal crece; evita saltos bruscos ascendentes.',
  suavizadoBajada:
    'Inercia aplicada cuando la señal cae; suaviza el retorno a cero.',
  cuantizarPasos:
    'Divide la salida en escalones discretos. Cero mantiene señal continua.',
  modoFuera:
    'Comportamiento cuando la entrada excede el intervalo configurado.',
  margen:
    'Ancho del marco o radio de recorte respecto a los bordes del lienzo.',
  grosorBorde: 'Espesor de la línea interior del marco o máscara editorial.',
  colorMarco: 'Tinta sólida que cubre la zona exterior del recorte editorial.',
  marcasRegistro:
    'Dibuja cruces de registro y marcas de corte en los márgenes.',
  opacidad: 'Opacidad global aplicada al marco editorial sobre la composición.',
};
export function describeParameter(i, key) {
  if (key === 'formato' && i === 33)
    return 'Proporción del lienzo. Al elegir un formato se actualizan el ancho y el alto.';
  if (key === 'fuente' && i === 29)
    return 'Origen de la señal. Para el micrófono hay que conceder acceso al dispositivo.';
  if (key === 'frecuencia' && i === 27)
    return 'Ciclos por segundo del oscilador en modo Hz. Con BPM se usa la división del tempo.';
  if (key === 'frecuencia' && i === 39)
    return 'Densidad espacial de la deformación a lo largo del trazado.';
  if (key === 'velocidad' && i === 36)
    return 'Rapidez inicial de emisión en píxeles por segundo.';
  if (key === 'velocidad' && i === 39)
    return 'Velocidad de desplazamiento de fase en la deformación del trazo.';
  if (key === 'decaimiento' && i === 47)
    return 'Tiempo en segundos de caída desde el pico hasta el nivel sostenido.';
  if (key === 'amplitud' && i === 39)
    return 'Desplazamiento máximo en píxeles aplicado sobre el trazado.';
  if (key === 'amplitud' && i === 47)
    return 'Factor de escala aplicado al nivel resultante de la envolvente.';
  if (key === 'copias' && i === 41)
    return 'Número de ecos desplazados en el tiempo y el espacio detrás del original.';
  if (key === 'ángulo' && i === 36)
    return 'Dirección media de lanzamiento en grados dentro del plano.';
  if (key === 'ángulo' && i === 41)
    return 'Dirección de desplazamiento en grados entre copias sucesivas de la estela.';
  if (key === 'ángulo' && i === 45)
    return 'Inclinación en grados de la retícula de puntos o líneas de trama.';
  if (key === 'patrón' && i === 37)
    return 'Algoritmo geométrico que distribuye los puntos de la constelación.';
  if (key === 'radio' && i === 37)
    return 'Radio máximo en píxeles ocupado por la constelación tipográfica.';
  if (key === 'radio' && i === 43)
    return 'Radio de influencia en píxeles dentro del cual actúa el atractor.';
  if (key === 'forma' && i === 49)
    return 'Geometría de apertura del marco editorial sobre la imagen.';
  if (key === 'división' && i === 47)
    return 'Subdivisión rítmica respecto al tempo cuando el ciclo BPM está activo.';
  if (key === 'rotación' && i === 46)
    return 'Giro aplicado al conjunto de repeticiones del mosaico en grados.';
  return notes[key];
}
