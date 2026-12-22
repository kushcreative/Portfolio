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
    '/nexora',
    '/project-chronex',
    '/project-echoes',
    '/project'
  ]);

  const targetPath = '/' + targetSite;
  const navigation = performance.getEntriesByType('navigation')[0];
  const isReload = navigation
    ? navigation.type === 'reload'
    : performance.navigation && performance.navigation.type === 1;

  if (isReload && suffix === '') {
    location.replace(`${targetPath}${location.search}${location.hash}`);
    return;
  }

  const updateSwitchLink = () => {
    // Case pages normalise legacy URLs while the catalogue script runs.
    const projectPage = document.querySelector('.case-wrap');
    const route = projectPage ? location.pathname.slice(currentSite.length + 1)
      : sharedRoutes.has(suffix) ? suffix : '';
    const selector = currentSite === 'studio' ? '.nav-logo' : '.brand';
    const label = targetSite === 'studio' ? 'Open Studio' : 'Open TVA';

    document.querySelectorAll(selector).forEach(link => {
      link.setAttribute('href', targetPath + route + location.hash);
      link.setAttribute('aria-label', [link.textContent.trim(), label].filter(Boolean).join(' — '));
    });

  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateSwitchLink, { once: true });
  } else {
    updateSwitchLink();
  }
})();
