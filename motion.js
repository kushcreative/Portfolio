import {
  animate,
  hover,
  press,
  scroll,
  stagger,
} from '/motion-13.1.1.min.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const spring = { type: 'spring', stiffness: 360, damping: 30, mass: 0.7 };

function elements(selector, root = document) {
  return [...root.querySelectorAll(selector)];
}

function unique(items) {
  return [...new Set(items.filter(Boolean))];
}

function markManaged(items) {
  items.forEach((item) => {
    item.dataset.motionManaged = 'true';
    if (item.classList.contains('reveal')) {
      item.style.transition = 'none';
      item.style.opacity = '1';
      item.style.transform = 'none';
      item.classList.add('vis', 'visible');
    }
  });
  return items;
}

// Build below-the-fold timelines one viewport ahead. Multiple timelines
// may share a target, so keep all callbacks until the first intersection.
const pendingScroll = new WeakMap();
const nearScroll = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const target = entry.target;
    nearScroll.unobserve(target);
    const starts = pendingScroll.get(target);
    pendingScroll.delete(target);
    starts?.forEach(start => start());
  }
}, {rootMargin: '100% 0px'});

function linkToScroll(targets, keyframes, options = {}) {
  const target = options.target;
  if (target && target.closest('section') && !target.closest('.hero, .page-hero, .contact-hero, .project-hero, .proj-hero')) {
    const items = Array.isArray(targets) ? targets : [targets];
    for (const item of items) if (item) item.dataset.motionManaged = 'true';
    let starts = pendingScroll.get(target);
    if (!starts) {
      starts = [];
      pendingScroll.set(target, starts);
      nearScroll.observe(target);
    }
    starts.push(() => bindScroll(targets, keyframes, options));
    return;
  }
  return bindScroll(targets, keyframes, options);
}

function bindScroll(targets, keyframes, options) {
  const items = markManaged((Array.isArray(targets) ? targets : [targets]).filter(Boolean));
  if (!items.length) return;

  const {
    target = items[0],
    offset = ['start end', 'start 0.58'],
    delay,
    ease = [0.22, 1, 0.36, 1],
  } = options;

  const animation = animate(items, keyframes, {
    duration: 1,
    delay,
    ease,
  });

  animation.pause();
  const stop = scroll((progress) => {
    animation.time = progress * animation.duration;
  }, { target, offset });
  return () => { stop(); animation.cancel(); };

}

function scrollReveal(items, options = {}) {
  const targets = items.filter(Boolean);
  if (!targets.length) return;

  const {
    target = targets[0],
    distance = 42,
    interval = 0.055,
    offset = ['start 0.96', 'start 0.58'],
    scale = 0.985,
  } = options;

  linkToScroll(
    targets,
    {
      opacity: [0, 1],
      y: [distance, 0],
      scale: [scale, 1],
    },
    {
      target,
      offset,
      delay: stagger(interval),
    }
  );
}

function initHeroScroll() {
  const studioHero = document.querySelector('.hero-left')?.closest('.hero');
  if (studioHero) {
    const eyebrow = studioHero.querySelector('.hero-eyebrow');
    const title = studioHero.querySelector('.hero-name');
    const positioning = studioHero.querySelector('.hero-positioning');
    const description = studioHero.querySelector('.hero-desc');
    const buttons = studioHero.querySelector('.hero-btns');
    const visual = studioHero.querySelector('.hero-right');

    linkToScroll(eyebrow, { opacity: [1, 0.28], y: [0, -26] }, {
      target: studioHero,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    linkToScroll(title, { y: [0, -78], scale: [1, 0.9], opacity: [1, 0.62] }, {
      target: studioHero,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    linkToScroll(positioning, { y: [0, -48], opacity: [1, 0.38] }, {
      target: studioHero,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    linkToScroll(description, { y: [0, -34], opacity: [1, 0.24] }, {
      target: studioHero,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    linkToScroll(buttons, { y: [0, -18], opacity: [1, 0.18] }, {
      target: studioHero,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    linkToScroll(visual, { y: [0, 84], x: [0, 18], scale: [1, 1.055], rotateZ: [0, 1.15] }, {
      target: studioHero,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
  }

  const tvaHero = document.querySelector('.site-main .hero');
  if (tvaHero) {
    const copy = tvaHero.querySelector(':scope > div:first-child');
    const cardStage = tvaHero.querySelector('.id-card-stage');
    const label = copy?.querySelector('.tech-label');
    const title = copy?.querySelector('.display');
    const description = copy?.querySelector('.lead');
    const roles = copy?.querySelector('.roles');
    const button = copy?.querySelector('.btn');

    if (copy) {
      markManaged([copy]);
      copy.style.opacity = '1';
      copy.style.transform = 'none';
    }
    if (cardStage) {
      markManaged([cardStage]);
      cardStage.style.opacity = '1';
      cardStage.style.transform = 'none';
    }

    linkToScroll(label, { opacity: [1, 0.25], y: [0, -22] }, {
      target: tvaHero,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    linkToScroll(title, { y: [0, -72], scale: [1, 0.91], opacity: [1, 0.58] }, {
      target: tvaHero,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    linkToScroll(description, { y: [0, -38], opacity: [1, 0.3] }, {
      target: tvaHero,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    linkToScroll(roles, { y: [0, -24], opacity: [1, 0.3] }, {
      target: tvaHero,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    linkToScroll(button, { y: [0, -12], opacity: [1, 0.2] }, {
      target: tvaHero,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    const compact = matchMedia('(max-width:540px), (max-height:540px) and (max-width:940px) and (pointer:coarse)');
    const stageMotion = () => linkToScroll(cardStage, {
      y: [0, 74], x: [0, compact.matches ? 0 : 16], scale: [1, 1.04], rotateZ: [0, 1.25]
    }, {
      target: tvaHero,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    let stopStage = stageMotion();
    compact.addEventListener('change', () => {
      stopStage?.();
      stopStage = stageMotion();
    });
  }
}

function initPageHeaderScroll() {
  const headers = unique(elements('.page-header, .page-hero, .contact-hero, .proj-hero, .project-hero'));

  headers.forEach((header) => {
    const title = header.querySelector('.page-title, .ch-title, .proj-title, .project-title, h1');
    const copy = header.querySelector('.page-desc, .ch-sub, .project-tagline, .proj-sub');
    const label = header.querySelector('.eyebrow, .ch-label, .proj-label, .tech-label');
    const number = header.querySelector('.file-number');
    const visual = header.querySelector('canvas, .project-visual, img');

    linkToScroll(title, { y: [0, -64], scale: [1, 0.94], opacity: [1, 0.6] }, {
      target: header,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    linkToScroll(copy, { y: [0, -30], opacity: [1, 0.38] }, {
      target: header,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    linkToScroll(label, { y: [0, -18], opacity: [1, 0.3] }, {
      target: header,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    linkToScroll(number, { y: [0, 84], rotateZ: [0, 2.5] }, {
      target: header,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
    linkToScroll(visual, { y: [0, 46], scale: [1, 1.035] }, {
      target: header,
      offset: ['start start', 'end start'],
      ease: 'linear',
    });
  });
}

function initSectionScroll() {
  const sections = unique(elements('main section, .site-main section')).filter(
    (section) =>
      !section.closest('.id-card-scene') &&
      !section.matches('.hero, .page-hero, .contact-hero, .project-hero, .proj-hero, .scroll-swap-wrap')
  );

  sections.forEach((section) => {
    linkToScroll(section, { opacity: [0.72, 1], y: [30, 0], scale: [0.992, 1] }, {
      target: section,
      offset: ['start 0.98', 'start 0.58'],
    });
  });

  const titles = unique(elements('.sec-title, .section-title')).filter(
    (title) => !title.closest('.hero, .page-hero, .contact-hero, .project-hero, .proj-hero')
  );

  titles.forEach((title) => {
    linkToScroll(title, { opacity: [title.matches('.sec-title') ? 0.85 : 0.2, 1, 0.96], y: [48, 0, -18], scale: [0.965, 1, 0.99] }, {
      target: title,
      offset: ['start 1', 'start 0.88', 'end 0.12'],
      ease: 'linear',
    });
  });
}

function initWorkScroll() {
  const groups = [
    ['.gallery-cell', ':scope > .pdf-preview'],
    ['.projects-grid', ':scope > .proj-card'],
    ['.work-grid', ':scope > .work-card'],
    ['.grid.cols-2', ':scope > .record, :scope > .line-cell > .record'],
  ];

  groups.forEach(([containerSelector, childSelector]) => {
    elements(containerSelector).forEach((container) => {
      const cards = elements(childSelector, container);
      cards.forEach((card, index) => {
        const angle = index % 2 === 0 ? -1.15 : 1.15;
        linkToScroll(
          card,
          {
            opacity: [0, 1, 1],
            y: [58, 0, -12],
            scale: [0.968, 1, 1],
            rotateZ: [angle, 0, -angle * 0.18],
          },
          {
            target: container,
            offset: ['start 0.96', 'center 0.54'],
            delay: index * 0.065,
          }
        );
      });
    });
  });

  const cards = unique(elements('.proj-card, .work-card, .record'));
  cards.forEach((card) => {
    const media = card.querySelector('.proj-thumb, canvas, img');
    if (!media) return;
    linkToScroll(media, { y: [-14, 16], scale: [1.025, 1.025] }, {
      target: card,
      offset: ['start end', 'end start'],
      ease: 'linear',
    });
  });

  unique(elements('.project-visual, .video-wrap, .branding-item, .gallery-item')).forEach((visual, index) => {
    linkToScroll(visual, {
      y: [-12, 18],
      scale: [1.012, 1.028],
      rotateZ: [index % 2 ? 0.35 : -0.35, 0],
    }, {
      target: visual,
      offset: ['start end', 'end start'],
      ease: 'linear',
    });
  });
}

function initContactScroll() {
  const form = document.querySelector('#contactForm');
  if (!form) return;

  const fields = elements(
    ':scope > .reveal, :scope > .form-row, :scope > .field, :scope > .btn, :scope > .tech-label',
    form
  );

  scrollReveal(fields, {
    target: form,
    distance: 44,
    interval: 0.075,
    offset: ['start 0.96', 'center 0.66'],
    scale: 0.99,
  });
}

function initRemainingScrollReveals() {
  elements('.reveal:not([data-motion-managed])').forEach((item) => {
    const horizontal = item.classList.contains('up');
    linkToScroll(
      item,
      {
        opacity: [0, 1],
        x: horizontal ? [-30, 0] : 0,
        y: horizontal ? 0 : [36, 0],
        scale: [0.988, 1],
      },
      {
        target: item,
        offset: ['start 0.96', 'start 0.66'],
      }
    );
  });
}

function initNavigationAndButtons() {
  const navLinks = elements('.nav-links a, .topnav a, .rail-nav a, footer nav a');
  if (navLinks.length) {
    hover(navLinks, (link) => {
      animate(link, { y: -1 }, spring);
      return () => animate(link, { y: 0 }, spring);
    });
  }

  const controls = elements(
    '.btn, .btn-fill, .btn-outline, .nav-cta, .btn-process, .btn-view-proj, .form-submit, .filter-btn, .text-button, .text-link, .section-link'
  );

  if (controls.length) {
    hover(controls, (control) => {
      if (control.disabled) return;
      animate(control, { y: -2, scale: 1.012 }, spring);
      return () => animate(control, { y: 0, scale: 1 }, spring);
    });

    press(controls, (control) => {
      if (control.disabled) return;
      animate(control, { scale: 0.975 }, { type: 'spring', stiffness: 520, damping: 32 });
      return () => animate(control, { scale: 1 }, spring);
    });
  }
}

function initTVACard() {
  const scene = document.querySelector('[data-tva-id-card]');
  const card = scene?.querySelector('.tva-id-card');
  if (!scene || !card) return;

  // Scale the complete scene, including perspective and edge depth, as one unit.
  const stage = scene.parentElement;
  new ResizeObserver(([entry]) => {
    stage.style.setProperty('--mobile-scale', entry.contentRect.width / 320);
  }).observe(stage);

  scene.addEventListener('dragstart', event => event.preventDefault());
  scene.addEventListener('selectstart', event => event.preventDefault());

  const rotation = { x: 0, y: 0 };
  let pendingTouch = null;
  let pointer = null, startX = 0, startY = 0, startRotationX = 0, startRotationY = 0;
  let moved = false, suppressClick = false, resumeAt = 0, lastTime = 0, frame = 0;
  let flip = null, recovery = null, hoverX = 0, hoverTarget = 0;
  const profile = scene.querySelector('.id-card-profile dl');
  profile.id = 'card-profile';
  const hint = stage.querySelector('.id-card-hint');
  if (hint) {
    hint.id = 'card-hint';
    scene.setAttribute('aria-describedby', hint.id);
  }
  const paint = () => {
    card.style.transform = `rotateX(${rotation.x + hoverX}deg) rotateY(${rotation.y}deg)`;
    const back = Math.abs(Math.round(rotation.y / 180)) % 2 === 1;
    if (scene.getAttribute('aria-pressed') === String(back)) return;
    scene.setAttribute('aria-pressed', String(back));
    if (back) scene.removeAttribute('aria-labelledby');
    else scene.setAttribute('aria-labelledby', profile.id + ' ' + scene.id);
    scene.setAttribute('aria-label', 'TVA identification card, ' + (back ? 'back' : 'front') + '. Press Enter to flip.');
  };
  const draw = now => {
    frame = 0;
    if (document.hidden || pendingTouch) return;
    const elapsed = lastTime ? Math.min(now - lastTime, 100) : 0;
    lastTime = now;
    if (recovery && pointer === null && now >= recovery.start) {
      if (!recovery.from) {
        recovery.from = { x: rotation.x, y: rotation.y };
        recovery.targetY = Math.round(rotation.y / 360) * 360;
      }
      const t = reducedMotion ? 1 : Math.min(1, (now - recovery.start) / 1500);
      const progress = t * t * (3 - 2 * t);
      rotation.x = recovery.from.x * (1 - progress);
      rotation.y = recovery.from.y + (recovery.targetY - recovery.from.y) * progress;
      if (t === 1) {
        recovery = null;
        resumeAt = now;
      }
    } else if (flip) {
      const t = Math.min(1, (now - flip.start) / 500);
      rotation.y = flip.from + 180 * (t * t * (3 - 2 * t));
      if (t === 1) { flip = null; resumeAt = now + 2000; }
    } else if (!recovery && pointer === null && !reducedMotion && now > resumeAt) {
      const ramp = Math.min(1, (now - resumeAt) / 500);
      rotation.y += elapsed * 360 / 25000 * ramp;
    }
    hoverX += (hoverTarget - hoverX) * (1 - Math.exp(-elapsed / 160));
    paint();
    if (!reducedMotion || flip || recovery) frame = requestAnimationFrame(draw);
  };
  // Pause only the ID card while its stage is outside the viewport.
  let inView = false;
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) wake();
    else {
      cancelAnimationFrame(frame);
      frame = lastTime = 0;
    }
  }).observe(stage);
  function wake() {
    if (inView && !frame && !document.hidden) { lastTime = 0; frame = requestAnimationFrame(draw); }
  }
  function toggleFace() {
    recovery = null;
    flip = { from: rotation.y, start: performance.now() };
    wake();
  }
  function finishTouchIntent() {
    const pause = performance.now() - pendingTouch.start;
    if (flip) flip.start += pause;
    if (recovery) recovery.start += pause;
    pendingTouch = null;
    wake();
  }
  function beginDrag(event, x, y) {
    pointer = event.pointerId;
    flip = null;
    recovery = null;
    moved = false;
    startX = x; startY = y;
    startRotationX = rotation.x; startRotationY = rotation.y;
    scene.classList.add('is-dragging');
    scene.setPointerCapture(pointer);
  }
  scene.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer !== null) return;
    suppressClick = false;
    if (event.pointerType === 'touch') {
      pendingTouch = { start: performance.now(), id: event.pointerId, x: event.clientX, y: event.clientY };
      return;
    }
    beginDrag(event, event.clientX, event.clientY);
  });
  scene.addEventListener('pointermove', event => {
    if (pendingTouch?.id === event.pointerId) {
      const { x, y } = pendingTouch;
      const dx = Math.abs(event.clientX - x), dy = Math.abs(event.clientY - y);
      if (Math.max(dx, dy) < 8) return;
      finishTouchIntent();
      if (dx <= dy * 1.2) {
        suppressClick = true;
        return;
      }
      beginDrag(event, x, y);
    }
    if (pointer === null && event.pointerType === 'mouse') {
      const bounds = scene.getBoundingClientRect();
      hoverTarget = -((event.clientY - bounds.top) / bounds.height - .5) * 7;
      wake();
      return;
    }
    if (event.pointerId !== pointer) return;
    const dx = event.clientX - startX, dy = event.clientY - startY;
    if (Math.hypot(dx, dy) > 7) moved = true;
    if (event.pointerType !== 'touch') rotation.x = Math.max(-18, Math.min(18, startRotationX - dy * .2));
    rotation.y = startRotationY + dx * .72;
    paint();
    if (event.pointerType !== 'touch' && Math.abs(dx) > Math.abs(dy)) event.preventDefault();
  });
  function release(event) {
    // Taking capture from the touched face fires a bubbling loss on that child.
    if (event.type === 'lostpointercapture' && event.target !== scene) return;
    if (pendingTouch?.id === event.pointerId) finishTouchIntent();
    if (event.pointerId !== pointer) return;
    pointer = null;
    scene.classList.remove('is-dragging');
    suppressClick = moved || event.type !== 'pointerup';
    if (scene.hasPointerCapture(event.pointerId)) scene.releasePointerCapture(event.pointerId);
    resumeAt = performance.now() + 2000;
    if (moved) {
      recovery = { start: resumeAt, from: null };
    }
    wake();
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    scene.addEventListener(type, release);
  scene.addEventListener('pointerleave', () => { hoverTarget = 0; wake(); });
  scene.addEventListener('click', event => {
    if (suppressClick) { suppressClick = false; event.preventDefault(); return; }
    toggleFace();
  });
  scene.addEventListener('keydown', event => {
    if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) {
      event.preventDefault(); toggleFace();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0; lastTime = 0;
      pendingTouch = null; pointer = null; scene.classList.remove('is-dragging');
    } else { resumeAt = performance.now() + 2000; wake(); }
  });
  paint();
  wake();
}

function showReducedMotionContent() {
  elements('.reveal').forEach((item) => {
    item.style.opacity = '1';
    item.style.transform = 'none';
    item.classList.add('vis', 'visible');
  });
  document.documentElement.dataset.motion = 'reduced';
}

function initMotion() {
  if (reducedMotion) {
    showReducedMotionContent();
    initTVACard();
    return;
  }

  document.documentElement.dataset.motion = 'scroll';
  initHeroScroll();
  initPageHeaderScroll();
  initSectionScroll();
  initWorkScroll();
  initContactScroll();
  initRemainingScrollReveals();
  initNavigationAndButtons();
  initTVACard();
}

if (document.readyState !== 'complete') {
  document.addEventListener('DOMContentLoaded', initMotion, { once: true });
} else {
  initMotion();
}
