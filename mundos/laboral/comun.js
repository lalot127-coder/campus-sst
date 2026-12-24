// Utilidades comunes de los sub-mundos del área LABORAL (inspección STPS). Script clásico (funciona con file://).
// Requiere el motor: ../../../motor/motor.js. Uso: Laboral.persona(W, opciones), Laboral.decidir(W, ...), etc.
(function () {
  // Persona. Devuelve {g, torso, cabeza}. El torso es el que se resalta/toca.
  //
  // (19/12/2026) Ningún mundo los precarga ya: los seis usan la figura del campus, como el resto de la plataforma.
  // (03/12/2026) Si el mundo precargó los personajes con esqueleto, se usan esos; si no, la figura de
  // motor/avatar.js (19/12/2026) y, sin ella, las cápsulas de siempre. El mundo lo habilita con DOS líneas, sin tocar ninguna de sus llamadas a persona():
  //     import { Gente } from '../../../motor/gente.js';
  //     W.gente = await new Gente(THREE, '../../../').precargar();
  //     W.cuadro.push(t => { const d = W._tg ? Math.min(0.05, t - W._tg) : 0; W._tg = t; W.gente.actualizar(d); });
  // Se precarga porque persona() es síncrona y la usan seis mundos con unas veinte llamadas: volverla
  // asíncrona obligaría a tocarlas todas.
  //
  // El color de ropa no se puede aplicar a estos modelos (traen una sola textura de paleta), así que se usa
  // para repartir personajes distintos de forma estable: el mismo color da siempre la misma persona, y dos
  // colores distintos dan personas distintas. Así se siguen distinguiendo entre sí, que es para lo que el
  // color servía en estos mundos.
  const REPARTO = ['mujer-a', 'hombre-a', 'mujer-b', 'hombre-b', 'mujer-c', 'hombre-c', 'mujer-d', 'hombre-d',
    'mujer-e', 'hombre-e', 'mujer-f', 'hombre-f'];
  function persona(W, op = {}) {
    const { x = 0, z = 0, ry = 0, ropa = 0x2E75B6, piel = 0xE0B48F, pantalon = 0x37474F, alto = 1, gafete = false, etiqueta = '', tipo = '' } = op;
    const { THREE, scene, capsula, esfera, caja } = W;
    if (W.gente) {
      const modelo = REPARTO[Math.abs(ropa | 0) % REPARTO.length];
      const p = W.gente.crearYa({ modelo, x, z, ry, alto: 1.70 * alto, anim: 'idle', padre: scene });
      const g = p.grupo, torso = p.cuerpo(), cabeza = p.zona('cabeza');
      if (gafete) caja(0.1, 0.13, 0.01, 0xFFFFFF, 0.08, 1.15 * alto, 0.2, g);
      if (etiqueta) { const l = W.letrero(etiqueta, Math.max(0.9, etiqueta.length * 0.055), 0.2, '#1F4E79'); l.position.set(0, 1.85 * alto, 0); l.rotation.y = -ry; g.add(l); }
      if (tipo) W.tocable(torso, tipo, 0.6);
      return { g, torso, cabeza, brazo2: p.zona('manoD'), fig: p };
    }

    // (19/12/2026) con motor/avatar.js cargado, la figura detallada del campus (ojos, cabello, ropa) en vez de cápsulas
    if (window.Avatar && Avatar.persona) {
      const a = Avatar.persona(THREE, { ...op, piel: op.piel, alto, semilla: x * 7.31 + z * 3.17 + ropa / 1e5 }), g = a.grupo;
      g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
      if (gafete) caja(0.08, 0.1, 0.01, 0xFFFFFF, 0.09, 1.04 * alto, 0.175 * alto, g);
      if (etiqueta) { const l = W.letrero(etiqueta, Math.max(0.9, etiqueta.length * 0.055), 0.2, '#1F4E79'); l.position.set(0, 1.92 * alto, 0); l.rotation.y = -ry; g.add(l); }
      if (tipo) W.tocable(a.torso, tipo, 0.6);
      return { g, torso: a.torso, cabeza: a.cabeza, brazo2: a.brazoD };
    }
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    const pierna1 = capsula(0.075, 0.55, pantalon); pierna1.position.set(-0.09, 0.42 * alto, 0); g.add(pierna1);
    const pierna2 = capsula(0.075, 0.55, pantalon); pierna2.position.set(0.09, 0.42 * alto, 0); g.add(pierna2);
    const torso = capsula(0.2, 0.42, ropa); torso.position.set(0, 1.05 * alto, 0); g.add(torso);
    const cabeza = esfera(0.14, piel, 0, 1.52 * alto, 0, g);
    const brazo1 = capsula(0.055, 0.45, ropa); brazo1.position.set(-0.27, 1.02 * alto, 0); brazo1.rotation.z = 0.12; g.add(brazo1);
    const brazo2 = capsula(0.055, 0.45, ropa); brazo2.position.set(0.27, 1.02 * alto, 0); brazo2.rotation.z = -0.12; g.add(brazo2);
    if (gafete) caja(0.1, 0.13, 0.01, 0xFFFFFF, 0.08, 1.15 * alto, 0.2, g);
    if (etiqueta) { // el letrero siempre mira hacia el frente de la escena (+z), aunque la persona esté girada
      const l = W.letrero(etiqueta, Math.max(0.9, etiqueta.length * 0.055), 0.2, '#1F4E79'); l.position.set(0, 1.85 * alto, 0); l.rotation.y = -ry; g.add(l); }
    if (tipo) W.tocable(torso, tipo, 0.6);
    return { g, torso, cabeza, brazo2 };
  }

  // Decisión con varias opciones; cada opción: {t, ok, crit, fb, f}. Error crítico = resta y cuenta para el reporte.
  function decidir(W, titulo, ops, alAcertar, contexto = '') {
    const $ = W.$;
    $('mCont').innerHTML = `<h2>${titulo}</h2>${contexto ? `<p>${contexto}</p>` : ''}<div id="ops"></div>`;
    ops.forEach(o => {
      const b = document.createElement('button'); b.className = 'op'; b.textContent = o.t;
      b.onclick = () => {
        $('modal').style.display = 'none';
        if (o.ok) { W.bien(o.fb || 'Correcto.', o.f); alAcertar && alAcertar(); }
        else { W.mal(o.fb || 'No es lo correcto.', o.f, !!o.crit); setTimeout(() => decidir(W, titulo, ops, alAcertar, contexto), 900); }
      };
      $('ops').appendChild(b);
    });
    $('modal').style.display = 'flex';
  }

  // Ficha (documento) en el modal: credencial, orden, acta, portal, etc.
  function ficha(W, html, alCerrar, boton = 'Continuar') { W.aviso(`<div class="doc">${html}</div>`, alCerrar, boton); }

  const CSS = `.doc{border:2px solid #1F4E79;border-radius:12px;padding:12px 14px;background:#FAFCFF}
  .doc h3{margin:.1rem 0 .5rem;color:#1F4E79}.doc .ley{font-size:.85rem;background:#FFF8E1;border-left:4px solid #B7791F;padding:6px 8px;margin-top:8px}
  .doc .ok{color:#2E7D32;font-weight:800}.doc .no{color:#C62828;font-weight:800}.doc table td{font-size:.9rem}
  .doc .foto{float:right;width:64px;height:78px;border-radius:8px;background:#CFD8DC;display:flex;align-items:center;justify-content:center;font-size:30px;margin-left:8px}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);

  window.Laboral = { persona, decidir, ficha };
})();
