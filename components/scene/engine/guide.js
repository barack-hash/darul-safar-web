// The plane of the logo when it has left the top picture and guides the visitor down the page (components/scene/Guide.tsx).
// A very small drawing surface that the page moves along with the plane: only this little square is drawn, never the whole screen.
// The plane is the one of the day scene (day.js): the same drawing, the same shape in light 3D, the same light.
import { program, compiled } from './gl';
import { camera } from './parts';
import { logoPlane, planeDrawing } from './day';

const MAX = 48; // points of the smoke trail
/** Where the plane waits on the pictures of the three services, in their order: the calm, empty place of each photo. [across, down, width : height of the file], across and down as parts of the whole photo.
    A new photo needs its new place here. They are the same in Arabic, because these photos are not turned round. */
const WAIT = [
  { wide: [0.76, 0.37, 1.5], phone: [0.79, 0.3, 4 / 3] }, // Umrah: the sky in the wide arch
  { wide: [0.42, 0.29, 1.5] }, // Air tickets: the sky over the tip of the wing
  { wide: [0.715, 0.55, 1.5] }, // Visas: the table beside the papers
];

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
 * It takes its way from the page as it is, and measures again when the page changes:
 *   the pictures of the three services (data-guide="need"): it waits on each, in sight, and that service answers while the plane is really seen on its picture;
 *   the circles of the step line (data-guide="route", data-guide-mark): it is the tip of the line;
 *   the pin on the map of the office (data-guide="pin"): one calm half circle, then it comes down beside the pin, which gives one soft ring;
 *   the useful tools (data-guide="tools"): it passes by at the side, small;
 *   the first way to reach the office at the bottom of the page (data-guide="land"): there it lands and stays.
 * Between two stops it flies straight when no word or button lies on that line, else through a free gap.
 * And whatever happens (a fast scroll, a jump, a flight of the top picture that was cut short): where it would lie over a word or a button, the plane and its smoke are not drawn. It fades out and comes back in at the next free place.
 * scene: the live scene of the top picture (it gives the plane away and takes it back). layer: a box over the whole page that catches no click. It is part of the page, so the browser itself scrolls the plane together with the page,
 * also in the moments when this script is late (a phone scrolls the page without waiting for it). The script only adds the flight: where on the page the plane is.
 */
export async function startGuide(scene, layer) {
  const canvas = document.createElement('canvas'), ring = document.createElement('i'); layer.append(canvas, ring);
  const art = await createGuide(canvas), main = document.getElementById('main'), foot = document.querySelector('footer'), route = main.querySelector('[data-guide="route"]');
  let nodes = [], cards = [], marks = [], pics = [], walls = [], dark = null, pin = null, home = null, side = 0, vh = innerHeight, len = 72;
  let out = false, q = 0, hop = null, from = null, angle = 0, bank = 0, was = null, trail = [], tint = 0, pale = 0, alpha = 1, raf = 0, last = 0, near = -1, lost = 0, shown = false, dead = false, tip = -1, rings = 0;

  /** how far a place is from the nearest word or button, in page pixels */
  const gap = (x, y) => { let d = 1e9; for (const r of walls) d = Math.min(d, Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - y, 0, y - r[3]))); return d; };
  function measure() {
    if (dead || !home) return;
    const sy = scrollY, vw = document.documentElement.clientWidth, rtl = getComputedStyle(main).direction === 'rtl', to = rtl ? -1 : 1; vh = innerHeight; len = vw < 760 ? 48 : 72;
    const rho = len * 0.62, box = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top + sy, r.right, r.bottom + sy]; };
    // every word, button and the opening days, as boxes
    layer.style.height = `${foot ? box(foot)[3] : document.documentElement.scrollHeight}px`; // the box ends with the page and never makes it longer
    walls = []; const add = (r) => r.width > 2 && r.height > 2 && walls.push([r.left, r.top + sy, r.right, r.bottom + sy]), range = document.createRange();
    for (const root of [main, foot]) { if (!root) continue; const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); for (let n; (n = walk.nextNode());) { if (!n.nodeValue.trim() || n.parentElement.closest('[aria-hidden="true"],.sr-only')) continue; range.selectNodeContents(n); for (const r of range.getClientRects()) add(r); } }
    for (const e of main.querySelectorAll('a.btn,button,[data-office-hours]')) add(e.getBoundingClientRect());
    const free = (x, y) => gap(x, y) >= rho, clear = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (rho * 0.5)) + 1; for (let i = 0; i <= n; i++) if (!free(mix(a.x, b.x, i / n), mix(a.y, b.y, i / n))) return false; return true; };
    const s = side; side = Math.round(Math.max(len, home.len) * 3.4); if (s !== side) { const d = Math.min(devicePixelRatio || 1, 3); canvas.style.width = canvas.style.height = side + 'px'; canvas.width = canvas.height = Math.round(side * d); }
    const hero = document.querySelector('[data-scene] canvas')?.getBoundingClientRect(); if (!hero) return;
    // a stop is in sight when it is under the top bar and over the bar at the thumb: sight() brings a moment of the scrolling into that range
    const topSafe = (document.querySelector('header')?.getBoundingClientRect().bottom || 0) + len, lowSafe = vh - (document.querySelector('[data-thumb-bar]')?.offsetHeight || 0) - len, sight = (y, v) => Math.min(y - topSafe, Math.max(y - lowSafe, v));
    const stops = [{ x: hero.left + home.x, y: hero.top + sy + home.y, s: 0 }];
    // The three services, in their order. On each it waits on the picture, in sight, for a good piece of the scrolling; the way from one to the next is short
    cards = [...main.querySelectorAll('[data-guide="need"]')]; pics = [box(document.querySelector('[data-scene]'))];
    const spots = cards.map((c, i) => {
      const e = c.querySelector('picture')?.parentElement || c, r = box(e), w = r[2] - r[0], h = r[3] - r[1], img = c.querySelector('img'); pics.push(r); if (!img || !WAIT[i]) return { x: (r[0] + r[2]) / 2, y: (r[1] + r[3]) / 2 };
      // from the place in the whole photo to the place on this screen, as the photo is cut here (known before the photo has loaded)
      const [fx, fy, shape] = (!matchMedia('(min-width: 768px)').matches && WAIT[i].phone) || WAIT[i].wide, k = Math.max(w / shape, h), cut = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100), edge = Math.min(len * 0.55, w / 2, h / 2);
      return { x: Math.min(r[2] - edge, Math.max(r[0] + edge, r[0] + (w - k * shape) * cut[0] + fx * k * shape)), y: Math.min(r[3] - edge, Math.max(r[1] + edge, r[1] + (h - k) * cut[1] + fy * k)) };
    }), n = spots.length;
    if (n) { const ys = spots.map((p) => p.y), a = Math.max(spots[0].y - lowSafe, Math.min(...ys) - vh * 0.62), b = Math.max(a + n * 90, Math.min(spots[n - 1].y - topSafe, Math.max(...ys) - vh * 0.38)), each = (b - a) / n, hurry = Math.min(80, each * 0.3);
      spots.forEach((p, i) => { const come = sight(p.y, a + i * each + (i ? hurry / 2 : 0)), go = Math.max(come + 20, sight(p.y, a + (i + 1) * each - (i < n - 1 ? hurry / 2 : 0))); stops.push({ ...p, s: come, card: i }, { ...p, s: go, stay: true }); }); }
    // along the step line, from the first circle to the last. A line that lies across the page comes up the screen while the plane flies along it
    marks = route ? [...route.querySelectorAll('[data-guide-mark]')] : [];
    const at = marks.map((m) => { const r = box(m); return { x: (r[0] + r[2]) / 2, y: (r[1] + r[3]) / 2 }; }), across = at.length > 1 && Math.abs(at[at.length - 1].y - at[0].y) < 8;
    at.forEach((p, i) => stops.push({ ...p, s: p.y - vh * (across ? 0.66 - (0.33 * i) / (at.length - 1) : 0.48), mark: i, line: true }));
    if (at.length > 1) { // it comes in along the line and flies on a little after the last circle, where there is room: so it never rests on an icon at the end
      const i = stops.findIndex((p) => p.mark === 0), m = at.length - 1, d = Math.hypot(at[1].x - at[0].x, at[1].y - at[0].y), ux = (at[1].x - at[0].x) / d, uy = (at[1].y - at[0].y) / d;
      const run = [1.3, 0.9].map((k) => ({ x: at[0].x - ux * len * k, y: at[0].y - uy * len * k })).find((p) => free(p.x, p.y)), on = [1.1, 0.9].map((k) => ({ x: at[m].x + ux * len * k, y: at[m].y + uy * len * k })).find((p) => free(p.x, p.y));
      if (on) stops.push({ ...on, s: stops[stops.length - 1].s + len * 0.8, line: true });
      if (run) stops.splice(i, 0, { ...run, s: stops[i].s - len * 0.9, line: true });
    }
    // The office: one calm half circle round the pin of the map, then down beside it. The pin is found in the picture as it is cut and placed on this screen
    pin = null; const map = main.querySelector('[data-guide="pin"]'), img = map?.querySelector('img');
    if (img && img.naturalWidth) {
      const [fx, fy, fh] = (/phone/.test(img.currentSrc) ? map.dataset.pinPhone : map.dataset.pinWide).split(' ').map(Number), r = img.getBoundingClientRect(), cs = getComputedStyle(img), k = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
      const [ox, oy] = cs.objectPosition.split(' ').map((v, i) => (v.endsWith('%') ? ((i ? r.height - h : r.width - w) * parseFloat(v)) / 100 : parseFloat(v))), flip = cs.transform.startsWith('matrix(-1');
      const x = flip ? r.right - ox - fx * w : r.left + ox + fx * w, y = r.top + sy + oy + fy * h, c = { x, y: y - fh * h }; pin = { x, y }; pics.push(box(map));
      // the side away from the words of the office first; smaller circles when there is no room
      let arc = null; for (const sd of [to, -to]) for (const big of [1.8, 1.45, 1.15]) if (!arc) { const pts = [190, 145, 100, 55, 20].map((deg, j) => { const rad = mix(big, 0.95, j / 4) * len, t = (deg * Math.PI) / 180; return { x: c.x + sd * Math.cos(t) * rad, y: c.y - Math.sin(t) * rad }; }); if (pts.every((p) => p.x > rho && p.x < vw - rho && free(p.x, p.y))) arc = pts; }
      const v = sight(c.y, c.y - vh * 0.5);
      if (arc) arc.forEach((p, j) => stops.push({ ...p, s: v - vh * 0.34 * (1 - j / 4), ...(j === 4 ? { pin: true } : {}) })); else { const p = [[to, -0.4], [-to, -0.4], [0, -1]].map(([dx, dy]) => ({ x: c.x + dx * len * 0.85, y: c.y + dy * len })).find((p) => free(p.x, p.y)); if (p) stops.push({ ...p, s: v, pin: true }); }
      const here = stops[stops.length - 1]; if (here.pin) stops.push({ x: here.x, y: here.y, s: here.s + vh * 0.12, stay: true });
    }
    // The useful tools: past them at the side of the page, small and quiet
    const tools = main.querySelector('[data-guide="tools"]');
    if (tools) { const r = box(tools), cs = getComputedStyle(tools), inner = rtl ? r[0] + parseFloat(cs.paddingLeft) : r[2] - parseFloat(cs.paddingRight), x = rtl ? Math.max(rho * 0.62 + 6, inner / 2) : vw - Math.max(rho * 0.62 + 6, (vw - inner) / 2);
      for (const t of [0.2, 0.8]) { const y = mix(r[1], r[3], t); stops.push({ x, y, s: y - vh * 0.5, k: 0.62 }); } }
    // The bottom of the page: it lands beside the first way to reach the office and stays. Beside it where there is room; on a narrow screen on the free end of that line, never on its words
    dark = foot ? box(foot) : null; const way = foot?.querySelector('[data-guide="land"]');
    if (way) { const r = box(way), y = (r[1] + r[3]) / 2, inBox = (x) => [...foot.querySelectorAll('li a')].some((e) => { const b = box(e); return x > b[0] - rho * 0.6 && x < b[2] + rho * 0.6 && y > b[1] && y < b[3]; });
      const spot = [[rtl ? r[2] + len * 0.8 : r[0] - len * 0.8, 0], [rtl ? r[0] - len * 0.8 : r[2] + len * 0.8, 1], [rtl ? r[0] + len * 0.85 : r[2] - len * 0.85, 2]].find(([x, kind]) => x > rho && x < vw - rho && free(x, y) && (kind === 2 || !inBox(x)));
      if (spot) { const x = spot[0], end = Math.min(y - vh * 0.55, document.documentElement.scrollHeight - vh - 2), above = { x, y: y - len * 1.7 }; if (free(above.x, above.y)) stops.push({ ...above, s: end - vh * 0.16 }); stops.push({ x, y, s: end, k: 0.9, land: Math.atan2(0, (r[0] + r[2]) / 2 - x) }); } }
    // the way between two stops: straight, or through a free gap. Where neither is free, the plane is not drawn on that piece (see frame)
    nodes = [stops[0]];
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1], b = stops[i], via = [];
      if (!b.stay && !clear(a, b)) {
        const mid = (a.x + b.x) / 2; let best = null;
        for (let x = rho + 4; x < vw - rho - 4; x += 8) if ((best === null || Math.abs(x - mid) < Math.abs(best - mid)) && clear(a, { x, y: a.y }) && clear({ x, y: a.y }, { x, y: b.y }) && clear({ x, y: b.y }, b)) best = x;
        if (best !== null) { if (Math.abs(best - a.x) > 4) via.push({ x: best, y: a.y }); if (Math.abs(best - b.x) > 4) via.push({ x: best, y: b.y }); }
      }
      const pts = [a, ...via, b]; let total = 0; const d = pts.map((p, j) => (j ? (total += Math.hypot(p.x - pts[j - 1].x, p.y - pts[j - 1].y)) : 0));
      via.forEach((p, j) => nodes.push({ ...p, s: mix(a.s, b.s, d[j + 1] / total), k: mix(a.k ?? 1, b.k ?? 1, d[j + 1] / total) })); nodes.push(b);
    }
    for (let i = 1; i < nodes.length; i++) nodes[i].s = Math.max(nodes[i].s, nodes[i - 1].s + (nodes[i].stay ? 1 : Math.max(16, Math.hypot(nodes[i].x - nodes[i - 1].x, nodes[i].y - nodes[i - 1].y) * 0.08)));
    wake();
  }
  /** where the plane is on the page when the page is scrolled to v, and how big (k) */
  function place(v) {
    const n = nodes.length; if (v <= nodes[0].s) return { ...nodes[0], k: 1 }; if (v >= nodes[n - 1].s) return { ...nodes[n - 1], k: nodes[n - 1].k ?? 1 };
    let i = 1; while (v > nodes[i].s) i++;
    const p0 = nodes[Math.max(0, i - 2)], p1 = nodes[i - 1], p2 = nodes[i], p3 = nodes[Math.min(n - 1, i + 1)], t = (v - p1.s) / (p2.s - p1.s), t2 = t * t, t3 = t2 * t, k = mix(p1.k ?? 1, p2.k ?? 1, t);
    if (p2.stay) return { x: p1.x, y: p1.y, k };
    // along the step line it flies dead straight; elsewhere in soft curves that stay close to the straight way, so it keeps to the free gaps
    if (p1.line && p2.line) return { x: mix(p1.x, p2.x, t), y: mix(p1.y, p2.y, t), k };
    const c = (a, b, d, e) => { const m1 = p1.line || p1.stay ? d - b : (d - a) * 0.3, m2 = p2.line || p3.stay ? d - b : (e - b) * 0.3; return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * d + (t3 - t2) * m2; };
    return { x: c(p0.x, p1.x, p2.x, p3.x), y: c(p0.y, p1.y, p2.y, p3.y), k };
  }
  const closed = () => main.inert || !!document.querySelector('header button[aria-expanded="true"]');
  function show(on) { if (on !== shown) { shown = on; canvas.style.visibility = on ? 'visible' : 'hidden'; } }
  /** What the page answers. A service answers only while the plane is really seen on its picture. The step line is drawn as far as the plane is */
  function answer(x, y, seen) {
    // (only the one it has come to: not one whose picture it merely crosses on its way)
    let hit = -1; if (out && seen) nodes.forEach((p, j) => { const r = pics[p.card + 1]; if (p.card !== undefined && q > p.s - 60 && q < nodes[j + 1].s + 30 && x > r[0] && x < r[2] && y > r[1] && y < r[3]) hit = p.card; });
    // it goes out only when the plane has been away from it for a moment, so it never flickers
    if (hit === near) lost = 0; else if (hit < 0 && near >= 0 && out && seen && (lost ||= performance.now()) > performance.now() - 180) hit = near;
    if (hit !== near) { cards[near]?.removeAttribute('data-near'); cards[hit]?.setAttribute('data-near', ''); near = hit; lost = 0; }
    if (!route || !marks.length) return;
    const ms = nodes.filter((p) => p.mark !== undefined); let t = 0;
    ms.forEach((p, i) => { marks[i].closest('li')?.toggleAttribute('data-reached', out && q >= p.s - 2); if (out && q > p.s && ms[i + 1]) t = (i + Math.min(1, (q - p.s) / (ms[i + 1].s - p.s))) / (ms.length - 1); else if (out && q > p.s) t = 1; });
    if (Math.abs(t - tip) > 0.002) route.style.setProperty('--tip', (tip = t).toFixed(3));
  }
  function frame(now) {
    raf = 0; if (dead || !out || !nodes.length) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016), sy = scrollY, d = sy - q, before = q; last = now;
    if (Math.abs(d) > vh * 1.5) { // a jump (menu, End key, a link): a short way to the new place, not past every stop
      const a = place(q), b = place(sy), e = hop ? 1 - ease((now - hop.t) / 750) : 0; hop = { x: a.x - b.x + (hop ? hop.x * e : 0), y: a.y - was.sy - (b.y - sy) + (hop ? hop.y * e : 0), t: now }; q = sy; trail = [];
    } else q += d * (1 - Math.exp(-dt * 7));
    if (Math.abs(sy - q) < 0.4) q = sy;
    const p = place(q), k = hop ? 1 - ease((now - hop.t) / 750) : 0; if (hop && k <= 0) hop = null;
    const x = p.x + (hop ? hop.x * k : 0), y = p.y + (hop ? hop.y * k : 0), vx = x - was.x, vy = y - was.y, moved = Math.hypot(vx, vy), end = nodes[nodes.length - 1];
    // near the globe it becomes the flat drawing again, at the size and the angle it has there. At the bottom it lands: it lies flat, its nose to the words
    const lift = ease(q / Math.min(240, nodes[1]?.s || 240)), g = from ? 1 - ease((now - from.t) / 600) : 0, down = end.land !== undefined ? ease(1 - (end.s - q) / (vh * 0.1)) : 0; if (from && g <= 0) from = null;
    if (moved > 0.3) { const da = turn(Math.atan2(-vy, vx) - angle) * (1 - Math.exp(-dt * 9)); angle += da; bank = mix(bank, Math.max(-0.5, Math.min(0.5, (da / dt) * 0.16)), 0.2); } else bank *= 0.9;
    if (down > 0) angle += turn(end.land - angle) * down * (1 - Math.exp(-dt * 6));
    const flat = mix(Math.max(1 - lift, down * 0.8), from ? from.flat : 0, g), nose = home.angle + turn(angle - home.angle) * mix(lift, 1, g), size = mix(mix(home.len, len * p.k, lift), from ? from.len : 0, g);
    // Never over words or buttons, on any way: there the plane is not drawn. It goes out fast and comes back in softly. The same for each puff of its smoke
    const room = gap(x, y), ok = Math.min(1, Math.max(0, (room - len * 0.5) / (len * 0.12))); alpha = ok < alpha ? Math.max(ok, alpha - dt * 12) : alpha + (ok - alpha) * (1 - Math.exp(-dt * 9)); if (room < len * 0.47) alpha = 0;
    if (moved > 2 || !trail.length) trail.unshift([x, y, now, room > len * 0.4 ? alpha : 0]); trail = trail.filter((t) => now - t[2] < 650).slice(0, MAX);
    const on = (r) => r && x > r[0] && x < r[2] && y > r[1] && y < r[3]; tint = mix(tint, pics.some(on) || on(dark) ? 0 : 1, 0.12); pale = mix(pale, on(dark) ? 1 : 0, 0.14);
    const sx = x, sY = y - sy, seen = !closed() && alpha > 0.02 && sx > -side / 2 && sx < innerWidth + side / 2 && sY > -side / 2 - vh / 2 && sY < vh * 1.5 + side / 2; // also a little outside the screen: the page may be further than this script knows
    show(seen);
    if (seen) { canvas.style.opacity = alpha.toFixed(2); canvas.style.transform = `translate3d(${(x - side / 2).toFixed(1)}px,${(y - side / 2).toFixed(1)}px,0)`; art.draw({ len: size, angle: nose, bank, flat, pale, color: [mix(1, 0.74, tint), mix(1, 0.83, tint), mix(1, 0.9, tint)], trail: trail.map((t) => [t[0] - x, t[1] - y, (1 - (now - t[2]) / 650) * (1 - flat) * t[3]]) }); }
    was = { x, y, sy }; answer(x, y, seen && alpha > 0.6 && sY > 0 && sY < vh);
    // it comes down at the pin: the pin gives one soft ring
    const here = nodes.find((n) => n.pin); if (here && pin && before < here.s && q >= here.s && seen) { rings = now + 1500; ring.removeAttribute('data-on'); void ring.offsetWidth; ring.style.transform = `translate3d(${pin.x.toFixed(1)}px,${pin.y.toFixed(1)}px,0)`; ring.setAttribute('data-on', ''); }
    if (rings && now > rings) { rings = 0; ring.removeAttribute('data-on'); }
    // back on the globe: the top picture has its plane again
    if (sy <= 2 && Math.abs(sy - q) < 0.5 && !hop && !from && trail.length < 2) { out = false; show(false); scene.state.plane.take(); answer(0, 0, false); return; }
    if (Math.abs(sy - q) > 0.01 || hop || from || rings || trail.length > 1 || Math.abs(bank) > 0.01 || Math.abs(ok - alpha) > 0.01 || lost) raf = requestAnimationFrame(frame); else canvas.dataset.waits = q >= end.s && end.land !== undefined ? 'landed' : '1';
  }
  function wake() { if (dead || !out || raf) return; delete canvas.dataset.waits; last = performance.now(); raf = requestAnimationFrame(frame); }
  /** the visitor scrolls: the plane leaves the top picture. A flight that is on its way there ends calmly, and the plane goes on from where it is */
  function scrolled() {
    if (dead || !home) return;
    if (!out && scrollY > 6 && !closed() && nodes.length > 1) {
      const hero = document.querySelector('[data-scene] canvas')?.getBoundingClientRect(); if (!hero) return;
      const p = scene.state.plane.give() || home, a = nodes[0], now = performance.now(); out = true; q = 0; angle = p.angle; bank = 0; trail = []; alpha = 1;
      hop = { x: hero.left + p.x - a.x, y: hero.top + scrollY + p.y - a.y, t: now }; from = { len: p.len, flat: p.flat, t: now }; was = { x: a.x + hop.x, y: a.y + hop.y, sy: scrollY };
      if (Math.hypot(hop.x, hop.y) < 2) hop = null;
    }
    wake();
  }
  let timer = 0; const again = () => { clearTimeout(timer); timer = setTimeout(measure, 140); };
  const offs = [scene.on('frame', (v) => { if (v.plane && (!home || Math.abs(v.plane.home.x - home.x) + Math.abs(v.plane.home.y - home.y) + Math.abs(v.plane.home.len - home.len) > 0.5) && scene.state.phase !== 'fly' && scene.state.rest >= 1) { home = v.plane.home; if (!out || q < 1) measure(); if (!out) scrolled(); } }),
    // the visitor starts a flight in the top picture while the plane is out: it is given back first, so there is never a second plane
    scene.on('state', (p) => { again(); if (p === 'fly' && out) { out = false; show(false); scene.state.plane.take(); answer(0, 0, false); } })];
  const sizes = new ResizeObserver(again), looks = new MutationObserver(() => { again(); wake(); });
  sizes.observe(main); if (foot) sizes.observe(foot); looks.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir', 'data-words'] }); looks.observe(main, { attributes: true, attributeFilter: ['inert'] }); looks.observe(main, { attributes: true, subtree: true, attributeFilter: ['hidden'] }); // words that come and go (in the top picture) are measured again
  const header = document.querySelector('header'); if (header) looks.observe(header, { attributes: true, subtree: true, attributeFilter: ['aria-expanded'] });
  const picture = main.querySelector('[data-guide="pin"] img'); picture?.addEventListener('load', again); // the map loads late: the pin is known when it is there
  addEventListener('scroll', scrolled, { passive: true }); addEventListener('resize', again); document.fonts?.ready.then(again);
  route?.setAttribute('data-guided', ''); show(false);
  return () => {
    dead = true; cancelAnimationFrame(raf); clearTimeout(timer); offs.forEach((f) => f()); sizes.disconnect(); looks.disconnect(); removeEventListener('scroll', scrolled); removeEventListener('resize', again); picture?.removeEventListener('load', again);
    route?.removeAttribute('data-guided'); route?.style.removeProperty('--tip'); marks.forEach((m) => m.closest('li')?.removeAttribute('data-reached')); cards.forEach((c) => c.removeAttribute('data-near'));
    if (out) try { scene.state.plane.take(); } catch {} art.destroy(); canvas.remove(); ring.remove();
  };
}
