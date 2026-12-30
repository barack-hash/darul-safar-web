// "Morning crossing". The journey of the night scene (scene.js), by day: green highland in morning mist where it starts (Addis Ababa),
// a clear turquoise sea with the sun on it, a pale sunny coast where it ends (Jeddah). The white globe of the logo stands where the moon stands at night.
// Addis Ababa and Jeddah are two drawings (public/scene/city-*.svg) that stand in that land: a high-rise city on its green plateau, and a white seafront city with its fountain.
// The plane on the globe is the plane that flies: it leaves the globe, flies the route with white smoke behind it, and comes back to the globe.
// Under the horizon the sea turns into the white of the page, so the picture has no lower edge.
// Everything is counted in globe radii from the middle of the globe, so the still picture and the live scene match at every screen size.
// Colors are written as the screen shows them (no tone curve), so white is exactly white.
import { mesh, program, fullscreen, target, FULL, GLSL, V, mix, clamp, ease, track, path, rng } from './gl';
import { camera, RAY, seaTile, seaRead, noiseTile } from './parts';
import { createStage } from './stage';

const FAR = 1000; // sky things sit on a plane this far away; X, Y below are places on it divided by FAR
/** The compositions. One radius is the size the moon has at night; by day the globe is smaller (globe), so the logo is quieter and has room under the menu.
    The two cities stand far apart, each on its own land, with open sea between them under the logo: from, to = how far Addis Ababa and Jeddah stand from the globe at rest.
    land = [how wide the Ethiopian land is, counted from the city to where it ends in the sea (0.75 of this), where the sand of Arabia begins, counted from Jeddah], in radii.
    addis, jeddah = [which point of the city drawing stands at the city's place, size of one unit of the drawing in radii, the part of the drawing that is shown, from and to, and over how many units each end fades (10 if not given)]:
    a phone shows a narrower part of each city, not smaller towers. The drawings have no free gap, so each end stands at the wall of a building and fades only over the low things beside it: no tower is ever half shown. low = where the sea starts to turn white and where it is white, in radii under the horizon.
    fly = the journey. at: where the logo stands across the screen (0 to 1) at rest, at the departure, on the way and at the arrival: it moves aside for the city that is close.
    za, zj: how close each city comes. a, j: where the plane leaves Addis Ababa and where it reaches Jeddah, counted from the globe. far: how far apart the cities are on the way (more than they grow, so they never meet).
    arc: how high the plane flies; it stays under the logo */
export const SHAPE = {
  tall: { globe: 0.9, drop: 1.95, from: 3, to: 3, focal: 15, low: [0.35, 3.3], land: [2.27, -1.7], addis: [-12, 0.0106, -116, 91.8, 2.7, 1.9], jeddah: [70, 0.0125, -35.4, 999, 7.4], plane: 0.85, fly: { at: [0.5, 0.85, 0.5, 0.15], za: 1.8, zj: 1.6, a: -5.09, j: 5.32, far: 16, arc: 0.4 } },
  wide: { globe: 0.85, drop: 1.9, from: 10.3, to: 3.5, focal: 12, low: [0.5, 4.2], land: [5.6, -2.8], addis: [0, 0.0118, -999, 999], jeddah: [45, 0.0112, -146, 999], plane: 1.04, fly: { at: [0.73, 0.8, 0.64, 0.52], za: 1.75, zj: 1.5, a: -8.1, j: 4.6, far: 30, arc: 0.7 } },
};
const DISC = 1.028, TOWN = 0.34; // size of the globe, height of the city's plateau
const LOGO = { w: 706, h: 366, top: -14, x: 356.39, y: 221.98, r: 108.4 }; // public/scene/logo-day.svg: its size, where its picture starts (the plane reaches above 0), and where its globe is
const INK = 'vec3(.016,.204,.251)', TEAL = 'vec3(0.,.471,.541)'; // #043440 and #00788A, for the plane in flight. The logo itself takes its colors from its file

const AIR = `
uniform vec3 uSun;uniform float uXA,uXJ,uR,uWA,uRJ,uJL; // uXA, uWA: where Addis Ababa stands and how wide its land is. uXJ, uRJ, uJL: where Jeddah stands, the size of one radius there, and where its sand begins
// the clear morning sky without clouds: light at the horizon, soft ocean blue above, a gentle sun. The sea mirrors it
vec3 air(vec3 d){float e=max(d.y,0.);vec3 c=mix(vec3(.86,.945,.97),vec3(.43,.70,.87),1.-exp(-e*4.4));
float a=acos(clamp(dot(d,uSun),-1.,1.));return c+vec3(.30,.27,.20)*exp(-a*4.2)+vec3(.26,.25,.22)*exp(-a*13.);}
`;

const SKY = GLSL + RAY + AIR + `uniform sampler2D uNoise,uMark,uMarkP,uAmba;uniform float uMir,uRidge,uShift,uTime,uLift,uPlaneOn,uInk,uGlobe;uniform vec2 uDisc;
void main(){vec3 d=ray();vec2 P=d.xy/max(-d.z,.12);vec3 c=air(d);
// a few thin high clouds, drawn out by the wind
vec2 cu=vec2(P.x*.36+P.y*.42+uTime*.0011,P.y*1.9-P.x*.16);float w=texture(uNoise,cu).r,fib=texture(uNoise,cu*vec2(1.3,4.6)+vec2(.2,.6)).b,soft=texture(uNoise,cu*vec2(2.6,7.)+.37).g;
c=mix(c,vec3(1.),smoothstep(.58,.78,w)*(.2+.8*smoothstep(.24,.62,fib*.7+soft*.5))*smoothstep(.05,.24,P.y)*.78);
// the globe: measured on the screen, so it stays round when the camera turns away from it
vec2 q=(gl_FragCoord.xy-uDisc)/(uGlobe*uF);q.x*=uMir;float r=length(q),px=1./(uR*uF),gp=1./(uGlobe*uF);
if(r<1.1){float rr=r/${DISC};vec3 n=vec3(q/${DISC},sqrt(max(1.-rr*rr,0.)));float li=.5+.5*dot(n,normalize(vec3(-.30,.58,.76)));
 c=mix(c,mix(vec3(.78,.88,.93),vec3(1.),smoothstep(.30,.86,li)),smoothstep(${DISC}+gp*.8,${DISC}-gp*.8,r));}
// the far shore: the pale, dry mountains of the Hejaz in the haze, and warm sand desert in front of them. The city itself is a drawing (see CITY)
float sj=(P.x-uXJ)/uRJ,L=uJL;
if(sj>L-.2){float y=P.y/uRJ,jp=px*uR/uRJ,jx=sj*uR,n1=texture(uNoise,vec2(jx*.9+.4,.31)).r,n2=texture(uNoise,vec2(jx*3.7+.1,.73)).g,n3=texture(uNoise,vec2(jx*2.1+.6,.12)).b;
 float far=(.22+.75*n1+.16*n3)*smoothstep(L+.4,L+5.4,sj);c=mix(c,mix(vec3(.90,.92,.93),vec3(.86,.86,.86),smoothstep(0.,far,y)),smoothstep(-jp,jp,far-y)*.85);
 float hill=(.10+.42*n3+.14*n2)*smoothstep(L+.2,L+4.,sj);vec3 dry=mix(vec3(.93,.90,.84),vec3(.88,.84,.78),smoothstep(0.,hill,y))*(.95+.10*n2);c=mix(c,mix(dry,vec3(.90,.94,.96),.30),smoothstep(-jp,jp,hill-y));
 // the sand comes up gently out of the sea, well before the first house
 float sand=(.05+.10*n2*smoothstep(L+2.2,L+5.6,sj))*smoothstep(L,L+1.,sj);
 c=mix(c,mix(vec3(.92,.87,.76),vec3(.97,.94,.86),smoothstep(sand*.15,sand,y)),smoothstep(-jp,jp,sand-y));}
// highland: five rows of flat-topped mountains, far to near, and the rounded, wooded Entoto hills behind the city. Far rows are pale and blue in the morning air, near rows a natural green; mist lies between them
float cover=0.;
float s=1.+(uXA-P.x)/uWA; // 1 at the city, 0.25 where the land ends in the sea
if(s>.25){float u=(s-.2)/7.,sh=clamp((s-.25)/.17,0.,1.);sh*=2.-sh; // sh: the last piece of the land slopes down into the sea. Without it the land would end in a straight cut, a third of its height
 for(int i=0;i<5;i++){float k=float(i),t=k/4.;
  if(i==3){// Entoto: the long wooded ridge right behind the plateau of the city
   float eh=(.50+.30*texture(uNoise,vec2(s*.21+.13,.52)).r+.07*texture(uNoise,vec2(s*.9+.4,.3)).g)*smoothstep(.30,.75,s)*(1.-.55*smoothstep(1.5,2.8,s))-uLift*1.1/uRidge,ey=eh-P.y/uRidge,eon=smoothstep(-px*uR/uRidge,px*uR/uRidge,ey);
   if(eon>.003){vec3 ec=mix(vec3(.30,.46,.36),vec3(.40,.56,.42),texture(uNoise,vec2(s*1.3,P.y/uRidge*1.6+.2)).g)*(.92+.2*smoothstep(.3,0.,ey));ec=mix(ec,vec3(.80,.88,.90),.34);
    float ef=exp(-max(P.y,0.)/uRidge*3.4)*smoothstep(.2,.7,texture(uNoise,vec2(s*.2+uTime*.002,.77)).r+.2);c=mix(c,mix(ec,vec3(.955,.98,.99),clamp(ef,0.,.9)),eon);cover=max(cover,eon);}}
  vec2 ab=textureLod(uAmba,vec2(u+uShift*(k-3.)*.012,(k+.5)/5.),0.).rg;
  float h=ab.r*sh*uRidge-uLift*(.25+k*.3),y=(h-P.y)/uRidge,on=smoothstep(-px*uR/uRidge*.9,px*uR/uRidge*.9,y);if(on<.003)continue;
  vec3 rc=mix(vec3(.60,.76,.78),vec3(.29,.47,.31),pow(t,.7)*.92+.04);
  // woods and fields, soft light towards the tops: no stripes and no bright edges
  rc*=.86+.26*texture(uNoise,vec2(s*.9+k*.21,P.y/uRidge*.8+k*.37)).g+.08*smoothstep(.35,0.,y);
  float my=max(P.y,0.)/uRidge,mn=texture(uNoise,vec2(s*.16+uTime*.0016*(1.+t)+k*.31,my*.10+k*.17)).r;
  float fog=exp(-my*mix(2.6,9.,t))*smoothstep(.16,.70,mn+.18)*(1.-t*.55);rc=mix(rc,vec3(.955,.98,.99),clamp(fog*1.1,0.,.93));
  c=mix(c,rc,on);cover=max(cover,on);}}
// the logo itself, sharp, in the colors of its file: first wings and globe, then the plane on top of the globe (it is away while it flies)
if(uInk>0.&&abs(q.x)<3.5&&q.y<2.2&&q.y>-1.4){vec2 v=vec2(q.x*uMir*${LOGO.r}+${LOGO.x},${LOGO.y - LOGO.top}-q.y*${LOGO.r})/vec2(${LOGO.w}.,${LOGO.h}.);if(v.x>0.&&v.y>0.&&v.x<1.&&v.y<1.){float k=uInk*(1.-cover);
 vec4 m=texture(uMark,v)*k;c=c*(1.-m.a)+m.rgb;m=texture(uMarkP,v)*k*uPlaneOn;c=c*(1.-m.a)+m.rgb;}}
o=vec4(dither(c),1.);}`;

const SEA = (half) => GLSL + RAY + AIR + seaRead(half) + `uniform sampler2D uSea,uNoise;uniform float uTime,uUnit,uRing,uJoin;uniform vec2 uLow;uniform vec4 uRip[4];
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
float P=d.x/max(-d.z,.12),sj=(P-uXJ)/uRJ,dn=clamp(-d.y*7.5,0.,1.);
vec3 body=mix(vec3(.05,.47,.60),vec3(.24,.76,.78),dn)*(1.+.9*(a.x*.5-a.y+b.x*.4-b.y*.8));
body=mix(body,vec3(.50,.90,.86),smoothstep(uJL-.4,uJL+3.6,sj)*exp(d.y*30.)*.7); // shallow water at the coast
vec3 c=mix(body,air(r),F*.66);
// the sun's road: which part of the sea is tilted just right to show us the sun
vec3 h=normalize(uSun+v);vec2 sh=-h.xz/h.y-sl;float s2=va*.8+.0007,D=exp(-.5*dot(sh,sh)/s2)/(6.2832*s2);
c+=vec3(1.,.97,.88)*min((.55+2.*texture(uNoise,p/420.+.2).r*texture(uNoise,p/137.).g)*D*uR*uR*9.,1.5);
c+=crest*vec3(.42,.50,.50)*uRing;
c=mix(c,air(normalize(vec3(d.x,.002,d.z)))*vec3(.90,.96,.98),exp(d.y*75.)*.84);
// morning mist lies on the water under the highland
c=mix(c,vec3(.955,.98,.99),clamp(smoothstep(.35,1.5,1.+(uXA-P)/uWA)*exp(d.y*24.)*(.5+.6*texture(uNoise,vec2(P*.6+uTime*.002,.4)).r),0.,.92));
// sea and mist grow lighter until they are the white of the page. With the water of the page (uJoin, water.js) they do not turn white: they keep a little of their colour and their waves, and the page lets that water show through
o=vec4(mix(dither(clamp(c,0.,1.)),mix(vec3(1.),vec3(.81,.92,.937),uJoin),smoothstep(uLow.x,uLow.y,(uC.y-gl_FragCoord.y)/uUnit)*(1.-.3*uJoin)),1.);}`;

// A city: a drawing (public/scene/city-*.svg) standing on the far plane. uAt = where the zero point of the drawing stands (x, y), the size of one of its units, and how much morning air lies before it.
// uBox = left, top, width and height of the drawing. uCut = the part of it that is shown, uSoft = over how many units each end fades (see SHAPE). uJet: King Fahd's Fountain, which rises from the sea in front of Jeddah (x in the drawing, height, 0 = none)
const CITY = GLSL + RAY + `uniform sampler2D uPic,uNoise;uniform vec4 uAt,uBox;uniform vec2 uJet,uCut,uSoft;uniform float uMist,uTime;
void main(){vec3 d=ray();vec2 P=d.xy/max(-d.z,.12),g=vec2(P.x-uAt.x,uAt.y-P.y)/uAt.z,v=(g-uBox.xy)/uBox.zw;if(v.x<0.||v.y<0.||v.x>1.||v.y>1.)discard;
vec4 m=texture(uPic,v);m.rgb=mix(m.rgb,vec3(.90,.95,.97)*m.a,clamp(uAt.w+uMist*smoothstep(-26.,0.,g.y)*.6,0.,1.));m*=smoothstep(uCut.x,uCut.x+uSoft.x,g.x)*smoothstep(uCut.y,uCut.y-uSoft.y,g.x);
if(uJet.y>0.){// a thin white jet, straight up; at its top the wind takes it and it falls as a veil of mist
 float t=-g.y/uJet.y,x=g.x-uJet.x,n=texture(uNoise,vec2(x*.03+.2,t*.6-uTime*.06)).r;
 float mid=-4.*t*t*t,jet=smoothstep(mix(1.6,3.4,t),.3,abs(x-mid))*smoothstep(1.03,.92,t)*step(0.,t);
 float lee=-(x-mid)-(2.+8.*(1.-t)*smoothstep(1.,.35,t)),veil=.7*smoothstep(.25,.8,t)*smoothstep(1.03,.9,t)*exp(-lee*lee/(14.+70.*(1.-t)))*(.5+n)*step(0.,lee+5.);
 float a=clamp(max(jet,veil),0.,1.);m=m*(1.-a)+vec4(mix(vec3(1.),vec3(.74,.83,.91),clamp(veil-jet+.55*smoothstep(-.3,.9,(x-mid)/mix(1.6,3.4,t))*jet,0.,1.)),1.)*a;}
o=m;}`;

// The soft parts of the picture (sky and sea) are drawn smaller and enlarged here (stage.js, sharp). uK: how much smaller, and the line where sea and sky meet on the canvas and in the small picture:
// that line stays exactly where it is and as sharp as it is, and neither side runs into the other
const LARGE = 'uniform sampler2D uT;uniform vec3 uK;void main(){vec2 p=gl_FragCoord.xy;float y=(p.y-uK.y)*uK.x+uK.z;o=texture(uT,vec2(p.x*uK.x,p.y<uK.y?min(y,uK.z-.5):max(y,uK.z+.5))/vec2(textureSize(uT,0)));}';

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
    if (k === 3) put(1.0, 0.6, 1); // the wide plateau on which the city stands
    for (let s = 0.40 + r() * 0.1; s < 7.4;) {
      const half = (0.05 + 0.17 * r() * r()) * [1.7, 1.35, 1.1, 1, 1.3][k] * (s > 1.6 ? 1.4 : 1), at = s + half, step = r() < 0.55;
      s = at + half + (step ? 0.012 * r() : 0.10 + 0.20 * r()); if (k === 3 && at > 0.25 && at < 1.85) continue;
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

/** Paints a drawing file on a 2D canvas, in its own colors. Of the logo file it paints one part: the plane (the group with id "plane"), or everything else. It knows groups, paths, rects, dashed lines and see-through fills */
function paint(x, el, plane, top = true, st = {}) {
  for (const c of el.children) {
    if (top && (c.id === 'plane') !== plane) continue;
    const a = (k) => c.getAttribute(k), k = { fill: a('fill') ?? st.fill, stroke: a('stroke') ?? st.stroke, w: a('stroke-width') ?? st.w };
    x.save();
    for (const [, f, v] of (a('transform') || '').matchAll(/(\w+)\(([^)]*)\)/g)) { const n = v.trim().split(/[ ,]+/).map(Number); f === 'translate' ? x.translate(n[0], n[1] || 0) : f === 'rotate' ? x.rotate((n[0] * Math.PI) / 180) : x.scale(n[0], n[1] ?? n[0]); }
    if (c.tagName === 'g') paint(x, c, plane, false, k);
    else {
      const p = new Path2D(a('d') || ''); if (c.tagName === 'rect') { const r = ['x', 'y', 'width', 'height', 'rx'].map((n) => +a(n)); p.roundRect ? p.roundRect(...r) : p.rect(...r); }
      if (k.fill !== 'none') { x.globalAlpha = +(a('fill-opacity') ?? 1); x.fillStyle = k.fill || '#000'; x.fill(p); x.globalAlpha = 1; }
      if (k.stroke) { x.strokeStyle = k.stroke; x.lineWidth = +k.w || 1; x.lineCap = a('stroke-linecap') || 'butt'; x.setLineDash((a('stroke-dasharray') || '').split(' ').filter(Boolean).map(Number)); x.stroke(p); }
    }
    x.restore();
  }
}

/** The plane in the logo file, as numbers.
    home: the plane as it lies on the globe: its middle and its length in globe radii, and where its nose points on screen (x to the right, y up).
    shape: one side of the plane, nose at 0 and tail at L: feathers as two curves each (upper edge to the tip, lower edge back), engines as [x, y, width, height], the outline of the body */
function readPlane(doc) {
  const g = doc.querySelector('#plane'), dark = [...g.querySelector('g').children], nums = (t) => t.match(/-?\d*\.?\d+/g).map(Number), [px, py, turn] = nums(g.getAttribute('transform')), body = nums(g.querySelector('path[stroke]').getAttribute('d')), L = body[15], a = (turn * Math.PI) / 180;
  return { home: { x: (px - (L / 2) * Math.sin(a) - LOGO.x) / LOGO.r, y: (LOGO.y - py - (L / 2) * Math.cos(a)) / LOGO.r, len: L / LOGO.r, nose: [Math.sin(a), Math.cos(a)] },
    shape: { L, body, feathers: dark.filter((c) => c.tagName === 'path').map((c) => nums(c.getAttribute('d'))), engines: dark.filter((c) => c.tagName === 'rect').map((c) => ['x', 'y', 'width', 'height'].map((n) => +c.getAttribute(n))) } };
}
/** For the plane that guides the visitor down the page (guide.js): the same drawing, read from the same file */
export const planeDrawing = async (url) => readPlane(new DOMParser().parseFromString(await (await fetch(url)).text(), 'image/svg+xml'));

/** The logo file as two pictures at exactly the size they have on screen, so the page's own logo lies exactly on them: wings and globe, and the plane.
    Also the drawing of the plane as numbers (readPlane), for the plane that flies: there is only one plane, the one in the file */
async function logoMaker(gl, url) {
  const doc = new DOMParser().parseFromString(await (await fetch(url)).text(), 'image/svg+xml'), mark = gl.createTexture(), markP = gl.createTexture(); let size = 0;
  return { mark, markP, ...readPlane(doc),
    fit(radius) {
      const w = clamp(Math.ceil((LOGO.w / LOGO.r) * radius), 64, 2048); if (w === size) return; size = w;
      for (const [tex, plane] of [[mark, false], [markP, true]]) {
        const c = document.createElement('canvas'); c.width = w; c.height = Math.ceil((LOGO.h * w) / LOGO.w); const x = c.getContext('2d'), ky = c.height / LOGO.h; x.setTransform(w / LOGO.w, 0, 0, ky, 0, -LOGO.top * ky); paint(x, doc.documentElement, plane);
        gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      }
    } };
}

/** A city drawing as a picture, big enough to stay sharp when the land comes closer during the flight. box = left, top, width, height of the drawing */
async function cityMaker(gl, url) {
  const doc = new DOMParser().parseFromString(await (await fetch(url)).text(), 'image/svg+xml'), box = doc.documentElement.getAttribute('viewBox').split(' ').map(Number), tex = gl.createTexture(); let size = 0;
  return { tex, box, fit(pxPerUnit) {
    const w = clamp(Math.ceil(box[2] * pxPerUnit), 64, 2048); if (Math.abs(w - size) < size * 0.2) return; size = w;
    const c = document.createElement('canvas'), k = w / box[2]; c.width = w; c.height = Math.ceil(box[3] * k); const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, -box[0] * k, -box[1] * k); paint(x, doc.documentElement, false);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  } };
}

/** The plane of the logo in light 3D, built from its drawing: a white rounded body with a thin teal edge and cockpit glass, wings and tail of separate dark feathers, four small engines.
    Seen straight from above it is the drawing itself, so it can take the place of the plane on the globe. Length 1, nose at -z. (The airliner in parts.js belongs to the night scene.)
    pale: its dark parts turn light, for dark ground (the bottom of the page). Also used by guide.js */
export function logoPlane(gl, { L, body, feathers, engines }) {
  const P = [], N = [], M = [], I = [], push = (p, n, m) => { P.push(...p); N.push(...n); M.push(m); };
  const cub = (a, i, s) => { const t = 1 - s; return [0, 1].map((j) => t * t * t * a[i + j] + 3 * t * t * s * a[i + 2 + j] + 3 * t * s * s * a[i + 4 + j] + s * s * s * a[i + 6 + j]); };
  const tube = (rings, cx, cy, m, seg) => { const base = P.length / 3; rings.forEach(([z, r], i) => { const a = rings[Math.max(0, i - 1)], b = rings[Math.min(rings.length - 1, i + 1)], sl = -(b[1] - a[1]) / (b[0] - a[0] || 1); for (let j = 0; j <= seg; j++) { const t = (j / seg) * 6.28318, c = Math.cos(t), s = Math.sin(t); push([cx + c * r, cy + s * r, z], V.norm([c, s, sl]), m); } }); for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) { const a = base + i * (seg + 1) + j, b = a + seg + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } };
  // a feather: a thin plate between its upper and its lower edge. at() says where a point of the drawing is on the plane
  const blade = (f, at, m, n) => { const base = P.length / 3; for (let i = 0; i <= 8; i++) for (const [x, y] of [cub(f, 0, i / 8), cub(f, 6, 1 - i / 8)]) push(at(x, y), n, m); for (let i = 0; i < 8; i++) { const a = base + i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } };
  const z = (y) => y / L - 0.5, wingY = (x) => -0.018 + 0.09 * Math.abs(x), ring = (i) => [0, 8].map((at) => cub(body, at, i / 7)).map(([r, y]) => [z(y), Math.max(r, 0.2) / L]);
  tube([...Array(8)].map((_, i) => ring(i)[0]).concat([...Array(8)].map((_, i) => ring(i)[1])), 0, 0, 0, 24);
  for (const side of [-1, 1]) {
    feathers.forEach((f, i) => blade(f, (x, y) => [(side * x) / L, i < 3 ? wingY(x / L) : 0.012, z(y)], 1, [0, 1, 0]));
    for (const [x, y, w, h] of engines) { const r = w / 2 / L, cx = (side * (x + w / 2)) / L; tube([[z(y), r * 0.55], [z(y) + r * 0.7, r], [z(y + h) - r * 0.7, r], [z(y + h), r * 0.55]], cx, wingY(cx) - r * 0.9, 1, 8); }
  }
  // the upright tail: one more feather, the shape of the tail feather. It lies flat while the plane is the flat drawing on the globe
  blade(feathers[3], (x, y) => [0, ((x - 6) / L) * 1.1, z(y)], 2, [1, 0, 0]);
  const m = mesh(gl, [[new Float32Array(P), 3], [new Float32Array(N), 3], [new Float32Array(M), 1]], new Uint16Array(I));
  const p = program(gl, `layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in float m;uniform mat4 uVP;uniform vec3 X,Y,Z,Pos;uniform float S,uLit;out vec3 vN,vL,vW;flat out float vM;
void main(){vec3 q=a;if(m>1.5)q.y*=uLit;vec3 w=Pos+(X*q.x+Y*q.y+Z*q.z)*S;vN=X*n.x+Y*n.y+Z*n.z;vL=q;vW=w;vM=m;gl_Position=uVP*vec4(w,1.);}`,
  `in vec3 vN,vL,vW;flat in float vM;uniform vec3 uEye;uniform float uLit,uPale;
void main(){vec3 n=normalize(vN),e=normalize(uEye-vW),ink=mix(${INK},vec3(.84,.92,.95),uPale);if(dot(n,e)<0.)n=-n;vec3 c=ink+vec3(.02,.05,.06)*clamp(n.y,0.,1.)*uLit;
if(vM<.5){// white body, a soft blue-grey shade on its lower side, glass over the nose, and the thin teal edge of the drawing where the body turns away from the eye
 c=mix(vec3(1.),vec3(.72,.80,.89),smoothstep(.2,-.8,n.y)*uLit);float gx=vL.x*${L.toFixed(1)},gy=(vL.z+.5)*${L.toFixed(1)};
 c=mix(c,ink,step(9.7+gx*gx*.108,gy)*step(gy,13.3+gx*gx*.1)*step(abs(gx),4.4)*step(0.,vL.y));c=mix(c,${TEAL},smoothstep(.54,.42,dot(n,e)));}
o=vec4(c,1.);}`, ['a', 'n', 'm']);
  return { draw(cam, { pos, fwd, up, bank = 0, size, lit, pale = 0 }) {
    const Z = V.scale(V.norm(fwd), -1); let X = V.norm(V.cross(up, Z)), Y = V.cross(Z, X); if (bank) { const c = Math.cos(bank), s = Math.sin(bank), x = V.add(V.scale(X, c), Y, s); Y = V.add(V.scale(Y, c), X, -s); X = x; }
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT); p.set({ ...cam.u, X, Y, Z, Pos: pos, S: size, uLit: lit, uPale: pale }); m.draw(gl.TRIANGLES); gl.disable(gl.DEPTH_TEST);
  } };
}

/** The trail of the plane: soft white smoke along the route. Thin and bright right behind the plane, then wider and softer, then gone. A very light blue-grey shade on its lower side keeps it visible on the pale sky.
    It is drawn only up to the plane (uB), never in front of it */
function smoke(gl, steps = 160) {
  const a = new Float32Array((steps + 1) * 4); for (let i = 0; i <= steps; i++) a.set([i / steps, -1, i / steps, 1], i * 4);
  const m = mesh(gl, [[a, 2]]), p = program(gl, `layout(location=0)in vec2 a;uniform mat4 uVP;uniform vec2 uRes;uniform float uW,uB,uGrow,uXA,uXJ,uArc,uY0,uY1;
vec3 curve(float t){return vec3(mix(uXA,uXJ,t),mix(uY0,uY1,t)+uArc*(.5-.5*cos(6.28318*t)),-1.)*${FAR}.;}
out vec3 v;void main(){float t=a.x*uB,g=uB-t;vec4 p=uVP*vec4(curve(t),1.),q=uVP*vec4(curve(t+.004),1.);vec2 s=p.xy/p.w*uRes,e=q.xy/q.w*uRes,d=e-s;d=length(d)>1e-4?normalize(d):vec2(1,0);vec2 n=vec2(-d.y,d.x);
// as wide as the plane looks at that place of the route (small at both ends), and wider the longer ago the plane passed
float wd=uW*mix(.42,1.,smoothstep(0.,.3,t))*mix(1.,.3,smoothstep(.4,1.,t))*(.2+2.5*smoothstep(0.,.42,g)+uGrow);
p.xy+=n*a.y*wd*2./uRes*p.w;gl_Position=p;v=vec3(a.y*sign(n.y+1e-5),t,g);}`,
  `in vec3 v;uniform sampler2D uNoise;uniform float uFade,uTime;void main(){float x=v.x,g=v.z,loose=smoothstep(0.,.22,g);
float edge=1.-abs(x)+(texture(uNoise,vec2(v.y*7.+uTime*.003,x*.21+.3)).r-.5)*.95*loose+(texture(uNoise,vec2(v.y*19.,x*.33+.7)).g-.5)*.4*loose;
float al=smoothstep(0.,.6,edge)*(1.-smoothstep(.2,.98,g))*mix(1.,.72,loose)*uFade*smoothstep(0.,.03,v.y);
o=vec4(mix(vec3(1.),vec3(.74,.82,.90),smoothstep(.2,-.9,x)*.62)*al,al);}`, ['a']);
  return { draw(cam, v) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); p.set({ ...cam.u, ...v }); m.draw(gl.TRIANGLE_STRIP); } };
}

/** options.bare: leave the logo out (for the still pictures: the page lays the logo file over them) */
export const createDayScene = (canvas, options) => { const link = {}; return (link.api = createStage(canvas, { logo: '/scene/logo-day.svg', cities: ['/scene/city-addis.svg', '/scene/city-jeddah.svg'], open: false, flySeconds: 8.6, sharp: 3.4e6, ...options, link }, setup)); };

async function setup(gl, s) {
  const o = s.options, full = fullscreen(gl), wave = seaTile(gl), noise = noiseTile(gl, full), amba = ambas(gl), [logo, addis, jeddah] = await Promise.all([logoMaker(gl, o.logo), ...o.cities.map((u) => cityMaker(gl, u))]), home = logo.home;
  const sky = program(gl, FULL, SKY), sea = program(gl, FULL, SEA(wave.half)), plane = logoPlane(gl, logo.shape), trail = smoke(gl), city = program(gl, FULL, CITY), veil = program(gl, FULL, 'uniform float uA;void main(){o=vec4(1.,1.,1.,uA);}'), large = program(gl, FULL, LARGE);

  let cam, G, eyeSea = [0, 0, 0], view = {}, low = null;
  // The plane can leave the picture: when the visitor scrolls, it guides them down the page (components/scene/Guide.tsx). While it is away, this scene draws no plane at all, so there is never a second one.
  // give() says where the plane is on the canvas at this moment and lets it go; a flight that is on its way ends calmly (the land goes home, the smoke fades). take() puts the plane back on the globe.
  let away = false, calm = null, last = null;
  s.plane = { give() { const p = view.plane?.now || view.plane?.home; if (s.phase === 'fly' && last) { calm = { ...last, t: s.time }; o.link.api.skip(); } away = true; return p; }, take() { away = false; }, get away() { return away; } };
  const layout = () => { const { x, y, r: rad, wide } = s.frame, k = wide ? SHAPE.wide : SHAPE.tall; G = { ...k, wide, unit: (rad / k.globe) * s.dpr, x: x * s.dpr, y: y * s.dpr, R: 1 / k.focal }; logo.fit(G.unit * k.globe); addis.fit(k.addis[1] * G.unit * k.fly.za); jeddah.fit(k.jeddah[1] * G.unit * k.fly.zj); };
  const curve = (t, l, rr, y0, H) => [mix(l, rr, t), mix(y0, 0.004, t) + H * (0.5 - 0.5 * Math.cos(6.28318 * t))];

  return {
    resize: layout,
    touch(x, y) { const d = cam.ray(x * s.dpr, s.h - y * s.dpr); if (d[1] > -0.004) return null; const t = eyeSea[1] / -d[1]; return [eyeSea[0] + d[0] * t, eyeSea[2] + d[2] * t, t]; },
    /** where things are on the page right now, in page pixels */
    anchors: () => view,
    draw() {
      // The journey. The logo stands in the sky like the moon: it hardly grows (8 % at most) and only moves aside a little. Under it the land slides past, as on a long flight:
      // Addis Ababa comes close and leaves on one side, then there is only open sea, then Jeddah comes in on the other side. The camera never turns, so no building is ever pulled out of shape.
      if (calm && s.phase !== 'fly' && s.time - calm.t > 1.6) calm = null;
      const k = s.fly, fly = s.phase === 'fly' && !calm, T = s.time, { wide, R } = G, F = G.fly, globeY = G.drop * R, back = fly ? 0 : calm ? ease(0, 1.6, T - calm.t) : ease(0, 0.8, s.rest);
      const flown = (keys, home, n) => (fly ? track(keys, k) : mix(calm ? calm[n] : keys[keys.length - 1][1], home, back));
      const glide = (kk) => { const x = clamp((kk - 0.19) / 0.77); return x < 0.12 ? (x * x) / 0.2232 : x > 0.86 ? 1 - ((1 - x) * (1 - x)) / 0.2604 : 0.06451613 + ((x - 0.12) * 0.86021505) / 0.74; };
      const u = fly ? clamp(glide(k)) : 1, H = F.arc * R; // how far the plane is on its route, and how high the route arcs
      // where everything is at the moment kk of the flight, counted in radii from the globe: x = the plane (before the take-off: Addis Ababa), d = how far apart the cities are
      const trip = (kk) => { const t = clamp(glide(kk)), d = mix(G.from + G.to, F.far, ease(0, 0.22, kk)), x = kk < 0.19 ? mix(-G.from, F.a, ease(0, 0.19, kk)) : mix(F.a, F.j, ease(0.19, 0.97, kk));
        return { at: path([[0, F.at[0]], [0.22, F.at[1]], [0.6, F.at[2]], [0.92, F.at[3]], [1, F.at[3]]], kk)[0], a: x - t * d, j: x + (1 - t) * d, za: mix(1, F.za, ease(0, 0.2, kk)), zj: mix(1, F.zj, ease(0.55, 0.9, kk)) }; };
      // after the landing everything goes calmly home: both cities small and far apart again, the sea between them under the logo
      const J = calm ? { ...calm.J } : trip(fly ? k : 1); if (!fly) { const home = { at: F.at[0], a: -G.from, j: G.to, za: 1, zj: 1 }; for (const n in home) J[n] = mix(J[n], home[n], back); }
      const l = J.a * R, rr = J.j * R, tall = R * J.za;
      const height = flown([[0, 2.4], [0.25, 4.5], [0.55, 7.5], [1, 3.4]], 2.4, 'height'), lift = Math.max(0, height - 2.4) * 0.0016, y0 = (TOWN + 0.02) * tall - lift * 1.15;
      const zoom = flown([[0, 1], [0.24, 1.06], [0.6, 1.08], [1, 1.05]], 1, 'zoom'), sway = s.yaw * (wide ? 0.2 : 0.14);
      const travel = fly ? 620 * ease(0.1, 1.05, k) : mix(calm ? calm.travel : 620, 634, back);
      const fx = G.x + (J.at - F.at[0]) * s.w * (s.rtl ? -1 : 1), hy = G.y + G.drop * G.unit + s.pitch * G.unit * 0.5;
      cam = camera({ yaw: -sway * (s.rtl ? -1 : 1), mirror: s.rtl, f: G.focal * G.unit * zoom, cx: fx, cy: s.h - hy, w: s.w, h: s.h, near: 1, far: 5000 });
      const disc = cam.project([0, globeY * FAR, -FAR]), f = s.fade; eyeSea = [travel, height, -T * 0.25 - ((s.stream || 0) * G.focal * 2.4 * s.dpr) / (G.low[1] * G.low[1] * G.unit)]; // s.stream: the water of the page (water.js) streams when the visitor scrolls, and the sea with it: as fast as that water where the sea turns white, slower further out
      // the plane of the logo is on the globe only at rest. In between it is the plane that flies: the same one
      const landed = !fly && !calm && s.rest >= 0.8;
      const U = { ...cam.u, uSun: V.norm([0, globeY + 4.7 * R, -1]), uMir: s.rtl ? -1 : 1, uXA: l, uXJ: rr, uR: R, uWA: G.land[0] * tall, uRJ: R * J.zj, uJL: G.land[1], uNoise: noise, uTime: T, uLift: lift, uRidge: tall, uGlobe: R * G.globe };
      wave.draw(full, T); gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST); const hz = clamp(Math.round(s.h - hy), 0, s.h);
      const rip = new Float32Array(16); s.ripples.forEach((q, i) => { const age = T - q.t, z = q.p[2]; rip.set([q.p[0], q.p[1], z * (0.01 + age * 0.075), Math.exp(-age * 0.85) * Math.min(1, age * 6)], i * 4); });
      // Sky and sea, on a picture K times the canvas whose horizon lies at HS (the canvas itself: 1 and hz)
      const air = (K, HS, W, H) => {
        const u = { ...U, uC: [cam.cx * K, (cam.cy - hz) * K + HS], uF: cam.f * K, uDisc: [disc[2] > 0 ? disc[0] * K : -9999, (disc[1] - hz) * K + HS] };
        return (x, y, x1, y1) => { // the part from x, y to x1, y1
          if (x1 <= x || y1 <= y) return; gl.viewport(0, 0, W, H); if (y1 > HS) { gl.scissor(x, Math.max(y, HS), x1 - x, y1 - Math.max(y, HS)); sky.set({ ...u, uMark: logo.mark, uMarkP: logo.markP, uAmba: amba, uInk: o.bare ? 0 : 1, uShift: fly ? k : 0, uPlaneOn: !away && (landed || calm) ? 1 : 0 }); full(); } // when the plane comes back while a cut-short flight is still calming down, it sits on the globe at once
          if (y < HS) { gl.scissor(x, y, x1 - x, Math.min(y1, HS) - y); sea.set({ ...u, uEye: eyeSea, uSea: wave.tex, uRip: rip, uRing: 0.8, uLow: G.low, uUnit: G.unit * K, uJoin: s.join || 0 }); full(); }
        };
      };
      if (s.soft < 1) {
        // sharp (stage.js): sky and sea are soft things. They are drawn smaller and enlarged; the globe with the logo is then drawn again at the full size of the canvas, and so are the plane and the cities below
        const K = s.soft, W = Math.ceil(s.w * K), H = Math.ceil(s.h * K) + 1, HS = Math.round(hz * K), g = R * G.globe * cam.f, m = 3 / K;
        if (!low || low.w !== W || low.h !== H) { if (low) { gl.deleteTexture(low.tex); gl.deleteFramebuffer(low.fb); } low = target(gl, { w: W, h: H }); }
        gl.bindFramebuffer(gl.FRAMEBUFFER, low.fb); air(K, HS, W, H)(0, 0, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, s.w, s.h); gl.scissor(0, 0, s.w, s.h); large.set({ uT: low.tex, uK: [K, hz, HS] }); full();
        if (disc[2] > 0) air(1, hz, s.w, s.h)(Math.max(0, Math.floor(disc[0] - 3.5 * g - m)), Math.max(0, Math.floor(disc[1] - 1.4 * g - m)), Math.min(s.w, Math.ceil(disc[0] + 3.5 * g + m)), Math.min(s.h, Math.ceil(disc[1] + 2.2 * g + m)));
      } else air(1, hz, s.w, s.h)(0, 0, s.w, s.h);
      gl.disable(gl.SCISSOR_TEST);
      {
        // The plane is drawn once, wherever it is. Places are on the far plane, like the route; mir: the logo is never mirrored, the world of a right-to-left page is
        const mir = s.rtl ? -1 : 1, gr = R * G.globe, at = [mir * home.x * gr, globeY + home.y * gr], nose = [mir * home.nose[0], home.nose[1]], big = FAR * gr * home.len, flat = [0, 0, 1], level = [0, 1, 0.42];
        const bend = (a, c, b, q) => [0, 1].map((j) => (1 - q) * (1 - q) * a[j] + 2 * q * (1 - q) * c[j] + q * q * b[j]), way = (a, c, b, q) => { const m = bend(a, c, b, Math.min(1, q + 0.01)), n = bend(a, c, b, Math.max(0, q - 0.01)); return V.norm([m[0] - n[0], m[1] - n[1], 0]); };
        const along = (kk) => curve(clamp(glide(kk)), l, rr, y0, H);
        let pose = null, head = 0;
        if (fly && k < 0.175) {
          // it lifts off the globe, straight ahead at first, and flies away to the highland, where the journey starts: smaller and smaller, until it is gone there
          const q = ease(0.02, 0.175, k), c = [at[0] + nose[0] * gr * 0.5, at[1] + nose[1] * gr * 0.5], d = way(at, c, [l, y0], q), p = bend(at, c, [l, y0], q);
          pose = { p, fwd: [d[0], d[1], -0.5 * ease(0.1, 0.9, q)], up: V.mix(flat, level, ease(0, 0.6, q)), size: big * (1 - ease(0.25, 1, q)), lit: ease(0, 0.5, q) };
        } else if (fly) {
          // the route. It comes up small from behind the towers of Addis Ababa and grows small again towards Jeddah. Small, so it reads as a real plane far away and not as a drawing
          const p0 = along(k), p1 = along(Math.min(1, k + 0.01)), pm = along(Math.max(0.19, k - 0.01)), dx = p1[0] - pm[0] || 1e-4, slope = (p1[1] - pm[1]) / dx, dy = slope > 0 ? Math.min(slope, 0.36) : mix(Math.max(slope * 0.32, -0.12), 0.05, ease(0.82, 0.93, k)); // planes come down almost level
          const size = FAR * R * G.plane * mix(0.42, 1, ease(0.17, 0.40, k)) * mix(1, wide ? 0.2 : 0.28, ease(0.5, 0.97, k)) * ease(0.175, 0.26, k) * (1 - ease(0.9, 0.985, k));
          pose = { p: [p0[0], p0[1] + 0.004], fwd: [1, dy, mix(-0.5, 0.32, ease(0.2, 0.9, k))], up: level, bank: mix(0.16, -0.12, ease(0.2, 0.8, k)), size, lit: 1 };
          head = u - (size * 0.42) / FAR / (rr - l);
        } else if (!landed && !calm) {
          // after the landing it comes home from the far coast and settles on the globe, exactly where the drawing is
          const q = ease(0.08, 0.76, s.rest), from = [rr, 0.004], c = [at[0] - nose[0] * gr * 1.1, at[1] - nose[1] * gr * 1.1], d = way(from, c, at, q), p = bend(from, c, at, q);
          pose = { p, fwd: [d[0], d[1], 0.5 * (1 - ease(0.1, 0.9, q))], up: V.mix(level, flat, ease(0.4, 1, q)), size: big * ease(0, 0.85, q), lit: 1 - ease(0.5, 1, q) };
        }
        // the smoke behind it on the route. After the landing it spreads and fades away completely: at rest there is nothing in the sky
        const gone = fly ? 0 : calm ? ease(0, 0.6, back) : ease(0, 0.6, s.rest), seen = fly ? Math.max(0.001, head) : calm ? calm.head : 1;
        if ((fly && k > 0.19) || (!fly && gone < 1 && seen > 0.001)) trail.draw(cam, { uXA: l, uXJ: rr, uArc: H, uY0: y0, uY1: 0.004, uB: seen, uW: 0.066 * G.plane * G.unit, uGrow: gone * 1.2, uFade: 1 - gone, uNoise: noise, uTime: T });
        if (away) pose = null;
        if (pose && pose.size > FAR * R * 0.01) plane.draw(cam, { ...pose, pos: [pose.p[0] * FAR, pose.p[1] * FAR, -FAR], up: V.norm(pose.up) });
        // for the hand-over: where the plane is on the canvas (x, y, length in page pixels), where its nose points (angle, y up) and how flat it lies (1 = the drawing on the globe)
        const spot = (p, len, fx, fy, flat) => { const q = cam.project([p[0] * FAR, p[1] * FAR, -FAR]); return { x: q[0] / s.dpr, y: (s.h - q[1]) / s.dpr, len: ((len / FAR) * cam.f) / s.dpr, angle: Math.atan2(fy, fx), flat }; };
        view.plane = { home: spot(at, big, home.nose[0], home.nose[1], 1), now: pose ? spot(pose.p, pose.size, pose.fwd[0] * mir, pose.fwd[1], 1 - pose.lit) : null };
        last = { J: { ...J }, height, zoom, travel, head: fly ? Math.max(0, head) : 0 };
        // The two cities stand in front of the plane and its smoke: it starts behind the towers of Addis Ababa and comes down behind those of Jeddah, never through a building.
        // Each city grows exactly as its own land does, so every house and tree keeps standing on it
        const ua = G.addis[1] * tall, uj = G.jeddah[1] * R * J.zj;
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST);
        // only the part of the canvas the city stands in is drawn, above the line of the sea
        const town = (c, shape, at, more) => {
          const x = [Math.max(c.box[0], shape[2]), Math.min(c.box[0] + c.box[2], shape[3])], q = [0, 1, 2, 3].map((i) => cam.project([(at[0] + x[i & 1] * at[2]) * FAR, (at[1] - (c.box[1] + (i >> 1) * c.box[3]) * at[2]) * FAR, -FAR]));
          const x0 = Math.max(0, Math.floor(Math.min(...q.map((p) => p[0])) - 2)), x1 = Math.min(s.w, Math.ceil(Math.max(...q.map((p) => p[0])) + 2)), y1 = Math.min(s.h, Math.ceil(Math.max(...q.map((p) => p[1])) + 2)); if (x1 <= x0 || y1 <= hz) return;
          gl.scissor(x0, hz, x1 - x0, y1 - hz); city.set({ ...cam.u, uNoise: noise, uTime: T, uPic: c.tex, uBox: c.box, uAt: at, uCut: shape.slice(2, 4), uSoft: [shape[4] || 10, shape[5] || 10], ...more }); full();
        };
        town(addis, G.addis, [l - G.addis[0] * ua, TOWN * tall - lift * 1.15, ua, 0.1], { uMist: 1, uJet: [0, 0] });
        town(jeddah, G.jeddah, [rr - G.jeddah[0] * uj, 0, uj, 0.12], { uMist: 0, uJet: [98, 128] }); gl.disable(gl.SCISSOR_TEST);
      }
      if (f < 1 && !calm && !away) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); veil.set({ uA: 1 - f }); full(); }
      gl.disable(gl.BLEND);
      const on = (x, y) => { const q = cam.project([x * FAR, y * FAR, -FAR]); return [q[0] / s.dpr, (s.h - q[1]) / s.dpr]; }, m = on(0, globeY);
      view = { plane: view.plane, from: on(l, 0), to: on(rr, 0), moon: [m[0], m[1], (R * G.globe * cam.f) / s.dpr], sharp: f > 0.98 && landed && !away && s.rest > 0.9, near: fly ? (k < 0.38 ? 'from' : k > 0.76 ? 'to' : '') : back > 0.5 ? 'both' : 'to' };
    },
  };
}
