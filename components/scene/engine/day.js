// "Morning crossing". The journey of the night scene (scene.js), by day: green highland in morning mist where it starts (Addis Ababa),
// a clear turquoise sea with the sun on it, a pale sunny coast where it ends (Jeddah). The white globe of the logo stands where the moon stands at night.
// Under the horizon the sea turns into the white of the page, so the picture has no lower edge.
// Everything is counted in globe radii from the middle of the globe, so the still picture and the live scene match at every screen size.
// Colors are written as the screen shows them (no tone curve), so white is exactly white.
import { mesh, program, fullscreen, FULL, GLSL, V, mix, clamp, ease, track, rng } from './gl';
import { camera, RAY, seaTile, seaRead, noiseTile, planeMesh } from './parts';
import { createStage } from './stage';

const FAR = 1000; // sky things sit on a plane this far away; X, Y below are places on it divided by FAR
/** the compositions of the night scene. low = where the sea starts to turn white and where it is white, in radii under the horizon */
export const SHAPE = { tall: { drop: 2, from: 3, to: 3, focal: 15, low: [0.35, 3.3], arc: 0.42, rise: 2.5 }, wide: { drop: 1.9, from: 5.2, to: 3.1, focal: 12, low: [0.5, 4.2], arc: 0.47, rise: 1.9 } };
const DISC = 1.028, TOWN = 0.34; // size of the globe, height of the city's plateau
const LOGO = { w: 706, h: 352, x: 356.39, y: 221.98, r: 108.4 }; // the logo file: its size, and where its globe is (as in logo.ts)
const INK = 'vec3(.016,.204,.251)', TEAL = 'vec3(0.,.471,.541)', GOLD = 'vec3(.831,.686,.216)'; // #043440, #00788A, #D4AF37: the colors of public/scene/logo-day.svg

const AIR = `
uniform vec3 uSun;uniform float uXA,uXJ,uR;
// the clear morning sky without clouds: light at the horizon, soft ocean blue above, a gentle sun. The sea mirrors it
vec3 air(vec3 d){float e=max(d.y,0.);vec3 c=mix(vec3(.86,.945,.97),vec3(.43,.70,.87),1.-exp(-e*4.4));
float a=acos(clamp(dot(d,uSun),-1.,1.));return c+vec3(.30,.27,.20)*exp(-a*4.2)+vec3(.26,.25,.22)*exp(-a*13.);}
`;

const SKY = GLSL + RAY + AIR + `uniform sampler2D uNoise,uMark,uAmba;uniform float uMir,uRidge,uShift,uTime,uLift,uPlaneOn,uInk;uniform vec2 uDisc;
void main(){vec3 d=ray();vec2 P=d.xy/max(-d.z,.12);vec3 c=air(d);
// a few thin high clouds, drawn out by the wind
vec2 cu=vec2(P.x*.36+P.y*.42+uTime*.0011,P.y*1.9-P.x*.16);float w=texture(uNoise,cu).r,fib=texture(uNoise,cu*vec2(1.3,4.6)+vec2(.2,.6)).b,soft=texture(uNoise,cu*vec2(2.6,7.)+.37).g;
c=mix(c,vec3(1.),smoothstep(.58,.78,w)*(.2+.8*smoothstep(.24,.62,fib*.7+soft*.5))*smoothstep(.05,.24,P.y)*.78);
// the globe: measured on the screen, so it stays round when the camera turns away from it
vec2 q=(gl_FragCoord.xy-uDisc)/(uR*uF);q.x*=uMir;float r=length(q),px=1./(uR*uF);
if(r<1.1){float rr=r/${DISC};vec3 n=vec3(q/${DISC},sqrt(max(1.-rr*rr,0.)));float li=.5+.5*dot(n,normalize(vec3(-.30,.58,.76)));
 c=mix(c,mix(vec3(.78,.88,.93),vec3(1.),smoothstep(.30,.86,li)),smoothstep(${DISC}+px*.8,${DISC}-px*.8,r));}
// the far shore: pale hills in the haze, the white houses of a town, a sandy coast in front
float sj=(P.x-uXJ)/uR;
if(sj>-2.8){float y=P.y/uR,n1=texture(uNoise,vec2(P.x*.9+.4,.31)).r,n2=texture(uNoise,vec2(P.x*3.7+.1,.73)).g;
 float hill=(.10+.62*n1)*smoothstep(-2.2,2.6,sj);c=mix(c,mix(vec3(.90,.92,.92),vec3(.80,.86,.90),smoothstep(0.,hill,y)),smoothstep(-px,px,hill-y)*.9);
 float sand=(.04+.12*n2*smoothstep(-.6,3.,sj))*smoothstep(-2.8,-1.3,sj);
 for(int i=0;i<2;i++){float cw=i==0?.21:.12,sx=sj/cw+float(i)*.37,id=floor(sx),hh=h21(vec2(id,7.+float(i)*3.)),wd=.45+.5*h21(vec2(id,2.)),fx=fract(sx)/wd,e=px/cw/wd*1.4;
  float top=sand+(i==0?.07+.20*hh*hh:.04+.09*hh)*exp(-sj*sj*.42),house=smoothstep(-px,px,top-y)*smoothstep(0.,e,fx)*smoothstep(1.,1.-e,fx)*step(i==0?.45:.30,hh)*smoothstep(2.2,1.2,abs(sj));
  c=mix(c,mix(vec3(.80,.86,.90),mix(vec3(.97,.95,.90),vec3(1.),hh),step(.36,fx)),house);}
 c=mix(c,mix(vec3(.91,.85,.74),vec3(.99,.96,.89),smoothstep(sand*.15,sand,y)),smoothstep(-px,px,sand-y));}
// highland: five rows of flat-topped mountains, far to near. Far rows are pale and blue in the morning air, near rows green; mist lies between them
float cover=0.;
if(P.x<uXA*.25){float s=P.x/uXA,u=(s-.2)/7.;
 for(int i=0;i<5;i++){float k=float(i),t=k/4.;vec2 ab=textureLod(uAmba,vec2(u+uShift*(k-3.)*.012,(k+.5)/5.),0.).rg;
  float h=ab.r*uRidge-uLift*(.25+k*.3),y=(h-P.y)/uRidge,on=smoothstep(-px*uR/uRidge*.9,px*uR/uRidge*.9,y);if(on<.003)continue;
  vec3 rc=mix(vec3(.58,.76,.78),vec3(.20,.50,.22),pow(t,.7)*.92+.04);
  rc*=.84+.34*texture(uNoise,vec2(s*.9+k*.21,P.y/uRidge*.8+k*.37)).g;
  // the sun lies on the flat tops; shade and faint upright cracks in the cliffs
  rc+=vec3(.28,.27,.04)*smoothstep(.04,.0,y)*(.3+.7*t);
  rc*=1.-.26*ab.g*t*smoothstep(0.,.05,y)*smoothstep(.42,.16,y);
  float my=max(P.y,0.)/uRidge,mn=texture(uNoise,vec2(s*.16+uTime*.0016*(1.+t)+k*.31,my*.10+k*.17)).r;
  float fog=exp(-my*mix(2.6,9.,t))*smoothstep(.16,.70,mn+.18)*(1.-t*.55);rc=mix(rc,vec3(.955,.98,.99),clamp(fog*1.1,0.,.93));
  c=mix(c,rc,on);cover=max(cover,on);}}
// the logo itself, sharp, in the colors of its file
if(uInk>0.&&abs(q.x)<3.5&&q.y<2.2&&q.y>-1.4){vec2 v=vec2(q.x*uMir*${LOGO.r}+${LOGO.x},${LOGO.y}-q.y*${LOGO.r});if(v.x>0.&&v.y>0.&&v.x<706.&&v.y<352.){vec3 m=texture(uMark,v/vec2(706.,352.)).rgb*uInk*(1.-cover);
 c=mix(c,${INK},m.r);c=mix(c,${TEAL},m.g);c=mix(c,${GOLD},m.b*uPlaneOn);}}
o=vec4(dither(c),1.);}`;

const SEA = (half) => GLSL + RAY + AIR + seaRead(half) + `uniform sampler2D uSea,uNoise;uniform float uTime,uUnit,uRing;uniform vec2 uLow;uniform vec4 uRip[4];
void main(){vec3 d=ray();d.y=min(d.y,-1e-4);float t=uEye.y/-d.y;vec2 p=uEye.xz+d.xz*t;
vec4 a=sea(uSea,mat2(.94,.34,-.34,.94)*p/61.),b=sea(uSea,mat2(.8,.6,-.6,.8)*p/17.3+.3),c1=sea(uSea,mat2(.6,-.8,.8,.6)*p/4.7+.7);
vec2 sl=a.xy*mat2(.94,.34,-.34,.94)*.60+b.xy*mat2(.8,.6,-.6,.8)*.95+c1.xy*mat2(.6,-.8,.8,.6)*1.15;
float va=dot(max(a.zw-a.xy*a.xy,0.),vec2(.18))+dot(max(b.zw-b.xy*b.xy,0.),vec2(.45))+dot(max(c1.zw-c1.xy*c1.xy,0.),vec2(.66));
float crest=0.;for(int i=0;i<4;i++){if(uRip[i].w<=0.)continue;// a touch on the water: seen from so low a round ring would be a flat line, so it is opened up until it reads as a ring (as at night)
vec2 e=uRip[i].xy-uEye.xz,j=p-uEye.xz;float z=-e.y,h=uEye.y;vec2 v=z*vec2(j.x/-j.y-e.x/z,(h/-j.y-h/z)/max(h/z,.27));float R=length(v),g=uRip[i].w,W=uRip[i].z*.10+.02,ph=(R-uRip[i].z)/W;float ring=cos(ph*2.6)*exp(-ph*ph*.22)*g;sl+=v/max(R,.01)*ring*.30;crest+=max(ring,0.);}
float sg=sqrt(va+.0012);vec3 n=normalize(vec3(-sl.x,1.,-sl.y)),v=-d;float ct=max(dot(v,n),.012);
float F=.02+.98*pow(1.-ct,5.*exp(-2.69*sg))/(1.+22.7*pow(sg,1.5));
vec3 r=reflect(d,n);r.y=abs(r.y)+sg*.10;r=normalize(r);
// clear water: turquoise where the eye looks down into it, deeper out at sea, with the sky lying on it and light and shade on the waves
float P=d.x/max(-d.z,.12),sj=(P-uXJ)/uR,dn=clamp(-d.y*7.5,0.,1.);
vec3 body=mix(vec3(.05,.47,.60),vec3(.24,.76,.78),dn)*(1.+.9*(a.x*.5-a.y+b.x*.4-b.y*.8));
body=mix(body,vec3(.50,.90,.86),smoothstep(-2.4,1.5,sj)*exp(d.y*30.)*.7); // shallow water at the coast
vec3 c=mix(body,air(r),F*.66);
// the sun's road: which part of the sea is tilted just right to show us the sun
vec3 h=normalize(uSun+v);vec2 sh=-h.xz/h.y-sl;float s2=va*.8+.0007,D=exp(-.5*dot(sh,sh)/s2)/(6.2832*s2);
c+=vec3(1.,.97,.88)*min((.55+2.*texture(uNoise,p/420.+.2).r*texture(uNoise,p/137.).g)*D*uR*uR*9.,1.5);
c+=crest*vec3(.42,.50,.50)*uRing;
c=mix(c,air(normalize(vec3(d.x,.002,d.z)))*vec3(.90,.96,.98),exp(d.y*75.)*.84);
// morning mist lies on the water under the highland
c=mix(c,vec3(.955,.98,.99),clamp(smoothstep(.35,1.5,P/uXA)*exp(d.y*24.)*(.5+.6*texture(uNoise,vec2(P*.6+uTime*.002,.4)).r),0.,.92));
// sea and mist grow lighter until they are the white of the page
o=vec4(mix(dither(clamp(c,0.,1.)),vec3(1.),smoothstep(uLow.x,uLow.y,(uC.y-gl_FragCoord.y)/uUnit)),1.);}`;

/** Outlines of the highland, as in the night scene: rows of ambas (flat tops, steep cliffs, slopes of fallen rock). s = 1 at the city. red = height, green = cracks */
function ambas(gl) {
  const W = 2048, data = new Float32Array(W * 5 * 2), r = rng(29);
  const bump = (n) => { const v = Float32Array.from({ length: n + 2 }, r); return (x) => { const f = clamp(x, 0, 0.9999) * n, i = f | 0, t = f - i; return mix(v[i], v[i + 1], t * t * (3 - 2 * t)) - 0.5; }; };
  for (let k = 0; k < 5; k++) {
    const level = [0.98, 0.8, 0.6, TOWN, 0.13][k], list = [];
    const run = () => (r() < 0.3 ? 0.07 + 0.08 * r() : 0.018 + r() * 0.034);
    const put = (at, half, top) => {
      list.push({ at, half, top, run: run(), cliff: 0.24 + r() * 0.2, slope: 0.10 + r() * 0.12, run2: run(), tilt: (r() - 0.5) * 0.06 });
      if (at !== 1) list.push({ at: at + (r() - 0.5) * half, half: half * (1 + 0.5 * r()) + 0.03, top: top * (0.56 + 0.2 * r()), run: run(), cliff: 0.3 + r() * 0.2, slope: 0.12 + r() * 0.14, run2: run(), tilt: 0 });
    };
    if (k === 3) put(1.0, 0.17, 1);
    for (let s = 0.40 + r() * 0.1; s < 7.4;) {
      const half = (0.05 + 0.17 * r() * r()) * [1.7, 1.35, 1.1, 1, 1.3][k] * (s > 1.6 ? 1.4 : 1), at = s + half, step = r() < 0.55;
      s = at + half + (step ? 0.012 * r() : 0.10 + 0.20 * r()); if (k === 3 && at > 0.6 && at < 1.4) continue;
      put(at, half, 0.60 + 0.42 * r());
    }
    const big = bump(240), mid = bump(900), fine = bump(1900), crack = bump(620);
    for (let i = 0; i < W; i++) {
      const s = 0.2 + (7 * (i + 0.5)) / W; let h = 0;
      for (const m of list) {
        const e = m.at === 1 ? 1 : ease(0.3 + k * 0.05, 1.05, m.at) * (1 + 0.55 * ease(1.3, 4, m.at)), x = Math.abs(s - m.at) - m.half, run = s < m.at ? m.run : m.run2;
        const p = x <= 0 ? 1 + ((s - m.at) / m.half) * m.tilt : x < run ? 1 - m.cliff * Math.pow(x / run, 0.7) : (1 - m.cliff) * (x < run * 1.9 ? 1 - 0.04 * ((x - run) / (run * 0.9)) : 0.96 * Math.exp(-(x - run * 1.9) / m.slope));
        h = Math.max(h, p * m.top * e);
      }
      h += h * (big(i / W) * 0.06 + mid(i / W) * 0.018 + fine(i / W) * 0.007);
      data[(k * W + i) * 2] = h * level; data[(k * W + i) * 2 + 1] = clamp(crack(i / W) * 1.6 + 0.4);
    }
  }
  const own = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, own); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, W, 5, 0, gl.RG, gl.FLOAT, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return own;
}

/** The logo as three masks at exactly the size it has on screen: red wings, green globe, blue plane. Read from the logo file, so the page's own logo lies exactly on it */
async function markMaker(gl, url) {
  const doc = new DOMParser().parseFromString(await (await fetch(url)).text(), 'image/svg+xml'), [wings, land, grid, plane] = [...doc.querySelectorAll('path')].map((p) => new Path2D(p.getAttribute('d')));
  const tex = gl.createTexture(); let size = 0;
  return { tex, fit(radius) {
    const w = clamp(Math.ceil((LOGO.w / LOGO.r) * radius), 64, 2048); if (w === size) return; size = w;
    const c = document.createElement('canvas'), k = w / LOGO.w; c.width = w; c.height = Math.ceil(LOGO.h * k); const x = c.getContext('2d'); x.fillRect(0, 0, c.width, c.height); x.setTransform(w / LOGO.w, 0, 0, c.height / LOGO.h, 0, 0); x.globalCompositeOperation = 'lighter';
    x.fillStyle = '#f00'; x.fill(wings); x.fillStyle = x.strokeStyle = '#0f0'; x.fill(land); x.lineWidth = 1.8; x.lineCap = 'round'; x.stroke(grid); x.fillStyle = '#00f'; x.fill(plane);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  } };
}

/** The flight line by day: a thin gold line that covers what is behind it (light added to a bright sky would not show). The head is brightest */
function goldLine(gl, steps = 160) {
  const a = new Float32Array((steps + 1) * 4); for (let i = 0; i <= steps; i++) a.set([i / steps, -1, i / steps, 1], i * 4);
  const m = mesh(gl, [[a, 2]]), p = program(gl, `layout(location=0)in vec2 a;uniform mat4 uVP;uniform vec2 uRes;uniform float uW,uB,uXA,uXJ,uArc,uY0,uY1;
vec3 curve(float t){return vec3(mix(uXA,uXJ,t),mix(uY0,uY1,t)+uArc*(.5-.5*cos(6.28318*t)),-1.)*${FAR}.;}
out vec3 v;void main(){float t=a.x*uB;vec4 p=uVP*vec4(curve(t),1.),q=uVP*vec4(curve(t+.004),1.);vec2 s=p.xy/p.w*uRes,e=q.xy/q.w*uRes,d=e-s;d=length(d)>1e-4?normalize(d):vec2(1,0);p.xy+=vec2(-d.y,d.x)*a.y*uW*2./uRes*p.w;gl_Position=p;v=vec3(a.y,t,uB-t);}`,
  `in vec3 v;uniform float uHot,uBase;void main(){float tail=exp(-v.z*7.),al=smoothstep(1.,.45,abs(v.x))*clamp(uBase+uHot*tail,0.,1.)*smoothstep(0.,.012,v.y)*smoothstep(0.,.004,v.z+.004);
o=vec4(mix(vec3(.78,.57,.09),vec3(.92,.70,.16),uHot*tail)*al,al);}`, ['a']);
  return { draw(cam, v) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); p.set({ ...cam.u, ...v }); m.draw(gl.TRIANGLE_STRIP); } };
}

/** options.bare: leave the logo out (for the still pictures: the page lays the logo file over them) */
export const createDayScene = (canvas, options) => createStage(canvas, { logo: '/scene/logo-day.svg', open: false, ...options }, setup);

async function setup(gl, s) {
  const o = s.options, full = fullscreen(gl), wave = seaTile(gl), noise = noiseTile(gl, full), amba = ambas(gl), mark = o.bare ? { tex: null, fit() {} } : await markMaker(gl, o.logo);
  const sky = program(gl, FULL, SKY), sea = program(gl, FULL, SEA(wave.half)), plane = planeMesh(gl), line = goldLine(gl), veil = program(gl, FULL, 'uniform float uA;void main(){o=vec4(1.,1.,1.,uA);}');

  let cam, G, eyeSea = [0, 0, 0], view = {};
  const layout = () => { const { x, y, r: rad, wide } = s.frame, k = wide ? SHAPE.wide : SHAPE.tall; G = { ...k, wide, unit: rad * s.dpr, x: x * s.dpr, y: y * s.dpr, R: 1 / k.focal }; mark.fit(G.unit); };
  const curve = (t, l, rr, y0, H) => [mix(l, rr, t), mix(y0, 0.004, t) + H * (0.5 - 0.5 * Math.cos(6.28318 * t))];

  return {
    resize: layout,
    touch(x, y) { const d = cam.ray(x * s.dpr, s.h - y * s.dpr); if (d[1] > -0.004) return null; const t = eyeSea[1] / -d[1]; return [eyeSea[0] + d[0] * t, eyeSea[2] + d[2] * t, t]; },
    /** where things are on the page right now, in page pixels */
    anchors: () => view,
    draw() {
      // the camera and the aircraft move as at night, but the camera comes less close and looks a little higher: the dark wings must never pass behind the words of the menu
      const k = s.fly, fly = s.phase === 'fly', T = s.time, { wide, R } = G, globeY = G.drop * R, back = fly ? 0 : ease(0, 0.8, s.rest);
      const flown = (keys, home) => (fly ? track(keys, k) : mix(keys[keys.length - 1][1], home, back));
      const close = wide ? 1.12 : 1.95, near = flown([[0, 1], [0.24, close], [0.95, close]], 1), l = -G.from * R * near, rr = G.to * R * near, tall = R * mix(1, G.rise, (near - 1) / (close - 1));
      const height = flown([[0, 2.4], [0.25, 4.5], [0.55, 7.5], [1, 3.4]], 2.4), lift = Math.max(0, height - 2.4) * 0.0016, y0 = (TOWN + 0.02) * tall - lift * 1.15;
      const glide = (kk) => { const x = clamp((kk - 0.19) / 0.77); return x < 0.12 ? (x * x) / 0.2232 : x > 0.86 ? 1 - ((1 - x) * (1 - x)) / 0.2604 : 0.06451613 + ((x - 0.12) * 0.86021505) / 0.74; };
      const u = fly ? clamp(glide(k)) : 1, X = mix(l, rr, u), H = flown([[0, globeY - R * 0.4], [1, globeY - R * 0.4]], G.arc * R);
      const zoom = flown([[0, 1], [0.24, 1.2], [0.6, wide ? 1.26 : 1.25], [1, 1.14]], 1);
      const lead = fly ? (wide ? mix(0.03, -0.05, ease(0.2, 0.9, k)) : mix(0.05, -0.06, ease(0.2, 0.9, k))) : 0;
      const pan = fly ? Math.atan(mix(0, Math.min(X * 0.94 + lead, wide ? 0.035 * ease(0.5, 1, k) - 0.01 : 9), ease(0, 0.17, k))) : Math.atan(mix(wide ? 0.025 : rr * 0.94 - 0.06, 0, back)), sway = s.yaw * (wide ? 0.2 : 0.14);
      const travel = fly ? 620 * ease(0.1, 1.05, k) : 620 + 14 * back, centre = flown([[0, 0], [0.2, 1], [0.75, 1], [1, 0.8]], 0);
      const fx = mix(G.x, s.w * (wide ? (s.rtl ? 0.33 : 0.67) : 0.5), centre), hy = G.y + G.drop * G.unit + centre * G.unit * (wide ? 0.3 : 0.05) + s.pitch * G.unit * 0.5;
      cam = camera({ yaw: pan - sway * (s.rtl ? -1 : 1), mirror: s.rtl, f: G.focal * G.unit * zoom, cx: fx, cy: s.h - hy, w: s.w, h: s.h, near: 1, far: 5000 });
      const disc = cam.project([0, globeY * FAR, -FAR]), f = s.fade; eyeSea = [travel, height, -T * 0.25];
      // the plane of the logo leaves when the flight starts and is back on the globe soon after the landing
      const planeOn = fly ? 1 - ease(0, 0.07, k) : ease(0.2, 0.6, s.rest);
      const U = { ...cam.u, uSun: V.norm([0, globeY + 4.7 * R, -1]), uMir: s.rtl ? -1 : 1, uXA: l, uXJ: rr, uR: R, uNoise: noise, uTime: T, uLift: lift, uRidge: tall };
      wave.draw(full, T); gl.viewport(0, 0, s.w, s.h); gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST); const hz = clamp(Math.round(s.h - hy), 0, s.h);
      gl.scissor(0, hz, s.w, s.h - hz); sky.set({ ...U, uDisc: [disc[2] > 0 ? disc[0] : -9999, disc[1]], uMark: mark.tex, uAmba: amba, uInk: o.bare ? 0 : 1, uShift: fly ? k : 0, uPlaneOn: planeOn }); full();
      const rip = new Float32Array(16); s.ripples.forEach((q, i) => { const age = T - q.t, z = q.p[2]; rip.set([q.p[0], q.p[1], z * (0.01 + age * 0.075), Math.exp(-age * 0.85) * Math.min(1, age * 6)], i * 4); });
      gl.scissor(0, 0, s.w, hz); sea.set({ ...U, uEye: eyeSea, uSea: wave.tex, uRip: rip, uRing: 0.8, uLow: G.low, uUnit: G.unit }); full(); gl.disable(gl.SCISSOR_TEST);
      {
        // the route stays drawn at rest. When the flight starts it fades, and the aircraft draws it again behind itself
        const dim = fly && k < 0.19 ? 1 - ease(0, 0.09, k) : 1;
        if (dim > 0.01) line.draw(cam, { uXA: l, uXJ: rr, uArc: fly && k < 0.19 ? G.arc * R : H, uY0: y0, uY1: 0.004, uB: Math.max(0.001, fly && k < 0.19 ? 1 : u), uW: (wide ? 0.028 : 0.039) * G.unit, uHot: fly ? ease(0.3, 0.46, k) : 1 - back, uBase: dim * 0.86 * (fly && k > 0.19 ? 0.5 + 0.5 * ease(0.26, 0.42, k) : 1) });
      }
      if (fly && k > 0.175) {
        // the airliner of the logo, gold in the morning sun: it comes up small from the highland, flies the route and grows small again towards the far coast
        const at = (kk) => curve(clamp(glide(kk)), l, rr, y0, H), p0 = at(k), p1 = at(Math.min(1, k + 0.01)), pm = at(Math.max(0.19, k - 0.01)), dx = p1[0] - pm[0] || 1e-4, slope = (p1[1] - pm[1]) / dx, dy = slope > 0 ? Math.min(slope, 0.36) : mix(Math.max(slope * 0.32, -0.12), 0.05, ease(0.82, 0.93, k)); // airliners come down almost level
        const seen = ease(0.175, 0.26, k) * (1 - ease(0.9, 0.985, k)), size = FAR * R * (wide ? 2.15 : 1.75) * mix(0.42, 1, ease(0.17, 0.40, k)) * mix(1, wide ? 0.2 : 0.28, ease(0.5, 0.97, k)) * seen;
        const fwd = V.norm([1, dy, mix(-0.5, 0.32, ease(0.2, 0.9, k))]), pos = [p0[0] * FAR, (p0[1] + 0.004) * FAR, -FAR];
        if (seen > 0.02) plane.draw(cam, { pos, fwd, up: [0, 1, 0.42], size, bank: mix(0.16, -0.12, ease(0.2, 0.8, k)), uKey: V.norm([-0.15, 0.8, 0.35]), uKeyC: [2.3, 1.55, 0.42], uFill: [0.95, 0.66, 0.2], uWarm: [0.5, 0.32, 0.08], uSkyC: [0.5, 0.42, 0.22], uCabin: 0 });
      }
      if (f < 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); veil.set({ uA: 1 - f }); full(); }
      gl.disable(gl.BLEND);
      const on = (x, y) => { const q = cam.project([x * FAR, y * FAR, -FAR]); return [q[0] / s.dpr, (s.h - q[1]) / s.dpr]; }, m = on(0, globeY);
      view = { from: on(l, 0), to: on(rr, 0), moon: [m[0], m[1], (R * cam.f) / s.dpr], sharp: f > 0.98 && !fly && s.rest > 0.9, near: fly ? (k < 0.42 ? 'from' : k > 0.7 ? 'to' : '') : back > 0.5 ? 'both' : 'to' };
    },
  };
}
