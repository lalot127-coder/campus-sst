// Gente del campus: figuras humanas CON ESQUELETO para los mundos que hoy arman a sus personas a mano con
// cápsulas y esferas (03/12/2026). Módulo ES.
//
// POR QUÉ EXISTE
// El campus ya tenía 13 personajes con esqueleto y 32 animaciones en assets/personas/ (motor/personas3d.js), pero
// solo 4 de los 54 mundos los usaban. Los demás dibujaban a sus personas con una cápsula de torso, otra de piernas
// y una esfera de cabeza: sin brazos, sin piernas que se muevan y sin cara. Eso era lo que se veía «pobre», más que
// la iluminación. Este módulo es el reemplazo directo de esas figuras.
//
// LOS .GLB SON INTERCAMBIABLES
// Los personajes de Kenney tienen 8 huesos y una textura de paleta: son de estilo juguete. El día que haya
// personajes más realistas (p. ej. exportados de MakeHuman/Blender, que es lo que ya se usa para los videos),
// basta con dejar los .glb nuevos en assets/personas/ con los mismos nombres de hueso y de animación; ningún
// mundo se tiene que tocar. Por eso el mapa de huesos está en HUESOS, abajo, en un solo lugar.
//
// USO
//   import { Gente } from '../../../motor/gente.js';
//   const G = new Gente(THREE, '../../../');
//   const p = await G.crear({ modelo: 'mujer-b', x: -1.6, z: 0.6, ry: 2.2, alto: 1.63, padre: scene });
//   p.anim('idle');                  // idle | walk | sprint | sit | crouch | die | emote-yes | emote-no | ...
//   p.acostar();                     // deja la pose de caída, quieta en el último cuadro
//   p.zona('pecho')                  // Object3D pegado al hueso correspondiente, para colgarle tocable()
//   await p.irA(destino, 1400);      // camina con animación de caminar y vuelve a idle
//   en el ciclo de cuadro: G.actualizar(dt)
//
// Si un modelo no carga NO se queda callado: avisa por consola y deja una figura de reemplazo, para que un
// archivo faltante no vuelva a pasar inadvertido como pasó hasta ahora.

import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const ARCHIVO = {
  'mujer-a': 'character-female-a', 'mujer-b': 'character-female-b', 'mujer-c': 'character-female-c',
  'mujer-d': 'character-female-d', 'mujer-e': 'character-female-e', 'mujer-f': 'character-female-f',
  'hombre-a': 'character-male-a', 'hombre-b': 'character-male-b', 'hombre-c': 'character-male-c',
  'hombre-d': 'character-male-d', 'hombre-e': 'character-male-e', 'hombre-f': 'character-male-f',
};
export const MODELOS = Object.keys(ARCHIVO);

// Nombres de hueso del .glb actual. Si se cambian los personajes, se ajusta AQUÍ y nada más.
const HUESOS = { cabeza: 'head', torso: 'torso', brazoI: 'arm-left', brazoD: 'arm-right', piernaI: 'leg-left', piernaD: 'leg-right', raiz: 'root' };

// Dónde cae cada zona anatómica: hueso al que se cuelga y desplazamiento en metros sobre una persona de 1.70 m.
// Se escala sola con la estatura real del personaje.
const ZONAS = {
  cabeza:  [HUESOS.cabeza, 0, 0.06, 0],
  cuello:  [HUESOS.cabeza, 0, -0.08, 0.02],
  hombroD: [HUESOS.torso, -0.17, 0.20, 0],
  hombroI: [HUESOS.torso, 0.17, 0.20, 0],
  pecho:   [HUESOS.torso, 0, 0.06, 0.10],
  abdomen: [HUESOS.torso, 0, -0.12, 0.09],
  manoD:   [HUESOS.brazoD, 0, -0.26, 0],
  manoI:   [HUESOS.brazoI, 0, -0.26, 0],
};

const ALTO_BASE = 1.70;   // estatura de referencia de los desplazamientos de ZONAS

export class Gente {
  constructor(THREE, base = '') {
    this.THREE = THREE; this.base = base; this.cache = new Map(); this.listo = new Map();
    this.lista = []; this.loader = new GLTFLoader();
  }
  cargar(arch) {
    if (!this.cache.has(arch)) {
      this.cache.set(arch, new Promise((ok, no) => this.loader.load(`${this.base}assets/personas/${arch}.glb`, ok, undefined, no))
        .then(gl => { this.listo.set(arch, gl); return gl; }));
    }
    return this.cache.get(arch);
  }
  // Deja los modelos en memoria para poder crear personas DESPUÉS sin esperar.
  // Sirve para los mundos cuyo código ya existente crea gente de forma síncrona (p. ej. la función persona()
  // de mundos/laboral/comun.js, que usan seis mundos y no se puede volver asíncrona sin tocar sus 20 llamadas):
  // el mundo hace un solo `await G.precargar([...])` al arrancar y a partir de ahí usa crearYa() sin esperar.
  async precargar(modelos = MODELOS) {
    await Promise.all(modelos.map(k => this.cargar(ARCHIVO[k] || k).catch(e => {
      console.warn(`[gente] No se pudo precargar "${k}".`, e); return null;
    })));
    return this;
  }
  async crear(o = {}) {
    const nombreArchivo = ARCHIVO[o.modelo] || ARCHIVO['hombre-a'];
    try { await this.cargar(nombreArchivo); } catch (e) { /* crearYa deja la figura de reemplazo y avisa */ }
    return this.crearYa(o);
  }
  // Versión síncrona: exige que el modelo ya esté precargado. Si no lo está, deja la figura de reemplazo y avisa.
  crearYa(o = {}) {
    const THREE = this.THREE;
    const g = new THREE.Group();
    g.position.set(o.x || 0, o.y || 0, o.z || 0);
    g.rotation.y = o.ry || 0;
    (o.padre || null)?.add(g);
    const p = new Figura(THREE, g, o.alto || 1.70);
    const nombreArchivo = ARCHIVO[o.modelo] || ARCHIVO['hombre-a'];
    const gl = this.listo.get(nombreArchivo);
    try {
      if (!gl) throw new Error('modelo no precargado');
      const m = SkeletonUtils.clone(gl.scene);
      g.add(m);
      p.modelo = m;
      p.mixer = new THREE.AnimationMixer(m);
      p.clips = Object.fromEntries(gl.animations.map(a => [a.name, a]));
      m.traverse(x => { if (x.isBone || HUESOS_SET.has(x.name)) p.huesos[x.name] = x; });
      p.anim(o.anim || 'idle', 0);

      // LA ESTATURA SE MIDE EN EL PRIMER CUADRO, NO AQUÍ.
      // Box3.setFromObject() sobre una malla con esqueleto mide la GEOMETRÍA en espacio de enlace (bind) y no lo
      // que los huesos mueven al posar: en estos personajes da 0.723 cuando de pie miden ~1.02. Escalar con ese
      // número los dejaba un 40% más altos de lo pedido —gigantes junto a los muebles— y con los pies hundidos en
      // el piso. Es el mismo error que arrastra motor/personas3d.js desde el 11/10/2026.
      // computeBoundingBox() de SkinnedMesh sí toma en cuenta los huesos, pero no sirve todavía aquí: recién
      // llamado play(), el peso de la acción es 0 y el esqueleto sigue en pose de enlace (probado: dos
      // mixer.update() seguidos no bastan). Así que se mide en la primera pasada de actualizar(), cuando el
      // mundo ya movió el mixer de verdad, y hasta entonces el personaje va oculto para que no se vea el salto.
      m.visible = false;
      p.escalar = () => {
        m.scale.setScalar(1); m.position.y = 0;
        m.updateMatrixWorld(true);
        const caja = new THREE.Box3();
        m.traverse(x => {
          if (!x.isMesh) return;
          if (x.isSkinnedMesh) { x.computeBoundingBox(); if (x.boundingBox) caja.union(x.boundingBox.clone().applyMatrix4(x.matrixWorld)); }
          else { caja.expandByObject(x); }
        });
        if (caja.isEmpty()) { m.visible = true; return; }
        const h = (caja.max.y - caja.min.y) || 1;
        const s = p.alto / h;
        m.scale.setScalar(s);
        m.position.y = -caja.min.y * s;      // los pies, al ras del piso
        p.escala = s;
        m.visible = true;
        p.escalar = null;
      };
      m.traverse(x => {
        if (!x.isMesh) return;
        x.castShadow = true; x.receiveShadow = true;
        x.frustumCulled = false;
        // SkeletonUtils.clone comparte los materiales entre copias: si un mundo resalta a una persona (emissive)
        // se encenderían TODAS las que usen ese mismo .glb. Se le da a cada quien el suyo.
        if (x.material) { x.material = x.material.clone(); x.material.side = THREE.FrontSide; }
        if (!p._cuerpo || (x.name || '').includes('body')) p._cuerpo = x;
      });
    } catch (e) {
      console.warn(`[gente] No se pudo armar el personaje "${nombreArchivo}" (${this.base}assets/personas/${nombreArchivo}.glb).`,
        'Se deja una figura de reemplazo. Si usas crearYa(), llama antes a precargar().', e);
      p.reemplazo(o.color);
    }
    if (o.etiqueta) p.etiqueta(o.etiqueta, o.colorEtiqueta);
    this.lista.push(p);
    return p;
  }
  actualizar(dt) { for (const p of this.lista) p.actualizar(dt); }
}

const HUESOS_SET = new Set(Object.values(HUESOS));

class Figura {
  constructor(THREE, grupo, alto) {
    this.THREE = THREE; this.grupo = grupo; this.alto = alto;
    this.mixer = null; this.clips = {}; this.accion = null; this.huesos = {};
    this.modelo = null; this.escala = 1; this._zonas = {}; this.ruta = []; this.vel = 1.4; this._alLlegar = null;
    this._cuerpo = null; this._tween = null; this.escalar = null;
  }
  // ---- animación
  anim(nombre, fundido = 0.25) {
    if (!this.mixer) return this;
    const clip = this.clips[nombre] || this.clips.idle || this.clips.static;
    if (!clip) return this;
    const a = this.mixer.clipAction(clip);
    if (a === this.accion) return this;
    a.reset().fadeIn(fundido).play();
    if (['die', 'jump', 'fall', 'pick-up', 'emote-yes', 'emote-no'].includes(nombre)) { a.setLoop(this.THREE.LoopOnce, 1); a.clampWhenFinished = true; }
    if (this.accion) this.accion.fadeOut(fundido);
    this.accion = a;
    return this;
  }
  // Pose de persona en el piso: se usa el último cuadro de 'die', que deja el cuerpo tendido de forma natural.
  // Sin animación encima, para que el mundo pueda mover el torso y la cabeza por su cuenta.
  acostar() {
    if (!this.mixer || !this.clips.die) { this.grupo.rotation.z = Math.PI / 2; return this; }
    const a = this.mixer.clipAction(this.clips.die);
    a.reset(); a.setLoop(this.THREE.LoopOnce, 1); a.clampWhenFinished = true; a.play();
    a.time = this.clips.die.duration;      // directo al último cuadro: ya aparece en el piso
    this.mixer.update(0);
    a.paused = true;
    this.accion = a;
    return this;
  }
  // Malla principal del personaje. Es lo que se le pasa a tocable() y a `resaltar:` de los pasos, porque
  // tiene material propio y el resaltado por emissive sí se ve (un Object3D vacío no se puede resaltar).
  cuerpo() { return this._cuerpo || this.grupo; }
  // ---- zonas tocables ancladas a hueso
  // Devuelve un Object3D vacío pegado al hueso que corresponde, ya escalado a la estatura del personaje.
  // El mundo le cuelga lo que quiera (tocable(), un resaltado, un globo de diálogo) y lo sigue aunque el
  // personaje se mueva o cambie de animación — que es lo que no podía hacerse con las cápsulas sueltas.
  zona(nombre) {
    if (this._zonas[nombre]) return this._zonas[nombre];
    const THREE = this.THREE;
    const def = ZONAS[nombre];
    const n = new THREE.Object3D();
    if (!def) { console.warn(`[gente] Zona desconocida "${nombre}". Hay: ${Object.keys(ZONAS).join(', ')}`); this.grupo.add(n); return (this._zonas[nombre] = n); }
    const [hueso, dx, dy, dz] = def;
    const k = this.alto / ALTO_BASE;
    const padre = this.huesos[hueso];
    if (padre) {
      // El hueso vive dentro del modelo ya escalado: se compensa para que el desplazamiento sea en metros reales.
      const inv = 1 / (this.escala || 1);
      n.position.set(dx * k * inv, dy * k * inv, dz * k * inv);
      padre.add(n);
    } else {
      n.position.set(dx * k, (dy * k) + this.alto * 0.55, dz * k);
      this.grupo.add(n);
    }
    this._zonas[nombre] = n;
    return n;
  }
  // ---- desplazamiento
  mirarA(x, z) { this.grupo.rotation.y = Math.atan2(x - this.grupo.position.x, z - this.grupo.position.z); return this; }
  irA(destino, ms = 1400, alFinal = 'idle') {
    const THREE = this.THREE;
    const d = destino.isVector3 ? destino.clone() : new THREE.Vector3(destino[0], this.grupo.position.y, destino[1]);
    d.y = this.grupo.position.y;
    this.mirarA(d.x, d.z);
    this.anim('walk');
    const o = this.grupo.position.clone(), t0 = performance.now();
    return new Promise(ok => {
      this._tween = () => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        this.grupo.position.lerpVectors(o, d, k);
        if (k >= 1) { this._tween = null; this.anim(alFinal); ok(); }
      };
    });
  }
  caminar(pts, o = {}) {
    this.ruta = pts.map(q => new this.THREE.Vector3(q[0], this.grupo.position.y, q[1]));
    this.vel = o.vel || (o.correr ? 2.6 : 1.4);
    this.anim(o.correr ? 'sprint' : 'walk');
    return new Promise(ok => {
      this._alLlegar = () => { this.anim(o.alFinal || 'idle'); ok(); };
      if (!pts.length) { const f = this._alLlegar; this._alLlegar = null; f(); }
    });
  }
  actualizar(dt) {
    if (this.mixer) this.mixer.update(dt);
    // primera pasada con el esqueleto ya posado: es cuando se puede medir la estatura de verdad (ver crear())
    if (this.escalar && dt > 0) this.escalar();
    if (this._tween) this._tween();
    if (!this.ruta.length) return;
    const d = this.ruta[0].clone().sub(this.grupo.position); d.y = 0;
    const L = d.length();
    if (L < 0.06) {
      this.ruta.shift();
      if (!this.ruta.length && this._alLlegar) { const f = this._alLlegar; this._alLlegar = null; f(); }
      return;
    }
    d.normalize();
    this.grupo.position.addScaledVector(d, Math.min(L, this.vel * dt));
    const obj = Math.atan2(d.x, d.z);
    let dr = obj - this.grupo.rotation.y;
    dr = Math.atan2(Math.sin(dr), Math.cos(dr));
    this.grupo.rotation.y += dr * Math.min(1, dt * 10);
  }
  // ---- extras
  etiqueta(txt, color = '#154F90') {
    const THREE = this.THREE;
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    const g = cv.getContext('2d');
    g.fillStyle = color; g.fillRect(0, 0, 512, 128);
    g.fillStyle = '#fff'; g.font = '900 64px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(txt, 256, 68);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.175), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    m.position.y = this.alto + 0.22;
    m.userData.sinSombra = 1;
    this.grupo.add(m);
    this._etiqueta = m;
    return this;
  }
  reemplazo(color = 0x5B6B7C) {
    const THREE = this.THREE, s = this.alto / 1.70;
    const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.2 * s, 0.9 * s, 6, 12), new THREE.MeshStandardMaterial({ color }));
    c.position.y = 0.75 * s; c.castShadow = true; this.grupo.add(c);
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 16, 12), new THREE.MeshStandardMaterial({ color: 0xE0B48F }));
    k.position.y = 1.45 * s; k.castShadow = true; this.grupo.add(k);
    return this;
  }
  get position() { return this.grupo.position; }
  get rotation() { return this.grupo.rotation; }
  set visible(v) { this.grupo.visible = v; }
  get visible() { return this.grupo.visible; }
}
