(() => {
  const catalogue = window.portfolioProjects;
  const escape = value => value.replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
  const pageUrl = id => '/' + site + (id === 'nexora' ? '/nexora' : '/project.html?id='+id);
  const slot = document.currentScript;
  const { site, view } = slot.dataset;
  const project = slot.dataset.project || new URLSearchParams(location.search).get('id');
  if (view === 'case' && !Object.hasOwn(catalogue, project)) {
    location.replace('/'+site+'/work');
    return;
  }
  const tva = site === 'tva';
  const number = n => String(n).padStart(2, '0');

  function artwork(id, index, thumb = false) {
    const item = catalogue[id];
    const [width, height] = item.sizes?.[index] || [item.width, item.height];
    const base = `/projects/${id}/${number(index + 1)}-`;
    const variants = item.widths?.[index] || [480, 800, 1600, 3200];
    const widths = variants.filter(w => (thumb || w >= Math.min(width, 800)) && w <= 1600);
    const fallback = widths.find(w => w >= 800) || widths[0];
    const sizes = thumb ? '(max-width:820px) 90vw, (max-width:1200px) 55vw, 640px' : '(max-width:1200px) 94vw, 1160px';
    return `<img width="${width}" height="${height}" alt="${escape(item.pages[index][1])}"
      ${thumb || index ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"
      sizes="${thumb ? 'auto, ' : ''}${sizes}" srcset="${widths.map(w => base+w+'.webp '+w+'w').join(', ')}" src="${base}${fallback}.webp">`;
  }

  function preview(id, item) {
    const url = pageUrl(id);
    const image = artwork(id, 0, true);
    const title = escape(item.title);
    const category = escape(item.category);
    if (tva) return `<article class="record reveal pdf-preview" data-cat="${item.filter}">
      <a class="pdf-cover" href="${url}">${image}</a>
      <small>Classified record / ${category}</small><h3>${title}</h3>
      ${item.description ? '<p>'+escape(item.description)+'</p>' : ''}
      <div class="record-actions"><a class="text-link" href="${url}" aria-label="View record — ${title}">View record →</a></div>
    </article>`;
    return `<a class="${view === 'home' ? 'work-card' : 'proj-card'} reveal pdf-preview" href="${url}" data-cat="${item.filter}">
      <div class="pdf-cover">${image}</div>
      <div class="gallery-caption"><span>${category}</span>
        <h3>${title}</h3><span class="gallery-arrow" aria-hidden="true">↗</span>
      </div></a>`;
  }

  if (view === 'lab') {
    for (const id of ['nexora','sorevya']) {
      const item = catalogue[id];
      item.pages.slice(1,4).forEach(([title], i) => {
        slot.insertAdjacentHTML('beforebegin', `<a class="lab-card reveal" data-cat="${id}" href="${pageUrl(id)}#sheet-${i+2}">
          ${artwork(id,i+1)}
          <div class="lab-card-body"><div><div class="lab-card-cat">${escape(item.title)}</div>
          <div class="lab-card-title">${escape(title)}</div></div><div class="lab-card-icon">↗</div></div></a>`);
      });
    }
    slot.remove();
    return;
  }

  if (view !== 'case') {
    const filters = document.querySelector('.filter-bar');
    const gallery = slot.parentElement;
    // Use the category as the filter unit, including its heading and dividers.
    gallery.classList.remove('grid','cols-2','work-grid','projects-grid','reveal');
    gallery.classList.add('portfolio-gallery', 'gallery-' + site);
    // A fixed edit keeps both homepages independent of archive growth.
    const selected = new Set(['nexora','sorevya','tavola-packaging','sorevya-parfum',
      'autumn-arts-fest','precision-in-motion','campus-sports']);
    const groups = new Map();
    for (const [id, item] of Object.entries(catalogue)) {
      if (view === "home" && !selected.has(id)) continue;
      if (!item.pages?.length || !item.category || !item.filter) continue;
      if (!groups.has(item.filter)) groups.set(item.filter, []);
      groups.get(item.filter).push([id, item]);
    }
    const priority = ['brand-identity','corporate-design','packaging-design','print-design',
      'social-media-design','poster-advertising-design','illustration-design',
      'typography-experimental-design','merchandise-design','creative-design'];
    const all = filters?.querySelector('[data-filter="all"]');
    if (all) all.textContent = 'All (' + [...groups.values()].reduce((sum,g) => sum + g.length, 0) + ')';
    const rank = key => priority.includes(key) ? priority.indexOf(key) : priority.length;
    const keys = [...groups.keys()].sort((a,b) => rank(a)-rank(b) || a.localeCompare(b));
    keys.forEach((key,index) => {
      const entries = groups.get(key);
      const category = escape(entries[0][1].category);
      // Place similar proportions in the same row, retaining source order for ties.
      if (key === 'illustration-design') entries.sort(([,a],[,b]) => a.width/a.height - b.width/b.height);
      const group = document.createElement('div');
      group.className = 'gallery-group';
      group.dataset.group = key;
      group.id = key;
      const label = tva ? 'Archive division ' + number(index+1) : number(index+1);
      group.innerHTML = `<h2 class="gallery-heading"><span>${label}</span>${category}</h2>`;
      // Keep portraits, spreads and wide banners in independent wrapping rows.
      const sets = new Map();
      for (const [id, item] of entries) {
        const ratio = item.width / item.height;
        const format = key === 'brand-identity' ? 'landscape' :
          key === 'illustration-design' ? 'standard' :
          ratio >= 2.4 ? 'banner' : ratio > 1 ? 'landscape' : 'portrait';
        if (!sets.has(format)) sets.set(format, []);
        sets.get(format).push('<div class="gallery-cell">'+preview(id,item)+'</div>');
      }
      for (const [format, cards] of sets) {
        group.insertAdjacentHTML('beforeend',
          `<div class="gallery-cards" data-format="${format}">${cards.join('')}</div>`);
      }
      slot.before(group);
      filters?.insertAdjacentHTML('beforeend',
        `<button type="button" class="filter-btn" data-filter="${key}">${category} (${entries.length})</button>`);
    });
    filters?.addEventListener('click', event => {
      const key = event.target.closest('[data-filter]')?.dataset.filter;
      if (!key) return;
      for (const group of gallery.querySelectorAll('.gallery-group')) {
        group.hidden = key !== 'all' && key !== group.dataset.group;
      }
    });
    slot.remove();
    return;
  }

  const item = catalogue[project];
  if (!slot.dataset.project) {
    document.title = item.title + ' — ' + item.category + ' | Kushal Gahlot';
    document.querySelector('meta[name="description"]').content = item.description || item.title + ' — ' + item.category;
  }
  if (item.filter === 'illustration-design') document.body.classList.add('illustration-case');
  if (!['brand-identity','illustration-design'].includes(item.filter)) document.body.classList.add('collection-case');
  const path = '/projects/' + project + '/';
  const pageCount = item.pages.length;
  const description = item.description || (item.filter === 'illustration-design' ? item.pages[0][1] : '');
  slot.insertAdjacentHTML('beforebegin', `<div class="case-wrap">
    <header class="case-head">
      <a class="case-back" href="/${site}/work#${item.filter}">← ${tva ? 'Temporal Records' : 'All Work'}</a>
      <p class="case-meta">${tva ? 'Classified record / ' : ''}${item.category}</p>
      <h1 class="${tva ? 'page-title' : 'ph-title'}">${escape(item.title)}</h1>
      ${description ? '<p class="case-description">'+escape(description)+'</p>' : ''}
    </header>
    ${item.pages.map(([title], i) => `<figure id="sheet-${i+1}">
      <figcaption><span>${number(i+1)} / ${number(pageCount)}</span> ${escape(title)}</figcaption>
      <button type="button" class="case-sheet" style="--sheet-width:${item.sizes?.[i]?.[0] || item.width}px" aria-label="Enlarge ${escape(title)}">${artwork(project,i)}</button>
    </figure>`).join('')}
    <a class="case-back" href="/${site}/work#${item.filter}">← All Work</a>
  </div>
  <dialog class="case-viewer" aria-label="Enlarged artwork">
    <div class="case-tools">
      <button ${pageCount===1 ? 'hidden' : ''} aria-label="Previous page">←</button><span aria-live="polite"></span><button ${pageCount===1 ? 'hidden' : ''} aria-label="Next page">→</button>
      <button>Zoom in</button><button>Close ×</button>
    </div>
    <div class="case-viewport"><img alt=""></div>
  </dialog>`);
  slot.remove();

  const viewer = document.querySelector('.case-viewer');
  const viewport = viewer.querySelector('.case-viewport');
  const img = viewport.querySelector('img');
  const [prev, next, zoom, close] = viewer.querySelectorAll('button');
  let current = 0;
  function magnify(on) {
    viewport.classList.toggle('magnified', on);
    zoom.textContent = on ? 'Fit page' : 'Zoom in';
    viewport.scrollTo(0,0);
  }
  function show(i) {
    current = (i + pageCount) % pageCount;
    magnify(false);
    img.alt = item.pages[current][1];
    const [w, h] = item.sizes?.[current] || [item.width, item.height];
    img.style.setProperty('--zoom-width', Math.min(1600, 2050 * w / h) + 'px');
    const detail = item.widths?.[current]?.at(-1) || 3200;
    img.src = path + number(current+1) + '-' + detail + '.webp';
    viewer.querySelector('span').textContent = number(current+1) + ' / ' + number(pageCount);
    if (!viewer.open) viewer.showModal();
  }
  document.querySelectorAll('.case-sheet').forEach((el, i) => el.onclick = () => show(i));
  prev.onclick = () => show(current-1);
  next.onclick = () => show(current+1);
  close.onclick = () => viewer.close();
  zoom.onclick = img.onclick = () => magnify(!viewport.classList.contains('magnified'));
  viewer.onkeydown = e => {
    if (e.key === 'ArrowLeft') show(current-1);
    if (e.key === 'ArrowRight') show(current+1);
  };
})();
