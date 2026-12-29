// The clock and the hands of every scene: canvas size, story (open -> rest -> fly -> rest), quality, touch, pause, clean end.
// createStage(canvas, options, setup). setup(gl, s) gives back { draw, resize, touch, anchors, destroy }.
//   host         element that listens for touch and mouse (links and buttons in it are left alone)
//   frame()      { x, y, r, wide }: middle and radius of the moon in page pixels, measured from the top left of the canvas
//   open         true: play the opening. false: start at rest
import { clamp, ease, compiled } from './gl';
export const FADE = 0.45;
const LEAVE_ALONE = 'a,button,input,select,textarea,label,[role=button]';

export function createStage(canvas, options, setup) {
  const o = { host: canvas, rtl: false, open: true, openSeconds: 2.6, flySeconds: 7.5, quality: 'auto', maxPixels: 2.3e6, idleFps: 0, preserve: false, frame: null, ...options };
  const small = Math.min(innerWidth, innerHeight) < 700;
  if (!o.idleFps && small) o.idleFps = 30;
  // 0 = small phones, 1 = most phones, 2 = strong phones and computers
  const weak = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: !weak, depth: true, stencil: false, powerPreference: 'default', preserveDrawingBuffer: o.preserve, failIfMajorPerformanceCaveat: !o.software });
  if (!gl) throw new Error('webgl2 missing');

  const fns = {}, emit = (name, x) => fns[name]?.forEach((f) => f(x));
  const on = (name, f) => { (fns[name] ||= new Set()).add(f); return () => fns[name].delete(f); };
  let auto = o.quality === 'auto', drops = 0, shrink = 1;
  const s = { gl, w: 1, h: 1, cw: 1, ch: 1, dpr: 1, q: auto ? (weak ? 0 : small ? 1 : 2) : o.quality, time: 0, phase: o.open ? 'open' : 'rest', open: o.open ? 0 : 1, fly: 0, rest: 1, fade: 1, yaw: 0, pitch: 0, rtl: o.rtl, wide: true, frame: null, ripples: [], options: o };
  let since = o.open ? 0 : 3, next = null, raf = 0, last = 0, running = false, visible = !document.hidden, onscreen = true, held = false, dead = false, scene = null, ready = false;
  let fresh = false, busy = false; // fresh: the canvas shows the size, the place and the quality of this moment. busy: a frame is being made, it draws by itself

  // A new size empties the canvas. So the picture is drawn again in the same moment, also while the scene runs: the next frame would be too late, and the screen would show a black picture in between.
  // That drawing does not move the story on. A second call for the same change (the page calls resize() too) finds the picture fresh and draws nothing.
  function resize() {
    if (dead || !canvas.isConnected) return;
    const cw = Math.max(1, canvas.clientWidth), ch = Math.max(1, canvas.clientHeight);
    let d = Math.min(devicePixelRatio || 1, [1, 1.4, 2][s.q]); d = Math.min(d, Math.sqrt((o.maxPixels * [0.4, 0.65, 1][s.q]) / (cw * ch))) * shrink;
    const w = Math.round(cw * d), h = Math.round(ch * d), sized = canvas.width !== w || canvas.height !== h, f = s.frame;
    if (sized) { canvas.width = w; canvas.height = h; warm = 0; } // warm: the frames around a change of size say nothing about the speed of the device
    const frame = o.frame?.() || { x: cw / 2, y: ch * 0.35, r: Math.min(cw, ch) * 0.12, wide: cw > ch };
    if (sized || !f || cw !== s.cw || ch !== s.ch || frame.x !== f.x || frame.y !== f.y || frame.r !== f.r || frame.wide !== f.wide) fresh = false;
    Object.assign(s, { w, h, cw, ch, dpr: d, frame, wide: frame.wide }); scene?.resize(s); if (ready && !fresh && !busy && (sized || !running)) paint();
  }
  const phase = (p) => { s.phase = p; since = 0; emit('state', p); };
  function story(dt) {
    since += dt;
    if (s.phase === 'open') { s.open = clamp(since / o.openSeconds); if (s.open >= 1) { phase('rest'); since = 3; s.rest = 1; } }
    else if (s.phase === 'fly') { s.fly = clamp(since / o.flySeconds); emit('progress', s.fly); if (s.fly >= 1) { s.rest = 0; phase('rest'); } }
    else s.rest = clamp(since / 3);
    if (next) { next.t += dt; if (next.t >= FADE && !next.done) { next.done = true; next.run(); } s.fade = next.done ? ease(FADE, FADE * 2.2, next.t) : 1 - ease(0, FADE, next.t); if (next.t > FADE * 2.2) { next = null; s.fade = 1; } }
    s.yaw += (drag.yaw - s.yaw) * (1 - Math.exp(-dt * 5)); s.pitch += (drag.pitch - s.pitch) * (1 - Math.exp(-dt * 5));
    if (!drag.on) { const k = Math.exp(-dt * 0.55); drag.yaw *= k; drag.pitch *= k; }
    s.ripples = s.ripples.filter((r) => s.time - r.t < 6);
  }
  function paint() { scene.draw(s); emit('frame', scene.anchors(s)); fresh = true; }
  function render(dt) { s.time += dt; story(dt); paint(); if (!ready) { ready = true; emit('ready'); } }

  // Quality follows the measured time between frames: it drops fast and never climbs back after a drop
  let acc = 0, n = 0, warm = 0;
  function judge(ms) {
    if (!auto || ms > 400) return; if (warm < 4) { warm++; return; }
    acc += ms; n++; if (acc < 600 || n < 5) return; const avg = acc / n; acc = n = 0;
    if (avg > 25 && s.q > 0) { drops++; setQuality(s.q - 1, true); }
    else if (avg > 31 && s.q === 0) {
      if (shrink > 0.6) { shrink = Math.max(0.55, shrink * (avg > 60 ? 0.62 : 0.8)); warm = 0; resize(); emit('quality', -1); }
      else if (avg > 48 && s.phase !== 'fly') { held = true; sync(); emit('slow'); }
    } else if (avg < 17.6 && s.q === 0 && !drops && !weak && shrink === 1) setQuality(1, true);
  }
  function setQuality(v, keep) { auto = v === 'auto' || !!keep; if (v === 'auto') return; s.q = clamp(v, 0, 2); warm = 0; fresh = false; resize(); emit('quality', s.q); }
  function tick(now) {
    raf = requestAnimationFrame(tick); const ms = now - last;
    const idle = o.idleFps && s.phase === 'rest' && s.rest >= 1 && !drag.on && !next && Math.abs(drag.yaw - s.yaw) < 0.01 && !s.ripples.length;
    if (idle && ms < 1000 / o.idleFps - 5) return;
    last = now; busy = true; if (!idle || ms > 48) judge(ms); busy = false; render(Math.min(ms / 1000, 0.05));
  }
  function sync() {
    const go = ready && visible && onscreen && !held && !dead;
    if (go && !running) { running = true; last = performance.now(); warm = 0; raf = requestAnimationFrame(tick); } else if (!go && running) { running = false; cancelAnimationFrame(raf); }
  }

  // Sideways drag turns the camera. Up and down belongs to the page (touch-action: pan-y in the style sheet).
  const drag = { on: false, look: false, yaw: 0, pitch: 0, x: 0, y: 0, moved: 0, t: 0 };
  const off = new AbortController(), listen = (el, name, f, more) => el.addEventListener(name, f, { signal: off.signal, passive: true, ...more });
  const place = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  listen(o.host, 'pointerdown', (e) => {
    if (e.button || e.target.closest?.(LEAVE_ALONE)) return;
    Object.assign(drag, { on: true, look: !(e.pointerType === 'mouse' && e.target.closest?.('h1,h2,h3,p,span')), x: e.clientX, y: e.clientY, moved: 0, t: performance.now() });
  });
  listen(window, 'pointermove', (e) => {
    if (!drag.on) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (!drag.look) return;
    drag.yaw = clamp(drag.yaw + (dx / s.cw) * 1.6, -1, 1); if (e.pointerType === 'mouse') drag.pitch = clamp(drag.pitch + (dy / s.ch) * 1.2, -1, 1);
    if (drag.moved > 24) emit('drag');
  });
  const up = (e) => { if (!drag.on) return; drag.on = false; if (e.type === 'pointerup' && drag.moved < 9 && performance.now() - drag.t < 400) ripple(...place(e)); };
  listen(window, 'pointerup', up); listen(window, 'pointercancel', up);
  function ripple(x, y) { const at = scene?.touch(x, y); if (!at) return; s.ripples.push({ t: s.time, p: at }); if (s.ripples.length > 4) s.ripples.shift(); emit('ripple'); }

  listen(document, 'visibilitychange', () => { visible = !document.hidden; sync(); });
  const io = new IntersectionObserver((all) => { onscreen = all[all.length - 1].isIntersecting; sync(); }, { threshold: 0.02 }); io.observe(canvas);
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  listen(canvas, 'webglcontextlost', (e) => { e.preventDefault(); if (dead) return; held = true; sync(); emit('lost'); }, { passive: false });

  const api = {
    on, ripple, resize, setQuality: (v) => setQuality(v), get state() { return s; },
    play() { if (!ready || s.phase === 'fly' || next) return; const go = () => { s.open = 1; s.fly = 0; phase('fly'); }; go(); },
    skip() { if (s.phase === 'fly' && !next) next = { t: 0, run: () => { s.fly = 1; phase('rest'); since = 3; s.rest = 1; emit('progress', 1); } }; },
    pause() { held = true; sync(); }, resume() { held = false; sync(); },
    /** for the still pictures and the tests: jump to a moment and draw it once. seek('fly', 0.5) */
    seek(p, k = 1, time = 11) { held = true; sync(); Object.assign(s, { phase: p, time, open: p === 'open' ? k : 1, fly: p === 'fly' ? k : 0, rest: p === 'rest' ? k : 1, fade: 1 }); since = p === 'open' ? k * o.openSeconds : p === 'fly' ? k * o.flySeconds : k * 3; drag.yaw = s.yaw; render(0); emit('state', p); if (p === 'fly') emit('progress', k); },
    look(y, p = 0) { s.yaw = drag.yaw = y; s.pitch = drag.pitch = p; },
    destroy() { if (dead) return; dead = true; sync(); off.abort(); io.disconnect(); ro.disconnect(); scene?.destroy?.(); for (const k in fns) fns[k].clear(); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.width = canvas.height = 1; },
  };
  Promise.resolve(setup(gl, s)).then(async (x) => {
    await compiled(gl); if (dead || gl.isContextLost()) return;
    gl.todo?.forEach((f) => f()); gl.todo = null; scene = x; resize(); render(0); emit('state', s.phase); sync();
  }).catch((e) => { if (!dead) emit('error', e); });
  return api;
}
