(() => {
  const categories = [
    ['Brand Identity',['Logo Design','Colour Palette','Brand Typography','Brand Guidelines','Brand Mockups']],
    ['Corporate Design',['Catalogue Design','Visiting Card','Brochure Design','Letterhead','Envelope Design','Company Profile','ID Card']],
    ['Packaging Design',['Perfume Packaging','Cosmetic Packaging','Food Packaging','Beverage Packaging','Luxury Packaging','Shopping Bag']],
    ['Print Design',['Restaurant Menu','Flyer Design','Pamphlet Design','Invitation Card','Book Cover','Calendar Design','Banner Design']],
    ['Social Media Design',['Instagram Posts','Instagram Stories','Carousel Design','Social Media Campaign','Social Media Banner']],
    ['Poster & Advertising Design',['Movie Poster','Product Advertisement','Fashion Poster','Event Poster','Sports Poster','Creative Advertising']],
    ['Illustration Design',['Digital Illustration','Vector Illustration','Character Illustration','Conceptual Illustration']],
    ['Typography & Experimental Design',['Custom Lettering','Typography Poster','Brutalist Design','Abstract Graphic Design','Conceptual Design']],
    ['Merchandise Design',['T-shirt Design','Hoodie Design','Tote Bag Design','Sticker Design']],
    ['Creative Design',['Album Cover Design','Infographic Design','Product Mockups','Complete Brand Campaign']]
  ];
  window.portfolioServices = new Map(categories);
  const grid = document.querySelector('[data-services-grid]');
  if (grid) {
    const tva = grid.dataset.servicesGrid === 'tva';
    const fragment = document.createDocumentFragment();
    categories.forEach(([name, services], index) => {
      const card = document.createElement(tva ? 'article' : 'div');
      card.className = tva ? 'service reveal' : 'service-item reveal';
      const number = document.createElement(tva ? 'span' : 'div');
      number.className = 'service-num';
      number.textContent = String(index + 1).padStart(2, '0');
      const title = document.createElement(tva ? 'h3' : 'div');
      if (!tva) title.className = 'service-name';
      title.textContent = name;
      const list = document.createElement('ul');
      list.className = 'service-list';
      for (const service of services) {
        const item = document.createElement('li');
        item.textContent = service;
        list.append(item);
      }
      card.append(number, title, list);
      fragment.append(card);
    });
    // Keep divider painting independent of the animated card transforms.
    fragment.append(...grid.children);
    for (const card of Array.from(fragment.children)) {
      const cell = document.createElement('div');
      cell.className = 'service-cell';
      if (card.hasAttribute('data-video-content')) cell.setAttribute('data-video-content', '');
      cell.append(card);
      grid.append(cell);
    }
  }
  const select = document.querySelector('select[name="project_type"][data-service-options]');
  if (select) {
    const before = select.querySelector('[data-video-content], option:not([value])');
    for (const [name] of categories) {
      const option = document.createElement('option');
      option.value = option.textContent = name;
      select.insertBefore(option, before);
    }
  }
})();
