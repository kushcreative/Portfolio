(() => {
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = motionPreference.matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const heroScene = document.querySelector('.hero-scene');
  const heroCopy = document.querySelector('.hero-copy');
  const ending = document.querySelector('.ending');
  const endingImage = document.querySelector('.ending-image');

  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  let tx = 0, ty = 0, x = 0, y = 0, progress = 0, targetProgress = 0;
  let cx = innerWidth / 2, cy = innerHeight / 2, rx = cx, ry = cy;
  let frame = 0, lastTime = 0, heroVisible = true, cursorVisible = false;
  let hoveredCard = null, cardX = 0, cardY = 0, cardTX = 0, cardTY = 0;
  let endingProgress = 0, endingTarget = 0;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const measureScroll = () => {
    targetProgress = clamp(window.scrollY / Math.max(hero.offsetHeight, 1));
    endingTarget = clamp(1 - ending.getBoundingClientRect().top / innerHeight);
    wake();
  };
  const render = (time) => {
    frame = 0;
    if (document.hidden) return;
    const dt = Math.min(50, lastTime ? time - lastTime : 16.67);
    lastTime = time;
    const ease = 1 - Math.exp(-dt / 180);
    progress += (targetProgress - progress) * ease;
    endingProgress += (endingTarget - endingProgress) * ease;
    x += ((heroVisible ? tx : 0) - x) * ease;
    y += ((heroVisible ? ty : 0) - y) * ease;
    if (!reduceMotion) {
      root.style.setProperty('--mx', x.toFixed(4));
      root.style.setProperty('--my', y.toFixed(4));
      root.style.setProperty('--dream-scroll', progress.toFixed(4));
      heroScene.style.transform = `translate3d(0,${progress * 26}px,0) scale(${1 + progress * .035})`;
      heroCopy.style.transform = `translate(-50%,calc(-45% - ${progress * 12}px))`;
      heroCopy.style.opacity = String(1 - clamp((progress - .08) / .78));
      endingImage.style.transform = `scale(${1.06 - endingProgress * .025}) translate3d(0,${-endingProgress * 8}px,0)`;
      if (hoveredCard) {
        cardX += (cardTX - cardX) * ease;
        cardY += (cardTY - cardY) * ease;
        hoveredCard.style.setProperty('--image-x', `${cardX * -3}px`);
        hoveredCard.style.setProperty('--image-y', `${cardY * -3}px`);
      }
    }
    if (finePointer && cursorVisible) {
      rx += (cx - rx) * (reduceMotion ? 1 : ease);
      ry += (cy - ry) * (reduceMotion ? 1 : ease);
      dot.style.transform = `translate3d(${cx}px,${cy}px,0) translate(-50%,-50%)`;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
    }
    const unsettled = Math.abs(targetProgress-progress) + Math.abs(endingTarget-endingProgress) + Math.abs((heroVisible ? tx : 0)-x) + Math.abs((heroVisible ? ty : 0)-y) + (cursorVisible ? Math.abs(cx-rx)+Math.abs(cy-ry) : 0) + Math.abs(cardTX-cardX) + Math.abs(cardTY-cardY);
    if (unsettled > .002) wake();
  };
  function wake() { if (!frame && !document.hidden) frame = requestAnimationFrame(render); }
  window.addEventListener('scroll', measureScroll, {passive:true});
  window.addEventListener('resize', measureScroll, {passive:true});
  window.addEventListener('pointermove', (event) => {
    if (!finePointer) return;
    tx = reduceMotion ? 0 : (event.clientX / innerWidth - .5) * 2;
    ty = reduceMotion ? 0 : (event.clientY / innerHeight - .5) * 2;
    cx = event.clientX; cy = event.clientY; cursorVisible = true;
    document.body.classList.add('cursor-ready');
    wake();
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave', () => { tx=0; ty=0; cursorVisible=false; document.body.classList.remove('cursor-ready'); wake(); });
  const sceneObserver = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    hero.classList.toggle('motion-paused', !heroVisible);
    wake();
  });
  sceneObserver.observe(hero);
  document.addEventListener('visibilitychange', () => {
    hero.classList.toggle('motion-paused', document.hidden || !heroVisible);
    if (document.hidden) { cancelAnimationFrame(frame); frame=0; lastTime=0; }
    else measureScroll();
  });
  motionPreference.addEventListener('change', () => {
    reduceMotion = motionPreference.matches;
    if (reduceMotion) {
      tx=ty=x=y=0;
      cardTX=cardTY=cardX=cardY=0;
      root.style.setProperty('--mx','0'); root.style.setProperty('--my','0'); root.style.setProperty('--dream-scroll','0');
      heroScene.style.removeProperty('transform'); heroCopy.style.removeProperty('transform'); heroCopy.style.removeProperty('opacity'); endingImage.style.removeProperty('transform');
    }
    wake();
  });
  measureScroll();

  let momentTimer;
  const scheduleMoment = () => {
    momentTimer = window.setTimeout(() => {
      if (!reduceMotion && heroVisible && !document.hidden) {
        const atmosphere = document.querySelector(Math.random() > .5 ? '.hero-light' : '.hero-foreground');
        atmosphere.animate([{opacity:1},{opacity:.97},{opacity:1}], {duration:6000 + Math.random()*5000,easing:'ease-in-out'});
      }
      scheduleMoment();
    }, 19000 + Math.random()*36000);
  };
  if (!reduceMotion) scheduleMoment();
  motionPreference.addEventListener('change', () => { clearTimeout(momentTimer); if (!reduceMotion) scheduleMoment(); });

  // Progressive enhancement: no script or a failed image never hides the page.
  if (!reduceMotion && window.scrollY < 20) {
    const opening = document.createElement('div');
    opening.className = 'dream-opening'; opening.setAttribute('aria-hidden','true');
    opening.innerHTML = '<span>DREAM / 001</span>';
    document.body.append(opening);
    root.classList.add('dream-arriving');
    const image = new Image();
    image.src = getComputedStyle(document.querySelector('.hero-sky')).backgroundImage.slice(5,-2);
    const reveal = () => {
      root.classList.add('dream-awake');
      window.setTimeout(() => { opening.remove(); root.classList.remove('dream-arriving'); }, 2400);
    };
    Promise.race([image.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,300))]).then(reveal);
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((element) => { if(element !== heroCopy) revealObserver.observe(element); });
  heroCopy.classList.add('is-visible');
  document.querySelectorAll('.poster-entry').forEach((entry,index)=>entry.style.setProperty('--reveal-delay',`${index * 110}ms`));

  document.querySelectorAll('.poster-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (!finePointer || reduceMotion) return;
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - .5;
      const py = (event.clientY - rect.top) / rect.height - .5;
      hoveredCard = card; cardTX=px; cardTY=py; wake();
    });
    card.addEventListener('pointerleave', () => {
      cardTX=cardTY=0; wake();
    });
  });

  const view = document.querySelector('.memory-view');
  const viewImage = view.querySelector('.memory-art img');
  const viewNumber = view.querySelector('.memory-number');
  const viewTitle = view.querySelector('h2');
  const viewDescription = view.querySelector('.memory-info p');
  const closeButton = view.querySelector('.memory-close');
  let returnTarget = null;

  const animateFromCard = (card) => {
    if (reduceMotion) return;
    const source = card.querySelector('img').getBoundingClientRect();
    const target = viewImage.getBoundingClientRect();
    const dx = source.left - target.left;
    const dy = source.top - target.top;
    const sx = source.width / target.width;
    const sy = source.height / target.height;
    viewImage.animate([
      { transformOrigin: 'top left', transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})`, filter: 'brightness(.75)' },
      { transformOrigin: 'top left', transform: 'translate(0,0) scale(1)', filter: 'brightness(1)' }
    ], { duration: 760, easing: 'cubic-bezier(.18,.78,.18,1)', fill: 'both' });
    view.querySelector('.memory-info').animate([
      { opacity: 0, transform: 'translateY(24px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 650, delay: 220, easing: 'cubic-bezier(.2,.75,.15,1)', fill: 'both' });
  };

  const openMemory = (card) => {
    returnTarget = card;
    const sourceImage = card.querySelector('img');
    viewImage.src = sourceImage.src;
    viewImage.alt = sourceImage.alt;
    viewNumber.textContent = card.dataset.poster;
    viewTitle.textContent = card.dataset.title;
    viewDescription.textContent = card.dataset.description.replace('. ', '.\n');
    view.setAttribute('aria-hidden', 'false');
    view.classList.add('is-open');
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => {
      animateFromCard(card);
      closeButton.focus({ preventScroll: true });
    });
  };

  const closeMemory = () => {
    if (!view.classList.contains('is-open')) return;
    const destination = returnTarget?.querySelector('img')?.getBoundingClientRect();
    const source = viewImage.getBoundingClientRect();
    if (!reduceMotion && destination && source.width) {
      viewImage.animate([
        { transformOrigin: 'top left', transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transformOrigin: 'top left', transform: `translate(${destination.left-source.left}px,${destination.top-source.top}px) scale(${destination.width/source.width},${destination.height/source.height})`, opacity: .55 }
      ], { duration: 520, easing: 'cubic-bezier(.5,0,.35,1)', fill: 'both' });
    }
    view.classList.add('is-closing');
    view.classList.remove('is-open');
    view.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    window.setTimeout(() => {
      view.classList.remove('is-closing');
      viewImage.src = '';
      returnTarget?.focus({ preventScroll: true });
    }, reduceMotion ? 0 : 540);
  };

  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    view.classList.remove('is-open', 'is-closing');
    view.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    viewImage.src = '';
  });

  document.querySelectorAll('.poster-card').forEach((card) => card.addEventListener('click', () => openMemory(card)));
  closeButton.addEventListener('click', closeMemory);
  view.querySelector('.memory-backdrop').addEventListener('click', closeMemory);
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && view.classList.contains('is-open')) closeMemory();
    if (event.key === 'Tab' && view.classList.contains('is-open')) {
      event.preventDefault();
      closeButton.focus();
    }
  });

  const sound = document.querySelector('.sound-toggle');
  const soundStatus = document.querySelector('.sound-status');
  let soundTimer;
  sound.addEventListener('click', () => {
    window.clearTimeout(soundTimer);
    sound.querySelector('span').textContent = '—';
    soundStatus.textContent = 'Ambient audio is not connected yet.';
    sound.setAttribute('aria-label', 'Ambient audio is not connected yet');
    soundTimer = window.setTimeout(() => {
      sound.querySelector('span').textContent = 'OFF';
      sound.setAttribute('aria-label', 'Ambient sound is off');
    }, 1800);
  });

  if (finePointer) {
    document.querySelectorAll('.interactive').forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }
})();
