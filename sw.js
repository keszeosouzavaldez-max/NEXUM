/* NEXUM offline: explicit, versioned app shell. No accounts or API responses are cached. */
'use strict';

// Bump this whenever a file in PRECACHE changes, so a previous release stays intact until the new one is complete.
const RELEASE = '2026-12-01.4';
const SCOPE = new URL(self.registration.scope);
const PREFIX = `nexum-pwa:${encodeURIComponent(SCOPE.pathname)}:`;
const CACHE = PREFIX + RELEASE;
const PRECACHE = [
  'index.html', 'academia.html', 'offline.html', 'manifest.webmanifest',
  'styles.css', 'academia.css', 'pwa.css', 'app.js', 'academia.js', 'motion.js', 'pwa.js',
  'curriculo/iniciante.js', 'curriculo/junior.js', 'curriculo/pleno.js', 'curriculo/senior.js',
  'curriculo/dossies.js', 'curriculo/experimentos.js', 'curriculo/catalogo.js', 'curriculo/glossario.js',
  'assets/nexum-symbol.svg', 'assets/nexum-logo.svg', 'assets/icon-192.png', 'assets/icon-512.png',
  'assets/icon-maskable.png', 'assets/apple-touch-icon.png',
  'vendor/fonts/dm-sans-latin.woff2', 'vendor/fonts/space-grotesk-latin.woff2',
  'laboratorios/painel/index.html', 'laboratorios/painel/painel.css', 'laboratorios/painel/painel.js',
  'laboratorios/api-local/index.html', 'laboratorios/api-local/server.cjs'
];
const urlFor = path => new URL(path, SCOPE).href;
const ASSETS = new Set(PRECACHE);
const NAVIGATIONS = new Map([
  ['', 'index.html'],
  ['laboratorios/painel/', 'laboratorios/painel/index.html'],
  ['laboratorios/api-local/', 'laboratorios/api-local/index.html']
]);

async function download() {
  // addAll is all-or-nothing; refuse redirects (for example, to a sign-in page).
  const cache = await caches.open(CACHE);
  await cache.addAll(PRECACHE.map(path => new Request(urlFor(path), {cache:'reload', redirect:'error'})));
}

self.addEventListener('install', event => event.waitUntil(download()));

self.addEventListener('activate', event => {
  // A new release waits for all tabs of the previous one to close. Don't replace files mid-lesson.
  event.waitUntil((async () => {
    const versions = await caches.keys();
    await Promise.all(versions.filter(name => name.startsWith(PREFIX) && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function complete() {
  if (!(await caches.has(CACHE))) return false;
  const saved = new Set((await (await caches.open(CACHE)).keys()).map(request => request.url));
  return PRECACHE.every(path => saved.has(urlFor(path)));
}

self.addEventListener('message', event => {
  const type = event.data?.type;
  const port = event.ports[0];
  if (!port || (type !== 'NEXUM_OFFLINE_STATUS' && type !== 'NEXUM_OFFLINE_REPAIR')) return;
  event.waitUntil((async () => {
    let ready = false;
    try {
      if (type === 'NEXUM_OFFLINE_REPAIR') await download();
      ready = await complete();
    } catch { /* The page offers a retry; keep any previous complete cache. */ }
    port.postMessage({ready});
  })());
});

async function serve(request, path, navigation) {
  if (path) {
    const cached = await caches.match(urlFor(path), {cacheName:CACHE});
    if (cached) return cached;
  }
  try {
    return await fetch(request);
  } catch {
    if (!navigation) return Response.error();
    const fallback = urlFor('offline.html');
    if (path !== 'offline.html' && await caches.match(fallback, {cacheName:CACHE})) return Response.redirect(fallback, 302);
    return new Response('Sem conexão. Abra o NEXUM com conexão uma vez para salvar o conteúdo neste navegador.', {
      status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}
    });
  }
}

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  const relative = url.pathname.slice(SCOPE.pathname.length);
  const navigation = request.mode === 'navigate';
  const path = ASSETS.has(relative) ? relative : navigation ? NAVIGATIONS.get(relative) : undefined;
  if (path || navigation) event.respondWith(serve(request, path, navigation));
});
