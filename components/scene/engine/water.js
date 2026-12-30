// The water of the home page. The sea of the top picture does not end there: it runs on down the page, behind everything, and gets deeper on the way:
// clear shallow water under "What do you need?", the quiet teal water of "How booking works" and the office, shallow water again under the useful tools, and the deep ocean of the bottom of the page.
// It is two pictures, both drawn small and enlarged:
//   the ground belongs to the page. How deep the water is at each place, the waterlines of the teal areas, the end of the top picture and the deep ocean with its soft upper edge are painted on one picture as long as the page.
//     The browser scrolls it together with the page, so none of these can shake against the page, also when this script is late (a phone scrolls the page without waiting for it).
//   the waves stay fixed on the screen, over the ground: only the moving light and shade of the water, which may be a frame late without anyone seeing it. They lighten or shade the ground a little and draw no edge of their own.
//   Over the waves, the last piece of the ground before the bottom of the page lies once more (the lid): so light of a late wave can never fall on the deep ocean or its edge.
// The scroll drives the waves: scroll down and the water streams downwards, a little ahead of the page; scroll up and it runs back; stop and it glides out and only drifts.
// Behind words it is never darker than the quiet colour #E9F7F9, and it is almost flat there: so every word reads as well as on the plain page.
import { program, fullscreen, FULL, GLSL, rng } from './gl';

const CALM = 12; // how many groups of words can be on the screen at one time
// Every place is counted in page pixels from the top of the page. uRes: the picture in its own points, how many page pixels one of them is, and where on the page its top is.
// uGo: how far the water has run on the page (page pixels), its time, its strength, and how far before the bottom of the page the waves end (more while the page moves, so a late frame never lays light on the deep ocean).
// uTop: where the top picture ends, the teal water begins and ends, and the bottom of the page begins. uLow: top and bottom of the map, how strongly the waves gather the light, how much shade they give.
// uCalm: the words (left, top, right, bottom). uSoft: how near to them the water is quiet, how much of it is left there, and how far up the map the water may come back (a phone shows the map fading out).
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
//  6 The ground is that colour without the waves. The waves are what must lie over the ground to give the colour with them: a little white where the light gathers, a little shade elsewhere, nothing where the water is flat.
const WATER = (ground) => GLSL + `uniform vec4 uRes,uGo;uniform vec3 uSoft;uniform vec4 uTop,uLow,uCalm[${CALM}];
vec3 tint(float d){vec3 c=1.-min(d,1.)*vec3(.0863,.0314,.0235);c=mix(c,vec3(.33,.7,.76),smoothstep(1.,2.1,d));return mix(c,vec3(.0157,.2039,.251),smoothstep(1.7,3.,d));}
void main(){vec2 s=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)*uRes.z;s.y+=uRes.w;
float u=clamp((uTop.x+160.-s.y)/520.,0.,1.);vec2 w=vec2(s.x,s.y-1040.*(u*u*u-.5*u*u*u*u)-uGo.x);
vec3 G=vec3(0.);float a,shade=0.;
${WAVES.map(([x, y, k, p, o, g]) => `a=dot(vec2(${f(x * k)},${f(y * k)}),w)+${f(p)}+uGo.y*${f(o)};G+=vec3(${f(x * x * g)},${f(y * y * g)},${f(x * y * g)})*sin(a);shade+=${f(y * g * 1.6)}*cos(a);`).join('\n')}
G*=uLow.z;float J=abs((1.+G.x)*(1.+G.y)-G.z*G.z),line=smoothstep(1.05,2.,inversesqrt(J*J+.18));shade=clamp(shade*uLow.w,-1.,1.);
float calm=1.;for(int i=0;i<${CALM};i++){vec4 c=uCalm[i];calm*=smoothstep(uSoft.x*.1,uSoft.x,length(max(max(c.xy-s,s-c.zw),0.)));}
float amp=uGo.z*mix(uSoft.y,1.,calm)*(1.-smoothstep(uLow.x-190.,uLow.x-24.,s.y)*(1.-smoothstep(uLow.y-uSoft.z,uLow.y-uSoft.z+70.,s.y)))*(1.-smoothstep(uTop.w-80.-uGo.w,uTop.w-16.-uGo.w,s.y));
float t=uGo.y*6.,e1=(sin(s.x/197.+t*.31)*15.+sin(s.x/83.-t*.47+1.7)*8.+sin(s.x/41.+t*.6+.4)*4.)*uGo.z,e2=(sin(s.x/171.-t*.29+2.1)*13.+sin(s.x/71.+t*.43+.6)*7.+sin(s.x/37.-t*.55)*3.)*uGo.z;
float pool=smoothstep(-34.,34.,s.y-uTop.y-e1+line*10.)*(1.-smoothstep(-30.,30.,s.y-uTop.z+36.-e2*.6));
float k=max((1.-smoothstep(uTop.x-260.,uTop.x+240.,s.y))*1.3,smoothstep(uTop.w-270.,uTop.w-44.,s.y)*1.15),b=max(pool,uGo.z*max(.26*mix(.3,1.,calm),mix(min(k,.95),k,calm)));
float deep=smoothstep(-1.,1.,(s.y-uTop.w+26.-e2*.5)/22.),d=mix(b,3.,deep);vec3 c=tint(d);
${ground ? 'o=vec4(d<2.9?dither(c):c,1.);}' : `d=mix(clamp(b*(1.-.62*amp*line)+amp*.3*shade*(.35+min(b,1.)),0.,max(1.,b)),3.,deep);vec3 g=tint(d),up=(g-c)/max(1.-c,1e-4),dn=1.-g/c;
float al=clamp(max(max(max(up.r,up.g),up.b),max(max(dn.r,dn.g),dn.b)),0.,1.);o=vec4(clamp(g-c*(1.-al)+(h21(gl_FragCoord.xy)-.5)/255.,0.,al),al);}`}`;

/**
 * Starts the water. scene: the live scene of the top picture (its sea streams with the scroll too, and hands over to this water). layer: the fixed box behind the page, for the waves. base: the box at the top of the page, for the ground.
 * While it runs, <html data-water> is set: the style sheet then takes the plain backgrounds of the quiet areas away, because the water paints them.
 * The top picture has --join, from 0 to 1 as the water comes in: its lower part becomes clear and the water shows through (crossing.module.css). Gives back a function that stops everything.
 */
export function startWater(scene, layer, base) {
  const canvas = document.createElement('canvas'), land = document.createElement('canvas'), lid = document.createElement('canvas'), pen = lid.getContext('2d'), root = document.documentElement, main = document.getElementById('main'), hero = main?.querySelector('[data-scene]'), pools = main ? [...main.querySelectorAll('[data-water="pool"]')] : [], foot = document.querySelector('footer');
  const want = { antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }, ok = hero && pools.length && foot, gl = ok && canvas.getContext('webgl2', want), gg = gl && land.getContext('webgl2', { ...want, alpha: false, preserveDrawingBuffer: true }); // the ground keeps its picture: only the part near the screen is painted again
  if (!gg) { gl?.getExtension('WEBGL_lose_context')?.loseContext(); return () => {}; }
  const n = navigator, phone = matchMedia('(pointer: coarse)').matches;
  // on a weak phone it rests whenever the page stands still. Not by the number of cores: every iPhone says 4
  let lazy = phone && (n.deviceMemory || 8) <= 4;
  let full, art, fullG, artG, px = 3, gp = 3, H = 1, cw = 1, ch = 1, gw = 1, gh = 1, top = [0, 0, 0, 0], map = [0, 0], calm = [], flow = 0, drift = 0, vel = 0, time = 0, on = 0, sy = scrollY, last = 0, raf = 0, timer = 0, dead = false, slow = 0, count = 0, shown = false, all = true;
  try { full = fullscreen(gl); art = program(gl, FULL, WATER(false)); fullG = fullscreen(gg); artG = program(gg, FULL, WATER(true)); } catch { return () => {}; }
  // the lid: a copy of the ground from 92 px over the bottom of the page on, with a soft upper end. It is part of the page too, and lies over the waves
  lid.style.cssText = 'position:absolute;left:0;z-index:-1;max-width:none;pointer-events:none;-webkit-mask-image:linear-gradient(#0000,#000 30px);mask-image:linear-gradient(#0000,#000 30px)';
  canvas.style.visibility = land.style.visibility = lid.style.visibility = 'hidden'; layer.append(canvas); base.append(land); layer.after(lid); hero.setAttribute('data-join', ''); // never seen empty: hidden until a finished picture is on it

  /** where the parts of the page are, and where the words are */
  function measure() {
    if (dead) return;
    const y = scrollY, W = layer.clientWidth, box = (e) => { const r = e.getBoundingClientRect(); return [r.top + y, r.bottom + y]; }; H = layer.clientHeight; px = W < 760 ? 2 : 2.5;
    cw = Math.ceil(W / px); ch = Math.ceil(H / px); // the canvas itself gets this size together with its next picture (see frame), never before: a canvas with a new size is empty
    const pic = main.querySelector('[data-guide="pin"]');
    top = [box(hero)[1], box(pools[0])[0], box(pools[pools.length - 1])[1], box(foot)[0]]; map = pic ? box(pic) : [1e6, 1e6];
    // the ground reaches from the top of the page to just under the upper edge of the bottom of the page, which covers the rest
    gp = Math.max(px, (top[3] + 48) / 4096); gw = Math.ceil(W / gp); gh = Math.ceil((top[3] + 48) / gp); all = true;
    // the words that lie on the water itself. Words on a card or a button of their own do not count
    calm = []; const range = document.createRange(), solid = (e) => { for (let q = e; q && q.parentElement !== main; q = q.parentElement) if (!/\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(q).backgroundColor)) return true; return false; };
    for (const e of main.querySelectorAll('section :is(h1,h2,p,a,li,button)')) { if (e.parentElement.closest('h1,h2,p,a,li,button') || solid(e)) continue; range.selectNodeContents(e); const r = range.getBoundingClientRect(); if (r.width > 2 && r.height > 2) calm.push([r.left, r.top + y, r.right, r.bottom + y]); }
    wake();
  }
  const shut = () => main.inert || !!document.querySelector('dialog[open]');
  /** the words between two places of the page, for the picture */
  const near = (from, to, far) => { const c = new Float32Array(CALM * 4).fill(-1e5); let i = 0; for (const r of calm) if (i < CALM && r[3] > from - far && r[1] < to + far) c.set(r, 4 * i++); return c; };

  function frame(now) {
    raf = 0; if (dead || document.hidden) return;
    if (shut()) { timer = setTimeout(wake, 400); return; } // the phone menu or a form is open: it rests
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016), y = scrollY, v = last ? (y - sy) / dt : 0;
    // too slow for this device: first it rests whenever the page stands still; if that is not enough, it goes and the page is as it was. (30 pictures a second are not slow: a phone that saves power shows no more.)
    if (last) { count++; if (now - last > 42) slow++; if (count >= 150) { if (slow > 45) { if (lazy) return stop(); lazy = true; } count = slow = 0; } }
    last = now; sy = y;
    vel += (v - vel) * (1 - Math.exp(-dt * (Math.abs(v) > Math.abs(vel) ? 10 : 2.6))); if (Math.abs(vel) < 1) vel = 0;
    flow += vel * 0.2 * dt; if (!lazy) drift += dt * 5; time += dt * (0.07 + Math.min(1, Math.abs(vel) / 2400) * 0.1);
    // it comes in softly, and the top picture joins it step by step: nothing jumps
    const coming = on < 1; if (coming) { on = Math.min(1, on + dt * 0.8); if (on >= 1) all = true; } const k = on * on * (3 - 2 * on); if (coming) { hero.style.setProperty('--join', k.toFixed(3)); scene.state.join = k; }
    scene.state.stream = flow; // the sea of the top picture streams with it
    const seen = y < top[3] + 44; // under that there is only the bottom of the page, which hides it
    if (seen || shown) {
      const far = px < 2.4 ? 44 : 84, soft = px < 2.4 ? [far, 0.28, (map[1] - map[0]) * 0.4] : [far, 0.18, 0], go = [flow + drift + y, time, k, 44 + Math.min(400, Math.max(Math.abs(v), Math.abs(vel)) * 0.14)], low = [map[0], map[1], 2, 1];
      try {
        // The ground, in strips as tall as the screen (each has its own words): all of it when the page has changed, else only the strips on and around the screen, for its slow waterlines
        if (land.width !== gw || land.height !== gh) { land.width = gw; land.height = gh; land.style.width = `${gw * gp}px`; land.style.height = `${gh * gp}px`; base.style.height = `${top[3] + 48}px`; all = true; }
        gg.viewport(0, 0, gw, gh); gg.enable(gg.SCISSOR_TEST); const end = Math.ceil((gh * gp) / H);
        for (let i = all ? 0 : Math.max(0, Math.floor(y / H - 0.5)); i < (all ? end : Math.min(end, Math.floor(y / H + 1.5) + 1)); i++) {
          const b = Math.min(gh, Math.ceil(((i + 1) * H) / gp)), a = Math.floor((i * H) / gp); if (b <= a) continue;
          gg.scissor(0, gh - b, gw, b - a); artG.set({ uRes: [gw, gh, gp, 0], uGo: go, uTop: top, uLow: low, uCalm: near(i * H, (i + 1) * H, far), uSoft: soft }); fullG();
        }
        // the lid, whenever its piece of the ground was painted
        if (all || y + H * 1.5 > top[3] - 92) { const a = Math.floor((top[3] - 92) / gp), n = gh - a; if (lid.width !== gw || lid.height !== n) { lid.width = gw; lid.height = n; lid.style.width = `${gw * gp}px`; lid.style.height = `${n * gp}px`; } lid.style.top = `${a * gp}px`; pen.drawImage(land, 0, a, gw, n, 0, 0, gw, n); }
        all = false;
        // the waves, for the screen as it is now
        if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; canvas.style.width = `${cw * px}px`; canvas.style.height = `${ch * px}px`; }
        gl.viewport(0, 0, cw, ch); art.set({ uRes: [cw, ch, px, y], uGo: go, uTop: top, uLow: low, uCalm: near(y, y + H, far), uSoft: soft }); full();
      } catch { return stop(); }
      canvas.style.visibility = land.style.visibility = lid.style.visibility = ''; shown = seen;
      if (!root.dataset.water) { root.dataset.water = '1'; foot.style.background = 'linear-gradient(to bottom, transparent, #043440 2.5rem)'; } // the bottom of the page has no straight upper edge: the deep ocean of the ground lies behind it
    }
    // it goes on while there is water on the screen and something moves; else it waits for the next scroll
    if (seen && (vel || on < 1 || !lazy)) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { clearTimeout(timer); if (!raf && !dead && !document.hidden) raf = requestAnimationFrame(frame); }
  function stop() {
    if (dead) return; dead = true;
    cancelAnimationFrame(raf); clearTimeout(timer); sizes.disconnect(); looks.disconnect();
    removeEventListener('scroll', wake); document.removeEventListener('visibilitychange', wake); canvas.removeEventListener('webglcontextlost', stop); land.removeEventListener('webglcontextlost', stop);
    delete root.dataset.water; foot.style.background = ''; hero.removeAttribute('data-join'); hero.style.removeProperty('--join'); scene.state.join = 0; canvas.remove(); land.remove(); lid.remove(); base.style.height = '';
    gl.getExtension('WEBGL_lose_context')?.loseContext(); gg.getExtension('WEBGL_lose_context')?.loseContext();
  }
  const sizes = new ResizeObserver(measure), looks = new MutationObserver(measure);
  sizes.observe(layer); sizes.observe(main); looks.observe(root, { attributes: true, attributeFilter: ['lang', 'dir', 'data-words'] });
  addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake); canvas.addEventListener('webglcontextlost', stop); land.addEventListener('webglcontextlost', stop);
  document.fonts?.ready.then(measure);
  measure();
  return stop;
}
