/* Shared motion preference, scroll reveals and interactive card lighting. */
(() => {
  'use strict';
  const button = document.querySelector('.motion-toggle');
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const preferenceKey = 'nexum-motion-v1';
  let storedPreference;
  try { storedPreference = sessionStorage.getItem(preferenceKey); } catch { /* The control still works without storage. */ }
  let userOverride = storedPreference === 'on' || storedPreference === 'off';
  let active = userOverride ? storedPreference === 'on' : !media.matches;
  let activeCard = null;

  function resetCard(card) {
    if (!card) return;
    card.classList.remove('is-tilting');
    card.style.removeProperty('--tilt-x'); card.style.removeProperty('--tilt-y');
    card.style.removeProperty('--glow-x'); card.style.removeProperty('--glow-y');
  }
  function update() {
    document.documentElement.classList.toggle('motion-paused', !active);
    if (button) {
      button.hidden = false;
      button.innerHTML = active ? 'Pausar movimento <span aria-hidden="true">Ⅱ</span>' : 'Ativar movimento <span aria-hidden="true">▶</span>';
    }
    if (!active) {
      resetCard(activeCard); activeCard = null;
      document.querySelectorAll('.motion-reveal').forEach(item => item.classList.add('is-visible'));
    }
    document.dispatchEvent(new CustomEvent('nexum:motion', {detail: {active}}));
  }
  window.NexumMotion = {isActive: () => active};
  if (button) button.addEventListener('click', () => {
    userOverride = true;
    active = !active;
    try { sessionStorage.setItem(preferenceKey, active ? 'on' : 'off'); } catch { /* Only the current page keeps the choice. */ }
    update();
  });
  media.addEventListener('change', event => {if (!userOverride) {active=!event.matches;update();}});
  update();

  const revealSelector = '.section-heading, .intro-section > div, .mission-card, .mission-result, .track, .resource, .challenge, .lab-copy, .prompt-card, .safety > div, .safety ul, .academy-invite-inner';
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
    });
  }, {threshold: 0.08, rootMargin: '0px 0px 30px 0px'}) : null;
  function addReveals(root) {
    const items = [];
    if (root.matches && root.matches(revealSelector)) items.push(root);
    if (root.querySelectorAll) items.push(...root.querySelectorAll(revealSelector));
    items.forEach((item, index) => {
      if (item.classList.contains('motion-reveal')) return;
      item.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 65}ms`);
      item.classList.add('motion-reveal');
      if (!active || !observer) item.classList.add('is-visible');
      else observer.observe(item);
    });
  }
  addReveals(document);
  // Filtered library cards are rendered after a choice; include them as well.
  const resourceList = document.getElementById('resource-list');
  if (resourceList && 'MutationObserver' in window) {
    new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
      if (node.nodeType === 1) addReveals(node);
    }))).observe(resourceList, {childList:true});
  }
  const cardSelector = '.mission-card, .resource, .track, .challenge, .level-card, .creator-card';
  document.addEventListener('pointermove', event => {
    if (!active || event.pointerType === 'touch') return;
    const card = event.target.closest(cardSelector);
    if (!card) {resetCard(activeCard);activeCard=null;return;}
    if (card !== activeCard) {resetCard(activeCard);activeCard=card;}
    const rect=card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x=Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));
    const y=Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height));
    card.style.setProperty('--tilt-y', `${(x-.5)*7}deg`);
    card.style.setProperty('--tilt-x', `${(.5-y)*7}deg`);
    card.style.setProperty('--glow-x', `${x*100}%`);
    card.style.setProperty('--glow-y', `${y*100}%`);
    card.classList.add('is-tilting');
  }, {passive:true});
  document.addEventListener('pointerout', event => {
    if (activeCard && !activeCard.contains(event.relatedTarget)) {resetCard(activeCard);activeCard=null;}
  });
  document.addEventListener('visibilitychange', () => {if (document.hidden) {resetCard(activeCard);activeCard=null;}});
})();
