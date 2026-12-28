// The plane of the logo when it has left the top picture and guides the visitor down the page (components/scene/Guide.tsx).
// A very small drawing surface that the page moves along with the plane: only this little square is drawn, never the whole screen.
// The plane is the one of the day scene (day.js): the same drawing, the same shape in light 3D, the same light.
import { program, compiled } from './gl';
import { camera } from './parts';
import { logoPlane, planeDrawing } from './day';

const MAX = 48; // points of the smoke trail

/** canvas: a square. draw() takes everything in page pixels, counted from the middle of the square. */
export async function createGuide(canvas, url = '/scene/logo-day.svg') {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, depth: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) throw new Error('webgl2 missing');
  const plane = logoPlane(gl, (await planeDrawing(url)).shape);
  // the smoke: a soft band behind the plane, widest and faintest at its old end. a = place in the square (-1 to 1), b = across (-1 to 1) and how much is left of it (1 to 0)
  const smoke = program(gl, 'layout(location=0)in vec2 a;layout(location=1)in vec2 b;out vec2 v;void main(){v=b;gl_Position=vec4(a,0.,1.);}',
    'in vec2 v;uniform vec3 uCol;void main(){float al=smoothstep(1.,.25,abs(v.x))*v.y*v.y*.8;o=vec4(mix(uCol,uCol*.93,smoothstep(.1,-.9,v.x))*al,al);}', ['a', 'b']);
  const data = new Float32Array(MAX * 2 * 4), vao = gl.createVertexArray(), buf = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8); gl.bindVertexArray(null);
  await compiled(gl);
  let lost = false; canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  return {
    get lost() { return lost; },
    /** len: length of the plane. angle: where its nose points (0 = to the right, counted towards the top of the page). bank: how much it leans in a curve. flat: 1 = the flat drawing as on the globe, 0 = in flight.
        trail: where it was, newest first, as [x, y, left] with x, y from the plane (y down, as on the page) and left = how much of that puff is left (1 to 0). color: the smoke. pale: light wings, for dark ground */
    draw({ len, angle, bank = 0, flat = 0, trail = [], color = [1, 1, 1], pale = 0 }) {
      if (lost) return;
      const n = canvas.width, half = canvas.clientWidth / 2;
      gl.viewport(0, 0, n, n); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const k = Math.min(trail.length, MAX);
      if (k > 1) {
        for (let i = 0; i < k; i++) {
          const p = trail[i], q = trail[Math.min(k - 1, i + 1)], r = trail[Math.max(0, i - 1)], dx = r[0] - q[0], dy = r[1] - q[1], d = Math.hypot(dx, dy) || 1, w = len * (0.05 + 0.22 * (1 - p[2])), nx = (-dy / d) * w, ny = (dx / d) * w;
          data.set([(p[0] + nx) / half, -(p[1] + ny) / half, -1, p[2], (p[0] - nx) / half, -(p[1] - ny) / half, 1, p[2]], i * 8);
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, k * 8));
        gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); smoke.set({ uCol: color }); gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, k * 2);
      }
      // The eye is four plane lengths above the page, so the near wing is a little bigger than the far one: real perspective. In flight the nose points slightly into the page
      const f = (len / half) * (n / 2) * 4, cam = camera({ f, cx: n / 2, cy: n / 2, w: n, h: n, near: 0.1, far: 50 }), c = Math.cos(angle), s = Math.sin(angle);
      plane.draw(cam, { pos: [0, 0, -4], fwd: [c, s, -0.16 * (1 - flat)], up: [0, 0, 1], bank: bank * (1 - flat), size: 1, lit: 0.7 * (1 - flat), pale });
    },
    destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

const ease = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // the short way round

/**
 * The guide itself. The scroll drives the plane: scroll down and it flies on, scroll up and it flies back, stop and it glides out and waits.
 * It takes its way from the page as it is: the pictures of the three services (data-guide="need"), the circles of the step line (data-guide="route", data-guide-mark).
 * Between two stops it flies straight when no word or button lies on that line; else through a free gap; else round the outside of the screen. So it never lies over words.
 * scene: the live scene of the top picture (it gives the plane away and takes it back). layer: a fixed box over the page that catches no click.
 */
export async function startGuide(scene, layer) {
  const canvas = document.createElement('canvas'); layer.append(canvas);
  const art = await createGuide(canvas), main = document.getElementById('main'), route = main.querySelector('[data-guide="route"]');
  let nodes = [], cards = [], marks = [], pics = [], home = null, side = 0, vh = innerHeight, len = 72;
  let out = false, q = 0, hop = null, from = null, angle = 0, bank = 0, was = null, trail = [], tint = 0, raf = 0, last = 0, near = -1, shown = false, dead = false, yielded = false, tip = -1;

  /** every word and button of the page, as boxes in page pixels */
  function words(sy) {
    const all = [], add = (r) => r.width > 2 && r.height > 2 && all.push([r.left, r.top + sy, r.right, r.bottom + sy]), walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT), range = document.createRange();
    for (let n; (n = walk.nextNode());) { if (!n.nodeValue.trim() || n.parentElement.closest('[aria-hidden="true"],.sr-only')) continue; range.selectNodeContents(n); for (const r of range.getClientRects()) add(r); }
    for (const e of main.querySelectorAll('a.btn,button,[data-office-hours]')) add(e.getBoundingClientRect());
    return all;
  }
  function measure() {
    if (dead || !home) return;
    const sy = scrollY, vw = document.documentElement.clientWidth, rtl = getComputedStyle(main).direction === 'rtl'; vh = innerHeight; len = vw < 760 ? 48 : 72;
    const rho = len * 0.62, all = words(sy), box = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top + sy, r.right, r.bottom + sy]; };
    // is a place free: no word or button nearer than the plane is big
    const free = (x, y) => !all.some((r) => x > r[0] - rho && x < r[2] + rho && y > r[1] - rho && y < r[3] + rho);
    const clear = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (rho * 0.5)) + 1; for (let i = 0; i <= n; i++) if (!free(mix(a.x, b.x, i / n), mix(a.y, b.y, i / n))) return false; return true; };
    const s = side; side = Math.round(Math.max(len, home.len) * 3.4); if (s !== side) { const d = Math.min(devicePixelRatio || 1, 2); canvas.style.width = canvas.style.height = side + 'px'; canvas.width = canvas.height = Math.round(side * d); }
    const hero = document.querySelector('[data-scene] canvas')?.getBoundingClientRect(); if (!hero) return;
    const stops = [{ x: hero.left + home.x, y: hero.top + sy + home.y, s: 0 }];
    // beside each service: over its picture, on the side away from the edge of the page
    cards = [...main.querySelectorAll('[data-guide="need"]')]; pics = [box(document.querySelector('[data-scene]'))];
    // It visits them in their order, one after the other, while the part of the page with the three comes up the screen
    const spots = cards.map((c) => { const r = box(c.querySelector('picture')?.parentElement || c), w = r[2] - r[0]; pics.push(r); return { x: mix(r[0], r[2], w < 220 ? 0.5 : rtl ? 0.28 : 0.72), y: mix(r[1], r[3], 0.5) }; }), ys = spots.map((p) => p.y), first = Math.min(...ys) - vh * 0.5, lastS = Math.max(...ys) - vh * 0.42;
    spots.forEach((p, i) => stops.push({ ...p, s: mix(first, lastS, spots.length > 1 ? i / (spots.length - 1) : 0.5), card: i }));
    // along the step line, from the first circle to the last. A line that lies across the page comes up the screen while the plane flies along it
    marks = route ? [...route.querySelectorAll('[data-guide-mark]')] : [];
    const at = marks.map((m) => { const r = box(m); return { x: (r[0] + r[2]) / 2, y: (r[1] + r[3]) / 2 }; }), across = at.length > 1 && Math.abs(at[at.length - 1].y - at[0].y) < 8;
    at.forEach((p, i) => stops.push({ ...p, s: p.y - vh * (across ? 0.66 - (0.33 * i) / (at.length - 1) : 0.48), mark: i, line: true }));
    if (at.length > 1) { // it comes in along the line and flies on a little after the last circle, where there is room: so it never rests on an icon at the end
      const i = stops.findIndex((p) => p.mark === 0), n = at.length - 1, d = Math.hypot(at[1].x - at[0].x, at[1].y - at[0].y), ux = (at[1].x - at[0].x) / d, uy = (at[1].y - at[0].y) / d;
      const run = [1.3, 0.9].map((k) => ({ x: at[0].x - ux * len * k, y: at[0].y - uy * len * k })).find((p) => free(p.x, p.y)), on = [1.1, 0.9].map((k) => ({ x: at[n].x + ux * len * k, y: at[n].y + uy * len * k })).find((p) => free(p.x, p.y));
      if (on) stops.push({ ...on, s: stops[stops.length - 1].s + len * 0.8, line: true });
      if (run) stops.splice(i, 0, { ...run, s: stops[i].s - len * 0.9, line: true });
    }
    // the way between two stops
    nodes = [stops[0]];
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1], b = stops[i], via = [];
      if (!clear(a, b)) {
        const mid = (a.x + b.x) / 2; let best = null;
        for (let x = rho + 4; x < vw - rho - 4; x += 8) if ((best === null || Math.abs(x - mid) < Math.abs(best - mid)) && clear(a, { x, y: a.y }) && clear({ x, y: a.y }, { x, y: b.y }) && clear({ x, y: b.y }, b)) best = x;
        const x = best ?? (mid > vw / 2 ? vw + len : -len); // no gap: round the outside of the screen
        if (Math.abs(x - a.x) > 4) via.push({ x, y: a.y }); if (Math.abs(x - b.x) > 4) via.push({ x, y: b.y });
      }
      const pts = [a, ...via, b]; let total = 0; const d = pts.map((p, j) => (j ? (total += Math.hypot(p.x - pts[j - 1].x, p.y - pts[j - 1].y)) : 0));
      via.forEach((p, j) => nodes.push({ ...p, s: mix(a.s, b.s, d[j + 1] / total) })); nodes.push(b);
    }
    for (let i = 1; i < nodes.length; i++) nodes[i].s = Math.max(nodes[i].s, nodes[i - 1].s + Math.max(24, Math.hypot(nodes[i].x - nodes[i - 1].x, nodes[i].y - nodes[i - 1].y) * 0.2));
    // beside each service it waits a moment, for a short piece of the scrolling, before it flies on
    for (let i = nodes.length - 1; i > 0; i--) if (nodes[i].card !== undefined) nodes.splice(i + 1, 0, { x: nodes[i].x, y: nodes[i].y, s: nodes[i].s + Math.min(vh * 0.06, ((nodes[i + 1]?.s ?? nodes[i].s + 200) - nodes[i].s) * 0.4), stay: true });
    wake();
  }
  /** where the plane is on the page when the page is scrolled to v */
  function place(v) {
    const n = nodes.length; if (v <= nodes[0].s) return nodes[0]; if (v >= nodes[n - 1].s) return nodes[n - 1];
    let i = 1; while (v > nodes[i].s) i++;
    const p0 = nodes[Math.max(0, i - 2)], p1 = nodes[i - 1], p2 = nodes[i], p3 = nodes[Math.min(n - 1, i + 1)], t = (v - p1.s) / (p2.s - p1.s), t2 = t * t, t3 = t2 * t;
    if (p2.stay) return p1;
    // along the step line it flies dead straight; elsewhere in soft curves that stay close to the straight way, so it keeps to the free gaps
    if (p1.line && p2.line) return { x: mix(p1.x, p2.x, t), y: mix(p1.y, p2.y, t) };
    const c = (a, b, d, e) => { const m1 = p1.line ? d - b : (d - a) * 0.3, m2 = p2.line ? d - b : (e - b) * 0.3; return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * d + (t3 - t2) * m2; };
    return { x: c(p0.x, p1.x, p2.x, p3.x), y: c(p0.y, p1.y, p2.y, p3.y) };
  }
  const closed = () => main.inert || !!document.querySelector('header button[aria-expanded="true"]');
  function show(on) { if (on !== shown) { shown = on; canvas.style.visibility = on ? 'visible' : 'hidden'; } }
  /** what the page answers: the service the plane is beside, and how far the step line is drawn */
  function answer() {
    // beside a service: from half way after the one before it to half way before the next one
    let hit = -1; const cs = nodes.filter((p) => p.card !== undefined); if (out) cs.forEach((p, i) => { if (q > (i ? (cs[i - 1].s + p.s) / 2 : p.s - vh * 0.16) && q <= (cs[i + 1] ? (p.s + cs[i + 1].s) / 2 : p.s + vh * 0.1)) hit = p.card; });
    if (hit !== near) { cards[near]?.removeAttribute('data-near'); cards[hit]?.setAttribute('data-near', ''); near = hit; }
    if (!route || !marks.length) return;
    const ms = nodes.filter((p) => p.mark !== undefined); let t = 0;
    ms.forEach((p, i) => { marks[i].closest('li')?.toggleAttribute('data-reached', out && q >= p.s - 2); if (out && q > p.s && ms[i + 1]) t = (i + Math.min(1, (q - p.s) / (ms[i + 1].s - p.s))) / (ms.length - 1); else if (out && q > p.s) t = 1; });
    if (Math.abs(t - tip) > 0.002) route.style.setProperty('--tip', (tip = t).toFixed(3));
  }
  function frame(now) {
    raf = 0; if (dead || !out || !nodes.length) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016), sy = scrollY, d = sy - q; last = now;
    if (Math.abs(d) > vh * 1.5) { // a jump (menu, End key, a link): a short way to the new place, not past every stop
      const a = place(q), b = place(sy), e = hop ? 1 - ease((now - hop.t) / 750) : 0; hop = { x: a.x - b.x + (hop ? hop.x * e : 0), y: a.y - was.sy - (b.y - sy) + (hop ? hop.y * e : 0), t: now }; q = sy; trail = [];
    } else q += d * (1 - Math.exp(-dt * 7));
    if (Math.abs(sy - q) < 0.4) q = sy;
    const p = place(q), k = hop ? 1 - ease((now - hop.t) / 750) : 0; if (hop && k <= 0) hop = null;
    const x = p.x + (hop ? hop.x * k : 0), y = p.y + (hop ? hop.y * k : 0), vx = x - was.x, vy = y - was.y, moved = Math.hypot(vx, vy);
    // near the globe it becomes the flat drawing again, at the size and the angle it has there
    const lift = ease(q / Math.min(240, nodes[1]?.s || 240)), g = from ? 1 - ease((now - from.t) / 600) : 0; if (from && g <= 0) from = null;
    if (moved > 0.3) { const da = turn(Math.atan2(-vy, vx) - angle) * (1 - Math.exp(-dt * 9)); angle += da; bank = mix(bank, Math.max(-0.5, Math.min(0.5, (da / dt) * 0.16)), 0.2); } else bank *= 0.9;
    const flat = mix(1 - lift, from ? from.flat : 0, g), nose = home.angle + turn(angle - home.angle) * mix(lift, 1, g), size = mix(mix(home.len, len, lift), from ? from.len : 0, g);
    if (moved > 2 || !trail.length) trail.unshift([x, y, now]); trail = trail.filter((t) => now - t[2] < 650).slice(0, MAX);
    tint = mix(tint, pics.some((r) => x > r[0] && x < r[2] && y > r[1] && y < r[3]) ? 0 : 1, 0.12);
    const sx = x, sY = y - sy, seen = !closed() && sx > -side / 2 && sx < innerWidth + side / 2 && sY > -side / 2 && sY < vh + side / 2;
    show(seen);
    if (seen) { canvas.style.transform = `translate3d(${(sx - side / 2).toFixed(1)}px,${(sY - side / 2).toFixed(1)}px,0)`; art.draw({ len: size, angle: nose, bank, flat, pale: 0, color: [mix(1, 0.74, tint), mix(1, 0.83, tint), mix(1, 0.9, tint)], trail: trail.map((t) => [t[0] - x, t[1] - y, (1 - (now - t[2]) / 650) * (1 - flat)]) }); }
    was = { x, y, sy }; answer();
    // back on the globe: the top picture has its plane again
    if (sy <= 2 && Math.abs(sy - q) < 0.5 && !hop && !from && trail.length < 2) { out = false; show(false); scene.state.plane.take(); answer(); return; }
    if (Math.abs(sy - q) > 0.01 || hop || from || trail.length > 1 || Math.abs(bank) > 0.01) raf = requestAnimationFrame(frame); else canvas.dataset.waits = '1';
  }
  function wake() { if (dead || !out || raf) return; delete canvas.dataset.waits; last = performance.now(); raf = requestAnimationFrame(frame); }
  /** the visitor scrolls: the plane leaves the top picture. A flight that is on its way there ends calmly, and the plane goes on from where it is */
  function scrolled() {
    if (dead || !home) return;
    if (!out && scrollY > 6 && !closed() && nodes.length > 1) {
      const hero = document.querySelector('[data-scene] canvas')?.getBoundingClientRect(); if (!hero) return;
      const p = scene.state.plane.give() || home, a = nodes[0], now = performance.now(); out = true; yielded = false; q = 0; angle = p.angle; bank = 0; trail = [];
      hop = { x: hero.left + p.x - a.x, y: hero.top + scrollY + p.y - a.y, t: now }; from = { len: p.len, flat: p.flat, t: now }; was = { x: a.x + hop.x, y: a.y + hop.y, sy: scrollY };
      if (Math.hypot(hop.x, hop.y) < 2) hop = null;
    }
    wake();
  }
  const offs = [scene.on('frame', (v) => { if (v.plane && (!home || Math.abs(v.plane.home.x - home.x) + Math.abs(v.plane.home.y - home.y) + Math.abs(v.plane.home.len - home.len) > 0.5) && scene.state.phase !== 'fly' && scene.state.rest >= 1) { home = v.plane.home; if (!out || q < 1) measure(); if (!out) scrolled(); } }),
    // the visitor starts a flight in the top picture while the plane is out: it is given back first, so there is never a second plane
    scene.on('state', (p) => { if (p === 'fly' && out) { out = false; yielded = true; show(false); scene.state.plane.take(); answer(); } })];
  let timer = 0; const again = () => { clearTimeout(timer); timer = setTimeout(measure, 140); }, sizes = new ResizeObserver(again), looks = new MutationObserver(() => { again(); wake(); });
  sizes.observe(main); looks.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir', 'data-words'] }); looks.observe(main, { attributes: true, attributeFilter: ['inert'] });
  const header = document.querySelector('header'); if (header) looks.observe(header, { attributes: true, subtree: true, attributeFilter: ['aria-expanded'] });
  addEventListener('scroll', scrolled, { passive: true }); addEventListener('resize', again); document.fonts?.ready.then(again);
  route?.setAttribute('data-guided', ''); show(false);
  return () => {
    dead = true; cancelAnimationFrame(raf); clearTimeout(timer); offs.forEach((f) => f()); sizes.disconnect(); looks.disconnect(); removeEventListener('scroll', scrolled); removeEventListener('resize', again);
    route?.removeAttribute('data-guided'); route?.style.removeProperty('--tip'); marks.forEach((m) => m.closest('li')?.removeAttribute('data-reached')); cards.forEach((c) => c.removeAttribute('data-near'));
    if (out) try { scene.state.plane.take(); } catch {} art.destroy(); canvas.remove();
  };
}
