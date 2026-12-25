// Leyenda de los resultados del campus (24/12/2026): un solo texto para la pantalla, el visor, lo impreso y lo que se envía.
// Va aparte de enviar_resultados.js porque ese se copia dentro de los exámenes de los cursos, y un examen sí es la evaluación.
window.LEYENDA = 'Este resultado es orientativo: viene de un juego o una práctica. Antes de aplicarlo, verifícalo físicamente en tu centro de trabajo y con la norma vigente. No sustituye la capacitación ni la evaluación de una persona capacitada. Quien lo aplica es responsable de su uso.';
// Juegos de los cursos: su archivo no se toca; publicar_simulador.py carga este en la copia del campus y el texto sale al pie de su pantalla final.
['#finalCont', '#fin', '#panelEval:has([data-otra])'].forEach(s => document.head.insertAdjacentHTML('beforeend',
  `<style>${s}::after{content:"${window.LEYENDA}";display:block;margin-top:12px;font-size:.8rem;line-height:1.35;opacity:.8}</style>`));
