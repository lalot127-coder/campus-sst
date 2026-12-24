// Personas animadas para los sub-mundos (módulo ES, 11/10/2026). Modelos "Mini Characters" de Kenney (CC0 1.0, sin
// modificar; ver assets/INVENTARIO_ASSETS.csv): 6 mujeres, 6 hombres y silla de ruedas, con animaciones incluidas
// (idle, walk, sprint, crouch, sit, pick-up, emote-yes/no, wheelchair-*). Cada modelo se descarga UNA vez (≈250 KB).
//   import { Personas } from '../../../motor/personas3d.js';
//   const P = new Personas(THREE, '../../../');                     base = ruta a la raíz del simulador
//   const p = await P.crear({ modelo: 'mujer-a', x, z, ry, anim: 'idle', silla: false, alto: 1.6, padre: scene });
//   p.anim('walk'); p.caminar([[x, z], ...], { vel: 1.4, correr: false }).then(...); p.decir('texto');
//   en el ciclo de cuadro: P.actualizar(dt)
// Si un modelo no carga (copias parciales sin assets), se usa una figura simple de reemplazo para no romper la escena.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const ARCHIVO = { 'mujer-a': 'character-female-a', 'mujer-b': 'character-female-b', 'mujer-c': 'character-female-c', 'mujer-d': 'character-female-d',
  'mujer-e': 'character-female-e', 'mujer-f': 'character-female-f', 'hombre-a': 'character-male-a', 'hombre-b': 'character-male-b',
  'hombre-c': 'character-male-c', 'hombre-d': 'character-male-d', 'hombre-e': 'character-male-e', 'hombre-f': 'character-male-f' };
export const MODELOS = Object.keys(ARCHIVO);
// (19/12/2026) Con motor/avatar.js cargado, cada persona es la FIGURA DEL CAMPUS (la misma de todos los demás mundos) y
// estas animaciones se hacen con sus articulaciones: caminar, correr, agacharse, sentarse/silla, asentir y negar.
// Los .glb de Kenney (estilo juguete) quedan de reserva para cuando no hay avatar.js. El modelo pedido sigue
// decidiendo quién es: «mujer-…» u «hombre-…» y, por la letra, la ropa y el resto del aspecto (siempre igual).
const ROPA = ['#2E75B6', '#8E44AD', '#C0392B', '#16A085', '#D35400', '#455A64', '#6D4C41'];
const PANT = ['#37474F', '#1F3A5F', '#4E342E', '#263238', '#5D4037', '#2E3B4E'];
const SILLA_ALTO = 0.95, ASIENTO = 0.5;   // silla de ruedas real: ~0.95 m de alto con el asiento a ~0.5 m

export class Personas {
  constructor(THREE, base = '') { this.THREE = THREE; this.base = base; this.cache = new Map(); this.lista = []; this.loader = new GLTFLoader(); }
  cargar(arch) {
    if (!this.cache.has(arch)) this.cache.set(arch, new Promise((ok, no) => this.loader.load(`${this.base}assets/personas/${arch}.glb`, ok, undefined, no)));
    return this.cache.get(arch);
  }
  async crear(o = {}) {
    const THREE = this.THREE, g = new THREE.Group(); g.position.set(o.x || 0, o.y || 0, o.z || 0); g.rotation.y = o.ry || 0;
    (o.padre || null)?.add(g);
    const p = new Persona(THREE, g, this);
    if (window.Avatar && Avatar.persona) {
      const mod = o.modelo || 'hombre-a', n = Math.max(0, mod.charCodeAt(mod.length - 1) - 97), f = mod.startsWith('mujer');
      p.av = Avatar.persona(THREE, { sexo: f ? 'f' : 'm', alto: (o.alto || 1.62) / 1.69, ropa: ROPA[(n + (f ? 3 : 0)) % ROPA.length],
        pantalon: PANT[n % PANT.length], semilla: n * 1.37 + (f ? 0.71 : 0.13) });
      g.add(p.av.grupo); p.modelo = p.av.grupo; p.cabeza = p.av.cabeza;
      if (o.silla) { try { const sr = await this.cargar('wheelchair'); const w = sr.scene.clone(true); w.traverse(x => { if (x.isMesh) x.castShadow = true; });
        const b = new THREE.Box3().setFromObject(w), s = SILLA_ALTO / ((b.max.y - b.min.y) || 1); w.scale.setScalar(s); w.position.y = -b.min.y * s; g.add(w); p.silla = w; } catch (e) { } }
      p.anim(o.anim || (o.silla ? 'wheelchair-sit' : 'idle'));
    } else try {
      const gl = await this.cargar(ARCHIVO[o.modelo] || ARCHIVO['hombre-a']);
      const m = SkeletonUtils.clone(gl.scene);
      m.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = false; x.frustumCulled = false; if (x.material) x.material.side = THREE.FrontSide; } });
      m.visible = false;
      g.add(m); p.modelo = m;
      p.mixer = new THREE.AnimationMixer(m); p.clips = Object.fromEntries(gl.animations.map(a => [a.name, a]));
      if (o.silla) { try { const sr = await this.cargar('wheelchair'); const w = sr.scene.clone(true); w.visible = false; w.traverse(x => { if (x.isMesh) x.castShadow = true; }); g.add(w); p.silla = w; } catch (e) { } }
      p.anim(o.anim || (o.silla ? 'wheelchair-sit' : 'idle'));
      // LA ESTATURA SE MIDE EN EL PRIMER CUADRO (corregido 03/12/2026; mismo arreglo que en motor/gente.js).
      // Box3.setFromObject() sobre una malla con esqueleto mide la GEOMETRÍA en espacio de enlace (bind), no la
      // pose real: en estos personajes da 0.723 cuando de pie miden ~1.02. Con ese número las personas salían
      // un 40% más altas de lo pedido y con los pies hundidos en el piso, en todos los mundos que usan este
      // módulo. computeBoundingBox() de SkinnedMesh sí toma los huesos, pero recién llamado play() el peso de
      // la acción todavía es 0 y el esqueleto sigue en pose de enlace, así que se mide cuando el mundo ya
      // movió el mixer. Hasta entonces la persona va oculta para que no se vea el salto de tamaño.
      p.escalar = () => {
        m.scale.setScalar(1); m.position.y = 0; m.updateMatrixWorld(true);
        const b = new THREE.Box3();
        m.traverse(x => {
          if (!x.isMesh) return;
          if (x.isSkinnedMesh) { x.computeBoundingBox(); if (x.boundingBox) b.union(x.boundingBox.clone().applyMatrix4(x.matrixWorld)); }
          else b.expandByObject(x);
        });
        p.escalar = null;
        if (!b.isEmpty()) {
          const h = (b.max.y - b.min.y) || 1, s = (o.alto || 1.62) / h;
          m.scale.setScalar(s); m.position.y = -b.min.y * s; p.escala = s;
          if (p.silla) p.silla.scale.setScalar(s);
        }
        m.visible = true; if (p.silla) p.silla.visible = true;
      };
    } catch (e) {
      // reemplazo simple (cápsula) si el modelo no está disponible
      const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.9, 6, 12), new THREE.MeshStandardMaterial({ color: o.color || 0x5B6B7C })); c.position.y = 0.75; g.add(c);
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: 0xE0B48F })); k.position.y = 1.45; g.add(k);
    }
    if (o.chaleco) p.ponerChaleco(o.chaleco);
    if (o.etiqueta) p.etiqueta(o.etiqueta, o.colorEtiqueta);
    this.lista.push(p); return p;
  }
  actualizar(dt) { for (const p of this.lista) p.actualizar(dt); }
}

class Persona {
  constructor(THREE, grupo, P) { this.THREE = THREE; this.grupo = grupo; this.P = P; this.mixer = null; this.clips = {}; this.accion = null; this.ruta = []; this.vel = 1.4; this.escalar = null; this.escala = 1; }
  anim(nombre, fundido = 0.25) {
    if (this.av) { if (nombre !== this.estado) { this.estado = nombre; this.te = 0; } return; }
    if (!this.mixer) return; const clip = this.clips[nombre] || this.clips.idle; if (!clip) return;
    const a = this.mixer.clipAction(clip); if (a === this.accion) return;
    a.reset().fadeIn(fundido).play(); if (['die', 'pick-up', 'emote-yes', 'emote-no', 'jump'].includes(nombre)) { a.setLoop(this.THREE.LoopOnce, 1); a.clampWhenFinished = true; }
    if (this.accion) this.accion.fadeOut(fundido); this.accion = a;
  }
  // camina por puntos [[x, z], ...]; devuelve una promesa al llegar
  caminar(pts, o = {}) {
    this.ruta = pts.map(q => new this.THREE.Vector3(q[0], this.grupo.position.y, q[1])); this.vel = o.vel || (o.correr ? 2.6 : 1.4);
    this.anim(this.silla ? 'wheelchair-move-forward' : o.correr ? 'sprint' : 'walk');
    return new Promise(ok => { this._alLlegar = () => { this.anim(this.silla ? 'wheelchair-sit' : (o.alFinal || 'idle')); ok(); }; if (!pts.length) this._alLlegar(); });
  }
  mirarA(x, z) { this.grupo.rotation.y = Math.atan2(x - this.grupo.position.x, z - this.grupo.position.z); }
  actualizar(dt) {
    if (this.av) this.mover(dt);
    if (this.mixer) this.mixer.update(dt);
    if (this.escalar && dt > 0) this.escalar();   // primera pasada con el esqueleto posado: ya se puede medir (ver crear())
    if (this.ruta.length) {
      const d = this.ruta[0].clone().sub(this.grupo.position); d.y = 0; const L = d.length();
      if (L < 0.06) { this.ruta.shift(); if (!this.ruta.length && this._alLlegar) { const f = this._alLlegar; this._alLlegar = null; f(); } }
      else { d.normalize(); this.grupo.position.addScaledVector(d, Math.min(L, this.vel * dt));
        const obj = Math.atan2(d.x, d.z); let dr = obj - this.grupo.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); this.grupo.rotation.y += dr * Math.min(1, dt * 10); }
    }
  }
  // poses de la figura del campus (ver arriba): las mismas palabras que las animaciones de los .glb
  mover(dt) {
    const e = this.estado || 'idle', anda = e === 'walk' || e === 'sprint', a = this.av, k = a.k;
    this.fase = (this.fase || 0) + (anda ? dt * this.vel * 6.5 : 0); this.te = (this.te || 0) + dt;
    const pose = /sit|wheelchair/.test(e) ? 'sentado' : e === 'crouch' || e === 'pick-up' ? 'agachado' : undefined;
    a.animar(this.fase, anda, pose);
    a.fig.position.y = pose === 'sentado' ? (this.silla ? ASIENTO : 0.46) - 0.56 * k : pose === 'agachado' ? -0.195 * k : 0;
    const H = a.cabeza; H.rotation.x = e === 'emote-yes' && this.te < 1.6 ? Math.sin(this.te * 11) * 0.22 : 0;
    if (e === 'emote-no' && this.te < 1.6) H.rotation.y = Math.sin(this.te * 11) * 0.35;
  }
  // chaleco de brigada (color) sobre el torso: banda reflejante simple que se ve desde lejos
  ponerChaleco(color = 0xF57C00) {
    if (this.av) {   // pegado al torso del avatar: lo sigue al caminar, agacharse o sentarse
      const THREE = this.THREE, t = this.av.torso, r = t.geometry.parameters.radius, z = (t.scale.z + 0.04) / t.scale.z;
      const v = new THREE.Mesh(new THREE.CapsuleGeometry(r + 0.016, 0.32, 6, 18), new THREE.MeshStandardMaterial({ color, roughness: .55 })); v.position.y = 0.01; v.scale.z = z; t.add(v);
      const b = new THREE.Mesh(new THREE.TorusGeometry(r + 0.02, 0.022, 6, 28), new THREE.MeshStandardMaterial({ color: 0xE0E0E0, emissive: 0x666666 }));
      b.rotation.x = Math.PI / 2; b.position.y = -0.07; b.scale.y = z; t.add(b); this.chaleco = v; return;
    }
    const THREE = this.THREE, s = (this.escala || 1.6) / 1.6, y = 0.62 * 1.62 * s / 1.62;
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * s, 0.22 * s, 0.34 * s, 16, 1, true), new THREE.MeshStandardMaterial({ color, roughness: .5, side: THREE.DoubleSide }));
    v.position.y = this.modelo ? y : 0.95; v.scale.z = 0.8; this.grupo.add(v);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.205 * s, 0.225 * s, 0.04 * s, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xE0E0E0, emissive: 0x666666, side: THREE.DoubleSide }));
    r.position.y = v.position.y - 0.06 * s; r.scale.z = 0.8; this.grupo.add(r); this.chaleco = v;
  }
  etiqueta(texto, fondo = '#154F90') {
    const THREE = this.THREE, cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const g = cv.getContext('2d');
    g.fillStyle = fondo; g.beginPath(); g.roundRect ? g.roundRect(0, 0, 512, 96, 30) : g.rect(0, 0, 512, 96); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 46px Calibri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, 256, 50);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); sp.scale.set(1.3, 0.24, 1); sp.position.y = 2.0; sp.renderOrder = 5;
    this.grupo.add(sp); this._etq = sp; return sp;
  }
}
