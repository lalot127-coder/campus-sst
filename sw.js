// Service worker del Campus (18/10/2026): guarda en el dispositivo lo que ya se abrió para que el campus arranque aunque
// la señal sea débil (Meta Quest, celular, APK). Solo se registra en https (Cloudflare / GitHub Pages), nunca en la red local.
// - Páginas, scripts y acceso/control.json: primero internet (máx. 5 s) y, si no hay, la copia guardada → siempre lo más nuevo.
// - Modelos 3D, texturas, imágenes y three.js local: primero la copia guardada (se actualiza en segundo plano).
const VERSION = 'campus-2026-12-30a';   // 30/12/2026: biblioteca y riesgo_normativa con la LGPEJA (DOF 30/12/2026), que abroga la LGEEPA
// const VERSION = 'campus-2026-12-25a';   // 25/12/2026: foto 360° del taller (assets/fotos360/) para el piloto «EPP en planta real»
// const VERSION = 'campus-2026-12-22a';   // 22/12/2026: el código QR se dibuja sin internet (motor/vendor/qrcode.min.js)
// const VERSION = 'campus-2026-12-20a';   // 20/12/2026: sin tótem en los salones, se camina tocando el piso en 1ª persona y plaza despejada al iniciar
// const VERSION = 'campus-2026-12-19g';   // 19/12/2026 (7): Industria dividida en siete salas por tema
// const VERSION = 'campus-2026-12-19f';   // 19/12/2026 (6): edificios con salón cuadrado (puertas en tres caras) y personas del campus en Hidrocarburos
// const VERSION = 'campus-2026-12-19e';   // 19/12/2026 (5): una sola figura de persona en toda la plataforma (laborales, evacuación, extintores, análisis, camilleros, EPP)
// const VERSION = 'campus-2026-12-19d';   // 19/12/2026 (4): la compañera de RCP y DEA vuelve a ser la figura del campus, como la víctima
// const VERSION = 'campus-2026-12-19c';   // 19/12/2026 (3): el trabajador con arnés (alturas y LOTO, celdas del visor incluidas) también es la figura detallada del campus
// const VERSION = 'campus-2026-12-19b';   // 19/12/2026 (2): personas detalladas (avatar del campus) en 18 mundos, RCP con víctima acostada nueva, sonido y caída de alturas sin requestAnimationFrame, pasto en el exterior de los edificios y botón 🔊 sin taparse en el celular
// const VERSION = 'campus-2026-12-19a';   // 19/12/2026: celda de primeros auxilios rehecha (oficina, persona, gabinete y DEA nuevos; el DEA y los parches se colocan solos al llevarlos; con algo en la mano el gatillo vuelve al rayo), panel del visor más chico y que sigue a la persona, botón de sonido encima del panel en celular
const BASICO = ['./', './index.html', './manifest.webmanifest', './recursos/logo_cers.png', './recursos/icono_192.png',
  './motor/vendor/three/build/three.module.js', './motor/vendor/three/examples/jsm/controls/OrbitControls.js',
  './motor/vendor/three/examples/jsm/loaders/FontLoader.js', './motor/vendor/three/examples/jsm/geometries/TextGeometry.js',
  './motor/vendor/three/examples/jsm/loaders/GLTFLoader.js', './motor/vendor/three/examples/jsm/utils/BufferGeometryUtils.js',
  './motor/vendor/qrcode.min.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(VERSION).then(c => Promise.all(BASICO.map(u => c.add(u).catch(() => { }))))); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
  await self.clients.claim(); })()));
const PESADO = /\.(glb|gltf|bin|png|jpe?g|webp|ktx2|hdr|mp3|ogg|wav|woff2?|typeface\.json)$|\/vendor\//i;
async function primeroRed(req) {
  const c = await caches.open(VERSION), u = new URL(req.url), clave = u.pathname.endsWith('/control.json') ? u.origin + u.pathname : req;   // control.json lleva ?t= cada minuto
  try { const r = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error('lento')), 5000))]);
    if (r && r.ok && r.type === 'basic') c.put(clave, r.clone()); return r; }
  catch (e) { const g = await c.match(clave, { ignoreSearch: req.mode === 'navigate' || clave !== req }); if (g) return g; throw e; } }
async function primeroCopia(req) {
  const c = await caches.open(VERSION), g = await c.match(req);
  const red = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
  return g || (await red) || Response.error(); }
self.addEventListener('fetch', e => { const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;   // multijugador y otros sitios: directo
  e.respondWith(PESADO.test(u.pathname) ? primeroCopia(req) : primeroRed(req)); });
