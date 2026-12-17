(() => {
  'use strict';

  const path = location.pathname.replace(/\/+$/, '') || '/';

  if (path === '/') {
    location.replace(Math.random() < 0.5 ? '/studio' : '/tva');
    return;
  }

  const match = path.match(/^\/(studio|tva)(\/.*)?$/i);
  if (!match) return;

  const currentSite = match[1].toLowerCase();
  const targetSite = currentSite === 'studio' ? 'tva' : 'studio';
  let suffix = match[2] || '';

  suffix = suffix
    .replace(/\/index(?:\.html)?$/i, '')
    .replace(/\.html$/i, '')
    .replace(/\/+$/, '');

  const sharedRoutes = new Set([
    '',
    '/work',
    '/creative-os',
    '/lab',
    '/about',
    '/contact',
    '/project-nexora',
    '/project-chronex',
    '/project-echoes',
    '/project-poster'
  ]);

  const targetPath = `/${targetSite}${sharedRoutes.has(suffix) ? suffix : ''}`;
  const navigation = performance.getEntriesByType('navigation')[0];
  const isReload = navigation
    ? navigation.type === 'reload'
    : performance.navigation && performance.navigation.type === 1;

  if (isReload && suffix === '') {
    location.replace(`${targetPath}${location.search}${location.hash}`);
    return;
  }

  const updateSwitchLink = () => {
    const selector = currentSite === 'studio' ? '.nav-logo, .lab-back' : '.brand';
    const label = targetSite === 'studio' ? 'Open Studio' : 'Open TVA';

    document.querySelectorAll(selector).forEach(link => {
      link.setAttribute('href', targetPath);
      link.setAttribute('aria-label', label);
    });

    document.querySelectorAll('a[href$="/project-nexora"], a[href$="/project-nexora.html"]').forEach(link => {
      link.setAttribute('href', '/dreamcore');
    });

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach(node => {
      if (node.nodeValue.includes('NEXORA')) {
        node.nodeValue = node.nodeValue.replaceAll('NEXORA', 'DREAMCORE');
      }
    });

    document.querySelectorAll('p').forEach(copy => {
      if (copy.textContent.includes('Full brand identity — logo, 3D assets')) {
        copy.textContent = 'Interactive dream archive — cinematic environments, five poster memories and a responsive atmospheric motion system.';
      }
      if (copy.textContent.includes('tech startup brand identity project')) {
        copy.textContent = 'DREAMCORE is an interactive digital archive exploring dreams, memories and places that feel familiar, but never existed.';
      }
    });

    document.querySelectorAll('.proj-row, .data-card').forEach(card => {
      if (!card.textContent.includes('DREAMCORE')) return;
      card.querySelectorAll('.proj-row-name, .card-label').forEach(node => {
        node.textContent = node.textContent.replace('DREAMCORE — Brand Identity', 'DREAMCORE — Digital Archive');
      });
      const type = card.querySelector('.proj-row-type');
      if (type) type.textContent = 'Art Direction · Web';
      const heading = card.querySelector('h3');
      if (heading && card.querySelector('.card-label')?.textContent.includes('DREAMCORE')) {
        heading.textContent = 'Art Direction · Web';
      }
      const summary = card.querySelector('p');
      if (summary && card.querySelector('.card-label')?.textContent.includes('DREAMCORE')) {
        summary.textContent = '100% · Published';
      }
      const progress = card.querySelector('.proj-progress-fill');
      if (progress) progress.style.width = '100%';
      const status = card.querySelector('.proj-status, .badge');
      if (status) status.textContent = 'Published';
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateSwitchLink, { once: true });
  } else {
    updateSwitchLink();
  }
})();
