// The water of the home page. The sea of the top picture does not end there: it runs on down the page, behind everything, and gets deeper on the way:
// clear shallow water under "What do you need?", the quiet teal water of "How booking works" and the office, shallow water again under the useful tools, and the deep ocean of the bottom of the page.
// One fixed picture for the whole page, drawn small and enlarged. The scroll drives it: scroll down and the water streams downwards,
// a little ahead of the page; scroll up and it runs back; stop and it glides out and only drifts.
// Behind words it is never darker than the quiet colour #E9F7F9, and it is almost flat there: so every word reads as well as on the plain page.
import { program, fullscreen, FULL, GLSL, rng } from './gl';

const CALM = 12; // how many groups of words can be on the screen at one time
// uRes: the picture in its own points, and how many page pixels one of them is. uGo: how far the water has run (page pixels), its time, its strength.
// uTop: where on the screen the top picture ends, the teal water begins and ends, and the bottom of the page begins. uLow: top and bottom of the map, how strongly the waves gather the light, how much shade they give.
// uCalm: the words on the screen (left, top, right, bottom). uSoft: how near to them the water is quiet, how much of it is left there, and how far up the map the water may come back (a phone shows the map fading out).
// The waves: a few long, calm ones, of the same kind as the waves of the sea (parts.js), written out here so that they are smooth at every size. Each: direction, 2 pi / length (page pixels), start, speed, strength.
const WAVES = (() => { const r = rng(7), out = []; for (let i = 0; i < 8; i++) { const a = r() * 6.2832, k = 6.2832 / (900 * Math.pow(0.78, i)); out.push([Math.cos(a), Math.sin(a), k, r() * 6.2832, 1.7 * Math.sqrt(k * 240), 0.2 + 0.1 * r()]); } return out; })();
const f = (x) => x.toFixed(5);
// What the picture is made of, in the order of the lines below (the notes stand here, so they are not sent to the visitor):
//  1 Under the top picture the water is still seen from the side, as the sea is: its waves lie flat and move slowly. Further down the eye looks straight down into it. One water, one stream.
//  2 Sunlight through the waves onto pale sand: where the waves gather it, the sand is lighter. Wide and soft, never a sharp line.
//  3 It runs out softly at the edge of the map, and the deep ocean lies still.
//  4 No straight edges: soft waterlines that move a very little.
//  5 How deep the water is: 0 = the white of the page, 1 = the quiet colour #E9F7F9, 3 = the deep ocean #043440. Shallow water is almost white. Under the top picture it still has the colour of the sea,
//    and before the bottom of the page it gets deeper again. Near words it is never deeper than the quiet colour.
const WATER = GLSL + `uniform vec3 uRes,uGo,uSoft;uniform vec4 uTop,uLow,uCalm[${CALM}];
void main(){vec2 s=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)*uRes.z;
float u=clamp((uTop.x+160.-s.y)/520.,0.,1.);vec2 w=vec2(s.x,s.y-1040.*(u*u*u-.5*u*u*u*u)-uGo.x);
vec3 G=vec3(0.);float a,shade=0.;
${WAVES.map(([x, y, k, p, o, g]) => `a=dot(vec2(${f(x * k)},${f(y * k)}),w)+${f(p)}+uGo.y*${f(o)};G+=vec3(${f(x * x * g)},${f(y * y * g)},${f(x * y * g)})*sin(a);shade+=${f(y * g * 1.6)}*cos(a);`).join('\n')}
G*=uLow.z;float J=abs((1.+G.x)*(1.+G.y)-G.z*G.z),line=smoothstep(1.05,2.,inversesqrt(J*J+.18));shade=clamp(shade*uLow.w,-1.,1.);
float calm=1.;for(int i=0;i<${CALM};i++){vec4 c=uCalm[i];calm*=smoothstep(uSoft.x*.1,uSoft.x,length(max(max(c.xy-s,s-c.zw),0.)));}
float amp=uGo.z*mix(uSoft.y,1.,calm)*(1.-smoothstep(uLow.x-190.,uLow.x-24.,s.y)*(1.-smoothstep(uLow.y-uSoft.z,uLow.y-uSoft.z+70.,s.y)))*(1.-smoothstep(uTop.w-80.,uTop.w-16.,s.y));
float t=uGo.y*6.,e1=(sin(s.x/197.+t*.31)*15.+sin(s.x/83.-t*.47+1.7)*8.+sin(s.x/41.+t*.6+.4)*4.)*uGo.z,e2=(sin(s.x/171.-t*.29+2.1)*13.+sin(s.x/71.+t*.43+.6)*7.+sin(s.x/37.-t*.55)*3.)*uGo.z;
float pool=smoothstep(-34.,34.,s.y-uTop.y-e1+line*10.)*(1.-smoothstep(-30.,30.,s.y-uTop.z+36.-e2*.6));
float k=max((1.-smoothstep(uTop.x-260.,uTop.x+240.,s.y))*1.3,smoothstep(uTop.w-270.,uTop.w-44.,s.y)*1.15),b=max(pool,uGo.z*max(.26*mix(.3,1.,calm),mix(min(k,.95),k,calm)));
float d=clamp(b*(1.-.62*amp*line)+amp*.3*shade*(.35+min(b,1.)),0.,max(1.,b));
d=mix(d,3.,smoothstep(-1.,1.,(s.y-uTop.w+26.-e2*.5)/22.));
vec3 c=1.-min(d,1.)*vec3(.0863,.0314,.0235);c=mix(c,vec3(.33,.7,.76),smoothstep(1.,2.1,d));c=mix(c,vec3(.0157,.2039,.251),smoothstep(1.7,3.,d));
o=vec4(d<2.9?dither(c):c,1.);}`;

/**
 * Starts the water. scene: the live scene of the top picture (its sea streams with the scroll too, and hands over to this water). layer: the fixed box behind the page.
 * While it runs, <html data-water> is set: the style sheet then takes the plain backgrounds of the quiet areas away, because the water paints them.
 * The top picture has --join, from 0 to 1 as the water comes in: its lower part becomes clear and the water shows through (crossing.module.css). Gives back a function that stops everything.
 */
export function startWater(scene, layer) {
  const canvas = document.createElement('canvas'), root = document.documentElement, main = document.getElementById('main'), hero = main?.querySelector('[data-scene]'), pools = main ? [...main.querySelectorAll('[data-water="pool"]')] : [], foot = document.querySelector('footer');
  const gl = hero && pools.length && foot && canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return () => {};
  const n = navigator, phone = matchMedia('(pointer: coarse)').matches;
  // on a weak phone it rests whenever the page stands still
  let lazy = phone && ((n.deviceMemory || 8) <= 4 || (n.hardwareConcurrency || 8) <= 4);
  let full, art, px = 3, H = 1, cw = 1, ch = 1, top = [0, 0, 0, 0], map = [0, 0], calm = [], flow = 0, drift = 0, vel = 0, time = 0, on = 0, sy = scrollY, last = 0, raf = 0, timer = 0, dead = false, slow = 0, count = 0, shown = false;
  try { full = fullscreen(gl); art = program(gl, FULL, WATER); } catch { return () => {}; }
  canvas.style.visibility = 'hidden'; layer.append(canvas); hero.setAttribute('data-join', ''); // never seen empty: hidden until a finished picture is on it

  /** where the parts of the page are, and where the words are */
  function measure() {
    if (dead) return;
    const y = scrollY, W = layer.clientWidth, box = (e) => { const r = e.getBoundingClientRect(); return [r.top + y, r.bottom + y]; }; H = layer.clientHeight; px = W < 760 ? 2 : 2.5;
    cw = Math.ceil(W / px); ch = Math.ceil(H / px); // the canvas itself gets this size together with its next picture (see frame), never before: a canvas with a new size is empty
    const pic = main.querySelector('[data-guide="pin"]');
    top = [box(hero)[1], box(pools[0])[0], box(pools[pools.length - 1])[1], box(foot)[0]]; map = pic ? box(pic) : [1e6, 1e6];
    // the words that lie on the water itself. Words on a card or a button of their own do not count
    calm = []; const range = document.createRange(), solid = (e) => { for (let q = e; q && q.parentElement !== main; q = q.parentElement) if (!/\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(q).backgroundColor)) return true; return false; };
    for (const e of main.querySelectorAll('section :is(h1,h2,p,a,li,button)')) { if (e.parentElement.closest('h1,h2,p,a,li,button') || solid(e)) continue; range.selectNodeContents(e); const r = range.getBoundingClientRect(); if (r.width > 2 && r.height > 2) calm.push([r.left, r.top + y, r.right, r.bottom + y]); }
    wake();
  }
  const shut = () => main.inert || !!document.querySelector('dialog[open]');

  function frame(now) {
    raf = 0; if (dead || document.hidden) return;
    if (shut()) { timer = setTimeout(wake, 400); return; } // the phone menu or a form is open: it rests
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016), y = scrollY, v = last ? (y - sy) / dt : 0;
    // too slow for this device: first it rests whenever the page stands still; if that is not enough, it goes and the page is as it was
    if (last) { count++; if (now - last > 30) slow++; if (count >= 150) { if (slow > 45) { if (lazy) return stop(); lazy = true; } count = slow = 0; } }
    last = now; sy = y;
    vel += (v - vel) * (1 - Math.exp(-dt * (Math.abs(v) > Math.abs(vel) ? 10 : 2.6))); if (Math.abs(vel) < 1) vel = 0;
    flow += vel * 0.2 * dt; if (!lazy) drift += dt * 5; time += dt * (0.07 + Math.min(1, Math.abs(vel) / 2400) * 0.1);
    // it comes in softly, and the top picture joins it step by step: nothing jumps
    const coming = on < 1; if (coming) on = Math.min(1, on + dt * 0.8); const k = on * on * (3 - 2 * on); if (coming) { hero.style.setProperty('--join', k.toFixed(3)); scene.state.join = k; }
    scene.state.stream = flow; // the sea of the top picture streams with it
    const seen = y < top[3] + 44; // under that there is only the bottom of the page, which hides it
    if (seen || shown) {
      const c = new Float32Array(CALM * 4).fill(-1e5), far = px < 2.4 ? 44 : 84; let i = 0;
      for (const r of calm) if (i < CALM && r[3] > y - far && r[1] < y + H + far) c.set([r[0], r[1] - y, r[2], r[3] - y], 4 * i++);
      try {
        if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; canvas.style.width = `${cw * px}px`; canvas.style.height = `${ch * px}px`; }
        gl.viewport(0, 0, cw, ch);
        art.set({ uRes: [cw, ch, px], uGo: [flow + drift, time, k], uTop: top.map((t) => t - y), uLow: [map[0] - y, map[1] - y, 2, 1], uCalm: c, uSoft: px < 2.4 ? [far, 0.28, (map[1] - map[0]) * 0.4] : [far, 0.18, 0] }); full();
      } catch { return stop(); }
      canvas.style.visibility = ''; shown = seen;
      if (!root.dataset.water) { root.dataset.water = '1'; foot.style.background = 'linear-gradient(to bottom, transparent, #043440 2.5rem)'; } // the bottom of the page has no straight upper edge: the deep ocean of the water lies behind it
    }
    // it goes on while there is water on the screen and something moves; else it waits for the next scroll
    if (seen && (vel || on < 1 || !lazy)) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { clearTimeout(timer); if (!raf && !dead && !document.hidden) raf = requestAnimationFrame(frame); }
  function stop() {
    if (dead) return; dead = true;
    cancelAnimationFrame(raf); clearTimeout(timer); sizes.disconnect(); looks.disconnect();
    removeEventListener('scroll', wake); document.removeEventListener('visibilitychange', wake); canvas.removeEventListener('webglcontextlost', stop);
    delete root.dataset.water; foot.style.background = ''; hero.removeAttribute('data-join'); hero.style.removeProperty('--join'); scene.state.join = 0; canvas.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  const sizes = new ResizeObserver(measure), looks = new MutationObserver(measure);
  sizes.observe(layer); sizes.observe(main); looks.observe(root, { attributes: true, attributeFilter: ['lang', 'dir', 'data-words'] });
  addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake); canvas.addEventListener('webglcontextlost', stop);
  document.fonts?.ready.then(measure);
  measure();
  return stop;
}
