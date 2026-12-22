(() => {
  const catalogue = window.portfolioProjects;
  const escape = value => value.replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
  const slugOf = id => catalogue[id].slug || id;
  const pageUrl = id => '/' + site + '/' + slugOf(id);
  const slot = document.currentScript;
  const { site, view } = slot.dataset;
  const legacy = /\/project(?:\.html)?\/?$/.test(location.pathname);
  const slug = location.pathname.split('/').filter(Boolean).pop();
  const project = slot.dataset.project || (view === 'case' && (legacy
    ? new URLSearchParams(location.search).get('id')
    : Object.keys(catalogue).find(id => slugOf(id) === slug)));
  if (view === 'case' && !Object.hasOwn(catalogue, project)) {
    location.replace('/'+site+'/work');
    return;
  }
  if (view === 'case') {
    const url = new URL(location.href);
    if (legacy) url.searchParams.delete('id');
    url.pathname = pageUrl(project);
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }
  const tva = site === 'tva';
  const number = n => String(n).padStart(2, '0');

  // Leave distant homepage previews out of the critical network queue.
  const previews = view === 'home' && 'IntersectionObserver' in window &&
    new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        previews.unobserve(target);
        target.srcset = target.dataset.srcset;
        target.src = target.dataset.src;
      }
    }, {rootMargin: '500px'});
  function artwork(id, index, thumb = false) {
    const item = catalogue[id];
    const [width, height] = item.sizes?.[index] || [item.width, item.height];
    const base = `/projects/${id}/${number(index + 1)}-`;
    const variants = item.widths?.[index] || (index ? [800, 1600, 3200] : [480, 800, 1600, 3200]);
    const widths = variants.filter(w => (thumb || w >= Math.min(width, 800)) && w <= 1600);
    const fallback = widths.find(w => w >= 800) || widths[0];
    const sizes = thumb ? '(max-width:820px) 90vw, (max-width:1200px) 55vw, 640px' : '(max-width:1200px) 94vw, 1160px';
    return `<img width="${width}" height="${height}" alt="${escape(item.pages[index][1])}"
      ${thumb || index ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"
      sizes="${thumb ? 'auto, ' : ''}${sizes}" ${previews && thumb ? "data-" : ""}srcset="${widths.map(w => base+w+'.webp '+w+'w').join(', ')}" ${previews && thumb ? "data-" : ""}src="${base}${fallback}.webp">`;
  }

  const typesOf = item => [item.primaryType, ...(item.additionalTypes || [])].filter(Boolean);
  const displayTypes = item => [...new Set([...typesOf(item),
    ...(item.filter === 'merchandise-design' ? item.deliverables?.flat() || [] : [])])];
  const copyOf = item => item.description || (item.filter === 'illustration-design' ? item.pages[0][1] : '');
  function typeLine(item) {
    const types = displayTypes(item);
    return types.length ? '<div class="design-types">' + types.map(escape).join(' · ') + '</div>' : '';
  }

  function sheetLabel(item, index) {
    const title = item.pages[index][0];
    const labels = item.deliverables?.[index] || [];
    if (item.pages.length === 1) return title;
    const extra = labels.filter(label => !title.toLowerCase().includes(label.toLowerCase().replace(/ design$/, '')));
    if (title === 'Brand Identity' || title === 'Typography & Guidelines' || /^Instagram (post|story)$/i.test(title)) return labels.join(' · ') || title;
    return [...extra, title].join(' · ');
  }

  function preview(id, item) {
    const url = pageUrl(id);
    const image = artwork(id, 0, true);
    const title = escape(item.title);
    const category = escape(item.category);
    const copy = copyOf(item);
    const details = typeLine(item) + (copy ? '<p class="project-copy">'+escape(copy)+'</p>' : '');
    if (tva) return `<article class="record reveal pdf-preview" data-cat="${item.filter}">
      <a class="pdf-cover" href="${url}">${image}</a>
      <small>Classified record / ${category}</small><h3>${title}</h3>
      ${details}
      <div class="record-actions"><a class="text-link" href="${url}" aria-label="View record — ${title}">View record →</a></div>
    </article>`;
    return `<a class="${view === 'home' ? 'work-card' : 'proj-card'} reveal pdf-preview" href="${url}" data-cat="${item.filter}">
      <div class="pdf-cover">${image}</div>
      <div class="gallery-caption"><span>${category}</span>
        <h3>${title}</h3>${details}
        <div class="case-link">View Case Study <span class="gallery-arrow" aria-hidden="true">→</span></div>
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
    const scope = document.querySelector('.feat-scope-tags[data-project-id]');
    if (scope && catalogue[scope.dataset.projectId]) {
      scope.replaceChildren(...typesOf(catalogue[scope.dataset.projectId]).map(type => {
        const tag = document.createElement('span');
        tag.className = 'feat-scope-tag';
        tag.textContent = type;
        return tag;
      }));
    }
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
        sets.get(format).push(`<div class="gallery-cell" data-project-id="${escape(id)}">${preview(id,item)}</div>`);
      }
      for (const [format, cards] of sets) {
        group.insertAdjacentHTML('beforeend',
          `<div class="gallery-cards" data-format="${format}">${cards.join('')}</div>`);
      }
      slot.before(group);
      if (previews) group.querySelectorAll('img[data-srcset]').forEach(img => previews.observe(img));
      filters?.insertAdjacentHTML('beforeend',
        `<button type="button" class="filter-btn" data-filter="${key}">${category} (${entries.length})</button>`);
    });
    if (filters && view === 'work') {
      const types = document.createElement('div');
      types.className = 'type-filters';
      types.setAttribute('role', 'group');
      types.hidden = true;
      filters.append(types);
      let activeGroup;

      function selectType(type) {
        for (const button of types.children) {
          button.setAttribute('aria-pressed', String(button.dataset.type === type));
        }
        for (const set of activeGroup.querySelectorAll('.gallery-cards')) {
          let visible = 0;
          for (const cell of set.children) {
            const id = cell.dataset.projectId;
            const item = catalogue[id];
            cell.hidden = Boolean(type) && !typesOf(item).includes(type);
            if (cell.hidden) continue;
            visible++;
            // Keep the original card and animation target. Only change the preview source.
            const index = type ? Math.max(0, item.deliverables?.findIndex(row => row.includes(type)) ?? 0) : 0;
            if (Number(cell.dataset.sheet || 0) !== index) {
              const image = cell.querySelector('img');
              const template = document.createElement('template');
              template.innerHTML = artwork(id, index, true);
              const preview = template.content.firstElementChild;
              for (const attr of ['width','height','alt','sizes','srcset','src']) {
                image.setAttribute(attr,preview.getAttribute(attr));
              }
              cell.dataset.sheet = index;
            }
            const line = cell.querySelector('.design-types');
            if (line) line.textContent = (type ? [type, ...displayTypes(item).filter(t => t !== type)] : displayTypes(item)).join(' · ');
          }
          set.hidden = !visible;
          set.classList.toggle('single-result', Boolean(type) && visible === 1);
        }
      }

      types.addEventListener('click', event => {
        const button = event.target.closest('[data-type]');
        if (button) selectType(button.dataset.type);
      });
      filters.addEventListener('click', event => {
        const key = event.target.closest('[data-filter]')?.dataset.filter;
        if (!key) return;
        if (activeGroup) selectType('');
        types.replaceChildren();
        types.hidden = true;
        activeGroup = null;
        for (const group of gallery.querySelectorAll('.gallery-group')) {
          group.hidden = key !== 'all' && key !== group.dataset.group;
          if (group.dataset.group === key) activeGroup = group;
        }
        if (!activeGroup) return;
        const entries = groups.get(key);
        const category = entries[0][1].category;
        const available = new Set(entries.flatMap(([,item]) => typesOf(item)));
        const published = (window.portfolioServices.get(category) || []).filter(t => available.has(t));
        if (!published.length) return;
        types.setAttribute('aria-label',category + ' design types');
        for (const type of ['', ...published]) {
          const button = document.createElement('button');
          button.type = 'button';
          button.dataset.type = type;
          button.textContent = type || 'All';
          button.setAttribute('aria-pressed', String(!type));
          types.append(button);
        }
        types.hidden = false;
      });
    }
    slot.remove();
    return;
  }

  const item = catalogue[project];
  if (!slot.dataset.project) {
    document.title = item.title + ' — ' + item.category + ' | Kushal Gahlot' + (tva ? ' · TVA' : '');
    const description = [item.title, item.description || item.pages[0][1], item.category + ' by Kushal Gahlot'].join(' · ');
    const canonical = 'https://www.kushportfolio.com/studio/' + slugOf(project);
    document.querySelector('meta[name="description"]').content = description;
    const link = document.querySelector('link[rel="canonical"]') || document.createElement('link');
    link.rel = 'canonical';
    link.href = canonical;
    if (!link.isConnected) document.head.append(link);
    const cover = 'https://www.kushportfolio.com/projects/' + project + '/01-' + Math.min(800,item.width) + '.webp';
    for (const [key,value] of Object.entries({title:document.title,description,url: 'https://www.kushportfolio.com' + pageUrl(project),image:cover})) {
      const property = 'og:' + key;
      let meta = document.querySelector('meta[property="' + property + '"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('property', property);
        document.head.append(meta);
      }
      meta.content = value;
    }
    const schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify({
      '@context':'https://schema.org', '@type':'CreativeWork', name:item.title, description,
      image:cover, url:canonical, genre:item.category, keywords:typesOf(item), creator:{'@type':'Person',name:'Kushal Gahlot'}
    });
    document.head.append(schema);
  }
  if (item.filter === 'illustration-design') document.body.classList.add('illustration-case');
  if (!['brand-identity','illustration-design'].includes(item.filter)) document.body.classList.add('collection-case');
  const path = '/projects/' + project + '/';
  const pageCount = item.pages.length;
  const description = copyOf(item);
  slot.insertAdjacentHTML('beforebegin', `<div class="case-wrap">
    <header class="case-head">
      <a class="case-back" href="/${site}/work#${item.filter}">← ${tva ? 'Temporal Records' : 'All Work'}</a>
      <p class="case-meta">${tva ? 'Classified record / ' : ''}${item.category}</p>
      <h1 class="${tva ? 'page-title' : 'ph-title'}">${escape(item.title)}</h1>
      ${typeLine(item)}
      ${description ? '<p class="case-description">'+escape(description)+'</p>' : ''}
    </header>
    ${item.pages.map((_, i) => `<figure id="sheet-${i+1}">
      <figcaption><span>${number(i+1)} / ${number(pageCount)}</span> ${escape(sheetLabel(item,i))}</figcaption>
      <button type="button" class="case-sheet" style="--sheet-width:${item.sizes?.[i]?.[0] || item.width}px" aria-label="Enlarge ${escape(sheetLabel(item,i))}">${artwork(project,i)}</button>
    </figure>`).join('')}
    <a class="case-back" href="/${site}/work#${item.filter}">← All Work</a>
  </div>
  <dialog class="case-viewer" aria-label="Enlarged artwork">
    <div class="case-tools">
      <button ${pageCount===1 ? 'hidden' : ''} aria-label="Previous page">←</button><span aria-live="polite"></span><button ${pageCount===1 ? 'hidden' : ''} aria-label="Next page">→</button>
      <button>Zoom in</button><button>Close ×</button>
    </div>
    <div class="case-viewport" tabindex="0" aria-label="Artwork"><img alt=""></div>
  </dialog>`);
  slot.remove();

  const viewer = document.querySelector('.case-viewer');
  const viewport = viewer.querySelector('.case-viewport');
  const img = viewport.querySelector('img');
  viewer.addEventListener('close', () => {
    if (!viewer.open) img.removeAttribute('src');
  });
  const [prev, next, zoom, close] = viewer.querySelectorAll('button');
  let current = 0;
  function magnify(on) {
    viewport.classList.toggle('magnified', on);
    zoom.textContent = on ? 'Fit page' : 'Zoom in';
    zoom.setAttribute('aria-pressed',String(on));
    viewport.scrollTo(0,0);
  }
  function show(i) {
    current = (i + pageCount) % pageCount;
    magnify(false);
    img.alt = sheetLabel(item,current) + ' — ' + item.pages[current][1];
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
