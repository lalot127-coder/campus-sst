// Gráficos más realistas para el campus y todos los sub-mundos (07/10/2026). Script clásico.
//   Realismo.aplicar(THREE, renderer, scene, { sol, hemi, radio, cielo, sombras })
// · Tono "cinematográfico" (ACES) y color sRGB correcto.
// · Mapa de entorno (reflejos suaves en metales, vidrio y pisos) generado en el propio navegador (RoomEnvironment de
//   Three.js, sin descargar imágenes).
// · Sombras suaves del sol (en computadora y visor/celular de gama media se ajusta la resolución).
// · Cielo con degradado (exteriores).
// Calidad automática: 'alta' en computadora, 'media' en celular/visor. Forzar: localStorage campus_calidad = alta|media|baja
// o agregar ?calidad=baja a la dirección (para equipos lentos).
(function () {
  const ua = navigator.userAgent || '';
  const movil = /Android|iPhone|iPad|iPod|Mobile/i.test(ua), visor = /OculusBrowser|Quest|Pico/i.test(ua);
  let calidad = movil || visor ? 'media' : 'alta';
  try { const q = new URLSearchParams(location.search).get('calidad') || localStorage.getItem('campus_calidad'); if (['alta', 'media', 'baja'].includes(q)) calidad = q; } catch (e) { }

  function cielo(THREE, arriba = '#4F8FC9', horizonte = '#D6EAF4', suelo = '#E7ECEF') {
    const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d');
    const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, arriba); d.addColorStop(0.48, horizonte); d.addColorStop(0.52, horizonte); d.addColorStop(1, suelo);
    g.fillStyle = d; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; return t;
  }
  // (24/11/2026) El mapa de entorno iluminaba con fuerza 1 por todos lados: las sombras del sol casi no se veían y
  // todo quedaba plano («gráficos pobres»). Bajarlo a 0.5 deja los reflejos pero devuelve el claroscuro. Se hace
  // aquí porque esta pasada ya recorre la escena cada 4 s y así alcanza también a lo que nace después.
  const ENV = 0.5;
  function sombras(scene) {
    scene.traverse(m => { if (!m.isMesh || m.userData.sinSombra) return; const mt = Array.isArray(m.material) ? m.material[0] : m.material;
      if (!mt) return;
      if (mt.isMeshStandardMaterial && mt.envMapIntensity > ENV) mt.envMapIntensity = ENV;
      if (mt.transparent || mt.type === 'MeshBasicMaterial' || mt.type === 'SpriteMaterial') return;
      m.castShadow = true; m.receiveShadow = true; });
  }
  // Nitidez (16/11/2026): los letreros, pizarrones y pisos que se dibujan con lienzo (canvas) nacen con anisotropía 1 y
  // de canto —que es justo como se ve el piso al caminar— quedan lavados. Subirla es el cambio más barato que mejora
  // TODOS los mundos a la vez. Solo sube, nunca baja, así que no pelea con quien ya la puso más alta, y con la
  // comparación '<' cada textura se vuelve a subir a la tarjeta una sola vez.
  const MAPAS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap'];
  function nitidez(THREE, renderer, scene) {
    const n = Math.min(calidad === 'alta' ? 8 : 4, renderer.capabilities.getMaxAnisotropy());
    THREE.Texture.DEFAULT_ANISOTROPY = n;   // las que se creen a partir de aquí (modelos .glb, lienzos) ya nacen nítidas
    scene.traverse(o => {
      if (!o.isMesh) return;   // los sprites (fuego, humo) miran siempre de frente: no ganan nada y se volverían a subir
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
        if (!m) return;
        MAPAS.forEach(k => {
          const t = m[k];
          // needsUpdate con la imagen a medio bajar hace que Three.js suba una textura vacía y avise por consola:
          // esas se quedan para la pasada de 1.5 s / 4 s, cuando ya tienen imagen.
          if (t && t.anisotropy < n && t.image && t.image.complete !== false) { t.anisotropy = n; t.needsUpdate = true; }
        });
      });
    });
  }
  // ---- Mapa de entorno: de dónde viene la luz ambiental y lo que se refleja en metales, vidrio y pisos.
  //
  // Antes se usaba RoomEnvironment, que es una caja gris que three.js arma sola: da luz plana y reflejos
  // grises, y por eso todo se veía apagado y "de maqueta" aunque los materiales fueran correctos.
  // Ahora se carga un entorno real (fotografía de 360°, equirectangular) según el tipo de lugar:
  // la luz llega con dirección y color, y los reflejos tienen algo que reflejar.
  //
  // Los archivos están en assets/hdri/ (CC0, del paquete @pmndrs/assets, que a su vez los toma de Poly
  // Haven; venían en EXR y se pasaron a JPEG de 1024x512). Pesan entre 51 y 88 KB, uno por mundo.
  //
  // Se cargan con TextureLoader y NO con EXRLoader a propósito: un import() dinámico desde este archivo
  // se queda colgado para siempre —sin petición de red y sin error— porque realismo.js se inyecta como
  // script clásico. Ese mismo import() era el que había aquí para RoomEnvironment, así que el campus
  // nunca llegó a tener mapa de entorno Y además todo lo que venía después del await (la nitidez de
  // texturas y el balance de luz del sol contra la luz ambiental) jamás se ejecutó.
  //   industrial -> warehouse  (mina, aserradero, almacén, LOTO, maquinaria, espacios confinados)
  //   interior   -> lobby      (hospital, clínica, oficinas, aulas, recepción)
  //   exterior   -> city       (construcción, alturas, andamios, patio)
  //   neutro     -> studio     (armador de avatar, vitrinas, cualquier cosa sin lugar propio)
  // Si falla la carga se vuelve a RoomEnvironment, para que un mundo nunca se quede sin luz ambiental.
  const HDRI = { industrial: 'warehouse', interior: 'lobby', exterior: 'city', neutro: 'studio' };

  // Qué entorno le toca a cada zona del campus. Se deduce de la carpeta del mundo para no tener que editar
  // los 54 archivos: casi ninguno llama a Realismo directo, todos pasan por motor.js. Un mundo que quiera
  // otro lo pide con { ambiente: 'exterior' } y eso manda sobre esto.
  const ZONA = {
    hospital: 'interior', laboral: 'interior', empresa: 'interior', biblioteca: 'interior',
    cafeteria: 'interior', informacion: 'interior', modulos: 'interior',
    industria: 'industrial', loto: 'industrial', riesgo: 'industrial', simulacion: 'industrial',
    proteccion: 'industrial', construccion: 'exterior', practicas: 'exterior',
  };
  function ambientePorRuta() {
    const m = /\/mundos\/([^/]+)\//.exec(location.pathname);
    return (m && ZONA[m[1]]) || 'interior';
  }

  let pmCache = null;
  async function entorno(THREE, renderer, scene, tipo) {
    const archivo = HDRI[tipo || ambientePorRuta()] || HDRI.interior;
    const pm = pmCache || (pmCache = new THREE.PMREMGenerator(renderer));
    pm.compileEquirectangularShader();
    try {
      const tex = await new Promise((ok, no) =>
        new THREE.TextureLoader().load(`${BASE_REAL}assets/hdri/${archivo}.jpg`, ok, undefined, no));
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      scene.environment = pm.fromEquirectangular(tex).texture;
      tex.dispose();
    } catch (e) {
      console.warn(`[realismo] No cargó el entorno "${archivo}.jpg"; la escena queda sin reflejos.`, e);
    }
  }

  async function aplicar(THREE, renderer, scene, o = {}) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = o.exposicion ?? 1.08;
    if (o.cielo) scene.background = cielo(THREE);
    if (calidad === 'baja') return;
    // (20/10/2026) en el visor (Meta Quest) sin sombras salvo calidad 'alta' forzada: cada cuadro se dibuja dos veces (un ojo
    // cada vez) y las sombras suaves bajaban los cuadros por segundo → imagen a saltos y congelamientos.
    const conSombras = !!(o.sol && o.sombras !== false && !(o.soloAlta && calidad !== 'alta') && !(visor && calidad !== 'alta'));
    if (conSombras) {
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      const s = o.sol, t = calidad === 'alta' ? 2048 : 1024, r = o.radio || 9;
      s.castShadow = true; s.shadow.mapSize.set(t, t); Object.assign(s.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: r * 6 });
      s.shadow.camera.updateProjectionMatrix(); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.03; s.shadow.radius = 3;
      if (!s.target.parent) scene.add(s.target);
      sombras(scene); setTimeout(() => sombras(scene), 1500); setInterval(() => sombras(scene), 4000);   // objetos que aparecen después
    }
    try {
      await entorno(THREE, renderer, scene, o.ambiente);
      // Donde hay sombras, el sol tiene que MANDAR: con la luz de cielo y el entorno a tope todo se veía igual de
      // iluminado por los cuatro costados y las sombras no aparecían. Sin sombras (visor, calidad media) se deja como
      // estaba: bajar la luz ambiental ahí solo oscurecería la escena.
      if (o.hemi) o.hemi.intensity *= conSombras ? 0.38 : 0.65;   // el entorno ya aporta luz ambiental
      if (conSombras) o.sol.intensity *= 1.5;
    } catch (e) {
      // Antes este catch estaba vacío y se tragaba todo en silencio: cuando faltó una dependencia del
      // cargador de entornos, los mundos siguieron corriendo sin mapa de entorno y nadie se enteró.
      console.warn('[realismo] No se pudo preparar el mapa de entorno; la escena queda sin reflejos.', e);
    }
    nitidez(THREE, renderer, scene); [1500, 4000].forEach(ms => setTimeout(() => nitidez(THREE, renderer, scene), ms));
  }
  // ---- texturas PBR (ambientCG, CC0; ver assets/INVENTARIO_ASSETS.csv): pisos y muros grandes de color liso pasan a tener
  // material real (color + relieve + rugosidad). Conserva el color original como tinte. base = ruta a la raíz del simulador.
  const BASE_REAL = document.currentScript ? new URL('../', document.currentScript.src).href : '';
  const COPIA = /\/simulador\/$/.test(BASE_REAL);
  const cacheTex = {}, copiasPendientes = new Map();   // textura que se está bajando → sus copias (ver rep() abajo)
  function cargar(THREE, nombre, tipo) {
    const k = nombre + tipo; if (!cacheTex[k]) { const t = new THREE.TextureLoader().load(`${BASE_REAL}assets/texturas/pbr/${nombre}_${tipo}.webp`,
        () => { (copiasPendientes.get(t) || []).forEach(c => { c.needsUpdate = true; }); copiasPendientes.delete(t); });
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (tipo === 'color') t.colorSpace = THREE.SRGBColorSpace; cacheTex[k] = t; }
    return cacheTex[k];
  }
  // Las únicas texturas PBR que existen en assets/texturas/pbr/. Pedir otra NO daba error: el servidor devuelve la
  // página de inicio con código 200 y Three.js se queda con un mapa SIN IMAGEN, o sea un piso muerto. Pasó el
  // 17/11/2026 con 'placa_metal' y 'concreto'. Ojo: los `piso:` de modulos.js y zonas.js son de OTRO sistema
  // (motor/interior.js) y usan otros nombres; esta lista es solo la de aquí.
  const PBR = ['alfombra', 'asfalto', 'azulejo', 'concreto_pulido', 'madera', 'pasto', 'yeso'];
  function material(THREE, mat, nombre, rx, ry, conColor = true) {
    if (COPIA) return mat;   // copias parciales del simulador en otros repositorios: no traen las texturas
    if (!PBR.includes(nombre)) { console.warn(`Realismo: no existe la textura "${nombre}". Hay: ${PBR.join(', ')}`); return mat; }
    if (calidad === 'baja' || !mat || !mat.isMeshStandardMaterial || mat.map || mat.userData.pbr) return mat;
    const m = mat.clone(); m.userData.pbr = nombre;
    // Una copia marcada con needsUpdate ANTES de que llegue la imagen hace que Three.js avise «Texture marked for
    // update but no image data found» en cada cuadro hasta la descarga (medido 16/11 y 19/12/2026: pasaba en casi
    // todas las puertas). La copia comparte la imagen con la original, pero su `version` solo la sube quien la marca:
    // si la imagen aún no llega, se marca cuando llegue (copiasPendientes), no antes.
    const rep = t => { const c = t.clone(); c.repeat.set(rx, ry);
      if (t.image) c.needsUpdate = true; else { if (!copiasPendientes.has(t)) copiasPendientes.set(t, []); copiasPendientes.get(t).push(c); }
      return c; };
    if (conColor) { m.map = rep(cargar(THREE, nombre, 'color')); m.color.lerp(new THREE.Color(0xffffff), 0.55); }
    m.normalMap = rep(cargar(THREE, nombre, 'normal')); m.normalScale = new THREE.Vector2(0.8, 0.8);
    // pasto y tierra: totalmente mates (con mapa de rugosidad y reflejos del entorno se veían brillosos desde arriba)
    if (/pasto|tierra/.test(nombre)) { m.roughness = 1; m.metalness = 0; m.envMapIntensity = 0.25; m.normalScale = new THREE.Vector2(0.6, 0.6); }
    else { m.roughnessMap = rep(cargar(THREE, nombre, 'rugosidad')); m.roughness = 1; m.metalness = Math.min(m.metalness, 0.05); }
    m.needsUpdate = true; return m;
  }
  // texturizar(THREE, scene, {piso: 'azulejo'|'concreto_pulido'|'madera'|'alfombra'|'pasto'|'asfalto', muro: 'yeso'})
  // las copias parciales del simulador (otros repositorios) pueden no traer las texturas: se comprueba antes de usarlas
  let hayTex = null;
  const probar = () => hayTex || (hayTex = COPIA ? Promise.resolve(false) : fetch(`${BASE_REAL}assets/texturas/pbr/yeso_normal.webp`, { method: 'HEAD' }).then(r => r.ok).catch(() => false));
  function texturizar(THREE, scene, o = {}) { if (calidad !== 'baja') probar().then(ok => { if (ok) texturizarYa(THREE, scene, o); }); }
  function texturizarYa(THREE, scene, o) {
    let n = 0; const s = new THREE.Vector3();
    scene.updateMatrixWorld(true);
    scene.traverse(m => {
      if (!m.isMesh || !m.geometry || m.userData.sinTextura || Array.isArray(m.material)) return;
      const g = m.geometry, p = g.parameters || {};
      if (g.type === 'PlaneGeometry' && o.piso && Math.abs(Math.abs(m.rotation.x) - Math.PI / 2) < 0.01) {
        m.getWorldScale(s); const w = p.width * s.x, h = p.height * s.y;
        if (w * h >= 6) { m.material = material(THREE, m.material, o.piso, w / 2, h / 2); n++; }
      } else if (g.type === 'BoxGeometry' && o.muro) {
        m.getWorldScale(s); const d = [p.width * s.x, p.height * s.y, p.depth * s.z];
        const delgado = Math.min(d[0], d[2]), largo = Math.max(d[0], d[2]);
        if (delgado < 0.3 && largo >= 2.5 && d[1] >= 2.2) { m.material = material(THREE, m.material, o.muro, largo / 2.5, d[1] / 2.5, false); n++; }
      }
    });
    return n;
  }
  window.Realismo = { aplicar, sombras, nitidez, cielo, texturizar, material, calidad: () => calidad };
})();
