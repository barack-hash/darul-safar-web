// Things more than one direction uses: camera, sea waves, soft noise, the airliner, the glowing route.
import { program, mesh, target, texture, later, FULL, V, rng } from './gl';

/** camera in device pixels: f = focal length, (cx, cy) = where "straight ahead" lands on the canvas, cy from the bottom */
export function camera({ pos = [0, 0, 0], yaw = 0, pitch = 0, roll = 0, fwd, upHint = [0, 1, 0], f, cx, cy, w, h, near = 0.1, far = 1e5, mirror = false }) {
  let F = fwd ? V.norm(fwd) : [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
  let R = V.norm(V.cross(F, upHint)), U = V.cross(R, F);
  if (roll) { const c = Math.cos(roll), s = Math.sin(roll), r = V.add(V.scale(R, c), U, s); U = V.add(V.scale(U, c), R, -s); R = r; }
  if (mirror) R = V.scale(R, -1); // right-to-left pages see the same world mirrored
  const sx = (2 * f) / w, sy = (2 * f) / h, ox = (2 * cx) / w - 1, oy = (2 * cy) / h - 1, A = (far + near) / (far - near), B = (2 * far * near) / (far - near);
  const row = (a, b, k) => [a[0] * k + b[0], a[1] * k + b[1], a[2] * k + b[2]], X = row(R, V.scale(F, ox), sx), Y = row(U, V.scale(F, oy), sy), Z = V.scale(F, A);
  const vp = new Float32Array([X[0], Y[0], Z[0], F[0], X[1], Y[1], Z[1], F[1], X[2], Y[2], Z[2], F[2], -V.dot(X, pos), -V.dot(Y, pos), -V.dot(Z, pos) - B, -V.dot(F, pos)]);
  return { pos, R, U, F, f, cx, cy, w, h, vp, u: { uRt: R, uU: U, uFw: F, uC: [cx, cy], uF: f, uEye: pos, uVP: vp, uRes: [w, h] },
    project(p) { const d = V.sub(p, pos), z = V.dot(d, F); return [cx + (V.dot(d, R) * f) / z, cy + (V.dot(d, U) * f) / z, z]; },
    ray(x, y) { return V.norm(V.add(V.add(F, R, (x - cx) / f), U, (y - cy) / f)); } };
}
export const RAY = 'uniform vec3 uRt,uU,uFw,uEye;uniform vec2 uC,uRes;uniform float uF;vec3 ray(){vec2 q=(gl_FragCoord.xy-uC)/uF;return normalize(uRt*q.x+uU*q.y+uFw);}\n';

/** A square of sea that repeats: 40 real waves, long ones faster than short ones. Holds slope (xy) and slope squared (zw), with mip levels, so far water stays calm and sparkles do not flicker. */
export function seaTile(gl, size = 256, seed = 4) {
  const half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) && true;
  const t = target(gl, { w: size, h: size, half, mip: true, repeat: true, aniso: 6 }), N = 40, r = rng(seed), K = new Float32Array(N * 4), A = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const n = 1.4 * Math.pow(17, (i + r()) / N), a = (r() + r() + r() - 1.5) * 1.5, kx = Math.round(Math.cos(a) * n), ky = Math.round(Math.sin(a) * n) || (kx ? 0 : 1);
    const k = Math.hypot(kx, ky), s = 0.031 * Math.pow(k / 4, 0.1) * (0.7 + 0.6 * r());
    K.set([kx * 6.28318, ky * 6.28318, 1.55 * Math.sqrt(k), r() * 6.283], i * 4); A.set([(kx / k) * s, (ky / k) * s], i * 2);
  }
  const p = program(gl, FULL, `in vec2 v;uniform vec4 K[${N}];uniform vec2 A[${N}];uniform float T;void main(){vec2 s=vec2(0);float h=0.;for(int i=0;i<${N};i++){float a=dot(K[i].xy,v)-K[i].z*T+K[i].w;s+=A[i]*cos(a);h+=length(A[i])*sin(a);}s*=1.+2.2*h;${half ? 'o=vec4(s,s*s);' : 'o=vec4(s+.5,sqrt(s*s)*2.);'}}`);
  return { tex: t.tex, half, draw(full, time) { gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.viewport(0, 0, size, size); p.set({ K, A, T: time }); full(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.generateMipmap(gl.TEXTURE_2D); } };
}
export const seaRead = (half) => half ? 'vec4 sea(sampler2D t,vec2 u){return texture(t,u);}\n' : 'vec4 sea(sampler2D t,vec2 u){vec4 a=texture(t,u);vec2 q=a.zw*.5;return vec4(a.xy-.5,q*q);}\n';

/** soft repeating noise made once on the graphics chip. r,g = clouds, b = ridges, a = fine grain */
export function noiseTile(gl, full, size = 256) {
  const t = target(gl, { w: size, h: size, mip: true, repeat: true, aniso: 2 });
  const p = program(gl, FULL, `in vec2 v;
float h(vec2 p,float s,float k){p=mod(p,s);vec3 q=fract(vec3(p.xyx+k*17.)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p,float s,float k){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i,s,k),h(i+vec2(1,0),s,k),f.x),mix(h(i+vec2(0,1),s,k),h(i+1.,s,k),f.x),f.y);}
float fb(vec2 p,float s,float k){float a=.5,r=0.;for(int i=0;i<6;i++){r+=a*n(p*s,s,k+float(i));s*=2.;a*=.5;}return r/.984;}
float rd(vec2 p,float s,float k){float a=.5,r=0.,w=1.;for(int i=0;i<6;i++){float x=1.-abs(2.*n(p*s,s,k+float(i))-1.);x*=x;r+=a*x*w;w=clamp(x*1.6,0.,1.);s*=2.;a*=.5;}return r;}
void main(){vec2 w=vec2(fb(v,4.,9.),fb(v,4.,5.))-.5;o=vec4(fb(v+w*.18,4.,1.),fb(v+w*.1,8.,2.),rd(v+w*.05,5.,3.),n(v*64.,64.,4.));}`);
later(gl, () => { gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.viewport(0, 0, size, size); p.set({}); full(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.generateMipmap(gl.TEXTURE_2D); }); return t.tex;
}

/** The airliner of the logo, seen in 3D: four engines, swept wings. Length 1, nose at -z. About 700 triangles. */
export function planeMesh(gl) {
  const P = [], N = [], M = [], I = []; const push = (p, n, m) => { P.push(...p); N.push(...n); M.push(m); return P.length / 3 - 1; };
  const tube = (rings, cx, cy, m, seg = 12) => { const base = P.length / 3; rings.forEach(([z, r, dy = 0], i) => { const a = rings[Math.max(0, i - 1)], b = rings[Math.min(rings.length - 1, i + 1)], sl = -(b[1] - a[1]) / (b[0] - a[0] || 1); for (let j = 0; j <= seg; j++) { const t = (j / seg) * 6.28318, c = Math.cos(t), s = Math.sin(t); push([cx + c * r, cy + s * r + dy, z], V.norm([c, s, sl]), m); } }); for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) { const a = base + i * (seg + 1) + j, b = a + seg + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } };
  tube([[-.5, .001, -.011], [-.493, .012, -.009], [-.478, .023, -.006], [-.45, .035, -.002], [-.41, .043], [-.36, .046], [.2, .046], [.3, .040, .006], [.4, .026, .017], [.47, .012, .027], [.5, .003, .031]], 0, 0, 0, 20);
  // a wing: root and tip sections, each [x, y, zFront, zBack, thickness]
  const blade = (a, b, m, up = 0) => { const c = (s) => { const [x, y, z0, z1, t] = s, zt = z0 + (z1 - z0) * .32; return up ? [[x, y, z0], [x + t, y, zt], [x, y, z1], [x - t, y, zt]] : [[x, y, z0], [x, y + t, zt], [x, y, z1], [x, y - t, zt]]; }; const A = c(a), B = c(b); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, q = [A[i], B[i], B[j], A[j]]; let n = V.norm(V.cross(V.sub(q[1], q[0]), V.sub(q[3], q[0]))); const mid = V.scale(V.add(V.add(q[0], q[1]), V.add(q[2], q[3])), .25), cen = V.scale(V.add(V.add(A[0], A[2]), V.add(B[0], B[2])), .25); if (V.dot(n, V.sub(mid, cen)) < 0) n = V.scale(n, -1); const k = q.map((p) => push(p, n, m)); I.push(k[0], k[1], k[2], k[0], k[2], k[3]); } };
  for (const s of [-1, 1]) {
    blade([s * .03, -.02, -.17, .1, .012], [s * .18, .0, -.03, .10, .007], 1); blade([s * .18, .0, -.03, .10, .007], [s * .47, .034, .16, .2, .002], 1); blade([s * .47, .034, .16, .2, .002], [s * .484, .064, .19, .21, .001], 2);
    blade([s * .015, .03, .37, .465, .005], [s * .165, .045, .455, .492, .002], 1);
    for (const [x, y, z] of [[.155, -.034, -.095], [.305, -.012, .02]]) tube([[z - .05, .012], [z - .045, .021], [z - .02, .024], [z + .03, .019], [z + .055, .009]], s * x, y, 3, 8);
  }
  blade([0, .03, .3, .455, .007], [0, .165, .43, .495, .003], 2, 1);
  const m = mesh(gl, [[new Float32Array(P), 3], [new Float32Array(N), 3], [new Float32Array(M), 1]], new Uint16Array(I));
  const p = program(gl, `layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in float m;uniform mat4 uVP;uniform vec3 X,Y,Z,Pos;uniform float S;out vec3 vN,vL,vW;flat out float vM;
void main(){vec3 w=Pos+(X*a.x+Y*a.y+Z*a.z)*S;vN=X*n.x+Y*n.y+Z*n.z;vL=a;vW=w;vM=m;gl_Position=uVP*vec4(w,1.);}`,
  `in vec3 vN,vL,vW;flat in float vM;uniform vec3 uEye,uKey,uKeyC,uFill,uWarm,uSkyC;uniform float uCabin,uHaze;uniform vec3 uHazeC;
vec3 tone(vec3 c){c=max(c,0.);c=pow(c*(1.+c*.12)/(1.+c*.62),vec3(1./2.2));return mix(c,c*c*(3.-2.*c),.55);}
void main(){vec3 n=normalize(vN),e=normalize(uEye-vW);if(dot(n,e)<0.)n=-n;int m=int(vM+.5);
vec3 al=m==3?vec3(.36,.39,.39):vec3(.70,.74,.72);
float k=max(dot(n,uKey),0.),f=pow(1.-max(dot(n,e),0.),4.);vec3 r=reflect(-e,n);
vec3 c=al*(uKeyC*k+uFill*(.55+.45*n.y)+uWarm*max(-n.y*.7+.3,0.));
c+=f*uSkyC+uKeyC*pow(max(dot(r,uKey),0.),40.)*.8;
if(m==0&&vL.z>-.4&&vL.z<.33){float d=length(uEye-vW),row=smoothstep(.0055,.003,abs(vL.y-.012)),q=abs(fract(vL.z*62.)-.5);float w=row*mix(smoothstep(.32,.2,q),.5,smoothstep(.4,1.6,fwidth(vL.z*62.)));c+=w*uCabin*vec3(1.,.72,.36)*2.2;}
o=vec4(tone(mix(c,uHazeC,uHaze)),1.);}`, ['a', 'n', 'm']);
  return { draw(cam, { pos, fwd, up = [0, 1, 0], bank = 0, size, ...light }) {
    const Z = V.scale(V.norm(fwd), -1); let X = V.norm(V.cross(up, Z)), Y = V.cross(Z, X); if (bank) { const c = Math.cos(bank), s = Math.sin(bank), x = V.add(V.scale(X, c), Y, s); Y = V.add(V.scale(Y, c), X, -s); X = x; }
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT); p.set({ ...cam.u, X, Y, Z, Pos: pos, S: size, uKey: [0, 1, 0], uKeyC: [1, 1, 1], uFill: [.05, .08, .07], uWarm: [0, 0, 0], uSkyC: [.1, .16, .14], uCabin: 1, uHaze: 0, uHazeC: [0, 0, 0], ...light }); m.draw(gl.TRIANGLES); gl.disable(gl.DEPTH_TEST);
    const at = (x, y, z) => V.add(pos, V.add(V.add(V.scale(X, x), Y, y), Z, z), size); return { left: at(-.484, .05, .2), right: at(.484, .05, .2), tail: at(0, .17, .47), nose: at(0, 0, -.5) };
  } };
}

/** soft round lights, given as a list each frame: [x, y, z, sizePx, r, g, b, stretch] */
export function lights(gl, max = 32) {
  const d = new Float32Array(max * 8), vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); gl.bindVertexArray(null);
  const p = program(gl, 'layout(location=0)in vec4 a;layout(location=1)in vec4 c;uniform mat4 uVP;out vec4 vC;void main(){gl_Position=uVP*vec4(a.xyz,1.);gl_PointSize=a.w;vC=c;}',
    'in vec4 vC;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float e=1.-r,g=.012/(r+.012)+.05/(r+.09)*.35;float s=vC.a*exp(-abs(q.y)*90.)*exp(-abs(q.x)*5.);o=vec4(vC.rgb*(g+s)*e*e,0.);}', ['a', 'c']);
  return { draw(cam, list) { if (!list.length) return; list.slice(0, max).forEach((l, i) => d.set(l, i * 8)); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); p.set(cam.u); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(vao); gl.drawArrays(gl.POINTS, 0, Math.min(list.length, max)); } };
}

/** a glowing line along a curve written in GLSL: vec3 curve(float t). uA..uB is the lit part, the head is hottest. */
export function route(gl, curve, steps = 160) {
  const a = new Float32Array((steps + 1) * 4); for (let i = 0; i <= steps; i++) a.set([i / steps, -1, i / steps, 1], i * 4);
  const m = mesh(gl, [[a, 2]]), p = program(gl, `layout(location=0)in vec2 a;uniform mat4 uVP;uniform vec2 uRes;uniform float uW,uA,uB;${curve}
out vec3 v;void main(){float t=mix(uA,uB,a.x);vec4 p=uVP*vec4(curve(t),1.),q=uVP*vec4(curve(t+.004),1.);vec2 s=p.xy/p.w*uRes,e=q.xy/q.w*uRes,d=e-s;d=length(d)>1e-4?normalize(d):vec2(1,0);p.xy+=vec2(-d.y,d.x)*a.y*uW*2./uRes*p.w;gl_Position=p;v=vec3(a.y,t,uB-t);}`,
  `in vec3 v;uniform vec3 uCol;uniform float uHot,uBase,uDash,uTime;void main(){float x=abs(v.x);float core=smoothstep(.16,.05,x),glow=exp(-x*x*7.)*(1.-x);float tail=exp(-v.z*7.),fl=.82+.18*sin(v.y*70.-uTime*3.2);
float d=uDash>0.?smoothstep(.2,.3,abs(fract(v.y*uDash)-.5)):1.;float e=smoothstep(0.,.012,v.y)*smoothstep(0.,.004,v.z+.004);
o=vec4((uCol*(glow*.34+core*.95)*(uBase*fl+uHot*tail)+vec3(1.,.93,.75)*core*uHot*tail*.9)*e*d,0.);}`, ['a']);
  return { draw(cam, v) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); p.set({ ...cam.u, uDash: 0, uTime: 0, uA: 0, uB: 1, uHot: 0, uBase: 1, uCol: [1, .7, .25], ...v }); m.draw(gl.TRIANGLE_STRIP); } };
}
