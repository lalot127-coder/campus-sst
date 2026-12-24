// CATÁLOGO DEL JUEGO "ANÁLISIS DE RIESGO" (puerta de cada edificio: mundos/riesgo/analisis/index.html?e=<edificio>).
// REGLA PERMANENTE (05/10/2026): cada vez que se abra un edificio, se active un módulo/puerta o se integre una norma o
// curso a un edificio, se agrega aquí su ZONA. 05_herramientas/sincronizar_hospedaje.py avisa qué módulos no tienen zona.
//
// Zona: { id, titulo, modulos: ['area/modulo', ...] (ids de puerta del campus que cubre), escena (texto [FICTICIO]),
//         riesgos: [ { id, prop, icono, nombre, real: true|false, tipo, fb, f } ],
//         principal: id del riesgo que se evalúa,
//         evalua: { f: 'A'-'E', s: 'I'-'IV', pista } → califica con la matriz NOM-031-STPS-2011 8.3
//              ó  { metodo: { pregunta, ops: [{t, ok, fb, f}] } } → cuando una NOM fija su propio método (selector),
//         control: [{t, ok, crit, fb, f}] → la medida más efectiva (jerarquía de controles) }
// prop = objeto 3D de mundos/riesgo/comun.js (Riesgo.prop). Tipos: Físico, Mecánico, Químico, Biológico, Ergonómico,
// Psicosocial, Condición de instalaciones, Incendio / químico-tecnológico, Fenómeno geológico.
// Frecuencias y severidades son EJEMPLOS DIDÁCTICOS [FICTICIO] coherentes con la descripción de la escena.
// Fuentes: 02_fuentes_verificadas/registro_fuentes.md (consulta 05/10/2026).
(function () {
  const RF = 'RFSST (DOF 13/11/2014)', N30 = 'NOM-030-STPS-2009', N17 = 'NOM-017-STPS-2024', N35 = 'NOM-035-STPS-2018';
  const NIOSH = 'NIOSH, Hierarchy of Controls (10/04/2024), referencia', N02 = 'NOM-002-STPS-2010', N33 = 'NOM-033-STPS-2015';
  const N87 = 'NOM-087-SEMARNAT-SSA1-2002', N45 = 'NOM-045-SSA2-2005', LGPC = 'LGPC art. 2';
  // LOTO (22/10/2026): numerales VERIFICADOS contra el DOF (matriz del curso BASE_loto_bloqueo_etiquetado_8h).
  const N04V = 'NOM-004-STPS-1999, 7.2.2 c)';
  // NOM-005-STPS-2025 (24/11/2026): numerales VERIFICADOS contra el DOF. Entra en vigor el 24/11/2029.
  const N05 = 'NOM-005-STPS-2025';
  const N29V = 'NOM-029-STPS-2011, 8.1 a)';
  const NO_CUIDADO = { t: 'Pedir que "tengan cuidado" y nada más', ok: false, fb: 'Depende solo de la conducta: es el control menos confiable.', f: NIOSH };
  const SOLO_EPP = { t: 'Solo dar equipo de protección personal', ok: false, fb: 'El EPP es transitorio o complementario, no la primera opción.', f: `${N17}, 5.2` };

  window.CATALOGO_RIESGOS = { version: '2026-10-05', edificios: {

  cafeteria: { nombre: 'Cafetería', icono: '☕', color: 0x8D6E63, zonas: [
    { id: 'cocina', titulo: 'Cocina y comedor', modulos: ['cafeteria'],
      escena: 'Hora de la comida en la cafetería del campus: la cocina trabaja a toda velocidad. [FICTICIO]',
      riesgos: [
        { id: 'freidora', prop: 'estufa', icono: '🔥', nombre: 'Freidora con aceite caliente junto al paso', real: true, tipo: 'Físico', fb: 'Contacto con temperaturas extremas: quemaduras.', f: `${N17}, 5.1 d) 1)` },
        { id: 'gas', prop: 'cilindro', icono: '💨', nombre: 'Cilindro de gas con manguera agrietada', real: true, tipo: 'Incendio / químico-tecnológico', fb: 'Fuga que puede provocar incendio o explosión.', f: `${LGPC} fr. XXV` },
        { id: 'piso', prop: 'charco', icono: '💧', nombre: 'Piso mojado sin señal', real: true, tipo: 'Condición de instalaciones', fb: 'Condición física insegura: caída al mismo nivel.', f: `${N30}, 6.1 a)` },
        { id: 'extintor', prop: 'extintor', icono: '🧯', nombre: 'Extintor visible y sin obstáculos', real: false, fb: 'Es una medida de protección.', f: `${N02}, 7.2 b)` },
        { id: 'planta', prop: 'planta', icono: '🪴', nombre: 'Planta decorativa', real: false, fb: 'No es un peligro relevante.', f: `${N30}, 3.8` },
      ],
      principal: 'gas', evalua: { f: 'B', s: 'IV', pista: 'Con el mantenimiento actual una fuga difícilmente ocurre, pero una explosión puede ser mortal.' },
      control: [{ t: 'Cambiar de inmediato la manguera dañada y revisar la instalación de gas (eliminar la falla)', ok: true, fb: 'Se elimina la condición peligrosa en su origen.', f: NIOSH },
        NO_CUIDADO, { t: 'Seguir cocinando y abrir la ventana', ok: false, crit: true, fb: 'Mantiene la fuente de ignición junto a una fuga.', f: `${LGPC} fr. XXV` }] },
  ] },

  biblioteca: { nombre: 'Biblioteca', icono: '📚', color: 0x5D4037, zonas: [
    { id: 'sala', titulo: 'Sala de lectura y acervo', modulos: ['biblioteca'],
      escena: 'La biblioteca guarda leyes y normas en anaqueles altos; hay computadoras de consulta. [FICTICIO]',
      riesgos: [
        { id: 'anaquel', prop: 'anaquel', icono: '📦', nombre: 'Anaquel alto sin anclar con cajas pesadas arriba', real: true, tipo: 'Fenómeno geológico', fb: 'En un sismo puede volcarse o tirar las cajas.', f: `${LGPC} fr. XXIII; ${N30}, 6.1 a)` },
        { id: 'escalera', prop: 'escalera', icono: '🪜', nombre: 'Escalera de mano con un peldaño roto', real: true, tipo: 'Condición de instalaciones', fb: 'Equipo en mal estado: caída.', f: `${RF} art. 3 fr. V` },
        { id: 'multi', prop: 'multicontacto', icono: '🔌', nombre: 'Multicontacto sobrecargado con extensiones', real: true, tipo: 'Físico', fb: 'Riesgo eléctrico y de incendio.', f: `${N17}, 5.1 d) 1)` },
        { id: 'salida', prop: 'senal_salida', icono: '🟩', nombre: 'Señal de salida de emergencia visible', real: false, fb: 'Es una medida de seguridad.', f: `${N02}, 7.16 a)` },
        { id: 'silla', prop: 'silla', icono: '🪑', nombre: 'Silla en buen estado', real: false, fb: 'No es un peligro relevante.', f: `${N30}, 3.8` },
      ],
      principal: 'anaquel', evalua: { f: 'C', s: 'III', pista: 'Los sismos fuertes ocurren pocas veces, pero una caja de libros puede causar una lesión permanente.' },
      control: [{ t: 'Anclar el anaquel al muro y bajar las cajas pesadas a los niveles inferiores', ok: true, fb: 'Control de ingeniería que reduce la vulnerabilidad.', f: `${NIOSH}; ${LGPC} fr. XXXVI (mitigación)` },
        NO_CUIDADO, { t: 'Poner un letrero de "cuidado"', ok: false, fb: 'La señal informa, pero no evita que el anaquel caiga.', f: NIOSH }] },
  ] },

  hospital: { nombre: 'Hospital', icono: '🏥', color: 0x154F90, zonas: [
    { id: 'traslado', titulo: 'Traslado de pacientes', modulos: ['hospital/camilleros'],
      escena: 'Un camillero debe pasar a una paciente de la cama a la camilla. [FICTICIO]',
      riesgos: [
        { id: 'levantar', prop: 'camilla', icono: '🏋️', nombre: 'Levantar a la paciente solo y sin ayuda mecánica', real: true, tipo: 'Ergonómico', fb: 'Sobreesfuerzo y posturas forzadas.', f: `${RF} art. 3 fr. XVI` },
        { id: 'freno', prop: 'camilla', icono: '🛞', nombre: 'Camilla con freno descompuesto', real: true, tipo: 'Condición de instalaciones', fb: 'Equipo en mal estado durante la transferencia.', f: `${RF} art. 3 fr. V` },
        { id: 'fluidos', prop: 'mesa', icono: '🩸', nombre: 'Contacto con fluidos sin guantes', real: true, tipo: 'Biológico', fb: 'Exposición a microorganismos.', f: `${N17}, 5.1 d) 4)` },
        { id: 'lavamanos', prop: 'lavamanos', icono: '🧼', nombre: 'Lavamanos con jabón y toallas', real: false, fb: 'Es una medida de control de infecciones.', f: `${N45}, 10.6.1.1` },
        { id: 'extintor', prop: 'extintor', icono: '🧯', nombre: 'Extintor accesible', real: false, fb: 'Es una medida de protección.', f: `${N02}, 7.2 b)` },
      ],
      principal: 'levantar', evalua: { f: 'D', s: 'II', pista: 'Las transferencias se repiten con periodicidad en cada turno; una lesión de espalda incapacita más de 3 días.' },
      control: [{ t: 'Usar ayudas mecánicas (tabla de transferencia o grúa) y hacer la maniobra en equipo con técnica', ok: true, fb: 'El RFSST pide medidas para mitigar los factores ergonómicos.', f: `${RF} art. 42 fr. II` },
        { t: 'Solo darle una faja y que lo haga solo', ok: false, fb: 'El EPP no sustituye las medidas sobre el puesto.', f: `${N17}, 5.2` }, NO_CUIDADO] },
    { id: 'infecciones', titulo: 'Control de infecciones y RPBI', modulos: ['hospital/higiene_manos_5momentos', 'hospital/higiene_manos_tecnica'],
      escena: 'Sala de curaciones al final del turno. [FICTICIO]',
      riesgos: [
        { id: 'agujas', prop: 'punzo', icono: '💉', nombre: 'Agujas usadas en la basura común', real: true, tipo: 'Biológico', fb: 'Punción y contagio; los punzocortantes van en recipiente rígido.', f: `${N87}, 6.2` },
        { id: 'lleno', prop: 'contenedor_rojo', icono: '🟥', nombre: 'Recipiente de punzocortantes lleno hasta el tope', real: true, tipo: 'Biológico', fb: 'Se llena como máximo al 80%.', f: `${N87}, 6.2.1` },
        { id: 'manos', prop: 'mesa', icono: '🖐️', nombre: 'Atender a otro paciente sin lavarse las manos', real: true, tipo: 'Biológico', fb: 'Transmisión de infecciones.', f: `${N45}, 10.6.1.1` },
        { id: 'lavamanos', prop: 'lavamanos', icono: '🧼', nombre: 'Lavamanos equipado', real: false, fb: 'Es una medida de control.', f: `${N45}, 10.6.1.1` },
        { id: 'tarjeta', prop: 'buzon', icono: '🪧', nombre: 'Tarjeta de precauciones en la puerta', real: false, fb: 'Es una medida de control de infecciones.', f: `${N45}, 10.6.5.1` },
      ],
      principal: 'agujas', evalua: { f: 'D', s: 'II', pista: 'Se repite con periodicidad cuando no hay recipiente cerca; un pinchazo puede requerir tratamiento e incapacidad de más de 3 días.' },
      control: [{ t: 'Recipiente rígido rojo de polipropileno en el punto de uso', ok: true, fb: 'Control de ingeniería que separa el peligro desde su origen.', f: `${N87}, 6.2` },
        { t: 'Solo guantes gruesos al personal de limpieza', ok: false, fb: 'El EPP es complementario; el problema es dónde se desechan.', f: `${N17}, 5.2` }, NO_CUIDADO] },
    { id: 'emergencias', titulo: 'Atención de emergencias', modulos: ['hospital/rcp_dea', 'hospital/atragantamiento_hemorragia', 'hospital/primeros-auxilios'],
      escena: 'Un compañero se cortó y sangra mucho; otro está en paro y llega el DEA. [FICTICIO]',
      riesgos: [
        { id: 'sangre', prop: 'mesa', icono: '🩸', nombre: 'Atender la hemorragia sin guantes ni barrera', real: true, tipo: 'Biológico', fb: 'Protégete antes de ayudar.', f: 'IFRC 2025, p. 256' },
        { id: 'dea', prop: 'dea', icono: '⚡', nombre: 'Tocar a la persona mientras el DEA analiza o descarga', real: true, tipo: 'Físico', fb: 'Nadie toca a la persona durante el análisis y la descarga.', f: 'AHA 2025, Parte 7 (algoritmo para legos)' },
        { id: 'botiquin', prop: 'buzon', icono: '🧰', nombre: 'Botiquín con guantes y barrera disponibles', real: false, fb: 'Es una medida de protección.', f: 'LFT art. 504 fr. I' },
        { id: 'dea_ok', prop: 'dea', icono: '🟩', nombre: 'DEA señalizado y accesible', real: false, fb: 'Es un recurso de atención.', f: 'AHA 2025, Parte 7' },
      ],
      principal: 'sangre', evalua: { f: 'C', s: 'II', pista: 'Las hemorragias en el trabajo ocurren pocas veces; un contagio puede incapacitar más de 3 días.' },
      control: [{ t: 'Guantes y barrera en todos los botiquines y capacitación: aquí el EPP es el complemento indispensable', ok: true, fb: 'No se puede eliminar la sangre de una emergencia: el EPP complementa la capacitación.', f: `IFRC 2025, p. 256; ${N17}, 5.2 b)` },
        { t: 'Atender sin protección para ganar tiempo', ok: false, crit: true, fb: 'Tu seguridad va primero.', f: 'IFRC 2025, p. 114' }] },
  ] },

  industria: { nombre: 'Industria', icono: '🏭', color: 0x5B6B7C, zonas: [
    { id: 'alturas', titulo: 'Trabajos en altura', modulos: ['industria/alturas', 'industria/alturas_escalera_plataforma', 'industria/alturas_autorizacion'],
      escena: 'Mantenimiento de la azotea de la nave, a 6 m de altura. [FICTICIO]',
      riesgos: [
        { id: 'borde', prop: 'azotea', icono: '⬇️', nombre: 'Trabajar en el borde de la azotea sin barandal', real: true, tipo: 'Condición de instalaciones', fb: 'Caída de altura (más de 1.80 m).', f: 'NOM-009-STPS-2011, 4 (definición) y 8.4.1 a)' },
        { id: 'herram', prop: 'cajas', icono: '🔧', nombre: 'Herramienta suelta sobre personas que pasan abajo', real: true, tipo: 'Mecánico', fb: 'Golpe por caída de objetos.', f: 'NOM-009-STPS-2011, cap. 8; NOM-017-STPS-2024, 5.1 d) 2)' },
        { id: 'escalera', prop: 'escalera', icono: '🪜', nombre: 'Escalera de mano con peldaño roto', real: true, tipo: 'Condición de instalaciones', fb: 'Equipo en mal estado.', f: `${RF} art. 3 fr. V` },
        { id: 'casco', prop: 'extintor', icono: '⛑️', nombre: 'Casco y arnés revisados en su gabinete', real: false, fb: 'Es equipo de protección disponible.', f: `${N17}, 5.3` },
      ],
      principal: 'borde', evalua: { f: 'C', s: 'IV', pista: 'Suben a la azotea pocas veces, pero una caída de 6 m puede ser mortal.' },
      control: [{ t: 'Instalar barandal o protección perimetral; si no es posible, sistema personal para interrumpir caídas', ok: true, fb: 'La norma pide el sistema personal donde no sea posible colocar barandales.', f: 'NOM-009-STPS-2011, 8.4.1 a)' },
        SOLO_EPP, NO_CUIDADO] },
    { id: 'confinado', titulo: 'Espacios confinados', modulos: ['industria/espacios-confinados'],
      escena: 'Limpieza interior de una cisterna. [FICTICIO]',
      riesgos: [
        { id: 'atm', prop: 'tanque', icono: '🫁', nombre: 'Entrar sin medir oxígeno ni gases', real: true, tipo: 'Químico', fb: 'Asfixia o intoxicación por atmósfera peligrosa.', f: `${N33}, 7.5 b)` },
        { id: 'motor', prop: 'compresora', icono: '⛽', nombre: 'Bomba de gasolina dentro del espacio', real: true, tipo: 'Químico', fb: 'Está prohibido introducir equipos de combustión interna.', f: `${N33}, 9.1 z)` },
        { id: 'solo', prop: 'tanque', icono: '🧍', nombre: 'Un solo trabajador, sin vigía', real: true, tipo: 'Condición de instalaciones', fb: 'Se prohíbe el trabajo individual en espacios confinados.', f: `${N33}, 9.1 x)` },
        { id: 'vent', prop: 'compresora', icono: '🌀', nombre: 'Ventilador con ducto funcionando', real: false, fb: 'Es un control técnico.', f: `${N33}, 9.3 b)` },
      ],
      principal: 'atm', evalua: { metodo: { pregunta: '¿Qué método exige la norma antes de entrar?', ops: [
        { t: 'Clasificar el espacio (tipo I o II) y hacer el análisis de riesgos por espacio y por trabajo', ok: true, fb: 'Con la Tabla 1 y el contenido mínimo del 7.5.', f: `${N33}, 5.2 y 7.4-7.5` },
        { t: 'La matriz NOM-031 y listo', ok: false, fb: 'La NOM-033 fija su propio análisis.', f: `${N33}, cap. 7` },
        { t: 'Ninguno, es un trabajo rápido', ok: false, crit: true, fb: 'El análisis es previo al acceso.', f: `${N33}, 5.2` }] } },
      control: [{ t: 'Hacer la limpieza desde el exterior si es posible; si no, ventilar y medir la atmósfera antes y durante el trabajo', ok: true, fb: 'Primero evitar el ingreso; después, controles técnicos.', f: `${N33}, 7.1 y 9.3 a)-b)` },
        SOLO_EPP, NO_CUIDADO] },
    { id: 'electrica', titulo: 'Seguridad eléctrica y bloqueo', modulos: ['industria/seguridad-electrica', 'industria/loto'],
      escena: 'Mantenimiento a un tablero de distribución. [FICTICIO]',
      riesgos: [
        { id: 'sinbloqueo', prop: 'tablero', icono: '⚡', nombre: 'Intervenir el tablero energizado sin bloqueo', real: true, tipo: 'Físico', fb: 'Choque eléctrico y arco eléctrico.', f: 'NOM-029-STPS-2011, 4.25 y 7.2 f)' },
        { id: 'cable', prop: 'cable', icono: '🔌', nombre: 'Cable pelado en el piso', real: true, tipo: 'Físico', fb: 'Contacto con partes energizadas.', f: 'NOM-029-STPS-2011, 7.2 e)' },
        { id: 'charco', prop: 'charco', icono: '💧', nombre: 'Charco junto al tablero', real: true, tipo: 'Condición de instalaciones', fb: 'Aumenta el riesgo eléctrico y de caída.', f: `${N30}, 6.1 a)` },
        { id: 'loto', prop: 'tablero', icono: '🔒', nombre: 'Estación de candados y etiquetas', real: false, fb: 'Es un control para el bloqueo.', f: 'NOM-029-STPS-2011, 7.2 f)' },
      ],
      principal: 'sinbloqueo', evalua: { f: 'C', s: 'IV', pista: 'El mantenimiento se hace pocas veces, pero un choque eléctrico puede ser mortal.' },
      control: [{ t: 'Desenergizar, bloquear con candado y etiquetar antes de intervenir', ok: true, fb: 'Se elimina la exposición a la energía durante el trabajo.', f: 'NOM-029-STPS-2011, 7.2 f)' },
        SOLO_EPP, NO_CUIDADO] },
    { id: 'taller', titulo: 'Taller de producción (curso Análisis de riesgo)', modulos: ['industria/riesgo_normativa', 'industria/riesgo_es_riesgo', 'industria/riesgo_mitigacion'],
      escena: 'Taller de Metalmecánica del Centro. [FICTICIO]',
      riesgos: [
        { id: 'prensa', prop: 'prensa', icono: '⚙️', nombre: 'Prensa sin guarda', real: true, tipo: 'Mecánico', fb: 'Atrapamiento y amputación.', f: 'NOM-004-STPS-1999, 5.2.1; NOM-017-STPS-2024, 5.1 d) 2)' },
        { id: 'solvente', prop: 'tambo', icono: '🧪', nombre: 'Tina de solvente abierta sin extracción', real: true, tipo: 'Químico', fb: 'Inhalación de vapores.', f: `${N17}, 5.1 d) 3)` },
        { id: 'ruido', prop: 'compresora', icono: '🔊', nombre: 'Compresora ruidosa junto a los puestos', real: true, tipo: 'Físico', fb: 'Exposición continua a ruido.', f: `${RF} art. 33` },
        { id: 'extintor', prop: 'extintor', icono: '🧯', nombre: 'Extintor señalizado', real: false, fb: 'Es una medida de protección.', f: `${N02}, 7.2 b)-c)` },
      ],
      principal: 'prensa', evalua: { f: 'C', s: 'III', pista: 'Los atrapamientos ocurren pocas veces, pero pueden causar la pérdida de un dedo.' },
      control: [{ t: 'Guarda fija y mando bimanual', ok: true, fb: 'Control de ingeniería.', f: `NOM-004-STPS-1999, 5.3; ${NIOSH}` }, SOLO_EPP, NO_CUIDADO] },
    // Curso "Enfermería ocupacional" · fuentes verificadas el 10/10/2026
    { id: 'servicio_medico', titulo: 'Servicio médico de la planta (curso Enfermería ocupacional)', modulos: ['industria/consultorio_planta', 'industria/juego_ei_mito_realidad', 'industria/juego_ei_maraton'],
      escena: 'Consultorio de la planta de Autopartes del Oriente, 450 trabajadores, a media mañana. [FICTICIO]',
      riesgos: [
        { id: 'aguja', prop: 'punzo', icono: '💉', nombre: 'Agujas usadas sobre la mesa, sin recipiente rígido', real: true, tipo: 'Biológico', fb: 'Piquete accidental y exposición a agentes biológicos.', f: `${N87}, 6.2` },
        { id: 'botiquin_vacio', prop: 'cajas', icono: '🧰', nombre: 'Botiquín sin material de curación', real: true, tipo: 'Condición de instalaciones', fb: 'No se podrían dar primeros auxilios.', f: 'LFT art. 504 fr. I; RFSST art. 49 fr. III' },
        { id: 'piso', prop: 'charco', icono: '💧', nombre: 'Piso mojado junto a la camilla, sin señal', real: true, tipo: 'Condición de instalaciones', fb: 'Caída al mismo nivel al movilizar a una persona.', f: `${N30}, 6.1 a)` },
        { id: 'rpbi', prop: 'contenedor_cerrado', icono: '♻️', nombre: 'Recipiente rojo de RPBI cerrado e identificado', real: false, fb: 'Es un envasado correcto de residuos.', f: `${N87}, 6.2` },
        { id: 'botiquin_ok', prop: 'botiquin', icono: '✚', nombre: 'Botiquín surtido y señalizado', real: false, fb: 'Cumple con el material para primeros auxilios.', f: 'LFT art. 504 fr. I' },
      ],
      principal: 'aguja', evalua: { f: 'C', s: 'III', pista: 'Los piquetes ocurren pocas veces, pero pueden transmitir una infección grave. (Ejemplo didáctico.)' },
      control: [{ t: 'Desechar las agujas de inmediato en un recipiente rígido de polipropileno rojo', ok: true, fb: 'Es el envasado que la norma fija para punzocortantes.', f: `${N87}, 6.2` },
        SOLO_EPP, NO_CUIDADO] },
    { id: 'agentes_salud', titulo: 'Nave con agentes de salud (curso Enfermería ocupacional)', modulos: ['industria/normas_salud', 'industria/juego_ei_que_nom', 'industria/juego_ei_memorama_vigilancia'],
      escena: 'Nave de prensas y pintura de Autopartes del Oriente durante el turno matutino. [FICTICIO]',
      riesgos: [
        { id: 'ruido', prop: 'compresora', icono: '🔊', nombre: 'Prensas a 92 dB(A) sin programa de conservación de la audición', real: true, tipo: 'Físico', fb: 'Exposición a ruido de 85 dB(A) o más.', f: 'NOM-011-STPS-2001, 8.1 y 8.6' },
        { id: 'solvente', prop: 'tambo', icono: '🧪', nombre: 'Pintores con solventes sin vigilancia a la salud', real: true, tipo: 'Químico', fb: 'Exposición a agentes químicos sin programa de vigilancia.', f: 'NOM-010-STPS-2014, 12.1' },
        { id: 'cargas', prop: 'cajas', icono: '📦', nombre: 'Cajas de 20 kg levantadas a mano todo el turno', real: true, tipo: 'Ergonómico', fb: 'Manejo manual de cargas.', f: 'NOM-036-1-STPS-2018, 5.3 y 9.2' },
        { id: 'epp_aud', prop: 'persona_epp', icono: '🎧', nombre: 'Operador con protección auditiva y audiometría al día', real: false, fb: 'Es parte del programa de conservación de la audición.', f: 'NOM-011-STPS-2001, 8.1 c) y e)' },
      ],
      principal: 'ruido', evalua: { f: 'E', s: 'III', pista: 'La exposición ocurre todos los días durante el turno y la hipoacusia puede dejar una incapacidad permanente parcial. (Ejemplo didáctico.)' },
      control: [{ t: 'Reducir el ruido con medidas técnicas de control y mantener el programa de conservación de la audición con exámenes anuales', ok: true, fb: 'Primero los controles técnicos; el EPP auditivo es complementario.', f: 'NOM-011-STPS-2001, 8.6 y 8.7.1 a)' },
        SOLO_EPP, NO_CUIDADO] },
    // Curso "NOM-030 Servicios preventivos de SST" · verificado 16/11/2026
    { id: 'sst_preventivo', titulo: 'Gestión de servicios preventivos (NOM-030-STPS-2009)', modulos: ['industria/nom030_sst'],
      escena: 'Oficina de SST de una planta de manufactura mediana (120 trabajadores). [FICTICIO]',
      riesgos: [
        { id: 'sin_diagnostico', prop: 'carpeta', icono: '📂', nombre: 'Sin diagnóstico de SST elaborado ni actualizado', real: true, tipo: 'Organizativo', fb: 'Sin diagnóstico no es posible identificar ni controlar riesgos; incumple la NOM-030, que lo exige con 4 contenidos mínimos.', f: 'NOM-030-STPS-2009, 4.3 y 6.1' },
        { id: 'sin_programa', prop: 'cajas', icono: '📋', nombre: 'Sin programa de SST para los 120 trabajadores', real: true, tipo: 'Organizativo', fb: 'Los centros con 100 o más trabajadores deben tener un programa de SST con 5 elementos y actualizarlo al menos una vez por año.', f: 'NOM-030-STPS-2009, 4.4 y 7.1' },
        { id: 'sin_respuesta', prop: 'extintor', icono: '🚨', nombre: 'Sin mecanismo de respuesta ante riesgo grave e inminente', real: true, tipo: 'Organizativo', fb: 'El responsable debe establecer mecanismos de respuesta inmediata. Sin ellos, una emergencia puede causar daño grave o la muerte.', f: 'NOM-030-STPS-2009, 5.3 y 3.13' },
        { id: 'responsable_ok', prop: 'persona_epp', icono: '👷', nombre: 'Responsable de SST designado con constancia de capacitación vigente', real: false, fb: 'Es un control correcto. El patrón designó al responsable y lo capacitó, con evidencia (diplomas, constancias).', f: 'NOM-030-STPS-2009, 4.1 y 4.7' },
      ],
      principal: 'sin_diagnostico', evalua: { f: 'B', s: 'III', pista: 'El incumplimiento administrativo expone constantemente a los 120 trabajadores a riesgos no identificados.' },
      control: [{ t: 'Elaborar el diagnóstico de SST con los 4 contenidos mínimos y, con base en él, diseñar el programa de SST con sus 5 elementos', ok: true, fb: 'El diagnóstico es la base del programa; sin diagnóstico no se puede priorizar por riesgo.', f: 'NOM-030-STPS-2009, 5.1, 5.2, 6.1 y 7.1' },
        SOLO_EPP, NO_CUIDADO] },
    { id: 'almacen_quimicos', titulo: 'Almacén de sustancias químicas peligrosas (NOM-005-STPS-2025)', modulos: ['industria/quimicos'],
      escena: 'Almacén de solventes inflamables y reactivos de una planta de 60 trabajadores. Se revisa con la NOM-005-STPS-2025, que obliga desde el 24/11/2029; mientras tanto aplica la de 1998. [FICTICIO]',
      riesgos: [
        { id: 'sin_contencion', prop: 'tambo', icono: '🛢️', nombre: 'Tambos de solvente sin tarima, charola, dique ni canalización de contención', real: true, tipo: 'Incendio / químico-tecnológico', fb: 'Un derrame se extiende por el piso del almacén. La Norma pide al menos una instalación de contención de derrames.', f: `${N05}, 9.2.5 a)-e)` },
        { id: 'incompatibles', prop: 'anaquel', icono: '🧴', nombre: 'Reactivos incompatibles almacenados juntos en el mismo anaquel', real: true, tipo: 'Químico', fb: 'Se almacenan separadas según su compatibilidad, considerando al menos la Tabla I.1 del Apéndice I.', f: `${N05}, 9.2.3 y 9.2.4` },
        { id: 'electrico_q', prop: 'tablero', icono: '⚡', nombre: 'Instalación eléctrica común en el área de líquidos inflamables', real: true, tipo: 'Incendio / químico-tecnológico', fb: 'En áreas con líquidos o gases inflamables la instalación debe ser clasificada (clase I, II o III, divisiones 1 y 2).', f: `${N05}, 9.5.2 g); NOM-001-SEDE-2012` },
        { id: 'alimentos', prop: 'mesa', icono: '🥤', nombre: 'Mesa con alimentos y bebidas dentro del área de manejo', real: true, tipo: 'Químico', fb: 'Se prohíbe fumar e ingerir alimentos o bebidas donde se manejan sustancias químicas peligrosas: hay ingestión por contaminación.', f: `${N05}, 9.1.2` },
        { id: 'regadera_ok', prop: 'regadera', icono: '🚿', nombre: 'Regadera y lavaojos instalados y señalizados', real: false, fb: 'Es un control correcto: equipos para controlar salpicaduras y el contacto con la piel y los ojos.', f: `${N05}, 9.1.11` },
        { id: 'hds_ok', prop: 'buzon', icono: '📄', nombre: 'Hojas de datos de seguridad disponibles para consulta del personal', real: false, fb: 'Es un control correcto: la HDS conforme a la NOM-018-STPS-2015 debe estar disponible y consultarse antes del uso.', f: `${N05}, 5.2 y 9.3 a)` },
      ],
      principal: 'sin_contencion', evalua: { f: 'D', s: 'III', pista: 'Los derrames pequeños se repiten con periodicidad durante el trasvase, y una quemadura química puede dejar incapacidad permanente parcial.' },
      control: [{ t: 'Instalar la contención de derrames (tarima, charola, dique o canalización) y aplicar el procedimiento escrito de trasvase', ok: true, fb: 'Control de ingeniería que contiene el derrame en su origen, más el procedimiento que la Norma exige por escrito.', f: `${N05}, 9.2.5 y 8.1 a)` },
        SOLO_EPP, { t: 'Echar aserrín cuando ya ocurrió el derrame', ok: false, crit: true, fb: 'Actúa después del daño y no evita la liberación de la sustancia.', f: `${N05}, 9.1.9` }] },
  ] },

  construccion: { nombre: 'Obra en construcción', icono: '🏗️', color: 0xE07A1F, zonas: [
    { id: 'obra_alturas', titulo: 'Trabajos en altura en la obra (curso Trabajo seguro en alturas)', modulos: ['construccion/alturas_inspeccion', 'construccion/alturas_colocacion', 'construccion/alturas_anclaje', 'construccion/alturas_andamio', 'construccion/alturas_rescate', 'construccion/juego_usar_o_retirar', 'construccion/juego_se_puede_trabajar', 'construccion/juego_cifras_nom009', 'construccion/juego_distancia_caida', 'construccion/juego_maraton_equipos'],
      escena: 'Colado de la losa del nivel 2: la cuadrilla trabaja en el borde de la losa del nivel 1, a 4 m de altura. [FICTICIO]',
      riesgos: [
        { id: 'borde', prop: 'azotea', icono: '⬇️', nombre: 'Borde de losa a 4 m sin protección perimetral', real: true, tipo: 'Condición de instalaciones', fb: 'Caída de altura: más de 1.80 m sobre el nivel de referencia.', f: 'NOM-009-STPS-2011, 4.33 y 8.4.1 a)' },
        { id: 'material', prop: 'cajas', icono: '🧱', nombre: 'Block suelto en la orilla, sobre el paso de trabajadores', real: true, tipo: 'Mecánico', fb: 'Golpe por caída de objetos a quien pasa abajo.', f: 'NOM-009-STPS-2011, 7.12; NOM-031-STPS-2011, 14.1.1 b)' },
        { id: 'varilla', prop: 'cable', icono: '⚡', nombre: 'Varilla larga manipulada cerca de una línea energizada', real: true, tipo: 'Físico', fb: 'Contacto eléctrico con objetos conductivos largos.', f: 'NOM-009-STPS-2011, 7.9 y 7.10 a)' },
        { id: 'cinta', prop: 'buzon', icono: '🚧', nombre: 'Área bajo el borde acordonada y señalizada', real: false, fb: 'Es una medida de control.', f: 'NOM-009-STPS-2011, 7.12' },
        { id: 'arnes', prop: 'extintor', icono: '🦺', nombre: 'Arneses revisados con registro', real: false, fb: 'Es equipo revisado y disponible.', f: 'NOM-009-STPS-2011, 7.3 y 7.15' },
      ],
      principal: 'borde', evalua: { f: 'D', s: 'IV', pista: 'Trabajan junto al borde en cada colado; una caída de 4 m puede ser mortal.' },
      control: [{ t: 'Colocar protección colectiva (barandal o red de seguridad) y, donde no sea posible, sistema personal para interrumpir caídas', ok: true, fb: 'Primero lo colectivo; si no es posible, el sistema personal.', f: 'NOM-009-STPS-2011, 7.1, 8.4.1 a) y 13.1' },
        SOLO_EPP, NO_CUIDADO] },
  ] },

  // Zona «Prácticas» (hidrocarburos), 11/10/2026. Fuentes consultadas el 11/10/2026: GRE 2024 guías 115 y 128 (CAMEO/NOAA),
  // NOM-026-STPS-2008, NOM-022-STPS-2015 (DOF 01/04/2016). La GRE orienta la fase inicial de incidentes de transporte.
  practicas: { nombre: 'Prácticas (hidrocarburos)', icono: '🛢️', color: 0x2E9E4F, zonas: [
    { id: 'estacion', titulo: 'Estación de servicio: descarga de gasolina', modulos: ['practicas/hidrocarburos'],
      escena: 'El autotanque descarga gasolina a los tanques subterráneos mientras se despacha a clientes; el operador casi nunca conecta la tierra. [FICTICIO]',
      riesgos: [
        { id: 'tierra', prop: 'tanque', icono: '⚡', nombre: 'Autotanque descargando sin conexión a tierra', real: true, tipo: 'Incendio / químico-tecnológico', fb: 'La electricidad estática puede encender los vapores: todo el equipo que maneja el producto debe estar conectado a tierra.', f: 'GRE 2024, Guía 128; NOM-022-STPS-2015' },
        { id: 'derrame', prop: 'charco', icono: '⛽', nombre: 'Derrame de gasolina avanzando hacia la coladera', real: true, tipo: 'Químico', fb: 'Hay que evitar que entre a alcantarillas o drenajes: el escurrimiento puede crear peligro de incendio o explosión.', f: 'GRE 2024, Guía 128' },
        { id: 'chispas', prop: 'soldadura', icono: '🔥', nombre: 'Trabajo con chispas junto a los dispensarios', real: true, tipo: 'Incendio / químico-tecnológico', fb: 'Se deben eliminar todas las fuentes de ignición del área inmediata (no fumar, sin chispas ni llamas).', f: 'GRE 2024, Guía 128' },
        { id: 'extintor', prop: 'extintor', icono: '🧯', nombre: 'Extintor identificado en rojo', real: false, fb: 'Es equipo contra incendio, identificado con el color rojo.', f: 'NOM-026-STPS-2008, 7.1 Tabla 1' },
        { id: 'arena', prop: 'tambo', icono: '🪣', nombre: 'Tambo con arena (material absorbente no combustible)', real: false, fb: 'Es un control: la GRE indica absorber o cubrir el derrame con tierra seca, arena u otro material no combustible.', f: 'GRE 2024, Guía 128' },
      ],
      principal: 'tierra', evalua: { f: 'D', s: 'IV', pista: 'La omisión se repite en casi todas las descargas; una ignición de los vapores puede ser mortal.' },
      control: [{ t: 'Detener la descarga y no reanudarla hasta conectar el autotanque a tierra', ok: true, fb: 'Se controla la fuente de ignición antes de manejar el producto.', f: 'GRE 2024, Guía 128; NOM-022-STPS-2015' },
        NO_CUIDADO, { t: 'Terminar rápido la descarga y conectar la tierra después', ok: false, crit: true, fb: 'Deja la fuente de ignición activa mientras salen los vapores.', f: 'GRE 2024, Guía 128' }] },
    { id: 'gas_lp', titulo: 'Galera de gas LP y ductos', modulos: ['practicas/hidrocarburos'],
      escena: 'Bodega de cilindros de gas LP junto a un ducto de gas natural; hace frío y alguien encendió un calefactor dentro de la galera. [FICTICIO]',
      riesgos: [
        { id: 'calor', prop: 'estufa', icono: '🌡️', nombre: 'Calefactor encendido junto a los cilindros', real: true, tipo: 'Incendio / químico-tecnológico', fb: 'Los contenedores pueden explotar si se calientan y los cilindros rotos pueden salir proyectados.', f: 'GRE 2024, Guía 115' },
        { id: 'fuga', prop: 'cilindro', icono: '💨', nombre: 'Cilindro con fuga junto a un registro', real: true, tipo: 'Incendio / químico-tecnológico', fb: 'Los vapores del gas licuado son inicialmente más pesados que el aire: se esparcen por el piso y se acumulan en zonas bajas.', f: 'GRE 2024, Guía 115' },
        { id: 'viento', prop: 'persona_epp', icono: '🧍', nombre: 'Persona parada viento abajo de una fuga del ducto', real: true, tipo: 'Químico', fb: 'Hay que mantenerse viento arriba, cuesta arriba y/o aguas arriba.', f: 'GRE 2024, Guía 115' },
        { id: 'amarillo', prop: 'senal_obligacion', icono: '🟨', nombre: 'Tubería identificada en amarillo con nombre del fluido', real: false, fb: 'Es la identificación de una tubería que conduce un fluido peligroso.', f: 'NOM-026-STPS-2008' },
        { id: 'extintor', prop: 'extintor', icono: '🧯', nombre: 'Extintor visible e identificado', real: false, fb: 'Es equipo contra incendio, identificado con el color rojo.', f: 'NOM-026-STPS-2008, 7.1 Tabla 1' },
      ],
      principal: 'calor', evalua: { f: 'C', s: 'IV', pista: 'Solo ocurre algunos días de frío, pero un cilindro que explota puede causar muertes.' },
      control: [{ t: 'Retirar el calefactor y prohibir toda fuente de calor o ignición dentro de la galera', ok: true, fb: 'Se elimina el peligro en su origen.', f: 'GRE 2024, Guía 115' },
        SOLO_EPP, { t: 'Mojar los cilindros de vez en cuando y dejar el calefactor', ok: false, crit: true, fb: 'Mantiene la fuente de calor junto a recipientes a presión.', f: 'GRE 2024, Guía 115' }] },
  ] },

  proteccion: { nombre: 'Protección civil', icono: '🚨', color: 0xE07A1F, zonas: [
    { id: 'incendio', titulo: 'Prevención de incendios', modulos: ['proteccion/extintores', 'proteccion/extintores-fuego'],
      escena: 'Almacén con área de soldadura. [FICTICIO]',
      riesgos: [
        { id: 'inflamable', prop: 'tambo', icono: '🔥', nombre: 'Tambos de solvente junto al área de soldadura', real: true, tipo: 'Incendio / químico-tecnológico', fb: 'Material inflamable cerca de una fuente de ignición.', f: `${LGPC} fr. XXV; NOM-027-STPS-2008, cap. 7` },
        { id: 'obstruido', prop: 'extintor_obstruido', icono: '🧯', nombre: 'Extintor tapado con cajas', real: true, tipo: 'Condición de instalaciones', fb: 'Deben estar visibles, accesibles y libres de obstáculos.', f: `${N02}, 7.2 b)` },
        { id: 'multi', prop: 'multicontacto', icono: '🔌', nombre: 'Multicontacto sobrecargado', real: true, tipo: 'Físico', fb: 'Sobrecalentamiento e incendio.', f: `${N17}, 5.1 d) 1)` },
        { id: 'detector', prop: 'buzon', icono: '🚨', nombre: 'Detector de humo instalado', real: false, fb: 'Es un medio de detección.', f: `${RF} art. 19 fr. II` },
      ],
      principal: 'inflamable', evalua: { f: 'C', s: 'IV', pista: 'Se suelda pocas veces junto a los tambos, pero un incendio con solvente puede ser mortal.' },
      control: [{ t: 'Retirar los tambos del área de soldadura y almacenarlos en un lugar adecuado', ok: true, fb: 'Se elimina la cercanía entre combustible e ignición.', f: `${NIOSH}; ${N02}, 5.1` },
        { t: 'Poner un extintor más y seguir igual', ok: false, fb: 'El extintor ayuda a responder, pero no elimina el peligro.', f: NIOSH }, NO_CUIDADO] },
    { id: 'evacuacion', titulo: 'Evacuación', modulos: ['proteccion/evacuacion'],
      escena: 'Pasillo hacia la salida de emergencia de un edificio de oficinas. [FICTICIO]',
      riesgos: [
        { id: 'ruta', prop: 'cajas', icono: '📦', nombre: 'Ruta de evacuación bloqueada con cajas', real: true, tipo: 'Condición de instalaciones', fb: 'Las rutas deben estar libres de obstáculos.', f: `${N02}, 7.15 b)` },
        { id: 'candado', prop: 'puerta_candado', icono: '🔒', nombre: 'Puerta de emergencia con candado en horario laboral', real: true, tipo: 'Condición de instalaciones', fb: 'Las salidas de emergencia no deben tener candados.', f: `${N02}, 7.16 f)` },
        { id: 'anaquel', prop: 'anaquel', icono: '🌋', nombre: 'Anaquel sin anclar junto a la salida', real: true, tipo: 'Fenómeno geológico', fb: 'Puede bloquear la salida en un sismo.', f: `${LGPC} fr. XXIII` },
        { id: 'senal', prop: 'senal_salida', icono: '🟩', nombre: 'Señal de ruta de evacuación', real: false, fb: 'Es una medida de seguridad.', f: `${N02}, 7.15 a)` },
      ],
      principal: 'candado', evalua: { f: 'B', s: 'IV', pista: 'Una emergencia que obligue a usar esa puerta difícilmente ocurre, pero si está cerrada puede costar vidas.' },
      control: [{ t: 'Retirar el candado y dejar la puerta con apertura simple desde el interior', ok: true, fb: 'Se elimina la condición peligrosa.', f: `${N02}, 7.16 e)-f)` },
        { t: 'Esconder la llave cerca de la puerta', ok: false, crit: true, fb: 'Durante las horas laborales la salida no debe tener candados.', f: `${N02}, 7.16 f)` }, NO_CUIDADO] },
  ] },

  laboral: { nombre: 'Laboral STPS', icono: '⚖️', color: 0x1F4E79, zonas: [
    { id: 'psicosocial', titulo: 'Oficina: factores de riesgo psicosocial (NOM-035)', modulos: ['laboral/nom035_factores', 'laboral/nom035_ats', 'laboral/nom035_entorno', 'laboral/nom035_requisitos'],
      escena: 'Oficinas de una distribuidora con 42 personas. [FICTICIO]',
      riesgos: [
        { id: 'cargas', prop: 'escritorio', icono: '📚', nombre: 'Cargas de trabajo que exceden la capacidad', real: true, tipo: 'Psicosocial', fb: 'Factor de riesgo psicosocial.', f: `${N35}, 7.2 b)` },
        { id: 'mensajes', prop: 'escritorio', icono: '📱', nombre: 'Mensajes del jefe a medianoche', real: true, tipo: 'Psicosocial', fb: 'Interferencia trabajo-familia.', f: `${N35}, 7.2 e)` },
        { id: 'burlas', prop: 'silla', icono: '🛑', nombre: 'Burlas constantes a un compañero', real: true, tipo: 'Psicosocial', fb: 'Violencia laboral (malos tratos).', f: `${N35}, 7.2 g)` },
        { id: 'buzon', prop: 'buzon', icono: '📮', nombre: 'Buzón confidencial de quejas', real: false, fb: 'Es una medida de prevención.', f: `${N35}, 8.1 b)` },
      ],
      principal: 'burlas', evalua: { metodo: { pregunta: 'Para los factores psicosociales, ¿qué método corresponde?', ops: [
        { t: 'El de la NOM-035: identificación y análisis con los cuestionarios de sus guías de referencia', ok: true, fb: 'La NOM-035 fija su propio método.', f: `${RF} art. 43 fr. I; ${N35}, cap. 7` },
        { t: 'La matriz de frecuencia y severidad de la NOM-031', ok: false, fb: 'Para factores psicosociales, la NOM-035 tiene su propio método.', f: `${N35}, cap. 7` },
        { t: 'Ninguno, son cosas personales', ok: false, fb: 'Son factores de riesgo que el patrón debe identificar.', f: `${RF} art. 43` }] } },
      control: [{ t: 'Aplicar el procedimiento de atención de quejas, con responsable y seguimiento, e informar cómo denunciar', ok: true, fb: 'Prevención de la violencia laboral.', f: `${N35}, 8.2 g)` },
        { t: 'Son bromas: no intervenir', ok: false, crit: true, fb: 'El patrón debe atender la violencia laboral.', f: `${N35}, 5.4` }] },
    { id: 'oficina', titulo: 'Oficina administrativa (inspección)', modulos: ['laboral/recepcion_inspector', 'laboral/visita_inspeccion'],
      escena: 'Oficina donde se recibe a la inspección. [FICTICIO]',
      riesgos: [
        { id: 'archivero', prop: 'anaquel', icono: '🗄️', nombre: 'Archivero sin anclar con cajones abiertos', real: true, tipo: 'Condición de instalaciones', fb: 'Golpes y volcamiento.', f: `${N30}, 6.1 a)` },
        { id: 'postura', prop: 'escritorio', icono: '🖥️', nombre: 'Pantalla muy baja que obliga a encorvarse todo el día', real: true, tipo: 'Ergonómico', fb: 'Postura forzada.', f: `${RF} art. 3 fr. XVI` },
        { id: 'cables', prop: 'cable', icono: '🔌', nombre: 'Cables cruzando el paso', real: true, tipo: 'Condición de instalaciones', fb: 'Tropiezos y caídas.', f: `${N30}, 6.1 a)` },
        { id: 'extintor', prop: 'extintor', icono: '🧯', nombre: 'Extintor accesible', real: false, fb: 'Es una medida de protección.', f: `${N02}, 7.2 b)` },
      ],
      principal: 'archivero', evalua: { f: 'D', s: 'I', pista: 'Los golpes con cajones abiertos se repiten con periodicidad, pero sin incapacidad.' },
      control: [{ t: 'Anclar el archivero y cerrar los cajones después de usarlos', ok: true, fb: 'Ingeniería más una práctica administrativa sencilla.', f: NIOSH }, SOLO_EPP, NO_CUIDADO] },
  ] },

  empresa: { nombre: 'Empresa · RH', icono: '🏢', color: 0x14284B, zonas: [
    { id: 'rh', titulo: 'Recursos humanos y jornada', modulos: ['empresa/oficina_sirce', 'empresa/rh_checador', 'empresa/horarios_qa', 'empresa/aula_jornada40'],
      escena: 'Oficina de RH y archivo de expedientes. [FICTICIO]',
      riesgos: [
        { id: 'cajas', prop: 'cajas', icono: '📦', nombre: 'Cajas de archivo de 20 kg cargadas desde el piso', real: true, tipo: 'Ergonómico', fb: 'Manejo manual de cargas.', f: 'NOM-036-1-STPS-2018, cap. 7' },
        { id: 'jornada', prop: 'reloj', icono: '🕚', nombre: 'Jornadas que exceden lo permitido sin descanso', real: true, tipo: 'Psicosocial', fb: 'Factor de riesgo por jornadas de trabajo.', f: `${N35}, 7.2 d)` },
        { id: 'multi', prop: 'multicontacto', icono: '🔌', nombre: 'Multicontacto sobrecargado bajo el escritorio', real: true, tipo: 'Físico', fb: 'Riesgo eléctrico.', f: `${N17}, 5.1 d) 1)` },
        { id: 'checador', prop: 'buzon', icono: '⏱️', nombre: 'Checador funcionando', real: false, fb: 'Es un registro, no un peligro.', f: `${N30}, 3.8` },
      ],
      principal: 'cajas', evalua: { metodo: { pregunta: 'Para el manejo manual de cargas, ¿qué método corresponde?', ops: [
        { t: 'El de la NOM-036-1: identificación, estimación simple y, si hace falta, evaluación específica', ok: true, fb: 'La NOM-036-1 fija su propio método.', f: `${RF} art. 42 fr. I; NOM-036-1-STPS-2018, 7.1` },
        { t: 'El cuestionario de la NOM-035', ok: false, fb: 'Ese es para factores psicosociales.', f: `${N35}, cap. 7` },
        { t: 'Ninguno', ok: false, fb: 'El RFSST pide analizar los factores ergonómicos.', f: `${RF} art. 42 fr. I` }] } },
      control: [{ t: 'Colocar los archivos a la altura de la cintura y usar un carrito', ok: true, fb: 'Medidas sobre el puesto para mitigar el factor ergonómico.', f: `${RF} art. 42 fr. II` },
        { t: 'Solo darle una faja', ok: false, fb: 'El EPP no sustituye las medidas sobre el puesto.', f: `${N17}, 5.2` }, NO_CUIDADO] },
  ] },

  // (21/10/2026) Edificio LOTO. Los numerales de NOM-004 y NOM-029 se citan SIN número: su vigencia y su redacción
  // están pendientes de verificar en el DOF (ANEXO_TECNICO_LOTO.md §8.2). Lo que sostiene cada paso mientras tanto es
  // el procedimiento de la máquina y la jerarquía de controles.
  loto: { nombre: 'Simulación Inmersiva', icono: '🔒', color: 0xB7791F, zonas: [
    { id: 'aula_loto', titulo: 'Aula de energías y dispositivos', modulos: ['loto/aula'],
      escena: 'Aula del edificio LOTO con una máquina de demostración y la estación de bloqueo en la pared. [FICTICIO]',
      riesgos: [
        { id: 'tablero_abierto', prop: 'tablero', icono: '⚡', nombre: 'Tablero de la máquina de demostración abierto y energizado', real: true, tipo: 'Físico', fb: 'Partes vivas accesibles durante la clase.', f: `${N29V}; ${N30}, 6.1 a)` },
        { id: 'sin_candados', prop: 'puerta_candado', icono: '🔓', nombre: 'Estación de bloqueo sin candados: se los llevaron y no los regresaron', real: true, tipo: 'Condición de instalaciones', fb: 'Sin dispositivos no se puede bloquear: se improvisa o se omite.', f: `${RF} art. 3 fr. V` },
        { id: 'cable_suelto', prop: 'cable', icono: '🔌', nombre: 'Cable de alimentación cruzando el paso del aula', real: true, tipo: 'Condición de instalaciones', fb: 'Tropiezo y daño al cable.', f: `${N30}, 6.1 a)` },
        { id: 'estacion_ok', prop: 'senal_obligacion', icono: '🔵', nombre: 'Señal de uso obligatorio de guantes en la zona de práctica', real: false, fb: 'Es una señal de obligación: comunica una medida de control.', f: 'NOM-026-STPS-2008, Apéndice B' },
        { id: 'mesa_ok', prop: 'mesa', icono: '🪑', nombre: 'Mesa de trabajo con los dispositivos ordenados', real: false, fb: 'No es un peligro relevante.', f: `${N30}, 3.8` },
      ],
      principal: 'tablero_abierto', evalua: { f: 'C', s: 'IV', pista: 'En clase se abre pocas veces, pero el contacto con partes vivas puede ser mortal. [FICTICIO]' },
      control: [{ t: 'Dejar la máquina de demostración sin alimentación real y usar un tablero didáctico desenergizado', ok: true, fb: 'Elimina el peligro en el origen: para enseñar no hace falta tensión real.', f: NIOSH },
        SOLO_EPP, NO_CUIDADO] },

    { id: 'celdas_loto', titulo: 'Celdas de simulación (eléctrica, neumática e hidráulica, mecánica)', modulos: ['loto/electrica', 'loto/neumatica_hidraulica', 'loto/mecanica'],
      escena: 'Las tres celdas de práctica con la prensa P-02 y el transportador T-04 listos para la siguiente sesión. [FICTICIO]',
      riesgos: [
        { id: 'etiqueta_sin_candado', prop: 'puerta_candado', icono: '🏷️', nombre: 'Interruptor con tarjeta de NO OPERAR pero sin candado', real: true, tipo: 'Mecánico', fb: 'La etiqueta avisa, pero no impide accionar el dispositivo: no sustituye el bloqueo físico.', f: `${N04V}; ${N29V}` },
        { id: 'guarda', prop: 'guarda', icono: '⚙️', nombre: 'Guarda de la transmisión retirada y recargada en la pared', real: true, tipo: 'Mecánico', fb: 'Partes móviles accesibles: atrapamiento.', f: N04V },
        { id: 'acumulador', prop: 'cilindro', icono: '🧨', nombre: 'Acumulador con presión y sin manómetro a la vista', real: true, tipo: 'Físico', fb: 'Energía almacenada que no se puede comprobar antes de intervenir.', f: N04V },
        { id: 'cadena_ok', prop: 'cilindro_encadenado', icono: '⛓️', nombre: 'Cilindro de respaldo sujeto con cadena', real: false, fb: 'Condición controlada: está asegurado contra caída.', f: 'NOM-005-STPS-1998' },
        { id: 'franja_ok', prop: 'franja', icono: '🟨', nombre: 'Zona de maniobra delimitada con franja amarilla', real: false, fb: 'El amarillo delimita áreas: está en su lugar.', f: 'NOM-026-STPS-2008, 7.1 Tabla 1' },
      ],
      principal: 'etiqueta_sin_candado', evalua: { f: 'D', s: 'IV', pista: 'Se repite con periodicidad cuando faltan candados, y un arranque inesperado durante el mantenimiento puede ser mortal. [FICTICIO]' },
      control: [{ t: 'Bloquear físicamente el dispositivo de aislamiento con candado (y pinza multicandado si son varias personas), además de la tarjeta', ok: true, fb: 'El bloqueo físico impide accionar el dispositivo; la etiqueta solo informa.', f: `${N04V}; ${NIOSH}` },
        { t: 'Poner una segunda tarjeta más grande y visible', ok: false, crit: true, fb: 'Dos etiquetas siguen sin impedir que alguien cierre el interruptor.', f: N04V },
        NO_CUIDADO] },
    // ---- Edificio Simulación Inmersiva (22/12/2026): una zona por celda de motor/manos.js. Solo numerales ya usados
    // en cada celda y releídos el 21/12/2026 en el texto oficial de 02_fuentes_verificadas/documentos_oficiales.
    { id: 'sim_extintores', titulo: 'Celda de extintores', modulos: ['simulacion/extintores'],
      escena: 'Celda de extintores antes de encender el fuego de práctica. [FICTICIO]',
      riesgos: [
        { id: 'sello', prop: 'extintor', icono: '🧯', nombre: 'Extintor con el sello de garantía violado y la aguja del manómetro fuera de la zona verde', real: true, tipo: 'Condición de instalaciones', fb: 'Puede no descargar cuando se necesita: si el daño afecta su operación, se pone fuera de servicio y se sustituye.', f: `${N02}, 7.2 d), e) y j)` },
        { id: 'obstruido', prop: 'extintor_obstruido', icono: '📦', nombre: 'Extintor de respaldo tapado con cajas', real: true, tipo: 'Condición de instalaciones', fb: 'Deben estar visibles, accesibles y libres de obstáculos.', f: `${N02}, 7.2 b)` },
        { id: 'solvente', prop: 'tambo', icono: '🔥', nombre: 'Tambo de solvente junto a la bandeja del fuego de práctica', real: true, tipo: 'Incendio / químico-tecnológico', fb: 'Material inflamable cerca de una fuente de ignición.', f: `${LGPC} fr. XXV; NOM-027-STPS-2008, cap. 7` },
        { id: 'detector', prop: 'buzon', icono: '🚨', nombre: 'Detector de humo instalado', real: false, fb: 'Es un medio de detección.', f: `${RF} art. 19 fr. II` },
      ],
      principal: 'sello', evalua: { f: 'C', s: 'IV', pista: 'Un conato ocurre pocas veces, pero si el extintor no descarga el fuego crece y puede ser mortal. [FICTICIO]' },
      control: [{ t: 'Poner fuera de servicio el extintor dañado, sustituirlo por otro de las mismas características y revisar todos cada mes', ok: true, fb: 'La norma pide el programa de revisión mensual y sustituir el extintor cuyo daño afecte su operación.', f: `${N02}, 7.2 y 7.2 j)` },
        { t: 'Dejarlo en su lugar porque todavía se ve lleno', ok: false, crit: true, fb: 'Con el sello violado o sin presión puede no funcionar en el incendio.', f: `${N02}, 7.2 d) y e)` }, NO_CUIDADO] },

    { id: 'sim_primeros_auxilios', titulo: 'Celda de primeros auxilios', modulos: ['simulacion/primeros_auxilios'],
      escena: 'Una persona se desplomó junto a una extensión eléctrica dañada y al caer se cortó la mano; el DEA está en la pared. [FICTICIO]',
      riesgos: [
        { id: 'escena', prop: 'cable', icono: '⚡', nombre: 'Correr a ayudar sin revisar la escena: hay una extensión dañada junto a la persona', real: true, tipo: 'Físico', fb: 'Se ayuda manteniendo la seguridad propia y la de los demás: primero se revisa la escena.', f: 'IFRC 2025, p. 114' },
        { id: 'sangre', prop: 'mesa', icono: '🩸', nombre: 'Atender la herida que sangra sin guantes ni barrera', real: true, tipo: 'Biológico', fb: 'Protégete antes de ayudar.', f: 'IFRC 2025, p. 256' },
        { id: 'dea', prop: 'dea', icono: '⚡', nombre: 'Tocar a la persona mientras el DEA analiza o descarga', real: true, tipo: 'Físico', fb: 'Nadie toca a la persona durante el análisis y la descarga.', f: 'AHA 2025, Parte 7 (algoritmo para legos)' },
        { id: 'botiquin_ok', prop: 'buzon', icono: '🧰', nombre: 'Botiquín con guantes y barrera disponibles', real: false, fb: 'Es una medida de protección.', f: 'LFT art. 504 fr. I' },
      ],
      principal: 'escena', evalua: { f: 'B', s: 'IV', pista: 'Una emergencia así difícilmente ocurre, pero quien ayuda sin revisar la escena puede electrocutarse. [FICTICIO]' },
      control: [{ t: 'Revisar la escena y no acercarse mientras haya peligro eléctrico; ya segura, activar emergencias y empezar RCP', ok: true, fb: 'Tu seguridad va primero; después, la ayuda.', f: 'IFRC 2025, p. 114; AHA 2025, Parte 7 (activar emergencias y empezar RCP)' },
        { t: 'Atender de inmediato sin revisar la escena para ganar tiempo', ok: false, crit: true, fb: 'Tu seguridad va primero.', f: 'IFRC 2025, p. 114' }, NO_CUIDADO] },

    { id: 'sim_loto', titulo: 'Celda de LOTO', modulos: ['simulacion/loto'],
      escena: 'El técnico va a cambiar una pieza de la prensa; candados, tarjetas y detector están en el tablero. [FICTICIO]',
      riesgos: [
        { id: 'sin_verificar', prop: 'tablero', icono: '⚡', nombre: 'Meter las manos a la prensa después de bloquear, sin comprobar que ya no hay energía', real: true, tipo: 'Físico', fb: 'Bloquear no basta: se comprueba la ausencia de energía antes de intervenir.', f: 'NOM-029-STPS-2011, 8.1 a) y b)' },
        { id: 'sin_aviso', prop: 'prensa', icono: '📢', nombre: 'Apagar la prensa sin avisar al operador que se va a bloquear', real: true, tipo: 'Mecánico', fb: 'Si nadie sabe que el equipo está en mantenimiento, alguien puede intentar arrancarlo.', f: `${N04V} 2)` },
        { id: 'solo_tarjeta', prop: 'puerta_candado', icono: '🏷️', nombre: 'Interruptor solo con tarjeta, sin candado', real: true, tipo: 'Mecánico', fb: 'La etiqueta avisa, pero no impide accionar el dispositivo: no sustituye el bloqueo físico.', f: `${N04V} 5) y 6)` },
      ],
      principal: 'sin_verificar', evalua: { f: 'D', s: 'IV', pista: 'El cambio de pieza se repite cada mes, y un arranque o un choque eléctrico puede ser mortal. [FICTICIO]' },
      control: [{ t: 'Procedimiento completo: avisar, apagar, aislar, bloquear con candado, etiquetar y comprobar la ausencia de energía antes de tocar', ok: true, fb: 'Se elimina la energía durante el trabajo y se confirma que no queda.', f: `${N04V} 2) a 6); NOM-029-STPS-2011, 8.1 a) y b)` },
        { t: 'Confiar en el candado y empezar sin comprobar', ok: false, crit: true, fb: 'Puede quedar energía o haberse bloqueado el dispositivo equivocado.', f: 'NOM-029-STPS-2011, 8.1 a) y b)' }, NO_CUIDADO] },

    { id: 'sim_epp', titulo: 'Celda de EPP', modulos: ['simulacion/epp'],
      escena: 'Puesto de esmerilado de piezas metálicas; el EPP se toma del estante. [FICTICIO]',
      riesgos: [
        { id: 'proyeccion', prop: 'mesa', icono: '👁️', nombre: 'Esmerilar sin protección para ojos y cara', real: true, tipo: 'Mecánico', fb: 'Materiales proyectados: lesión en ojos y cara.', f: `${N17}, 5.1 d) 2)` },
        { id: 'holgados', prop: 'anaquel', icono: '🧤', nombre: 'Guantes holgados cerca del disco que gira', real: true, tipo: 'Mecánico', fb: 'El EPP que no es de la talla genera un riesgo en sí mismo: atrapamiento.', f: `${N17}, 5.3 c)` },
        { id: 'compartidos', prop: 'cajas', icono: '🦻', nombre: 'Tapones auditivos que pasan de un trabajador a otro', real: true, tipo: 'Biológico', fb: 'Guantes, calzado, mascarillas y tapones auditivos no se comparten.', f: `${N17}, 5.3 d)` },
      ],
      principal: 'proyeccion', evalua: { f: 'E', s: 'III', pista: 'Se esmerila todos los días, y una partícula en el ojo puede dejar una lesión permanente. [FICTICIO]' },
      control: [{ t: 'Guarda en el esmeril y, como complemento, careta o lentes elegidos por el análisis de riesgo del puesto', ok: true, fb: 'El EPP complementa a los controles técnicos y se elige por el riesgo del puesto.', f: `${NIOSH}; ${N17}, 5.1 y 5.2 b)` },
        SOLO_EPP, NO_CUIDADO] },

    { id: 'sim_alturas', titulo: 'Celda de alturas', modulos: ['simulacion/alturas'],
      escena: 'Plataforma de mantenimiento a 3 m; antes de salir al borde hay que engancharse. [FICTICIO]',
      riesgos: [
        { id: 'anclaje_bajo', prop: 'azotea', icono: '⬇️', nombre: 'Enganchar el mosquetón a un tubo que queda por debajo de los pies', real: true, tipo: 'Condición de instalaciones', fb: 'El anclaje no debe quedar por debajo del plano de trabajo ni del nivel de sustentación del trabajador.', f: 'NOM-009-STPS-2011, 8.4.3 c) y e)' },
        { id: 'arnes', prop: 'cajas', icono: '🦺', nombre: 'Arnés con bandas deshilachadas y etiqueta ilegible, sin revisar antes de usarlo', real: true, tipo: 'Condición de instalaciones', fb: 'El sistema se revisa antes de cada uso y lo dañado se retira del servicio.', f: 'NOM-009-STPS-2011, 8.4.3 g) y h)' },
        { id: 'trayecto', prop: 'escalera', icono: '🪜', nombre: 'Escalera y material justo abajo, en el trayecto de una posible caída', real: true, tipo: 'Condición de instalaciones', fb: 'Debe quedar espacio libre en el trayecto de una caída para no golpearse.', f: 'NOM-009-STPS-2011, 8.4.3 f)' },
      ],
      principal: 'anclaje_bajo', evalua: { f: 'C', s: 'IV', pista: 'Se sube a la plataforma pocas veces, pero una caída de 3 m puede ser mortal. [FICTICIO]' },
      control: [{ t: 'Barandal en la plataforma; donde no sea posible, sistema personal con el anclaje por encima del plano de trabajo, según el fabricante', ok: true, fb: 'Primero lo colectivo; si no es posible, el sistema personal bien anclado.', f: 'NOM-009-STPS-2011, 8.4.1 a), 8.4.3 c) y e)' },
        { t: 'Engancharse a lo que quede más cerca aunque esté abajo', ok: false, crit: true, fb: 'Un anclaje bajo alarga la caída, y la norma pide limitar la distancia de caída a la mínima posible.', f: 'NOM-009-STPS-2011, 8.4.3 b) y c)' }, NO_CUIDADO] },

    { id: 'sim_confinado', titulo: 'Celda de espacios confinados', modulos: ['simulacion/espacios_confinados'],
      escena: 'Tanque horizontal que se va a limpiar por dentro; junto a la boca hay dos ventiladores. [FICTICIO]',
      riesgos: [
        { id: 'sin_medir', prop: 'tanque', icono: '🫁', nombre: 'Bajar al tanque sin ventilar ni medir la atmósfera', real: true, tipo: 'Químico', fb: 'Asfixia o intoxicación por atmósfera peligrosa.', f: `${N33}, 7.5 b) y 9.3 a)-b)` },
        { id: 'gasolina', prop: 'compresora', icono: '⛽', nombre: 'Ventilador con motor de gasolina listo para meterlo al tanque', real: true, tipo: 'Químico', fb: 'Está prohibido introducir equipos de combustión interna.', f: `${N33}, 9.1 z)` },
        { id: 'solo', prop: 'tanque', icono: '🧍', nombre: 'Un trabajador entra solo mientras el compañero va por herramienta', real: true, tipo: 'Condición de instalaciones', fb: 'Se prohíbe el trabajo individual en espacios confinados.', f: `${N33}, 9.1 x)` },
        { id: 'vent_ok', prop: 'compresora', icono: '🌀', nombre: 'Ventilador eléctrico con ducto funcionando', real: false, fb: 'Es un control técnico.', f: `${N33}, 9.3 b)` },
      ],
      principal: 'sin_medir', evalua: { metodo: { pregunta: '¿Qué método exige la norma antes de entrar?', ops: [
        { t: 'Clasificar el espacio (tipo I o II) y hacer el análisis de riesgos por espacio y por trabajo', ok: true, fb: 'Con la Tabla 1 y el contenido mínimo del 7.5.', f: `${N33}, 5.2 y 7.4-7.5` },
        { t: 'La matriz NOM-031 y listo', ok: false, fb: 'La NOM-033 fija su propio análisis.', f: `${N33}, cap. 7` },
        { t: 'Ninguno, es un trabajo rápido', ok: false, crit: true, fb: 'El análisis es previo al acceso.', f: `${N33}, 5.2` }] } },
      control: [{ t: 'Evitar el ingreso si se puede limpiar desde fuera; si no, ventilar con equipo eléctrico, medir la atmósfera y nunca entrar solo', ok: true, fb: 'Primero evitar el ingreso; después, controles técnicos.', f: `${N33}, 7.1, 7.5 b), 9.1 x) y 9.3 a)-b)` },
        { t: 'Usar el ventilador de gasolina porque es más potente', ok: false, crit: true, fb: 'Está prohibido introducir equipos de combustión interna.', f: `${N33}, 9.1 z)` }, NO_CUIDADO] },

    { id: 'sim_sgh', titulo: 'Celda del Sistema Globalmente Armonizado (SGA)', modulos: ['simulacion/sgh'],
      escena: 'Almacén con tambos de una sustancia corrosiva y tóxica; uno se trasvasó y hay que etiquetarlo. [FICTICIO]',
      riesgos: [
        { id: 'sin_senal', prop: 'tambo', icono: '🛢️', nombre: 'Tambo trasvasado sin la señalización de sus peligros', real: true, tipo: 'Químico', fb: 'Sin señalización nadie sabe qué contiene ni qué peligros tiene.', f: 'NOM-018-STPS-2015, 6.5' },
        { id: 'sin_hds', prop: 'anaquel', icono: '📄', nombre: 'Hojas de datos de seguridad guardadas en la oficina, lejos del almacén', real: true, tipo: 'Químico', fb: 'Deben estar a disposición permanente donde se manejan las sustancias.', f: 'NOM-018-STPS-2015, 6.4' },
        { id: 'dos_palabras', prop: 'tambo', icono: '⚠️', nombre: 'Etiqueta con «Peligro» y «Atención» a la vez', real: true, tipo: 'Químico', fb: 'Cuando se usa «Peligro» no debe aparecer «Atención»: la etiqueta confunde.', f: 'NOM-018-STPS-2015, 10.5 b)' },
      ],
      principal: 'sin_senal', evalua: { f: 'D', s: 'III', pista: 'Se trasvasa cada semana, y un contacto con el corrosivo puede dejar una lesión permanente. [FICTICIO]' },
      control: [{ t: 'Señalizar el recipiente con los elementos del capítulo 10, igual que en la HDS, e informar a quienes lo manejan', ok: true, fb: 'Así todos saben qué peligros tiene y cómo protegerse.', f: 'NOM-018-STPS-2015, 6.5, 6.6 y 10.2' },
        { t: 'Escribir con plumón «cuidado, químico» y seguir', ok: false, fb: 'No comunica los peligros: faltan nombre, palabra de advertencia, pictogramas e indicación de peligro.', f: 'NOM-018-STPS-2015, 10.5 a)-d)' }, NO_CUIDADO] },
  ] },
  } };

  // ---- MÁS EJEMPLOS QUE NO SON RIESGOS (07/10/2026, pedido del propietario: hacer el juego más difícil).
  // Son condiciones CONTROLADAS u objetos sin peligro relevante que "parecen" riesgo. Se agregan a cada zona por su id.
  const N26 = 'NOM-026-STPS-2008', N04 = 'NOM-004-STPS-1999';
  const D = {
    botiquin: { prop: 'botiquin', icono: '🩹', nombre: 'Botiquín de primeros auxilios señalizado', fb: 'Es un recurso para atender emergencias, no un peligro.', f: 'LFT art. 504 fr. I; NOM-026-STPS-2008, Apéndice D 2' },
    senal: { prop: 'senal_obligacion', icono: '🔵', nombre: 'Señal azul de uso obligatorio de casco', fb: 'Es una señal de obligación: comunica una medida de control.', f: `${N26}, Apéndice B` },
    franja: { prop: 'franja', icono: '🟨', nombre: 'Material dentro del área delimitada con franja amarilla', fb: 'El amarillo delimita áreas: el material está en su lugar.', f: `${N26}, 7.1 Tabla 1` },
    charco: { prop: 'charco_senalado', icono: '🚧', nombre: 'Piso mojado YA acordonado y con señal de precaución', fb: 'El peligro existe pero ya está controlado (señal de superficie resbalosa y delimitación).', f: `${N26}, Apéndice C (C.15) y 7.1` },
    cilindro: { prop: 'cilindro_encadenado', icono: '⛓️', nombre: 'Cilindro sujeto con cadena, con capuchón y manguera en buen estado', fb: 'Condición controlada: sujeto y sin daños visibles.', f: `${N30}, 6.1 a) (solo las condiciones peligrosas o inseguras son hallazgo)` },
    cable: { prop: 'cable_canalizado', icono: '🟫', nombre: 'Cable protegido con cubrecables en el paso', fb: 'No hay tropiezo ni daño al cable: está controlado.', f: `${N30}, 6.1 a)` },
    escalera: { prop: 'escalera_guardada', icono: '🪜', nombre: 'Escalera en buen estado, guardada en su soporte', fb: 'Guardada y sin daños: no es una condición insegura.', f: `${N30}, 6.1 a)` },
    guarda: { prop: 'guarda', icono: '🛡️', nombre: 'Máquina con su guarda de protección colocada', fb: 'La guarda es un sistema de protección de la maquinaria (control de ingeniería).', f: `${N04}, objetivo y 5.2.1 (partes en movimiento)` },
    basurero: { prop: 'basurero', icono: '🗑️', nombre: 'Bote de basura con tapa', fb: 'No es un peligro relevante.', f: `${N30}, 3.8` },
    agua: { prop: 'dispensador', icono: '🚰', nombre: 'Dispensador de agua potable', fb: 'No es un peligro relevante.', f: `${N30}, 3.8` },
    cuadro: { prop: 'cuadro', icono: '🖼️', nombre: 'Cuadro bien fijado a la pared', fb: 'No es un peligro relevante.', f: `${N30}, 3.8` },
    lampara: { prop: 'lampara', icono: '💡', nombre: 'Lámpara de emergencia encendida', fb: 'Es equipo de apoyo para la evacuación, no un peligro.', f: `${N30}, 3.8` },
    rpbi: { prop: 'contenedor_cerrado', icono: '🟥', nombre: 'Recipiente rojo para punzocortantes, cerrado y lleno a menos del 80 %', fb: 'Cumple el envasado y el llenado máximo.', f: `${N87}, 6.2 y 6.2.1` },
    epp: { prop: 'persona_epp', icono: '👷', nombre: 'Trabajador con casco, chaleco y lentes de su puesto', fb: 'Usa su equipo de protección: es una medida de control.', f: `${N17}, 5.2` },
    regadera: { prop: 'regadera', icono: '🚿', nombre: 'Regadera de emergencia con acceso libre', fb: 'Es equipo de emergencia disponible.', f: `${N30}, 3.8` },
    planta: { prop: 'planta', icono: '🪴', nombre: 'Planta decorativa', fb: 'No es un peligro relevante.', f: `${N30}, 3.8` },
  };
  const EXTRA = {
    cocina: ['botiquin', 'basurero', 'agua', 'charco'], sala: ['cuadro', 'lampara', 'escalera', 'cable'],
    traslado: ['botiquin', 'franja', 'epp'], infecciones: ['rpbi', 'basurero', 'agua'], emergencias: ['botiquin', 'lampara', 'cuadro'],
    alturas: ['senal', 'franja', 'escalera', 'epp'], confinado: ['senal', 'franja', 'epp'], electrica: ['cable', 'franja', 'epp'],
    taller: ['guarda', 'franja', 'senal', 'basurero'], obra_alturas: ['senal', 'franja', 'epp'], incendio: ['lampara', 'botiquin', 'franja', 'cilindro'],
    evacuacion: ['lampara', 'cuadro', 'botiquin'], psicosocial: ['agua', 'cuadro', 'planta', 'basurero'], oficina: ['lampara', 'cuadro', 'cable', 'agua'],
    rh: ['cuadro', 'agua', 'basurero', 'planta'], estacion: ['franja', 'senal', 'basurero'], gas_lp: ['franja', 'senal', 'lampara'],
    sim_extintores: ['lampara', 'botiquin', 'franja'], sim_primeros_auxilios: ['lampara', 'cuadro', 'franja'], sim_loto: ['guarda', 'franja', 'senal'],
    sim_epp: ['epp', 'guarda', 'senal'], sim_alturas: ['senal', 'franja', 'epp'], sim_confinado: ['senal', 'franja', 'epp'], sim_sgh: ['regadera', 'franja', 'epp'],
  };
  Object.values(window.CATALOGO_RIESGOS.edificios).forEach(ed => ed.zonas.forEach(z => (EXTRA[z.id] || ['basurero', 'cuadro', 'agua']).forEach(k => {
    if (z.riesgos.some(r => r.id === 'x_' + k || r.prop === D[k].prop)) return;
    z.riesgos.push({ id: 'x_' + k, real: false, ...D[k] }); })));
})();
