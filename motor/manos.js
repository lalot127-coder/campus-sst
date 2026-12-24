// Manos que AGARRAN dentro del visor (Meta Quest 3S) y su equivalente en pantalla. Script CLÁSICO (no módulo),
// igual que motor.js y xr.js, para que funcione también al abrir el archivo con doble clic (file://).
//
//   <script src="../../../motor/manos.js"></script>
//   const manos = Manos.activar(W);
//   manos.agarrable(extintor, { pose: [0, -0.1, -0.12, -0.5, 0, 0], alAgarrar: () => …, alUsar: si => … });
//   manos.tomar(extintor);          // lo pone en la mano (o frente a la cámara, en pantalla)
//   manos.soltar(extintor);         // lo devuelve a donde estaba (manos.soltar(pieza, padre) la deja ahí)
//   manos.enMano(extintor)          // ¿lo trae en la mano?      manos.usando(extintor) → gatillo apretado
//   manos.fijar(extintor, true);    // deja de poder agarrarse (sigue en la lista); false lo vuelve a soltar
//
// Cómo se maneja (NO se inventa un control nuevo: son los del Quest y los de siempre):
//   · Visor con controles: acercar la mano a la pieza y apretar el GATILLO o el botón lateral = tomarla.
//     Ya con la pieza en la mano, el gatillo pasa a USARLA (apretar la palanca del extintor) si la pieza se usa
//     (alUsar); si no se usa (DEA, parches, candado…) el gatillo vuelve al RAYO: apuntar al panel o a donde va.
//   · Visor con manos libres: lo mismo con el PELLIZCO (no hay botones; regla 4 de CLAUDE.md).
//   · Pantalla (computadora, celular, tablet): tocar la pieza la toma; el botón grande de la página la usa.
//     Así la misma celda se puede practicar sin visor, que es como la va a ver la mayoría.
//
// Por qué existe este archivo y no está dentro de cada celda: las siete celdas del edificio de Simulación
// Inmersiva (extintores, primeros auxilios, LOTO, EPP, espacios confinados, alturas y SGH) necesitan lo mismo.
//
// Convive con motor/xr.js: xr.js usa el gatillo para el rayo del panel 3D. Cuando la mano tiene una pieza o hay
// una pieza al alcance, xr.js se hace a un lado (pregunta por W.manos.ocupado(c)). La respuesta se calcula en el
// momento, no con una bandera, para que no importe cuál de los dos se active primero.
window.Manos = (function () {
  function activar(W, opc = {}) {
    const { THREE, renderer, scene, camera } = W;
    renderer.xr.enabled = true;
    scene.add(camera);                       // en pantalla la pieza se cuelga de la cámara: tiene que estar en la escena
    const piezas = [];                       // { obj, r, pose, inicio, alAgarrar, alSoltar, alUsar, padre }
    const manos = [];                        // { c, pieza, usando }
    const vTmp = new THREE.Vector3(), vTmp2 = new THREE.Vector3();

    const dato = obj => piezas.find(p => p.obj === obj) || null;
    const manoDe = obj => manos.find(m => m.pieza && m.pieza.obj === obj) || null;
    const enMano = obj => !!manoDe(obj) || !!(pantalla.pieza && pantalla.pieza.obj === obj);
    const usando = obj => { const m = manoDe(obj); return m ? !!m.usando : (pantalla.pieza && pantalla.pieza.obj === obj && pantalla.usando); };
    const pantalla = { pieza: null, usando: false };

    // Registra una pieza que se puede tomar con la mano.
    //   pose = [x, y, z, rx, ry, rz] → cómo queda sujeta (posición y giro dentro de la mano)
    function agarrable(obj, o = {}) {
      obj.updateWorldMatrix(true, false);
      const p = { obj, r: o.r ?? 0.3, pose: o.pose || [0, -0.08, -0.12, -0.5, 0, 0], padre: obj.parent,
        inicio: { p: obj.position.clone(), q: obj.quaternion.clone() },
        alAgarrar: o.alAgarrar, alSoltar: o.alSoltar, alUsar: o.alUsar };
      piezas.push(p); return obj;
    }

    function colgar(destino, p) {
      destino.attach(p.obj);
      p.obj.position.set(p.pose[0], p.pose[1], p.pose[2]);
      p.obj.rotation.set(p.pose[3], p.pose[4], p.pose[5]);
    }

    // (24/12/2026) En pantalla la pieza va chica, abajo a la derecha. A la distancia de la mano (10 cm) tapaba la vista y hasta el
    // lugar donde había que ponerla. La escala vuelve a la suya en soltar().
    function colgarEnPantalla(p) {
      const o = p.obj, D = 0.6, alto = 2 * D * Math.tan(camera.fov * Math.PI / 360), ancho = alto * camera.aspect;
      if (p.escala || o.userData.escala0) o.scale.copy(p.escala || o.userData.escala0);   // escala0: sin el latido de lo resaltado (motor.js)
      colgar(new THREE.Group(), p);          // en un grupo sin girar, la caja sale con los ejes de la cámara
      p.escala = o.scale.clone();
      const caja = new THREE.Box3().setFromObject(o), t = caja.getSize(vTmp), centro = caja.getCenter(vTmp2).sub(o.position);
      const k = Math.min(0.4 * alto / t.y, 0.4 * ancho / t.x, 0.8 * alto / t.z);
      o.scale.multiplyScalar(k);
      o.position.set(ancho * 0.27, -alto * 0.06, -D).addScaledVector(centro, -k);
      camera.add(o);
    }
    addEventListener('resize', () => { if (pantalla.pieza) colgarEnPantalla(pantalla.pieza); });   // al girar el celular

    // Toma la pieza: en el visor con la mano indicada (o la derecha), en pantalla colgada de la cámara.
    function tomar(obj, mano) {
      const p = dato(obj); if (!p || enMano(obj)) return false;
      if (renderer.xr.isPresenting) {
        // sin mano indicada, la que apretó el gatillo (xr.js la anota en W.manoActiva): antes iba a la primera libre y
        // el DEA aparecía en la OTRA mano de la que lo había apuntado.
        const m = mano || manos.find(m => m.c === W.manoActiva && !m.pieza) || manos.find(m => !m.pieza) || manos[0]; if (!m) return false;
        m.pieza = p; m.usando = false; colgar(m.c, p);
      } else { if (pantalla.pieza) soltar(pantalla.pieza.obj); pantalla.pieza = p; pantalla.usando = false; colgarEnPantalla(p); }
      p.alAgarrar && p.alAgarrar();
      return true;
    }

    // Suelta la pieza. Sin `donde` vuelve al lugar y al padre donde nació (nada se queda flotando en el aire).
    function soltar(obj, donde) {
      const p = dato(obj); if (!p) return;
      const m = manoDe(obj); if (m) { m.pieza = null; m.usando = false; }
      if (pantalla.pieza === p) { pantalla.pieza = null; pantalla.usando = false; }
      if (p.escala) { p.obj.scale.copy(p.escala); p.escala = null; }
      if (donde) { donde.attach(p.obj); }
      else { (p.padre || scene).attach(p.obj); p.obj.position.copy(p.inicio.p); p.obj.quaternion.copy(p.inicio.q); }
      p.alSoltar && p.alSoltar();
    }

    // (26/11/2026) Fijar una pieza = sigue en la lista pero ya no se puede agarrar. Con dos piezas juntas (los parches
    // DENTRO del DEA) la mano agarraba la que no era, y como no hay forma de soltar, el paso se quedaba trabado en el
    // visor. El paso que solo quiere una de las dos fija la otra: manos.fijar(DEA, true).
    const fijar = (obj, si = true) => { const p = dato(obj); if (p) p.fijo = !!si; };

    const usar = (p, si, m) => { if (!p || p.__usando === si) return; p.__usando = si; if (m) m.usando = si; else pantalla.usando = si; p.alUsar && p.alUsar(si); };

    // Pieza libre al alcance de este control (para decidir si el gatillo toma algo o es del rayo del panel)
    function alAlcance(c) {
      c.getWorldPosition(vTmp);
      let cerca = null, dmin = Infinity;
      for (const p of piezas) {
        if (enMano(p.obj) || !p.obj.visible || p.fijo) continue;
        p.obj.getWorldPosition(vTmp2); const d = vTmp.distanceTo(vTmp2);
        if (d <= p.r && d < dmin) { dmin = d; cerca = p; }
      }
      return cerca;
    }

    // ---------------------------------------------------------------- controles del visor (y manos libres)
    // (19/12/2026) Con una pieza que NO se usa en la mano, el gatillo ya no se queda aquí: pasa al rayo de xr.js. Antes la
    // mano quedaba inútil hasta colocar la pieza, y con las dos manos ocupadas no había cómo tocar el panel (✋ Soltar):
    // en el Quest «se trababa al agarrar el DEA». El evento se marca (e.manos) para que xr.js no lo use dos veces.
    [0, 1].forEach(i => {
      const c = renderer.xr.getController(i); scene.add(c);
      const m = { c, pieza: null, usando: false }; manos.push(m);
      c.addEventListener('selectstart', e => {
        if (m.pieza) { if (m.pieza.alUsar) { usar(m.pieza, true, m); e.manos = true; } return; }   // la USA (extintor)
        const p = alAlcance(c); if (p) { tomar(p.obj, m); e.manos = true; }
      });
      c.addEventListener('selectend', () => { if (m.pieza) usar(m.pieza, false, m); });
      c.addEventListener('squeezestart', e => { if (!m.pieza) { const p = alAlcance(c); if (p) { tomar(p.obj, m); e.manos = true; } } });
    });

    // xr.js pregunta esto antes de usar el gatillo para el rayo: es de las manos si la pieza que trae se USA o si la mano
    // está vacía con una pieza al alcance (va a tomarla).
    function ocupado(c) { const m = manos.find(m => m.c === c); if (!m) return false; return m.pieza ? !!m.pieza.alUsar : !!alAlcance(c); }
    const trae = c => { const m = manos.find(m => m.c === c); return !!(m && m.pieza); };
    // pieza de la mano que apretó el gatillo (o la de la pantalla): para colocar la que se apuntó, no otra
    const activa = () => { const q = renderer.xr.isPresenting ? (manos.find(m => m.c === W.manoActiva && m.pieza) || manos.find(m => m.pieza)) : pantalla;
      return q && q.pieza ? q.pieza.obj : null; };

    // ---------------------------------------------------------------- pantalla (sin visor)
    // Tocar la pieza la toma. Para usarla, la celda llama manos.usarPantalla(true/false) desde su botón.
    const usarPantalla = si => { if (pantalla.pieza) usar(pantalla.pieza, si, null); };

    const api = { agarrable, tomar, soltar, enMano, usando, ocupado, trae, activa, usarPantalla, alAlcance, fijar,
      pieza: () => (manos.find(m => m.pieza) || pantalla).pieza, piezas,
      // mano (o cámara) que trae la pieza: de ahí sale el chorro del extintor
      origen: obj => { const m = manoDe(obj); return m ? m.c : (pantalla.pieza && pantalla.pieza.obj === obj ? camera : null); } };
    W.manos = api; return api;
  }
  return { activar };
})();
