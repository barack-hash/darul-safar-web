// The sky of the Air tickets page. The view of the top picture comes alive: pale blue sky, the sea and the pale coast far below, and soft white clouds between, in depth.
// It does not end at the top: it runs on behind the page, paler and calmer on the way down. It is two pictures, both drawn small and enlarged (the way of the water of the home page, water.js):
//   the sky itself stays fixed on the screen: the drifting clouds and their depth, which may be a frame late without anyone seeing it;
//   the veil belongs to the page and lies over the sky: how pale the sky is beside and under the form, the white cloud bank and the deep ocean of the bottom of the page with its soft upper edge.
//     The browser scrolls it together with the page, so none of these can shake against the page, also when this script is late (a phone scrolls the page without waiting for it).
// The clouds always drift slowly, the near ones faster. The scroll takes the eye down towards them: scroll down and the whole view rises, the near clouds faster than the far ones; scroll up and they come back;
// stop and they glide out, because the sky follows the page softly.
// The wing is not drawn here: it is the real one of the photo, which stays as a still picture over this sky (picture.module.css).
import { program, fullscreen, target, FULL, GLSL, compiled } from './gl';

// Soft repeating noise, made once on the graphics chip: the same as the first two parts of noiseTile in parts.js (written out here, so the page does not load the parts of the other scenes).
const NOISE = `in vec2 v;
float h(vec2 p,float s,float k){p=mod(p,s);vec3 q=fract(vec3(p.xyx+k*17.)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p,float s,float k){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i,s,k),h(i+vec2(1,0),s,k),f.x),mix(h(i+vec2(0,1),s,k),h(i+1.,s,k),f.x),f.y);}
float fb(vec2 p,float s,float k){float a=.5,r=0.;for(int i=0;i<6;i++){r+=a*n(p*s,s,k+float(i));s*=2.;a*=.5;}return r/.984;}
void main(){vec2 w=vec2(fb(v,4.,9.),fb(v,4.,5.))-.5;o=vec4(fb(v+w*.18,4.,1.),fb(v+w*.1,8.,2.),0.,1.);}`;
const CALM = 6; // how many groups of words can be on the screen at one time
// Where the photo has its clouds: 40 steps across the wide photo, 18 steps in depth (far first), cover from 0 to f. The live sky starts with clouds in the same places; they then drift on, and others come in.
const BANKS = '000000000000000000000000000000000000000000000000000000000000001000000120000000000000000000000000000011301200022000000000000100000000000000011450321012200000000000012000000000011001145332101200000000000001200000000011100104432210100000000000000120000000001110010323001000000000000010000000000000111000010000000000000000001000000000000000000001000000000000000000100000000000000000001000000000000000000000000000000000079000100000000000000000000885887000000099952600000000000000000000bbabfffb1000009995460bb01bb0100000000000fffffffb1000009875400bbbbbb01000000000006777655555401010005204577653000000467775000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000';
// The picture is measured in the points of the wide photo (1400 x 690): the horizon lies at 248, the eye looks at 700. So the live sky stands where the photo's sky stood.
// uRes: the picture in its own points, and how many page pixels one of them is. uView: which point of the photo the top left corner shows, photo points for one page pixel, and -1 when the page is mirrored (Arabic).
// uGo: how far the clouds have drifted sideways, how high the eye is above them (1 at the top of the page, lower further down), the time, the strength (0 = the white page, 1 = the sky).
// uPale: where the sky begins to get paler, where it has reached its quiet strength beside the form, where the form ends (all on the screen), and that quiet strength. uCalm: the words on the screen.
// uSize: how large the clouds are, how far the rows of clouds lie apart in depth, and how far the coast lies to the side. uEnd: where the bottom of the page begins on the screen, how pale the sky is under the form,
// and how far the first haze has cleared (0 at the start, 1 after half a minute).
// What the picture is made of, in the order of the lines below:
//  1 How pale the sky is at this place of the page. Under the form it does not change in a flat line: the change has the shape of cloud. At the bottom of the page a bank of white cloud ends in a soft edge over the deep ocean.
//  2 The sky above the horizon, with the colours of the photo.
//  3 The sea far below: deep water, turquoise shallows and pale sand along the coast, as in the photo, with haze towards the horizon.
//  4 The clouds, in rows by depth, the nearest first. Each row is seen from the side: flat below, full above, lit from the upper left, with a thin veil at its edge. The near ones are the softest: they thin out at their edges.
// Line 1, for both pictures: the veil paints it; the sky only needs it to know where it is covered anyway and need not be drawn
const PLACE = `float w=textureLod(uNoise,vec2(s.x*.0011+uGo.x*.4,(s.y-uPale.z)*.0017),1.).r-.5,pale=mix(uPale.w*smoothstep(uPale.x,uPale.y,s.y),uEnd.y,smoothstep(-1.,1.,(s.y-uPale.z+250.+w*360.)/120.));
float f=s.y-uEnd.x+14.+(textureLod(uNoise,vec2(s.x*.0012-uGo.x*.3,.3),4.).r-.5)*80.,deep=smoothstep(-8.,30.,f);pale=mix(pale,1.,smoothstep(-190.,-40.,f));`;
const SKY = GLSL + `uniform vec3 uRes,uSize;uniform vec3 uEnd;uniform vec4 uView,uGo,uPale,uCalm[${CALM}];uniform sampler2D uNoise,uMap;
void main(){vec2 s=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)*uRes.z;
${PLACE}
if(uGo.w<.002||pale>.998){o=vec4(1.);return;}
float calm=1.;for(int i=0;i<${CALM};i++){vec4 c=uCalm[i];calm*=smoothstep(8.,90.,length(max(max(c.xy-s,s-c.zw),0.)));}
vec2 p=vec2(uView.w>0.?s.x:uRes.x*uRes.z-s.x,s.y)*uView.z+uView.xy;
float gx=clamp(p.x/1400.,0.,1.),d=p.y-248.,x=p.x-700.;
vec3 hor=mix(vec3(.925,.957,.965),vec3(.757,.84,.88),gx),c;
if(d<0.)c=mix(hor,mix(vec3(.851,.925,.965),vec3(.584,.769,.886),gx),pow(clamp(-d/260.,0.,1.),1.5));
else{
vec2 r=vec2(x,1200.)/max(d,.5),sw=r*3.2+vec2(uGo.x*.3,0.);
float m=(texture(uNoise,sw*.035).g-.5)*2.1+(r.x-.29*r.y-.78-uSize.z)*.85,sd=smoothstep(-.1,.12,m);
c=mix(vec3(.47,.7,.8),vec3(.5,.78,.8),smoothstep(-1.2,-.5,m));c=mix(c,vec3(.72,.89,.87),smoothstep(-.45,-.08,m));c=mix(c,vec3(.94,.885,.825),sd);
c*=1.-.07*(1.-sd)*smoothstep(.48,.66,texture(uNoise,sw*.12+.4).r);
c=mix(c,hor,exp(-d/150.)*(1.-.45*sd));
c=mix(c,vec3(.76,.88,.945),min(1.,pale*1.6));
float A=0.,g=uSize.x,i0=ceil(log(max(d,1.)/(18.*(uGo.y+.09*g)))/uSize.y);vec3 C=vec3(0.);
for(int j=6;j>=0;j--){float fi=i0+float(j),di=18.*exp(uSize.y*fi),L=log2(154.*uRes.z*uView.z/(di*g)),X=x/(di*g)+uGo.x,v=(uGo.y-d/di)/g+(textureLod(uNoise,vec2(X*.21+fi*.53,fi*.17),L-1.5).g-.5)*.1;if(v>.45)continue;
float nf=smoothstep(5.3,6.6,log(di));vec2 u=vec2(X*.42+fi*.37,v*.62+fi*.61),q=vec2((p.x+uGo.x*g*di)/1400.,(log(di)-3.4)/3.03);float n=textureLod(uNoise,u,L).r+(textureLod(uNoise,u*2.7,L+1.4).g-.5)*.22*(1.-.3*nf)+(textureLod(uNoise,u*6.1+.3,L+2.6).r-.5)*.1*(1.-nf),l=n-textureLod(uNoise,u+vec2(-.014,.016),L).r;
float in0=smoothstep(0.,.05,q.x)*smoothstep(1.,.95,q.x)*smoothstep(.38,.56,q.y)*smoothstep(1.1,1.,q.y)*(1.-uEnd.z*nf);
float e=n-.65-v*.85-smoothstep(.28,.42,v)*.7-smoothstep(.07,-.05,v)*.5+mix((textureLod(uNoise,vec2(X*.06+3.1,fi*.05),L-3.).r-.5)*.95+.2*nf,(textureLod(uMap,q,0.).r-.36)*.85,in0)-(1.-calm)*.07;
float a=min(1.,smoothstep(0.,mix(.1,.19,nf),e)+mix(.14,.2,nf)*smoothstep(-.15,0.,e))*(1.-.7*exp(-di*uGo.y/35.))*(1.-A);
C+=a*mix(mix(vec3(.8,.87,.93),vec3(.99),smoothstep(0.,1.,.42+v*3.+l*6.-smoothstep(.05,.3,e)*.2)),hor,.8*exp(-di*uGo.y/120.));A+=a;}
c=c*(1.-A)+C;}
o=vec4(dither(mix(vec3(1.),c,uGo.w)),1.);}`;
// The veil: white as far as the sky is pale, and the deep ocean. Laid over the sky it gives exactly the picture the two made as one. uRes: the picture in its own points, and how many page pixels one of them is; places are counted from its top
const VEIL = GLSL + `uniform vec3 uRes,uEnd;uniform vec4 uGo,uPale;uniform sampler2D uNoise;
void main(){vec2 s=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)*uRes.z;
${PLACE}
float a=1.-(1.-deep)*(1.-pale);o=vec4(clamp(mix(vec3(a),mix(vec3(pale),vec3(.0157,.2039,.251),deep),uGo.w)+step(deep,.998)*(h21(gl_FragCoord.xy)-.5)/255.,0.,a),a);}`;

/**
 * Starts the sky. layer: the fixed box behind the page. hero: the box of the top picture. form: the form the sky stays clear beside. base: the box at the top of the page, for the veil.
 * While it runs, <html data-sky> is set: the style sheets then let the boxes shine through a little. The top picture has --join, from 0 to 1 as the sky comes in:
 * the photo's own sky becomes clear and only its wing stays (picture.module.css). Gives back a function that stops everything.
 * The canvas is never seen empty: it is hidden until a finished picture is on it, it gets a new size only in the same moment as a new picture, and it hides again when the sky is not on the screen.
 */
export async function startSky(layer, hero, form, base) {
  const canvas = document.createElement('canvas'), veil = document.createElement('canvas'), root = document.documentElement, main = document.getElementById('main'), foot = document.querySelector('footer');
  const want = { antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }, gl = main && canvas.getContext('webgl2', { ...want, alpha: false }), gv = gl && veil.getContext('webgl2', { ...want, preserveDrawingBuffer: true }); // the veil keeps its picture: only the part near the screen is painted again
  const lose = () => { gl?.getExtension('WEBGL_lose_context')?.loseContext(); gv?.getExtension('WEBGL_lose_context')?.loseContext(); };
  if (!gv) { lose(); return () => {}; }
  const n = navigator, phone = matchMedia('(pointer: coarse)').matches, hide = () => { canvas.style.visibility = 'hidden'; }, both = [canvas, veil];
  // on a weak phone the clouds drift in fewer pictures a second. Not by the number of cores: every iPhone says 4
  let lazy = phone && (n.deviceMemory || 8) <= 4;
  let full, art, noise, map, fullV, artV, noiseV, gp = 3, vw = 1, vh = 1, v0 = 0, all = true, px = 3, W = 1, H = 1, cw = 1, ch = 1, view = [0, 0, 1], pale = [0, 0, 0, 0.6], low = [1e6, 0.82], calm = [], drift = 0, ys = scrollY, on = 0, sy = scrollY, last = 0, raf = 0, timer = 0, dead = false, slow = 0, count = 0, skip = 0;
  try {
    // the soft noise, once for each of the two pictures
    const tile = (g) => { const draw = fullscreen(g), t = target(g, { w: 256, h: 256, mip: true, repeat: true }), make = program(g, FULL, NOISE); return [draw, () => { g.bindFramebuffer(g.FRAMEBUFFER, t.fb); g.viewport(0, 0, 256, 256); make.set({}); draw(); g.bindFramebuffer(g.FRAMEBUFFER, null); g.bindTexture(g.TEXTURE_2D, t.tex); g.generateMipmap(g.TEXTURE_2D); return t.tex; }]; };
    const a = tile(gl), b = tile(gv); full = a[0]; fullV = b[0]; art = program(gl, FULL, SKY); artV = program(gv, FULL, VEIL); await compiled(gl); await compiled(gv); noise = a[1](); noiseV = b[1]();
    map = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, map); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 40, 18, 0, gl.RED, gl.UNSIGNED_BYTE, Uint8Array.from(BANKS, (c) => parseInt(c, 16) * 17));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    art.set({});
  } catch { lose(); return () => {}; }
  if (gl.isContextLost() || gv.isContextLost()) { lose(); return () => {}; }
  hide(); veil.style.visibility = 'hidden'; layer.append(canvas); base.append(veil); hero.setAttribute('data-sky', '');

  /** where the parts of the page are, and where the words are */
  function measure() {
    if (dead) return;
    const y = scrollY, box = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top + y, r.right, r.bottom + y]; }; W = layer.clientWidth; H = layer.clientHeight; px = W < 1600 ? 2 : 2.5;
    cw = Math.ceil(W / px); ch = Math.ceil(H / px); // the canvas itself gets this size together with its next picture (see frame), never before: a canvas with a new size is empty
    // the photo is as wide as the page: phones show a nearer part of the same view
    view = W < 768 ? [767, -12.8, 776 / 1.08 / W, 0.9, 1.8, 2.5] : [0, 0, 1400 / W, 0.8, 1.2, 0];
    const f = box(form), card = !/\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(form).backgroundColor);
    pale = card ? [f[1] - 60, f[1] + 210, f[3] + 40, 0.5] : [f[1] - 150, f[1] + 20, f[3], 0.9];
    low = [foot ? box(foot)[1] : 1e6, card ? 0.82 : 0.86];
    // the veil reaches from where the sky begins to get paler (over that place it is not pale at all, also over a short form) to just under the upper edge of the bottom of the page, which covers the rest
    v0 = Math.max(0, Math.floor(Math.min(pale[0], pale[2] - 560, low[0] - 260)) - 8); const end = foot ? low[0] + 48 : box(main)[3]; gp = Math.max(px, (end - v0) / 4096); vw = Math.ceil(W / gp); vh = Math.max(1, Math.ceil((end - v0) / gp)); all = true;
    calm = []; const range = document.createRange();
    for (const e of hero.parentElement.querySelectorAll('h1,p')) { range.selectNodeContents(e); const r = range.getBoundingClientRect(); if (r.width > 2 && r.height > 2) calm.push([r.left, r.top + y, r.right, r.bottom + y]); }
    wake();
  }
  const shut = () => main.inert || !!document.querySelector('dialog[open]');

  function frame(now) {
    raf = 0; if (dead || document.hidden) return;
    if (shut()) { timer = setTimeout(wake, 400); return; } // the phone menu or a form window is open: it rests
    const y = scrollY, still = y === ys && y === sy && on >= 1 && !all && canvas.width === cw && canvas.height === ch;
    // only drifting: every second picture is enough, on a weak phone every fourth
    if (still && last && ++skip < (lazy ? 4 : 2)) { raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
    // too slow for this device: first fewer pictures; if that is not enough, it goes and the still picture is back. (30 pictures a second are not slow: a phone that saves power shows no more.)
    if (last && !skip) { count++; if (now - last > 42) slow++; if (count >= 150) { if (slow > 45) { if (lazy) return stop(); lazy = true; } count = slow = 0; } }
    last = now; sy = y; skip = 0;
    ys += (y - ys) * (1 - Math.exp(-dt * 6)); if (Math.abs(y - ys) < 0.3) ys = y; drift += dt;
    // it comes in softly, and the photo gives way step by step: nothing jumps
    const coming = on < 1; if (coming) { on = Math.min(1, on + dt * 0.8); if (on >= 1) { hero.setAttribute('data-sky', 'on'); all = true; } } const k = on * on * (3 - 2 * on); if (coming) hero.style.setProperty('--join', k.toFixed(3));
    // beside the form it begins as the soft white haze of the photo, and clears slowly in the first half minute; the larger near clouds drift in from the side
    const hz = Math.min(1, Math.max(0, (drift - 3) / 27)), clear = hz * hz * (3 - 2 * hz), go = [drift * 0.012, view[3] + (1 - view[3]) / (1 + (ys * view[2]) / 700), drift, k], quiet = pale[3] + (0.9 - pale[3]) * (1 - clear);
    try {
      // The veil: all of it when the page has changed, else only the part on and around the screen, for its slowly drifting edges
      if (veil.width !== vw || veil.height !== vh) { veil.width = vw; veil.height = vh; veil.style.width = `${vw * gp}px`; veil.style.height = `${vh * gp}px`; base.style.top = `${v0}px`; base.style.height = `${vh * gp}px`; all = true; }
      const a = all ? 0 : Math.min(vh, Math.max(0, Math.floor((y - H / 2 - v0) / gp))), b = all ? vh : Math.min(vh, Math.max(0, Math.ceil((y + H * 1.5 - v0) / gp)));
      if (b > a) { gv.viewport(0, 0, vw, vh); gv.enable(gv.SCISSOR_TEST); gv.scissor(0, vh - b, vw, b - a); artV.set({ uRes: [vw, vh, gp], uGo: go, uPale: [pale[0] - v0, pale[1] - v0, pale[2] - v0, quiet], uEnd: [low[0] - v0, low[1], clear], uNoise: noiseV }); fullV(); }
      all = false; veil.style.visibility = '';
    } catch { return stop(); }
    if (y >= low[0] + 48) { hide(); last = 0; return; } // only the bottom of the page is on the screen, and it covers the sky: it rests, out of sight, until the next scroll
    const c = new Float32Array(CALM * 4).fill(-1e5); let i = 0;
    for (const r of calm) if (i < CALM && r[3] > y - 90 && r[1] < y + H + 90) c.set([r[0], r[1] - y, r[2], r[3] - y], 4 * i++);
    try {
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; canvas.style.width = `${cw * px}px`; canvas.style.height = `${ch * px}px`; }
      gl.viewport(0, 0, cw, ch);
      art.set({ uRes: [cw, ch, px], uView: [view[0], view[1] + ys * 0.5 * view[2], view[2], root.dir === 'rtl' ? -1 : 1], uGo: go, uSize: [view[4], 0.1823 * view[4], view[5]], uPale: [pale[0] - y, pale[1] - y, pale[2] - y, quiet], uEnd: [low[0] - y, low[1], clear], uCalm: c, uNoise: noise, uMap: map }); full();
    } catch { return stop(); }
    canvas.style.visibility = ''; // a finished picture is on it
    if (!root.dataset.sky) { root.dataset.sky = '1'; if (foot) foot.style.background = 'linear-gradient(to bottom, transparent, #043440 2.75rem)'; } // the bottom of the page has no straight upper edge: the cloud of the veil ends softly over its deep ocean
    raf = requestAnimationFrame(frame);
  }
  function wake() { clearTimeout(timer); if (!raf && !dead && !document.hidden) raf = requestAnimationFrame(frame); }
  function stop() {
    if (dead) return; dead = true;
    cancelAnimationFrame(raf); clearTimeout(timer); sizes.disconnect(); looks.disconnect();
    removeEventListener('scroll', wake); document.removeEventListener('visibilitychange', wake); both.forEach((e) => { e.removeEventListener('webglcontextlost', stop); e.remove(); });
    delete root.dataset.sky; if (foot) foot.style.background = ''; hero.removeAttribute('data-sky'); hero.style.removeProperty('--join'); base.style.top = base.style.height = ''; lose();
  }
  const sizes = new ResizeObserver(measure), looks = new MutationObserver(measure);
  sizes.observe(layer); sizes.observe(main); looks.observe(root, { attributes: true, attributeFilter: ['lang', 'dir', 'data-words'] });
  addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake); both.forEach((e) => e.addEventListener('webglcontextlost', stop));
  document.fonts?.ready.then(measure);
  measure();
  return stop;
}
