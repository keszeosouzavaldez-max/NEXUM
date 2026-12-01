'use strict';

// Package only the public site; Cloudflare Pages needs its final HTTPS URL and clean HTML routes.
const { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } = require('node:fs');
const { dirname, isAbsolute, join, relative, resolve, sep } = require('node:path');

const root = resolve(__dirname, '..');
const [folder, mode, publicUrl, ...rest] = process.argv.slice(2);
if (!folder || rest.length || (mode && (mode !== '--cloudflare-pages' || !publicUrl))) {
  throw Error('Uso: node scripts/prepare-publish.cjs <pasta de saída> [--cloudflare-pages https://site.pages.dev/]');
}
const pages = mode ? new URL(publicUrl) : null;
if (pages && (pages.protocol !== 'https:' || pages.pathname !== '/' || pages.search || pages.hash || pages.username || pages.password)) {
  throw Error('Use a raiz HTTPS do site, sem credenciais, query ou âncora.');
}
const output = resolve(folder);
const fromRoot = relative(root, output);
if (!isAbsolute(fromRoot) && fromRoot !== '..' && !fromRoot.startsWith('..' + sep)) {
  throw Error('Escolha uma pasta de saída fora do repositório.');
}

const publicFiles = [
  'index.html', 'academia.html', 'offline.html', 'manifest.webmanifest', 'sw.js',
  'styles.css', 'academia.css', 'pwa.css', 'app.js', 'academia.js', 'motion.js', 'pwa.js',
  'curriculo/iniciante.js', 'curriculo/junior.js', 'curriculo/pleno.js', 'curriculo/senior.js',
  'curriculo/dossies.js', 'curriculo/experimentos.js', 'curriculo/catalogo.js', 'curriculo/glossario.js',
  'assets/nexum-symbol.svg', 'assets/nexum-logo.svg', 'assets/icon-192.png', 'assets/icon-512.png',
  'assets/icon-maskable.png', 'assets/apple-touch-icon.png', 'assets/nexum-share.jpg',
  'vendor/fonts/DM-Sans-OFL.txt', 'vendor/fonts/Space-Grotesk-OFL.txt',
  'laboratorios/painel/index.html', 'laboratorios/painel/painel.css', 'laboratorios/painel/painel.js',
  'laboratorios/api-local/index.html'
];
const fonts = ['vendor/fonts/dm-sans-latin.woff2', 'vendor/fonts/space-grotesk-latin.woff2'];
const examples = new Map([
  ['laboratorios/api-local/server.txt', 'laboratorios/api-local/server.cjs'],
  ['laboratorios/api-local/index-codigo.txt', 'laboratorios/api-local/index.html'],
  ['laboratorios/painel/index-codigo.txt', 'laboratorios/painel/index.html'],
  ['laboratorios/painel/painel-css.txt', 'laboratorios/painel/painel.css'],
  ['laboratorios/painel/painel-js.txt', 'laboratorios/painel/painel.js']
]);
const textLink = (path, label) => `<a href="${path}" target="_blank" rel="noopener">${label} ↗</a>`;
const read = (name, encoding) => readFileSync(join(root, name), encoding);
const replaceOne = (text, token, value) => {
  if (text.split(token).length !== 2) throw Error(`Token esperado uma vez: ${token}`);
  return text.replace(token, () => value);
};

const bundle = new Map(publicFiles.map(name => [name, read(name)]));
let css = read('pwa.css', 'utf8');
let serviceWorker = read('sw.js', 'utf8');
for (const name of fonts) {
  css = replaceOne(css, `url('${name}')`, `url('data:font/woff2;base64,${read(name).toString('base64')}')`);
  serviceWorker = replaceOne(serviceWorker, `'${name}',`, '');
}
serviceWorker = replaceOne(serviceWorker.replace(/^[ \t]+\r?\n/gm, ''), "'laboratorios/api-local/server.cjs'",
  [...examples.keys()].map(name => `'${name}'`).join(',\n  '));
bundle.set('pwa.css', css);
bundle.set('sw.js', serviceWorker);
const apiPage = 'laboratorios/api-local/index.html';
bundle.set(apiPage, replaceOne(read(apiPage, 'utf8'),
  'Com Node.js instalado, baixe <a href="server.cjs" download>server.cjs ↓</a> e <a href="index.html" download="index.html">index.html ↓</a> para a mesma pasta.',
  `Com Node.js instalado, abra os códigos de ${textLink('server.txt', 'server.cjs')} e ${textLink('index-codigo.txt', 'index.html')}. Copie e salve cada um com o nome indicado, na mesma pasta.`));
const panelPage = 'laboratorios/painel/index.html';
let panel = replaceOne(read(panelPage, 'utf8'), 'Baixe estes três arquivos na mesma pasta e abra <code>index.html</code>.',
  'Abra cada código, copie o conteúdo e salve com o nome indicado na mesma pasta. Depois, abra <code>index.html</code>.');
for (const [tag, name, label] of [
  ['<a href="index.html" download="index.html">HTML ↓</a>', 'index-codigo.txt', 'index.html'],
  ['<a href="painel.css" download>CSS ↓</a>', 'painel-css.txt', 'painel.css'],
  ['<a href="painel.js" download>JS ↓</a>', 'painel-js.txt', 'painel.js']
]) panel = replaceOne(panel, tag, textLink(name, label));
bundle.set(panelPage, panel);
for (const [dest, name] of examples) bundle.set(dest, read(name));

const cacheList = /const PRECACHE = \[([\s\S]*?)\];/;
const publishedRoutes = new Map();
if (pages) {
  // Pages redirects *.html to extensionless paths. Cache the final URLs, not redirects.
  for (const [file, route] of [
    ['index.html', './'], ['academia.html', 'academia'], ['offline.html', 'offline'],
    [panelPage, 'laboratorios/painel/'], [apiPage, 'laboratorios/api-local/']
  ]) publishedRoutes.set(file, route);
  const previousRoutes = serviceWorker.match(/const NAVIGATIONS = new Map\(\[[\s\S]*?\]\);/)?.[0];
  if (!previousRoutes || !cacheList.test(serviceWorker)) throw Error('Rotas do modo offline não encontradas');
  const aliases = [['', './'], ...publishedRoutes];
  serviceWorker = serviceWorker.replace(cacheList, block => block.replace(/'([^']+)'/g, (tag, name) =>
    publishedRoutes.has(name) ? `'${publishedRoutes.get(name)}'` : tag));
  serviceWorker = replaceOne(serviceWorker, previousRoutes, `const NAVIGATIONS = new Map(${JSON.stringify(aliases)});`);
  serviceWorker = replaceOne(serviceWorker, "urlFor('offline.html')", "urlFor('offline')");
  serviceWorker = replaceOne(serviceWorker, "path !== 'offline.html'", "path !== 'offline'");
  bundle.set('sw.js', serviceWorker);

  for (const page of ['index.html', 'academia.html']) {
    const pageUrl = new URL(publishedRoutes.get(page), pages).href;
    const coverUrl = new URL('assets/nexum-share.jpg', pages).href;
    let html = read(page, 'utf8');
    for (const [attribute, value] of [
      ['rel="canonical" href', pageUrl], ['property="og:url" content', pageUrl],
      ['property="og:image" content', coverUrl]
    ]) {
      const tag = html.match(new RegExp(`${attribute}="[^"]+"`))?.[0];
      if (!tag) throw Error(`Metadado ausente em ${page}: ${attribute}`);
      html = replaceOne(html, tag, `${attribute}="${value}"`);
    }
    bundle.set(page, html);
  }
  // Disable Pages' fallback to index.html for missing assets, so a missing file cannot prime a bad cache.
  bundle.set('404.html', '<!doctype html>\n<html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Página não encontrada — NEXUM</title><main><h1>Página não encontrada</h1><p><a href="/">Voltar ao NEXUM</a></p></main></html>\n');
}

const cacheDeclaration = serviceWorker.match(cacheList)?.[1];
if (!cacheDeclaration) throw Error('Lista PRECACHE não encontrada');
const physicalPaths = new Map([...publishedRoutes].map(([file, route]) => [route, file]));
for (const [, name] of cacheDeclaration.matchAll(/'([^']+)'/g)) {
  if (!bundle.has(physicalPaths.get(name) ?? name)) throw Error(`Arquivo do cache offline não incluído: ${name}`);
}
function checkOutput(dir, prefix = '') {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, {withFileTypes:true})) {
    const name = prefix + entry.name;
    // G4 OS stores these local deployment records beside, not inside, the public bundle.
    if (!prefix && entry.isFile() && (name === 'site.json' || name === 'deployments.json')) continue;
    if (entry.isDirectory()) checkOutput(join(dir, entry.name), name + '/');
    else if (!entry.isFile() || !bundle.has(name)) throw Error(`Arquivo inesperado na saída: ${name}. Use uma pasta dedicada.`);
  }
}
checkOutput(output);
for (const [name, contents] of bundle) {
  const target = join(output, name);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, contents);
}
console.log(`${bundle.size} arquivos estáticos em ${output}`);
