'use strict';
const assert = require('node:assert/strict');
const {existsSync, readFileSync} = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

const dir = path.resolve(__dirname, '..');
const read = (name, encoding = 'utf8') => readFileSync(path.join(dir, name), encoding);
const scope = 'https://preview.test/projetos/nexum/';
const absolute = name => new URL(name, scope).href;
const prefix = 'nexum-pwa:%2Fprojetos%2Fnexum%2F:';
const manifest = JSON.parse(read('manifest.webmanifest'));

function sandbox() {
  const handlers = new Map();
  const files = new Map();
  const network = [];
  let online = true;
  let unavailable = '';
  let claimed = false;
  const caches = {
    has: name => files.has(name),
    keys: () => [...files.keys()],
    delete: name => files.delete(name),
    open: async name => {
      if (!files.has(name)) files.set(name, new Set());
      const contents = files.get(name);
      return {
        addAll: async requests => {
          assert.ok(requests.every(req => req.cache === 'reload' && req.redirect === 'error'));
          if (!online || requests.some(req => req.url === absolute(unavailable))) throw Error('Network error');
          requests.forEach(req => contents.add(req.url));
        },
        keys: async () => [...contents].map(url => new Request(url))
      };
    },
    match: async (url, {cacheName}) => files.get(cacheName)?.has(url) ? new Response(url) : undefined
  };
  const self = {
    registration: {scope},
    clients: {claim: async () => {claimed = true;}},
    addEventListener: (type, cb) => handlers.set(type, cb)
  };
  runInNewContext(read('sw.js'), {
    self, caches, URL, Request, Response,
    fetch: async request => {
      network.push(request.url);
      if (!online) throw Error('No network');
      return new Response('rede');
    }
  });
  function lifetime(type, extras = {}) {
    let done;
    handlers.get(type)({...extras,waitUntil: promise => {done = promise;}});
    return done;
  }
  async function status(type = 'NEXUM_OFFLINE_STATUS') {
    let reply;
    await lifetime('message', {data:{type},ports:[{postMessage: value => {reply = value;}}]});
    return reply.ready;
  }
  function route(url, extras = {}) {
    let reply;
    const request = {url, method:'GET', mode:'same-origin',headers:new Headers(), ...extras};
    handlers.get('fetch')({request,respondWith: promise => {reply = promise;}});
    return reply;
  }
  return {files, network, lifetime, status, route, claimed:() => claimed,
    goOffline: () => {online = false;}, unavailable: value => {unavailable = value;}};
}

test('manifest targets the app scope; valid regular, maskable and Apple icons', () => {
  // The default manifest id follows start_url, which stays stable within each deployment scope.
  assert.equal(Object.hasOwn(manifest,'id'),false);
  assert.equal(new URL(manifest.scope, absolute('manifest.webmanifest')).href, scope);
  assert.equal(new URL(manifest.start_url, absolute('manifest.webmanifest')).href, scope);
  assert.equal(manifest.display, 'standalone');
  const expected = new Map([['any:192x192',true],['any:512x512',true],['maskable:512x512',true]]);
  for (const icon of manifest.icons) {
    assert.equal(icon.type,'image/png');
    assert.ok(expected.delete(`${icon.purpose}:${icon.sizes}`));
    const png = read(icon.src, null);
    assert.equal(png.readUInt32BE(0), 0x89504E47);
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`,icon.sizes);
  }
  assert.equal(expected.size,0);
  const apple = read('assets/apple-touch-icon.png',null);
  assert.equal(apple.readUInt32BE(0),0x89504E47);
  assert.equal(apple.readUInt32BE(16),180);
  assert.equal(apple.readUInt32BE(20),180);
  for (const entry of ['index.html','academia.html']) {
    assert.match(read(entry),/rel="manifest" href="manifest\.webmanifest"/);
    assert.match(read(entry),/rel="apple-touch-icon" href="assets\/apple-touch-icon\.png"/);
    assert.match(read(entry),/src="pwa\.js"/);
    assert.doesNotMatch(read(entry),/fonts\.googleapis\.com|fonts\.gstatic\.com/);
  }
});

test('precache contains core routes and local dependencies and waits for the complete pack', async () => {
  const sw = sandbox();
  await sw.lifetime('install');
  const [version] = sw.files.keys();
  assert.ok(version.startsWith(prefix));
  const cached = sw.files.get(version);
  for (const url of cached) assert.ok(existsSync(path.join(dir, url.slice(scope.length))), url);
  const pages = ['index.html','academia.html','offline.html','laboratorios/painel/index.html','laboratorios/api-local/index.html'];
  function inCache(name) {assert.ok(cached.has(absolute(name)), `missing ${name}`);}
  for (const page of pages) {
    inCache(page);
    const here = absolute(page);
    for (const [, value] of read(page).matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const target = new URL(value, here);
      if (target.href.startsWith(scope)) inCache(target.pathname.slice(new URL(scope).pathname.length));
    }
  }
  for (const name of ['styles.css','pwa.css','academia.css']) {
    for (const [, value] of read(name).matchAll(/\burl\(\s*['"]?([^'"\s)]+)['"]?\s*\)/g)) inCache(value);
  }
  for (const {src} of manifest.icons) inCache(src);
  assert.doesNotMatch(read('index.html'), /portal-canvas|hero-art|scene\.js|three\.min\.js/);
  assert.ok(!cached.has(absolute('scene.js')) && !cached.has(absolute('vendor/three.min.js')));
  assert.equal(await sw.status(), true);
  cached.delete(absolute('curriculo/senior.js'));
  assert.equal(await sw.status(), false);
  assert.equal(await sw.status('NEXUM_OFFLINE_REPAIR'), true);
  sw.files.set(prefix+'old',new Set());
  sw.files.set('nexum-pwa:%2Foutro%2F:old',new Set());
  await sw.lifetime('activate');
  assert.ok(sw.claimed());
  assert.ok(!sw.files.has(prefix+'old'));
  assert.ok(sw.files.has('nexum-pwa:%2Foutro%2F:old'));
});

test('an incomplete curriculum or dossier pack cannot produce a ready first install', async () => {
  for (const path of ['curriculo/senior.js', 'curriculo/dossies.js', 'curriculo/experimentos.js']) {
    const sw = sandbox();
    sw.unavailable(path);
    await assert.rejects(sw.lifetime('install'), /Network error/);
    assert.equal(await sw.status(), false);
  }
});

test('offline routes resolve aliases and leave unrelated traffic alone', async () => {
  const sw = sandbox();
  await sw.lifetime('install');
  const nav = {mode:'navigate'};
  assert.equal(await (await sw.route(absolute('desconhecido'),nav)).text(), 'rede');
  sw.goOffline();
  assert.equal(await (await sw.route(absolute(''), nav)).text(), absolute('index.html'));
  assert.equal(await (await sw.route(absolute('academia.html?teste=1'), nav)).text(),absolute('academia.html'));
  for (const path of ['curriculo/dossies.js', 'curriculo/experimentos.js']) {
    assert.equal(await (await sw.route(absolute(path))).text(),absolute(path));
  }
  assert.equal(await (await sw.route(absolute('laboratorios/painel/'), nav)).text(), absolute('laboratorios/painel/index.html'));
  const fallback = await sw.route(absolute('desconhecido/mais'), nav);
  assert.equal(fallback.status,302);
  assert.equal(fallback.headers.get('location'),absolute('offline.html'));
  assert.equal(sw.route('https://example.test/1',nav),undefined);
  assert.equal(sw.route('https://preview.test/projetos/nexum-sandbox/',nav),undefined);
  assert.equal(sw.route(absolute('api/tarefas')),undefined);
  assert.equal(sw.route(absolute('index.html'),{method:'POST'}),undefined);
  assert.equal(sw.route(absolute('assets/icon-192.png'),{headers:new Headers({Range:'bytes=0-3'})}),undefined);
});
