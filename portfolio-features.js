(() => {
  const showVideo = false;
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
