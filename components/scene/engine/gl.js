// Tiny WebGL2 helpers. No library.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const step01 = (a, b, x) => clamp((x - a) / (b - a));
/** smooth 0..1 with no sudden start or stop */
export const ease = (a, b, x) => { const t = step01(a, b, x); return t * t * t * (t * (t * 6 - 15) + 10); };
/** values along a timeline: keys = [[time, value], ...], eased between keys */
export const track = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) return mix(keys[i - 1][1], keys[i][1], ease(keys[i - 1][0], keys[i][0], t));
  return keys[keys.length - 1][1];
};
/** same, but passes through the keys without stopping (Catmull-Rom), for cameras and planes */
export const path = (keys, t) => {
  const n = keys.length; if (t <= keys[0][0]) return keys[0].slice(1); if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
  let i = 1; while (t > keys[i][0]) i++;
  const k = [keys[Math.max(0, i - 2)], keys[i - 1], keys[i], keys[Math.min(n - 1, i + 1)]], dt = k[2][0] - k[1][0], u = (t - k[1][0]) / dt;
  return k[1].slice(1).map((_, j) => {
    const c = j + 1, a = k[1][c], b = k[2][c];
    const m0 = i === 1 ? 0 : ((b - k[0][c]) / (k[2][0] - k[0][0])) * dt, m1 = i === n - 1 ? 0 : ((k[3][c] - a) / (k[3][0] - k[1][0])) * dt;
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b + (u3 - u2) * m1;
  });
};
export const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const V = {
  add: (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  scale: (a, s) => [a[0] * s, a[1] * s, a[2] * s], len: (a) => Math.hypot(a[0], a[1], a[2]), norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  mix: (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)],
};
const VERT = '#version 300 es\nprecision highp float;precision highp int;\n', FRAG = '#version 300 es\nprecision highp float;precision highp int;precision mediump sampler2D;out vec4 o;\n';
/** compiles now, checks later (so the browser may compile several at once) */
export function program(gl, vs, fs, attribs = []) {
  const p = gl.createProgram(), s = [[gl.VERTEX_SHADER, VERT + vs], [gl.FRAGMENT_SHADER, FRAG + fs]].map(([type, src]) => { const h = gl.createShader(type); gl.shaderSource(h, src); gl.compileShader(h); gl.attachShader(p, h); return [h, src]; });
  attribs.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); (gl.made ||= []).push(p);
  let u = null; const units = {};
  const init = () => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      if (gl.isContextLost()) return (u = {});
      throw new Error(s.map(([h, src]) => { const l = gl.getShaderInfoLog(h); return l ? l + '\n' + src.split('\n').map((x, i) => i + 1 + ' ' + x).filter((_, i) => l.includes('0:' + (i + 1) + ':')).join('\n') : ''; }).join('\n') + gl.getProgramInfoLog(p));
    }
    u = {}; let unit = 0; gl.useProgram(p);
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const a = gl.getActiveUniform(p, i), name = a.name.replace('[0]', ''), l = gl.getUniformLocation(p, a.name);
      if (a.type === gl.SAMPLER_2D) { units[name] = unit; gl.uniform1i(l, unit++); }
      u[name] = { l, t: a.type, n: a.size };
    }
  };
  return { p, set(v) {
    if (!u) init(); gl.useProgram(p);
    for (const k in v) {
      const e = u[k]; if (!e) continue; const x = v[k];
      if (e.t === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + units[k]); gl.bindTexture(gl.TEXTURE_2D, x); }
      else if (e.t === gl.FLOAT) e.n > 1 ? gl.uniform1fv(e.l, x) : gl.uniform1f(e.l, x);
      else if (e.t === gl.FLOAT_VEC2) gl.uniform2fv(e.l, x); else if (e.t === gl.FLOAT_VEC3) gl.uniform3fv(e.l, x); else if (e.t === gl.FLOAT_VEC4) gl.uniform4fv(e.l, x);
      else if (e.t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(e.l, false, x); else if (e.t === gl.INT) gl.uniform1i(e.l, x);
    }
    return this;
  } };
}
/** waits, without blocking the page, until the browser has built every program made so far */
export async function compiled(gl) {
  const x = gl.getExtension('KHR_parallel_shader_compile'), end = performance.now() + 9000; if (!x) return;
  while (gl.made?.some((p) => !gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR)) && performance.now() < end) await new Promise((f) => setTimeout(f, 12));
}
/** one-time drawing that must wait for the programs */
export const later = (gl, fn) => (gl.todo ||= []).push(fn);
/** a set of vertex data: attrs = [[Float32Array, size], ...] in the order given to program() */
export function mesh(gl, attrs, index) {
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  attrs.forEach(([d, n], i) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); });
  if (index) { const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); }
  gl.bindVertexArray(null); const count = index ? index.length : attrs[0][0].length / attrs[0][1];
  return { count, draw(mode, n = count) { gl.bindVertexArray(vao); index ? gl.drawElements(mode, n, gl.UNSIGNED_SHORT, 0) : gl.drawArrays(mode, 0, n); } };
}
export const FULL = 'out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}';
export function fullscreen(gl) { const vao = gl.createVertexArray(); return () => { gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, 3); }; }
export function texture(gl, { w = 1, h = 1, data = null, half = false, mip = false, repeat = false, aniso = 1 } = {}) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  const levels = mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1;
  if (data && data.width) { gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, data); }
  else gl.texStorage2D(gl.TEXTURE_2D, levels, half ? gl.RGBA16F : gl.RGBA8, w, h);
  if (mip && data) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  const ext = aniso > 1 && gl.getExtension('EXT_texture_filter_anisotropic'); if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  return t;
}
export function target(gl, opts) { const tex = texture(gl, opts), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); return { tex, fb, w: opts.w, h: opts.h }; }
/** a small picture that lives in the code. It is decoded here, so a strict security policy cannot block it */
export function picture(link) {
  const s = atob(link.split(',')[1]);
  return createImageBitmap(new Blob([Uint8Array.from(s, (c) => c.charCodeAt(0))], { type: 'image/webp' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
}
/** GLSL used by every scene: noise-free dark gradients need dither */
export const GLSL = `
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 tone(vec3 c){c=max(c,0.);c=pow(c*(1.+c*.12)/(1.+c*.62),vec3(1./2.2));return mix(c,c*c*(3.-2.*c),.55);}
vec3 dither(vec3 c){float n=h21(gl_FragCoord.xy),m=h21(gl_FragCoord.xy+71.3);return c+(n+m-1.)/255.;}
`;
