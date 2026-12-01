/* Installation UI and offline readiness for the NEXUM app shell. */
(() => {
  'use strict';
  const base = new URL('./', document.currentScript.src);
  const script = new URL('sw.js', base).href;
  const status = document.querySelector('[data-offline-status]');
  const install = document.querySelector('[data-install-app]');
  const retry = document.querySelector('[data-offline-retry]');
  const guide = document.querySelector('[data-install-guide]');
  const update = document.querySelector('[data-offline-update]');
  const standalone = matchMedia('(display-mode: standalone)');
  let installed = standalone.matches || navigator.standalone === true;
  let deferredPrompt;
  let ready = false;
  let attempt = 0;

  function reflectInstall() {
    if (install) install.hidden = !deferredPrompt || !ready || installed;
  }
  function display(text, state, canRetry = false) {
    if (status) {
      status.textContent = text;
      status.dataset.state = state;
    }
    ready = state === 'ready';
    if (retry) retry.hidden = !canRetry;
    reflectInstall();
  }
  const working = () => display('Salvando aulas e laboratórios neste dispositivo…', 'loading');
  const failure = () => display('Ainda não está pronto para uso offline. Abra com conexão e tente novamente.', 'notice', true);
  const confirmed = () => display(installed ? 'App instalado. Pronto para uso offline.' : 'Pronto para uso offline.', 'ready');

  const web = /^https?:$/.test(location.protocol);
  if (web && window.origin === 'null') {
    // Some static hosts isolate pages in a sandbox without access to storage or service workers.
    document.querySelectorAll('[data-online-text]').forEach(element => {element.textContent = element.dataset.onlineText;});
    if (guide) guide.hidden = true;
    display('Esta hospedagem exige internet. As marcações ficam só na página aberta; não há instalação nem salvamento de progresso neste link.', 'notice');
    return;
  }
  if (!web || !window.isSecureContext) {
    display('Para instalar e salvar o conteúdo, abra o NEXUM via HTTPS ou em um servidor local (localhost).', 'notice');
    return;
  }
  let workers;
  try { workers = navigator.serviceWorker; } catch { /* The browser may block the getter itself. */ }
  if (!workers) {
    display('O modo offline não está disponível neste navegador ou perfil. Use um navegador compatível fora do modo privado.', 'notice');
    return;
  }
  const activeWorker = () => workers.controller?.scriptURL === script ? workers.controller : null;
  let registration;

  window.addEventListener('beforeinstallprompt', event => {
    if (!install) return;
    event.preventDefault();
    deferredPrompt = event;
    reflectInstall();
  });
  install?.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    const nativePrompt = deferredPrompt;
    deferredPrompt = null;
    try { await nativePrompt.prompt(); }
    catch { if (guide) guide.open = true; }
    finally {
      reflectInstall();
      if (!installed && guide) guide.querySelector('summary').focus();
    }
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installed = true;
    if (ready) confirmed();
  });

  function askWorker(worker, repair) {
    return new Promise(resolve => {
      const channel = new MessageChannel();
      const finish = value => {
        clearTimeout(timer);
        channel.port1.close();
        resolve(value);
      };
      const timer = setTimeout(() => finish(false), repair ? 45000 : 6000);
      channel.port1.onmessage = event => finish(event.data?.ready === true);
      try {
        worker.postMessage({type:repair ? 'NEXUM_OFFLINE_REPAIR' : 'NEXUM_OFFLINE_STATUS'}, [channel.port2]);
      } catch { finish(false); }
    });
  }
  async function check(repair = false) {
    const worker = activeWorker();
    if (!worker) return;
    const id = ++attempt;
    if (repair) working();
    const available = await askWorker(worker, repair);
    if (attempt !== id) return;
    if (available) confirmed();
    else failure();
  }
  function showUpdate() {
    if (update) update.hidden = !registration?.waiting || !activeWorker();
  }
  function watch(worker) {
    if (!worker) return;
    const changed = () => {
      if (worker.state === 'redundant' && !activeWorker()) failure();
      showUpdate();
    };
    worker.addEventListener('statechange', changed);
    changed();
  }
  workers.addEventListener('controllerchange', () => {
    showUpdate();
    check();
  });
  window.addEventListener('pageshow', event => {if (event.persisted) check();});

  async function start() {
    // An already-cached visit can succeed even if the update check can't reach the server.
    if (activeWorker()) check();
    else working();
    try {
      registration = await workers.register(script, {scope:base.pathname, updateViaCache:'none'});
      registration.onupdatefound = () => watch(registration.installing);
      watch(registration.installing);
      showUpdate();
      if (activeWorker()) await check();
      else if (!registration.installing && !registration.active && !registration.waiting) failure();
    } catch { if (!activeWorker()) failure(); }
  }
  retry?.addEventListener('click', () => activeWorker() ? check(true) : start());
  start();
})();
