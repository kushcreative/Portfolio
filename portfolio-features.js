(() => {
  const showVideo = false;
  // Private browsing and storage policies must not break an enquiry.
  window.enquiryStorage = {
    getItem(key) { try { return localStorage.getItem(key); } catch { return null; } },
    setItem(key, value) { try { localStorage.setItem(key, value); } catch {} },
    removeItem(key) { try { localStorage.removeItem(key); } catch {} }
  };
  document.documentElement.classList.toggle('video-content-enabled', showVideo);
  if (/\/(?:studio|tva)\/project-chronex(?:\.html)?\/?$/i.test(location.pathname)) {
    location.replace('/' + location.pathname.split('/')[1] + '/work');
  }
  if (!showVideo && /\/(?:studio|tva)\/project-echoes(?:\.html)?\/?$/i.test(location.pathname)) {
    location.replace('/' + location.pathname.split('/')[1] + '/work');
  }
})();

// Keep dividers on stationary cells so card reveals never expose the grid background.
document.addEventListener('DOMContentLoaded', () => {
  if (!document.documentElement.classList.contains('video-content-enabled')) {
    document.querySelectorAll('option[data-video-content]').forEach(option => option.remove());
  }
  const menu = document.querySelector('#navMobileMenu, #mobileMenu');
  if (menu) {
    menu.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const controls = [...menu.querySelectorAll('button,a[href]')].filter(el => el.offsetWidth);
      const first = controls[0], last = controls.at(-1);
      if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    });
  }
  const filters = document.querySelectorAll('.filter-btn, .lab-filter-btn');
  for (const button of filters) {
    button.setAttribute('aria-pressed',String(button.classList.contains('active')));
    button.addEventListener('click', () => {
      for (const option of filters) option.setAttribute('aria-pressed',String(option === button));
    });
  }
  document.querySelectorAll('a.active').forEach(link => link.setAttribute('aria-current','page'));
  document.querySelectorAll('[data-total]').forEach(el => {
    el.textContent = Object.keys(window.portfolioProjects).length;
  });
  document.querySelectorAll('.site-main .section .grid:not([data-services-grid]), .site-main .section .stats').forEach(grid => {
    grid.classList.add('lined-grid');
    for (const card of [...grid.children]) {
      if (card.matches('script, [data-video-content]') && !document.documentElement.classList.contains('video-content-enabled')) continue;
      const cell = document.createElement('div');
      cell.className = 'line-cell';
      card.before(cell);
      cell.append(card);
    }
    if (!grid.querySelector('.line-cell')) grid.hidden = true;
  });
});
