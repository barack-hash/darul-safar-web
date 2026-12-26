// "Moonwing". Eye at sea level. The moon is the globe of the logo; its wings and plane stand around it.
// Ethiopian highland on the side where the journey starts (Addis Ababa), city lights on the other (Jeddah), the sea and the moon between them.
// Everything is counted in moon radii from the middle of the moon, so the still picture and the live scene match at every screen size.
import { mesh, program, fullscreen, texture, picture, FULL, GLSL, V, mix, clamp, ease, track, rng } from './gl';
import { camera, RAY, seaTile, seaRead, noiseTile, planeMesh, lights, route } from './parts';
import { createStage } from './stage';
import { logoPoints, LOGO, SOFT } from './logo';

const FAR = 1000; // sky things sit on a plane this far away; X, Y below are places on it divided by FAR
/** the compositions. drop = horizon below the moon's middle, from and to = the two cities at its sides, focal = lens; all in moon radii */
export const SHAPE = { tall: { drop: 2, from: 3, to: 3, focal: 15, low: [1.3, 7], arc: 0.42, rise: 2.5 }, wide: { drop: 1.9, from: 5.2, to: 3.1, focal: 12, low: [1.4, 4.6], arc: 0.47, rise: 1.9 }, mini: { drop: 1.9, from: 90, to: 4.4, focal: 13, low: [1.2, 3.6], arc: 0, rise: 1 } };
const DISC = 1.028, TOWN = 0.34; // size of the moon, height of the city's plateau

const AIR = `
uniform vec3 uMoon;uniform float uDawn,uCity,uXA,uXJ,uGlow,uGR;
// calm light of the sky without moon disc or stars. x = place on the far plane, e = height
vec3 air(vec3 d){float e=max(d.y,0.),x=d.x/max(-d.z,.12);
vec3 c=mix(vec3(.0016,.0092,.0108),vec3(.0045,.036,.036),exp(-e*4.6))+vec3(.016,.082,.070)*exp(-e*13.);
float a=acos(clamp(dot(d,uMoon),-1.,1.));c+=vec3(.21,.36,.30)*(.17*exp(-a*4.6)+.62*exp(-a*16.)+.55*exp(-max(a-uGR,0.)*70.))*uGlow;
float s=x/uXA,l=smoothstep(.02,1.05,s)*mix(1.,.45,smoothstep(1.5,4.5,s))*uDawn;
vec3 w=vec3(2.1,1.02,.38)*exp(-e*24.)+(vec3(.86,.36,.24)*exp(-e*9.)+vec3(.060,.088,.115)*exp(-e*2.6))*uDawn;c=mix(c,w+c*.45,l*exp(-e*1.7));
float g=(x-uXJ)*mix(8.,4.,smoothstep(.2,.4,uXJ));c+=uCity*vec3(1.1,.50,.13)*(exp(-e*46.)+.25*exp(-e*12.))*exp(-g*g)*.55;return c;}
`;

const SKY = GLSL + RAY + AIR + `uniform sampler2D uNoise,uMark,uSoft,uAmba;uniform float uForm,uR,uMir,uRidge,uShift,uTime,uLift,uPlaneOn,uInk;uniform vec2 uDisc;
void main(){vec3 d=ray();vec2 P=d.xy/max(-d.z,.12);vec3 c=air(d);
// thin high cloud, brighter near the moon
vec2 cu=vec2(P.x*.42+uTime*.0009,P.y*2.1);float w=texture(uNoise,cu).r*.65+texture(uNoise,cu*vec2(2.3,3.1)+.37).g*.35;w=smoothstep(.46,.86,w);
float a=acos(clamp(dot(d,uMoon),-1.,1.));c+=w*(vec3(.18,.30,.25)*exp(-a*7.)*.34*uGlow+c*.22);
// measured on the screen, so the moon stays round when the camera turns away from it
vec2 q=(gl_FragCoord.xy-uDisc)/(uR*uF);q.x*=uMir;float r=length(q),px=1./(uR*uF);bool near=abs(q.x)<3.5&&q.y<2.2&&q.y>-1.4;
if(near){vec2 s=texture(uSoft,vec2(q.x*uMir+3.5,2.2-q.y)/vec2(7.,3.6)).rg;c+=uForm*uForm*(s.r*vec3(.050,.105,.086)+uPlaneOn*s.g*vec3(.16,.10,.03));}
if(r<1.1){float m=texture(uNoise,q*.115+vec2(.31,.62)).r,m2=texture(uNoise,q*.31+vec2(.12,.44)).g,m3=texture(uNoise,q*1.1).g,rr=r/${DISC};
 float mare=smoothstep(.44,.66,m*.72+m2*.28);vec3 n=vec3(q/${DISC},sqrt(max(1.-rr*rr,0.)));
 vec3 mc=vec3(1.48,1.42,1.22)*(1.-mare*.46*(1.-.45*uForm)-(m3-.5)*.30)*(.70+.34*dot(n,normalize(vec3(-.42,.5,.75))))*(1.-.10*pow(rr,6.));
 c=mix(c,mc,smoothstep(${DISC}+px*.8,${DISC}-px*.8,r));}
// highland: five rows of flat-topped mountains, far to near, with soft mist lying between them
float cover=0.;
if(P.x<uXA*.25){float s=P.x/uXA,u=(s-.2)/7.;vec3 mist=air(normalize(vec3(d.x,.012,d.z)));
 for(int i=0;i<5;i++){float k=float(i),t=k/4.;vec2 ab=textureLod(uAmba,vec2(u+uShift*(k-3.)*.012,(k+.5)/5.),0.).rg;
  float h=ab.r*uRidge-uLift*(.25+k*.3),y=(h-P.y)/uRidge,on=smoothstep(-px*uR/uRidge*.9,px*uR/uRidge*.9,y);if(on<.003)continue;
  float hz=.80-.72*t*(1.6-.6*t);vec3 back=air(normalize(vec3(d.x,max(P.y,.0)*.7+.02,d.z)));
  vec3 rc=mix(vec3(.0035,.0105,.0105),back,hz*.86);
  // light from behind catches the flat tops; faint upright cracks in the cliffs
  rc+=(vec3(.030,.060,.050)*uGlow+vec3(.42,.17,.05)*uDawn*uDawn)*smoothstep(.022,.0,y)*t*.38;
  rc*=1.-.13*ab.g*t*smoothstep(0.,.05,y)*smoothstep(.42,.16,y);
  float my=max(P.y,0.)/uRidge,mn=texture(uNoise,vec2(s*.16+uTime*.0016*(1.+t)+k*.31,my*.10+k*.17)).r;
  float fog=exp(-my*mix(3.2,8.5,t))*smoothstep(.20,.72,mn+.16)*(1.-t*.30);rc=mix(rc,mist*(1.+.25*uDawn),clamp(fog*1.10,0.,.93));
  c=mix(c,rc,on);cover=max(cover,on);}}
c=tone(c);
// the logo itself, drawn sharp in the brand's own colors
if(near&&uInk>0.){vec2 v=vec2(q.x*uMir*${LOGO.r}+${LOGO.x},${LOGO.y}-q.y*${LOGO.r});if(v.x>0.&&v.y>0.&&v.x<706.&&v.y<352.){vec3 m=texture(uMark,v/vec2(706.,352.)).rgb;
 float open=smoothstep(0.,.16,uForm*1.42-.09-abs(q.x)*.30-(texture(uNoise,q*.6).a-.5)*.14)*uInk*(1.-cover);
 c=mix(c,vec3(.0588,.290,.2275),m.g*open);c=mix(c,mix(vec3(1.),vec3(.812,.933,.886),clamp(((v.y-92.)/259.-.2)/.8,0.,1.)),m.r*open);
 c=mix(c,mix(vec3(.984,.914,.682),vec3(.863,.706,.255),clamp(((v.x-333.)/112.+v.y/128.)*.5,0.,1.)),m.b*open*uPlaneOn);}}
o=vec4(dither(c),1.);}`;

const SEA = (half) => GLSL + RAY + AIR + seaRead(half) + `uniform sampler2D uSea,uNoise,uSoft;uniform float uTime,uForm,uR,uMir,uUnit;uniform float uRing;uniform vec2 uLow;uniform vec4 uRip[4];
void main(){vec3 d=ray();d.y=min(d.y,-1e-4);float t=uEye.y/-d.y;vec2 p=uEye.xz+d.xz*t;
vec4 a=sea(uSea,mat2(.94,.34,-.34,.94)*p/61.),b=sea(uSea,mat2(.8,.6,-.6,.8)*p/17.3+.3),c1=sea(uSea,mat2(.6,-.8,.8,.6)*p/4.7+.7);
vec2 sl=a.xy*mat2(.94,.34,-.34,.94)*.60+b.xy*mat2(.8,.6,-.6,.8)*.95+c1.xy*mat2(.6,-.8,.8,.6)*1.15;
float va=dot(max(a.zw-a.xy*a.xy,0.),vec2(.18))+dot(max(b.zw-b.xy*b.xy,0.),vec2(.45))+dot(max(c1.zw-c1.xy*c1.xy,0.),vec2(.66));
float crest=0.;for(int i=0;i<4;i++){if(uRip[i].w<=0.)continue;// seen from so low a round ring would be a flat line: measured as the eye sees it, and opened up until it reads as a ring
vec2 e=uRip[i].xy-uEye.xz,j=p-uEye.xz;float z=-e.y,h=uEye.y;vec2 v=z*vec2(j.x/-j.y-e.x/z,(h/-j.y-h/z)/max(h/z,.27));float R=length(v),g=uRip[i].w,W=uRip[i].z*.10+.02,ph=(R-uRip[i].z)/W;float ring=cos(ph*2.6)*exp(-ph*ph*.22)*g;sl+=v/max(R,.01)*ring*.30;crest+=max(ring,0.);}
float sg=sqrt(va+.0012);vec3 n=normalize(vec3(-sl.x,1.,-sl.y)),v=-d;float ct=max(dot(v,n),.012);
float F=.02+.98*pow(1.-ct,5.*exp(-2.69*sg))/(1.+22.7*pow(sg,1.5));
vec3 r=reflect(d,n);r.y=abs(r.y)+sg*.10;r=normalize(r);
vec3 c=air(r)*F*.92+vec3(.0012,.0125,.0115)*(1.-F);
// the moon's road: which part of the sea is tilted just right to show us the moon
vec3 h=normalize(uMoon+v);vec2 sh=-h.xz/h.y-sl;float s2=va*.8+.00055+uR*uR*.08;float D=exp(-.5*dot(sh,sh)/s2)/(6.2832*s2);
float patchy=.55+.9*texture(uNoise,p/420.+.2).r*texture(uNoise,p/137.).g*2.2;float Fm=.02+.98*pow(1.-max(dot(h,v),0.),5.);c+=vec3(1.,.95,.80)*patchy*D*Fm*uGlow*uR*uR*21./(-d.y*6.+.34);
c+=crest*vec3(.30,.56,.46)*uRing;
// wings of light in the water
vec2 q=(r.xy/max(-r.z,.12)-uMoon.xy/-uMoon.z)/uR;if(abs(q.x)<3.5&&q.y<2.2&&q.y>-1.4){float f=texture(uSoft,vec2(q.x*uMir+3.5,2.2-q.y)/vec2(7.,3.6)).r;c+=F*uForm*f*vec3(.20,.34,.28);}
float hz=exp(d.y*95.);c=mix(c,air(normalize(vec3(d.x,.002,d.z)))*.93,hz*.88);
c*=mix(1.,.10,smoothstep(uLow.x,uLow.y,(uC.y-gl_FragCoord.y)/uUnit));
o=vec4(dither(tone(c)),1.);}`;

/** Outlines of the highland, made here: rows of ambas (flat tops, steep cliffs, slopes of fallen rock). s = 1 at the city. red = height, green = cracks */
function ambas(gl) {
  const W = 2048, data = new Float32Array(W * 5 * 2), r = rng(29);
  const bump = (n) => { const v = Float32Array.from({ length: n + 2 }, r); return (x) => { const f = clamp(x, 0, 0.9999) * n, i = f | 0, t = f - i; return mix(v[i], v[i + 1], t * t * (3 - 2 * t)) - 0.5; }; };
  for (let k = 0; k < 5; k++) {
    const level = [0.98, 0.8, 0.6, TOWN, 0.13][k], list = [];
    const run = () => (r() < 0.3 ? 0.07 + 0.08 * r() : 0.018 + r() * 0.034);
    const put = (at, half, top) => {
      list.push({ at, half, top, run: run(), cliff: 0.24 + r() * 0.2, slope: 0.10 + r() * 0.12, run2: run(), tilt: (r() - 0.5) * 0.06 });
      // a lower step at the foot, never in the middle, so no two look the same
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
  // half floats can be smoothed on every WebGL2 device
  const own = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, own); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, W, 5, 0, gl.RG, gl.FLOAT, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return own;
}

/** The logo as three masks at exactly the size it has on screen: red wings, green globe, blue plane. Read from public/scene/logo.svg */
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

/** options.bare: leave the logo out (the page lays the logo file over the picture). options.mini: the small scene of the error pages: only sea, moon and coast, and now and then an aircraft flies past */
export const createScene = (canvas, options) => createStage(canvas, { logo: '/scene/logo.svg', ...options }, setup);

async function setup(gl, s) {
  const o = s.options, full = fullscreen(gl), wave = seaTile(gl), noise = noiseTile(gl, full), r = rng(11), amba = o.mini ? noise : ambas(gl), [mark, soft] = await Promise.all([o.bare ? { fit() {} } : markMaker(gl, o.logo), picture(SOFT)]);
  const softTex = texture(gl, { data: soft }), sky = program(gl, FULL, SKY), sea = program(gl, FULL, SEA(wave.half)), plane = planeMesh(gl), lamp = lights(gl, 16);
  // stars: many tiny, few bright, thicker along a slanting band
  const NS = 5200, st = new Float32Array(NS * 4), sc = new Float32Array(NS * 4);
  for (let i = 0; i < NS; i++) {
    let x = (r() * 2 - 1) * 2.1, y = Math.pow(r(), 1.15) * 1.15 + 0.004; if (r() < 0.5) { const t = r() * 2 - 1, g = (r() + r() + r() - 1.5) * 0.26; x = t * 1.3 + g * 0.5; y = 0.52 + t * 0.42 + g; }
    const b = Math.pow(r(), 7), warm = r(); st.set([x, y, b, r()], i * 4); sc.set(warm < 0.1 ? [1, 0.78, 0.45, 1] : warm < 0.45 ? [0.72, 1, 0.9, 1] : [0.93, 1, 0.97, 1], i * 4);
  }
  const stars = mesh(gl, [[st, 4], [sc, 4]]), starP = program(gl, `layout(location=0)in vec4 a;layout(location=1)in vec4 c;uniform mat4 uVP;uniform float uPx,uTime,uDawn,uXA;uniform vec3 uMoon;out vec3 vC;
void main(){gl_Position=uVP*vec4(a.xy*${FAR}.,-${FAR}.,1.);if(a.y<0.)gl_Position.z=9.;vec2 m=a.xy-uMoon.xy/-uMoon.z;float g=smoothstep(.0,.42,length(m));float tw=.72+.28*sin(uTime*(.7+a.w*2.2)+a.w*90.);
gl_PointSize=uPx*(1.25+a.z*3.4);vC=c.rgb*(.10+.34*a.w*a.w+a.z*1.5)*tw*(.2+.8*g)*smoothstep(.03,.18,a.y)*(1.-.8*uDawn*smoothstep(0.,1.,a.x/uXA)*exp(-a.y*2.4));}`,
  'in vec3 vC;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;o=vec4(vC*(1.-r)*(1.-r),0.);}', ['a', 'c']);
  // the logo as points of light: each knows where it rests and where it drifts when free
  const xy = logoPoints(), n = xy.length / 3, A = new Float32Array(n * 4), D = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { A.set([xy[i * 3], xy[i * 3 + 1], xy[i * 3 + 2], r()], i * 4); D.set([r() * 2 - 1, r(), r(), r()], i * 4); }
  const dust = mesh(gl, [[A, 4], [D, 4]]), dustP = program(gl, `layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform mat4 uVP;uniform vec3 uMoon;uniform vec2 uSpan,uHomeAt;uniform float uMir,uForm,uR,uPx,uTime,uAir,uWind,uStream,uGone;out vec3 vC;
void main(){float d=abs(a.x)*.13+b.z*.34;float e=clamp((uForm*1.62-d)/.72,0.,1.);e=e*e*(3.-2.*e);
vec2 t=a.xy;t.x*=uMir;t=t*uR+uMoon.xy/-uMoon.z;
// free place: low over the sea and up into the air, slowly moving
float ph=b.w*6.28;vec2 f=vec2(b.x*uSpan.x,-.02+b.y*b.y*uSpan.y);f+=vec2(sin(uTime*.21+ph),cos(uTime*.17+ph*1.7))*.02;f.x+=uWind*(.3+b.z)*.5;
float gold=step(2.5,a.z)*uStream;if(gold>.5){float g=clamp((uWind-.02-b.z*.055-b.y*.02)/.125,0.,1.);e=1.-g*g*(3.-2.*g);f=uHomeAt+(vec2(b.x,b.w)-vec2(0,.5))*.012;}
vec2 p=mix(f,t,e);vec2 dir=t-f;p+=vec2(-dir.y,dir.x)*sin(e*3.1416)*(gold>.5?-.26+.12*(b.z-.5):.28*(b.z-.35));
gl_Position=uVP*vec4(p*${FAR}.,-${FAR}.,1.);float tw=.7+.3*sin(uTime*(1.+b.y*2.)+ph*3.);float big=pow(a.w,9.);
gl_PointSize=uPx*mix(1.7+big*2.2,1.2+big*2.4,e);
vec3 c=a.z>2.5?vec3(1.,.74,.3):(b.w>.86?vec3(1.,.8,.42):vec3(.82,1.,.92));
float still=smoothstep(.90,1.,e);float on=gold>.5?(1.-uGone)*smoothstep(.02,.42,e):a.z>.5&&a.z<2.5?1.-smoothstep(.80,.97,e):1.;
vC=c*tw*on*(1.-.85*still)*mix(gold>.5?.9:uAir*(.42+.55*b.z)*(1.-.5*uStream),.75+big*2.4,e);}`,
  'in vec3 vC;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float k=1.-r;o=vec4(vC*k*k,0.);}', ['a', 'b']);
  // lights of the two cities. z = which end, w = brightness
  const NL = 420, L = new Float32Array(NL * 4), LS = new Float32Array(NL * 4);
  for (let i = 0; i < NL; i++) { const right = i > 110, g = (r() + r() + r() - 1.5) / 1.5; L.set([right ? g : r() * 2 - 1, Math.pow(r(), 2.2), right ? 1 : 0, r()], i * 4); LS.set([r(), r(), r(), i % 3 === 0 && right ? 1 : 0], i * 4); }
  const town = mesh(gl, [[L, 4], [LS, 4]]), townP = program(gl, `layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform mat4 uVP;uniform float uXA,uXJ,uPx,uTime,uCity,uHome,uLift,uWide,uPass,uF,uRidge;out vec4 vC;
void main(){float right=a.z;float wd=mix(.05,.10,uWide);vec2 p=right>.5?vec2(uXJ+a.x*wd*2.1+wd*.35,.0012+a.y*.0085*(1.-abs(a.x))):vec2(uXA*(1.+a.x*.155),(${TOWN}-.030+.062*a.y*(1.-.6*abs(a.x)))*uRidge-uLift*1.15);
float br=(.18+1.5*pow(a.w,5.))*(right>.5?uCity:uHome)*(.86+.14*sin(uTime*(2.+b.x*3.)+b.y*40.));float sz=1.7+2.6*pow(a.w,6.);
if(uPass>.5){if(b.w<.5||right<.5){gl_Position=vec4(9.);return;}p.y=-p.y-.010-.012*b.z;sz=max(26.,.030*uF/uPx*(.6+.6*a.w));br*=.5;}
gl_Position=uVP*vec4(p*${FAR}.,-${FAR}.,1.);gl_PointSize=uPx*sz;vC=vec4(mix(vec3(1.,.60,.22),vec3(1.,.86,.62),b.x*b.x)*br,b.y);}`,
  `in vec4 vC;uniform float uPass,uTime;void main(){vec2 q=gl_PointCoord*2.-1.;if(uPass>.5){float y=gl_PointCoord.y;q.x+=sin(y*34.+uTime*1.7+vC.a*20.)*.05*y;float k=exp(-q.x*q.x*180.)*exp(-y*2.6)*smoothstep(0.,.06,y)*smoothstep(1.,.7,y);k*=.55+.45*sin(y*70.-uTime*2.6+vC.a*30.);o=vec4(vC.rgb*k,0.);return;}
float r=dot(q,q);if(r>1.)discard;o=vec4(vC.rgb*(1.-r)*(1.-r)*1.5,0.);}`, ['a', 'b']);
  const line = route(gl, `uniform float uXA,uXJ,uArc,uY0,uY1;vec3 curve(float t){return vec3(mix(uXA,uXJ,t),mix(uY0,uY1,t)+uArc*(.5-.5*cos(6.28318*t)),-1.)*${FAR}.;}`);
  const veil = program(gl, FULL, 'void main(){o=vec4(0.);}');

  let cam, G, eyeSea = [0, 0, 0], view = {};
  const layout = () => { const { x, y, r: rad, wide } = s.frame, k = o.mini ? SHAPE.mini : wide ? SHAPE.wide : SHAPE.tall; G = { ...k, wide, unit: rad * s.dpr, x: x * s.dpr, y: y * s.dpr, R: 1 / k.focal }; mark.fit(G.unit); };
  const curve = (t, l, rr, y0, H) => [mix(l, rr, t), mix(y0, 0.004, t) + H * (0.5 - 0.5 * Math.cos(6.28318 * t))];

  return {
    resize: layout,
    touch(x, y) { const d = cam.ray(x * s.dpr, s.h - y * s.dpr); if (d[1] > -0.004) return null; const t = eyeSea[1] / -d[1]; return [eyeSea[0] + d[0] * t, eyeSea[2] + d[2] * t, t]; },
    /** where things are on the page right now, in page pixels */
    anchors: () => view,
    draw() {
      const k = s.fly, fly = s.phase === 'fly', opening = s.phase === 'open', T = s.time, { wide, R } = G, moonY = G.drop * R, back = fly ? 0 : ease(0, 0.8, s.rest);
      // a value with keys along the flight, easing home afterwards
      const flown = (keys, home) => (fly ? track(keys, k) : mix(keys[keys.length - 1][1], home, back));
      // the logo loosens into points of light and gathers again: at the start, when the plane leaves, and on arrival
      const form = opening ? (s.open < 0.36 ? 1 - ease(0, 0.36, s.open) : ease(0.34, 1, s.open)) : fly ? 1 - ease(0, 0.2, k) : ease(0.1, 0.95, s.rest);
      // the eye moves in: near shores spread, the far moon hardly changes. On arrival it moves back out
      const close = wide ? 1.12 : 1.95, near = flown([[0, 1], [0.24, close], [0.95, close]], 1), l = -G.from * R * near, rr = G.to * R * near, tall = R * mix(1, G.rise, (near - 1) / (close - 1));
      const height = flown([[0, 2.4], [0.25, 4.5], [0.55, 7.5], [1, 3.4]], 2.4), lift = Math.max(0, height - 2.4) * 0.0016, y0 = (TOWN + 0.02) * tall - lift * 1.15;
      const glide = (kk) => { const x = clamp((kk - 0.19) / 0.77); return x < 0.12 ? (x * x) / 0.2232 : x > 0.86 ? 1 - ((1 - x) * (1 - x)) / 0.2604 : 0.06451613 + ((x - 0.12) * 0.86021505) / 0.74; };
      const u = fly ? clamp(glide(k)) : 1, X = mix(l, rr, u), H = flown([[0, moonY - R * 0.4], [1, moonY - R * 0.4]], G.arc * R);
      const zoom = flown([[0, 1], [0.24, 1.3], [0.6, wide ? 1.42 : 1.4], [1, 1.2]], 1);
      const lead = fly ? (wide ? mix(0.03, -0.05, ease(0.2, 0.9, k)) : mix(0.05, -0.06, ease(0.2, 0.9, k))) : 0;
      const pan = fly ? Math.atan(mix(0, Math.min(X * 0.94 + lead, wide ? 0.035 * ease(0.5, 1, k) - 0.01 : 9), ease(0, 0.17, k))) : Math.atan(mix(wide ? 0.025 : rr * 0.94 - 0.06, 0, back)), sway = s.yaw * (wide ? 0.2 : 0.14);
      const dawn = flown([[0, 0.24], [0.13, 1], [0.32, 1], [0.62, 0.24], [1, 0.24]], 0.24), travel = fly ? 620 * ease(0.1, 1.05, k) : 620 + 14 * back, centre = flown([[0, 0], [0.2, 1], [0.75, 1], [1, 0.8]], 0);
      const fx = mix(G.x, s.w * (wide ? (s.rtl ? 0.33 : 0.67) : 0.5), centre), hy = G.y + G.drop * G.unit + centre * G.unit * 0.05 + s.pitch * G.unit * 0.5;
      cam = camera({ yaw: pan - sway * (s.rtl ? -1 : 1), mirror: s.rtl, f: G.focal * G.unit * zoom, cx: fx, cy: s.h - hy, w: s.w, h: s.h, near: 1, far: 5000 });
      const disc = cam.project([0, moonY * FAR, -FAR]); eyeSea = [travel, height, -T * 0.25]; const moon = V.norm([0, moonY, -1]), px = s.dpr * (wide ? 1.05 : 0.86) * (0.8 + zoom * 0.2);
      const glow = opening ? 1 - 0.35 * Math.sin(Math.PI * s.open) : 1, city = fly ? 0.7 + 0.3 * ease(0.5, 0.9, k) : 1, f = s.fade;
      const U = { ...cam.u, uMoon: moon, uMir: s.rtl ? -1 : 1, uDawn: dawn, uCity: city, uXA: l, uXJ: rr, uGlow: glow, uGR: R, uForm: form, uR: R, uSoft: softTex, uNoise: noise, uTime: T, uPlaneOn: fly ? 1 - ease(0, 0.05, k) : 1, uPx: px, uLift: lift, uRidge: tall };
      wave.draw(full, T); gl.viewport(0, 0, s.w, s.h); gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST); const hz = clamp(Math.round(s.h - hy), 0, s.h);
      gl.scissor(0, hz, s.w, s.h - hz); sky.set({ ...U, uDisc: [disc[2] > 0 ? disc[0] : -9999, disc[1]], uMark: mark.tex, uAmba: amba, uInk: o.bare ? 0 : 1, uShift: fly ? k : 0 }); full();
      const rip = new Float32Array(16); s.ripples.forEach((q, i) => { const age = T - q.t, z = q.p[2]; rip.set([q.p[0], q.p[1], z * (0.01 + age * 0.075), Math.exp(-age * 0.85) * Math.min(1, age * 6)], i * 4); });
      gl.scissor(0, 0, s.w, hz); sea.set({ ...U, uEye: eyeSea, uSea: wave.tex, uRip: rip, uRing: o.mini ? 1.5 : 0.8, uLow: G.low, uUnit: G.unit }); full(); gl.disable(gl.SCISSOR_TEST);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      starP.set(U); stars.draw(gl.POINTS, [1500, 3000, NS][s.q]);
      {
        townP.set({ ...U, uHome: fly ? 1 - 0.6 * ease(0.12, 0.2, k) * (1 - ease(0.36, 0.5, k)) : 1, uWide: wide ? 1 : near - 1, uPass: 1, uF: cam.f }); town.draw(gl.POINTS); townP.set({ uPass: 0 }); town.draw(gl.POINTS);
        const drawn = opening ? (s.open < 0.36 ? 1 : ease(0.5, 1, s.open)) : u, dim = opening ? (s.open < 0.36 ? 1 - ease(0, 0.3, s.open) : 1) : fly && k < 0.19 ? 1 - ease(0, 0.09, k) : 1;
        if (dim > 0.01 && !o.mini) line.draw(cam, { uXA: l, uXJ: rr, uArc: fly && k < 0.19 ? G.arc * R : H, uY0: y0, uY1: 0.004, uA: 0, uB: Math.max(0.001, fly && k < 0.19 ? 1 : drawn), uW: (wide ? 9 : 7) * s.dpr, uHot: fly ? ease(0.3, 0.46, k) : 1 - back, uBase: dim * 0.6 * (fly && k > 0.19 ? 0.4 + 0.6 * ease(0.26, 0.42, k) : 1), uTime: T, uCol: [1, 0.66, 0.22] });
      }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); if (!o.bare) { dustP.set({ ...U, uSpan: wide ? [0.62, 0.5] : [0.3, 0.46], uAir: 0.9 - 0.75 * ease(0.4, 1, dawn), uWind: fly ? k : 0, uHomeAt: [l, y0], uStream: fly ? 1 : 0, uGone: fly ? ease(0.13, 0.19, k) : 0 }); dust.draw(gl.POINTS, [1200, 1800, n][s.q]); }
      if (fly && k > 0.175) {
        // the gold dust has gathered on the highland: now it is a real airliner, climbing out along the route
        const at = (kk) => curve(clamp(glide(kk)), l, rr, y0, H), p0 = at(k), p1 = at(Math.min(1, k + 0.01)), pm = at(Math.max(0.19, k - 0.01)), dx = p1[0] - pm[0] || 1e-4, slope = (p1[1] - pm[1]) / dx, dy = slope > 0 ? Math.min(slope, 0.36) : mix(Math.max(slope * 0.32, -0.12), 0.05, ease(0.82, 0.93, k)); // airliners come down almost level
        const shown = ease(0.175, 0.24, k), gone = ease(0.9, 0.97, k), size = FAR * R * (wide ? 2.15 : 1.75) * mix(0.42, 1, ease(0.17, 0.40, k)) * mix(1, wide ? 0.2 : 0.28, ease(0.5, 0.97, k));
        const fwd = V.norm([1, dy, mix(-0.5, 0.32, ease(0.2, 0.9, k))]), pos = [p0[0] * FAR, (p0[1] + 0.004) * FAR, -FAR], S = s.dpr * (wide ? 1.25 : 1), seen = shown * (1 - gone);
        const bits = plane.draw(cam, { pos, fwd, up: [0, 1, 0.42], size, bank: mix(0.16, -0.12, ease(0.2, 0.8, k)), uKey: V.norm([0.05, 0.62, -0.32]), uKeyC: [1.35, 1.3, 1.12], uFill: [0.74, 0.82, 0.79], uWarm: V.scale([0.9, 0.4, 0.16], 0.08 + dawn * 0.22), uSkyC: [0.26, 0.42, 0.36], uCabin: 1, uHaze: 1 - seen, uHazeC: [0.10 + 0.55 * dawn, 0.09 + 0.27 * dawn, 0.07 + 0.13 * dawn] });
        const bl = Math.max(0, Math.sin(T * 5.2)) ** 24, calm = 0.35 + 0.65 * ease(0.26, 0.4, k); lamp.draw(cam, [[...bits.left, 16 * S, 0.9, 0.1, 0.06, 0], [...bits.right, 16 * S, 0.1, 0.8, 0.35, 0], [...bits.tail, 30 * S, bl, bl, bl, 1], [...bits.nose, 42 * S, 0.66 * calm, 0.68 * calm, 0.58 * calm, 0.6]].map((q) => { q[4] *= seen; q[5] *= seen; q[6] *= seen; return q; }));
      }
      if (o.mini) {
        // one aircraft at a time, low over the water, with five quiet seconds between two flights
        const half = s.cw / 2 / s.frame.r + 2.5, trip = (half * 2) / 1.35, t = T % (trip + 5), x = (t * 1.35 - half) * R, y = 0.46 * R + Math.sin(T * 0.5) * 0.012 * R;
        if (t < trip) {
          line.draw(cam, { uXA: x - 7 * R, uXJ: x - 0.3 * R, uArc: 0, uY0: y, uY1: y, uW: 5 * s.dpr, uHot: 0.8, uBase: 0, uTime: T, uCol: [1, 0.66, 0.22] });
          const bits = plane.draw(cam, { pos: [x * FAR, y * FAR, -FAR], fwd: V.norm([1, 0.05, 0.1]), up: [0, 1, 0.42], size: FAR * R * 0.95, bank: 0, uKey: V.norm([0.05, 0.62, -0.32]), uKeyC: [1.35, 1.3, 1.12], uFill: [0.74, 0.82, 0.79], uWarm: [0.1, 0.05, 0.02], uSkyC: [0.26, 0.42, 0.36], uCabin: 1, uHaze: 0, uHazeC: [0, 0, 0] }), bl = Math.max(0, Math.sin(T * 5.2)) ** 24;
          lamp.draw(cam, [[...bits.tail, 20 * s.dpr, bl, bl, bl, 1], [...bits.nose, 24 * s.dpr, 0.66, 0.68, 0.58, 0.6]]);
        }
      }
      if (f < 1) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, f); gl.blendFunc(gl.ZERO, gl.CONSTANT_ALPHA); veil.set({}); full(); }
      const on = (x, y) => { const q = cam.project([x * FAR, y * FAR, -FAR]); return [q[0] / s.dpr, (s.h - q[1]) / s.dpr]; }, m = on(0, moonY);
      view = { from: on(l, 0), to: on(rr, 0), moon: [m[0], m[1], (R * cam.f) / s.dpr], sharp: form > 0.985 && f > 0.98 && !fly && (opening ? s.open > 0.9 || s.open < 0.02 : s.rest > 0.9), near: fly ? (k < 0.42 ? 'from' : k > 0.7 ? 'to' : '') : back > 0.5 || opening ? 'both' : 'to' };
    },
  };
}
