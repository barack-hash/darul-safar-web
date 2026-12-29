// The globe of "Time in other cities": one ball drawn by the graphics chip, with real day and night.
// The land is drawn once into a flat picture (land.js), with the lights of the big cities; the ball is then one small program: land and sea, the side of the earth where it is night now, with those lights,
// a thin net of lines, the soft light of the room from the upper start side, and three pins. Nothing is drawn while nothing changes.
import { LAND, SEAS, CITIES, LIGHTS } from './land.js';
import { RAD, HOME, sunAt, point, turned, seen } from './sun.js';

const VS = '#version 300 es\nout vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}';
// uRes: size of the picture in points. uRot: turns the earth to the eye. uSun: where the sun stands, on the earth. uPin: the pins as the eye sees them, and their size.
const FS = `#version 300 es
precision highp float;uniform vec2 uRes;uniform mat3 uRot;uniform vec3 uSun;uniform vec4 uPin[3];uniform sampler2D uLand;in vec2 v;out vec4 o;
const vec3 L=vec3(-.52,.62,.59);
vec2 place(vec3 n){vec3 e=n*uRot;return vec2(atan(e.x,e.z)*.15915+.5,.5-asin(clamp(e.y,-1.,1.))*.31831);}
float land(vec3 n,float lod){return smoothstep(.4,.6,textureLod(uLand,place(n),lod).r);}
vec3 ball(vec2 p){return vec3(p,sqrt(max(1.-dot(p,p),0.)));}
void main(){
float R=uRes.x*.5,px=1./R;vec2 p=(v*uRes-R)*px;float r=length(p);
if(r>1.+px){o=vec4(0.);return;}
vec3 n=ball(min(r,.9995)*p/max(r,1e-4)),e=n*uRot;
float lod=clamp(log2(326.*px/max(n.z,.12))+.6,0.,6.),m=land(n,lod);
// the land stands a little higher than the sea: its edge towards the light is bright, the other edge throws a small shadow on the water
float up=land(ball(p+L.xy*px*2.2),lod),down=land(ball(p-L.xy*px*2.6),lod+.7);
float lat=asin(clamp(e.y,-1.,1.))/${RAD},lon=atan(e.x,e.z)/${RAD},w=px*57.3/max(n.z,.2);
float net=max(1.-smoothstep(0.,w*1.2,abs(fract(lat/30.+.5)-.5)*30.),(1.-smoothstep(0.,w*1.2/max(cos(lat*${RAD}),.05),abs(fract(lon/30.+.5)-.5)*30.))*step(abs(lat),82.));
float day=smoothstep(-.13,.13,dot(e,uSun));
vec3 sea=mix(vec3(.04,.29,.37),mix(vec3(.05,.49,.56),vec3(.13,.6,.67),smoothstep(-.6,.8,dot(n,L))),day);
sea=mix(sea,vec3(1.),net*mix(.09,.2,day));sea*=1.-.3*down*(1.-m);
vec3 dry=mix(vec3(.24,.5,.57),vec3(.93,.945,.945),day);dry*=1.-.1*(1.-up)*m;dry+=.05*(1.-down)*m*day;
vec3 c=mix(sea,dry,m);
// the lights of the big cities, small and white, only where it is night and only on the land
c=mix(c,vec3(1.),.9*smoothstep(.1,.45,textureLod(uLand,place(n),max(lod-1.,0.)).g)*(1.-day)*m);
// the light of the room: soft from the upper start side, a little light from the table below, a window in the lacquer
float d=dot(n,L);c*=.62+.46*smoothstep(-.7,1.,d)+.08*smoothstep(-.3,-1.,n.y);
vec3 rf=reflect(vec3(0.,0.,-1.),n);float g=max(dot(rf,L),0.);
c=mix(c,vec3(.98,.99,.99),.3*smoothstep(.9,.995,g)+.16*pow(g,5.));
c=mix(c,vec3(.9,.95,.96),.26*pow(1.-n.z,3.));
// the pins: a small shadow on the ball, a thin needle, a round teal head with a white edge
for(int i=0;i<3;i++){vec4 k=uPin[i];if(k.z<.05)continue;vec2 b=k.xy,h=k.xy*1.+k.xy*k.w*2.6;float s=k.w;
c*=1.-.45*(1.-smoothstep(s*.4,s*1.5,length(p-b-vec2(.5,-.6)*s)))*step(r,1.);
vec2 pa=p-b,ba=h-b;float t=clamp(dot(pa,ba)/max(dot(ba,ba),1e-5),0.,1.);c=mix(c,vec3(.78,.82,.84),1.-smoothstep(s*.1,s*.1+px*1.5,length(pa-ba*t)));
float dh=length(p-h);vec3 nh=vec3((p-h)/s,sqrt(max(1.-dh*dh/(s*s),0.)));
vec3 hc=mix(vec3(1.),vec3(0.,.47,.54)*(.75+.4*max(dot(nh,L),0.))+.5*pow(max(dot(reflect(vec3(0.,0.,-1.),nh),L),0.),14.),smoothstep(s,s-px*1.5,dh+s*.24));
c=mix(c,hc,1.-smoothstep(s-px,s+px*.6,dh));}
float a=1.-smoothstep(1.-px*1.2,1.+px*.2,r);o=vec4(c*a,a);}`;

/** The land as a flat picture, east to west and north to south. */
function landPicture() {
  const c = document.createElement('canvas'), W = (c.width = 2048), H = (c.height = 1024), g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.lineJoin = 'round';
  const draw = (list, color, wide) => { g.fillStyle = g.strokeStyle = color; g.lineWidth = wide;
    for (const shape of list) for (const off of [-360, 0, 360]) { g.beginPath(); shape.split(' ').forEach((s, i) => { const [x, y] = s.split(','); g[i ? 'lineTo' : 'moveTo'](((+x + off + 180) / 360) * W, ((90 - y) / 180) * H); }); g.closePath(); g.fill(); g.stroke(); } };
  draw(LAND, '#f00', 3); draw(SEAS, '#000', 1);
  g.globalCompositeOperation = 'lighter'; g.fillStyle = '#0f0';
  for (const [x, y] of LIGHTS) { g.beginPath(); g.arc(((x + 180) / 360) * W, ((90 - y) / 180) * H, 2.6, 0, 7); g.fill(); }
  return c;
}

/**
 * Starts the globe on `canvas`. `motion`: false for visitors who want less movement (it then jumps instead of gliding). `onPick(id)`: a pin was pressed.
 * Gives back { stop, turnTo(id or null) }, or null when the device cannot draw it. The canvas shows itself (data-on) only when a finished picture is on it.
 * @param {HTMLCanvasElement} canvas
 * @param {{ motion?: boolean, onPick?: (id: any) => void, onLost?: () => void }} [how]
 */
export function startGlobe(canvas, { motion = true, onPick, onLost } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn(gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog); const U = (n) => gl.getUniformLocation(prog, n), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, landPicture()); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const ids = Object.keys(CITIES), spots = ids.map((k) => point(CITIES[k]));
  let lon = HOME[0], lat = HOME[1], goal = HOME, chosen = null, drag = null, moved = 0, raf = 0, last = 0, inView = true, dead = false, size = 0, pins = [], minute = 0;

  const draw = () => {
    const box = canvas.clientWidth, px = Math.round(box * Math.min(devicePixelRatio || 1, 2));
    if (!px) return;
    if (px !== size) { size = canvas.width = canvas.height = px; gl.viewport(0, 0, px, px); }
    const m = turned(lon, lat), sun = point(sunAt()), data = new Float32Array(12);
    pins = spots.map((s, i) => { const v = seen(m, s), big = ids[i] === chosen ? 0.062 : 0.045; data.set([v[0], v[1], v[2], big], i * 4); return v; });
    gl.uniform2f(U('uRes'), px, px); gl.uniformMatrix3fv(U('uRot'), true, m); gl.uniform3fv(U('uSun'), sun); gl.uniform4fv(U('uPin'), data);
    gl.drawArrays(gl.TRIANGLES, 0, 3); canvas.dataset.on = '';
  };
  const step = (now) => {
    raf = 0; if (dead) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    if (!drag) {
      let dl = ((goal[0] - lon + 540) % 360) - 180, db = goal[1] - lat, k = motion ? 1 - Math.exp(-dt * 3.2) : 1;
      if (Math.abs(dl) + Math.abs(db) < 0.02) k = 1;
      lon += dl * k; lat += db * k;
      if (k < 1) wake();
    }
    draw();
  };
  const wake = () => { if (!raf && inView && !dead) raf = requestAnimationFrame(step); };
  const off = new AbortController(), on = { signal: off.signal };
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, lon, lat, mouse: e.pointerType === 'mouse' }; moved = 0; try { canvas.setPointerCapture(e.pointerId); } catch {} }, on);
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, deg = 114.6 / canvas.clientWidth; moved = Math.max(moved, Math.hypot(dx, dy));
    lon = drag.lon - dx * deg; if (drag.mouse) lat = Math.max(-70, Math.min(70, drag.lat + dy * deg));
    wake();
  }, on);
  const up = (e) => {
    if (!drag) return; drag = null;
    if (e.type === 'pointerup' && moved < 6) {
      const b = canvas.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * 2 - 1, y = 1 - ((e.clientY - b.top) / b.height) * 2;
      let best = -1, near = 0.16; pins.forEach((v, i) => { const d = Math.hypot(x - v[0] * 1.12, y - v[1] * 1.12); if (v[2] > 0.05 && d < near) { near = d; best = i; } });
      if (best >= 0) onPick?.(ids[best]);
    }
    last = performance.now(); wake();
  };
  canvas.addEventListener('pointerup', up, on); canvas.addEventListener('pointercancel', up, on);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); delete canvas.dataset.on; dead = true; onLost?.(); }, on);
  const watch = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) { last = performance.now(); wake(); } }); watch.observe(canvas);
  const fit = new ResizeObserver(() => { if (inView && !dead) draw(); }); fit.observe(canvas);
  // the sun moves a quarter of a degree a minute: one new picture a minute is enough
  minute = setInterval(wake, 60000);
  draw();
  return {
    turnTo(id) { chosen = id && CITIES[id] ? id : null; goal = chosen ? [CITIES[chosen][0], Math.max(CITIES[chosen][1] - 6, 0)] : HOME; last = performance.now(); wake(); },
    stop() { dead = true; off.abort(); watch.disconnect(); fit.disconnect(); clearInterval(minute); cancelAnimationFrame(raf); delete canvas.dataset.on; gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
