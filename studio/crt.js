import * as THREE from './vendor/math.r128.min.js';

const composition = document.querySelector('.crt-composition');
const wrapper = composition.parentElement;
const cabinet = composition.querySelector('.crt-cabinet');
const bezel = composition.querySelector('.crt-foreground-bezel');
function syncImage() {
  if (cabinet.currentSrc) bezel.setAttribute('href', cabinet.currentSrc);
}
cabinet.addEventListener('load', syncImage);
if (cabinet.complete) syncImage();

const screenEl = document.getElementById('crtScreen');
let canvas = document.getElementById('heroCanvas');
let projection;
new ResizeObserver(([entry]) => {
  const width = entry.contentRect.width;
  composition.style.transform = 'scale(' + width / 600 + ')';
  if (!projection && width) requestAnimationFrame(() => {
    // Some WebKit compositors flatten the projective terms.
    if (screenEl.getBoundingClientRect().width < wrapper.getBoundingClientRect().width * .46)
      screenEl.style.transform = 'matrix(.99,-.035,-.032,1.11,134,89)';
    projection = new DOMMatrix(getComputedStyle(screenEl).transform).inverse();
  });
}).observe(wrapper);

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

// An interrupted worker load must not launch the main-thread fallback on
// a page that is being discarded. Keep initialized scenes intact in BFCache.
let activeWorker;
let disposed = false;
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  disposed = true;
  near.disconnect();
  activeWorker?.terminate();
});

async function start() {
  if (disposed) return;
  const source = '/studio/crt-render.js';
  if (canvas.transferControlToOffscreen && window.Worker) {
    let worker, transferred = false;
    try {
      worker = activeWorker = new Worker('/studio/crt-worker.js', {type:'module'});
      await new Promise((resolve, reject) => {
        worker.onerror = reject;
        worker.onmessage = ({data}) => {
          if (data === 'loaded') {
            try {
              const target = canvas.transferControlToOffscreen();
              transferred = true;
              worker.postMessage({canvas: target}, [target]);
            } catch (error) { reject(error); }
          } else resolve();
        };
      });
      // Coalesce motion while a frame is rendering. Never queue stale poses.
      let busy = false, next;
      const send = pose => {
        if (busy) { next = pose; return; }
        busy = true;
        worker.postMessage(pose);
      };
      worker.onmessage = () => {
        busy = false;
        if (next) { const pose = next; next = null; send(pose); }
      };
      worker.onerror = null;
      return interact(send);
    } catch {
      worker?.terminate();
      activeWorker = null;
      if (disposed) return;
      if (transferred) {
        const replacement = canvas.cloneNode(false);
        canvas.replaceWith(replacement);
        canvas = replacement;
      }
    }
  }
  // Wait for an active document before fetching the fallback scripts.
  if (document.hidden) await new Promise(resolve => {
    document.addEventListener('visibilitychange', resolve, {once:true});
  });
  if (disposed) return;
  await Promise.all([loadScript('/studio/vendor/three.r128.min.js'), loadScript(source)]);
  if (disposed) return;
  interact(window.createScene(canvas));
}

const near = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  near.disconnect();
  start();
}, {rootMargin:'200px'});
near.observe(wrapper);

function interact(render) {
  const sculptureSpin = {quaternion:new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), -.45)};
  let width = 1, height = 1;
  const art = canvas.closest('.crt-wrap');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const autoSpeed = 2 * Math.PI / 25;
  const damping = 5;
  const axis = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const velocity = new THREE.Vector3();
  const previousPoint = new THREE.Vector3();
  const currentPoint = new THREE.Vector3();
  const delta = new THREE.Quaternion();

  function trackball(event, result){
    // Undo both responsive SVG scaling and the photographed screen perspective.
    const rect = art.getBoundingClientRect();
    const point = new DOMPoint((event.clientX - rect.left) * 600 / rect.width,
                               (event.clientY - rect.top) * 520 / rect.height);
    const local = projection.transformPoint(point);
    const x = (local.x / local.w - 150) / 125;
    const y = (125 - local.y / local.w) / 125;
    const distance = x * x + y * y;
    const z = distance <= 0.5 ? Math.sqrt(1 - distance) : 0.5 / Math.sqrt(distance);
    return result.set(x, y, z).normalize();
  }
  const recoveryFrom = new THREE.Quaternion();
  const recoveryTo = new THREE.Quaternion();
  let recoveryPending = false, recovering = false, recoveryStart = 0;
  let uprightYaw = -0.45;
  let pointer = null, lastMove = 0;
  let resumeAt = 0, visible = false, frame = 0, last = 0;

  function rotate(pitch, yaw){
    const angle = Math.hypot(pitch, yaw);
    if (!angle) return;
    axis.set(pitch / angle, yaw / angle, 0);
    sculptureSpin.quaternion.premultiply(turn.setFromAxisAngle(axis, angle)).normalize();
  }
  function schedule(){
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function draw(now){
    frame = 0;
    if (!visible || document.hidden) return;
    const seconds = last ? (now - last) / 1000 : 0;
    if (pointer === null && !reducedMotion.matches){
      const decay = Math.exp(-damping * seconds);
      const travel = (1 - decay) / damping;
      const speed = velocity.length();
      if (speed > 0.00001)
        sculptureSpin.quaternion.premultiply(turn.setFromAxisAngle(axis.copy(velocity).divideScalar(speed), speed * travel)).normalize();
      velocity.multiplyScalar(decay);
      if (recoveryPending && now >= resumeAt) {
        recoveryPending = false;
        recovering = true;
        recoveryStart = now;
        recoveryFrom.copy(sculptureSpin.quaternion);
        // The Y twist is the closest upright quaternion. At the upside-down
        // singularity retain the last reliable horizontal heading.
        const q = recoveryFrom;
        if (Math.hypot(q.y, q.w) > 0.0001) uprightYaw = 2 * Math.atan2(q.y, q.w);
        recoveryTo.setFromAxisAngle(axis.set(0, 1, 0), uprightYaw);
        velocity.set(0, 0, 0);
      }
      if (recovering) {
        const t = Math.min(1, (now - recoveryStart) / 1500);
        sculptureSpin.quaternion.slerpQuaternions(recoveryFrom, recoveryTo, t * t * (3 - 2 * t));
        if (t === 1) { recovering = false; resumeAt = now; }
      } else if (!recoveryPending) {
        const autoSeconds = Math.min(seconds, Math.max(0, now - resumeAt) / 1000);
        const ramp = Math.min(1, Math.max(0, now - resumeAt) / 700);
        rotate(0, autoSpeed * autoSeconds * ramp * ramp * (3 - 2 * ramp));
      }
    }
    last = now;
    render({width, height, quaternion:sculptureSpin.quaternion.toArray()});
    if (pointer === null && !reducedMotion.matches) schedule();
  }
  function refresh(){
    cancelAnimationFrame(frame);
    frame = last = 0;
    schedule();
  }
  canvas.addEventListener('pointerdown', event => {
    if (!projection || !event.isPrimary || event.button !== 0 || pointer !== null) return;
    recoveryPending = recovering = false;
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
    canvas.classList.add('dragging');
    velocity.set(0, 0, 0);
    trackball(event, previousPoint);
    lastMove = event.timeStamp;

  });
  function drag(event){
    if (event.pointerId !== pointer) return;
    trackball(event, currentPoint);
    delta.setFromUnitVectors(previousPoint, currentPoint);
    if (delta.w < 0) delta.set(-delta.x, -delta.y, -delta.z, -delta.w);
    const angle = 2 * Math.acos(THREE.MathUtils.clamp(delta.w, -1, 1));
    if (angle < 0.000001) return;
    const elapsed = Math.max(0.008, (event.timeStamp - lastMove) / 1000);
    axis.set(delta.x, delta.y, delta.z).normalize();
    velocity.lerp(axis.multiplyScalar(angle / elapsed), 1 - Math.exp(-elapsed / 0.06));
    velocity.clampLength(0, 6);
    sculptureSpin.quaternion.premultiply(delta).normalize();
    previousPoint.copy(currentPoint);
    lastMove = event.timeStamp;
    schedule();
  }
  function release(event){
    if (event.pointerId !== pointer) return;
    if (event.type === 'pointerup'){
      drag(event);
      velocity.multiplyScalar(Math.exp(-Math.max(0, event.timeStamp - lastMove) / 70));
    } else velocity.set(0, 0, 0);
    pointer = null;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    canvas.classList.remove('dragging');
    last = performance.now();
    resumeAt = last + 2000;
    recoveryPending = true;
    schedule();
  }
  canvas.closest('.crt-wrap').addEventListener('keydown', event => {
    const step = {ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[event.key];
    if (!step || pointer !== null) return;
    event.preventDefault();
    recovering = false;
    velocity.set(0,0,0);
    rotate(step[0]*0.16,step[1]*0.16);
    last = performance.now();
    resumeAt = last + 2000;
    recoveryPending = true;
    schedule();
  });
  canvas.addEventListener('pointermove', drag);
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(name, release);
  new ResizeObserver(([entry]) => {
    const scale = entry.contentRect.width / 600;
    const constrained = navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4;
    const density = Math.min(devicePixelRatio || 1, constrained ? 1.5 : 1.75);
    width = Math.max(1, Math.ceil(300 * scale * density));
    height = Math.max(1, Math.ceil(250 * scale * density));
    refresh();
  }).observe(art);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(art);
  document.addEventListener('visibilitychange', refresh);
  reducedMotion.addEventListener('change', refresh);
}
