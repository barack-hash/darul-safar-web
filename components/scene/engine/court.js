// A quiet hall at the edge of a courtyard, early in the morning. The place is made up.
// One wall with pointed arches: every third is open, the others hold a cut stone screen. The sun stands behind it and moves slowly, so the pattern of the screens wanders over the floor.
// Everything is counted in wall units (1 = about a metre) from the foot of the open arch, so the still picture and the live scene match at every size.
import { program, fullscreen, texture, FULL, GLSL } from './gl';
import { noiseTile } from './parts';
import { createStage } from './stage';

const W = 1.12, HS = 2.3, C = 0.73, P = 3.1, TOP = 4.8, WIDE = P * 3, PX = 2048 / WIDE; // half width and spring line of an arch, centre of its curve, distance between arches

/** the wall as a picture: white = light comes through. Used for the screens themselves, the pattern on the floor and the beams in the air */
function wallTile(gl) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d'), sy = 1024 / TOP; x.fillRect(0, 0, 2048, 1024);
  for (let i = -1; i < 3; i++) {
    x.save(); x.setTransform(PX, 0, 0, -sy, (i + 0.5) * P * PX, 1024); const arch = new Path2D(), R = W + C, a = Math.acos(C / R);
    arch.moveTo(-W, 0); arch.lineTo(-W, HS); arch.arc(C, HS, R, Math.PI, Math.PI - a, true); arch.arc(-C, HS, R, a, 0, true); arch.lineTo(W, 0); arch.closePath();
    x.clip(arch); x.fillStyle = '#fff'; x.fillRect(-W, 0, 2 * W, TOP);
    if ((i + 3) % 3) {
      // stars with eight points that touch, crosses between them
      const g = (2 * W) / 4; x.strokeStyle = '#000'; x.lineWidth = 0.052; x.lineJoin = 'miter';
      for (let u = -3; u <= 3; u++) for (let v = 0; v < 9; v++) { x.beginPath(); for (let k = 0; k < 16; k++) { const r = (g / 2) * (k % 2 ? 0.765 / 1 : 1), t = (k * Math.PI) / 8; x.lineTo((u + 0.5) * g + r * Math.cos(t), 0.42 + (v + 0.5) * g + r * Math.sin(t)); } x.closePath(); x.stroke(); }
      x.fillStyle = '#000'; x.fillRect(-W, 0, 2 * W, 0.42); x.fillRect(-W, HS - 0.05, 2 * W, 0.1); x.lineWidth = 0.16; x.stroke(arch);
    }
    x.restore();
  }
  const t = texture(gl, { w: 2048, h: 1024, data: c, mip: true, repeat: true, aniso: 4 }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
}

const HALL = GLSL + `uniform vec2 uA;uniform float uU,uMir,uTime,uLow;uniform vec3 uEye,uSun;uniform sampler2D uWall,uNoise;uniform int uSteps;
const vec3 WARM=vec3(1.62,1.02,.55),STONE=vec3(.42,.43,.37),COOL=vec3(.012,.036,.032);
float arch(vec2 p){p.x=abs(p.x);return p.y<${HS}?p.x-${W}:length(p-vec2(-${C},${HS}))-${(W + C).toFixed(3)};}
vec2 uv(vec2 q){return vec2(q.x/${WIDE.toFixed(3)}+${(0.5 / 3).toFixed(5)},1.-q.y/${TOP.toFixed(2)});}
float gap(vec2 q,float l){return q.y<0.?0.:textureLod(uWall,uv(q),l).r;}
// four soft looks instead of one, so blurred edges stay smooth
float soft(vec2 q,float l,float j){float r=exp2(l)/${PX.toFixed(1)}*.55,a=j*6.283,m=0.;vec2 o=vec2(cos(a),sin(a))*r;m=gap(q+o,l)+gap(q-o,l)+gap(q+vec2(-o.y,o.x)*.6,l)+gap(q+vec2(o.y,-o.x)*.6,l);return m*.25;}
vec3 sky(vec3 d){float e=max(d.y,0.);float s=exp(-dot(d.xy-uSun.xy*vec2(1.,.5),d.xy-uSun.xy*vec2(1.,.5))*3.);return mix(vec3(.20,.46,.44),vec3(1.42,.98,.58),exp(-e*e*62.))*(.62+.62*s);}
// the courtyard: pale floor, a long narrow basin, and an arcade far behind it in the haze
vec3 far(vec2 q,vec3 d){vec3 s=sky(d);if(q.y>4.7)return s;float x=mod(q.x+1.3,2.6)-1.3;vec2 p=vec2(x*1.22,q.y*.92);float a=arch(p);vec3 c=mix(vec3(.36,.27,.19),s*.80,.40);
 c=mix(c,c*vec3(.46,.56,.58),smoothstep(.04,-.04,a));c+=WARM*.10*smoothstep(.10,.0,abs(a))*step(0.,a);c*=1.-.14*smoothstep(.05,.0,abs(q.y-4.35));return mix(c,s,smoothstep(4.66,4.72,q.y));}
// two cypresses beside the basin
float tree(vec2 p){float y=p.y/3.5;if(y<0.||y>1.)return 0.;float n=texture(uNoise,p*vec2(.9,.5)).a-.5;float w=.34*pow(sin(3.1416*pow(clamp(y,0.,1.),.62)),.75)*(1.-y*.35)+n*.07;return smoothstep(.03,-.03,abs(p.x)-w);}
vec3 yard(vec3 p,vec3 d){float tw=16.+p.z;vec2 q=p.xy+d.xy*tw;if(q.y>0.)return far(q,d);
 float t=p.y/-d.y;vec3 g=p+d*t;float z=-g.z;vec3 c=mix(vec3(.60,.46,.29),vec3(.98,.74,.46),smoothstep(1.,16.,z));
 c*=1.-.07*smoothstep(.06,.0,abs(fract(z*.5)-.5)*2.)-.05*smoothstep(.05,.0,abs(fract(g.x*.5)-.5)*2.);
 float pool=smoothstep(.02,-.02,abs(g.x)-.62)*step(2.2,z)*step(z,13.);if(pool>0.){float n=texture(uNoise,vec2(g.x*.35,z*.10+uTime*.006)).r-.5;vec3 r=vec3(d.x+n*.03,-d.y,-1.);vec2 f=vec2(g.x+r.x*(16.-z),-d.y*(16.-z));c=mix(c,far(f+n*.35,r)*vec3(.74,.86,.82),pool*.92);}
 c*=1.-.35*smoothstep(.10,.0,abs(abs(g.x)-.70)-.04)*step(2.1,z)*step(z,13.1);return c;}
vec3 court(vec3 p,vec3 d){vec3 c=yard(p,d);vec2 q=p.xy+d.xy*(9.+p.z);float x=abs(q.x)-1.34;float t=tree(vec2(x,q.y));c=mix(c,mix(vec3(.018,.070,.046),WARM*.50,.13+.40*smoothstep(.08,.3,abs(x))),t*.96);
 return c;}
vec3 stone(vec2 q){float n=texture(uNoise,q*.21).g,m=texture(uNoise,q*vec2(.9,.6)).a;float row=floor(q.y/.44),jx=abs(fract(q.x/1.1+row*.5)-.5)*1.1,jy=abs(fract(q.y/.44)-.5)*.44;
 float joint=max(smoothstep(.535,.548,jx),smoothstep(.208,.219,jy));return STONE*(.80+.34*n+.08*m)*(1.-.30*joint);}
vec3 face(vec2 q,float a){vec3 s=stone(q);float up=exp(-q.y*.42);vec3 l=COOL*1.6+WARM*(.050*up+.006)+WARM*exp(-max(a,0.)*6.)*.05;
 // a carved band follows each arch
 float b=smoothstep(.012,.0,abs(a-.20))+smoothstep(.012,.0,abs(a-.30));vec3 c=s*l*(1.-.35*b)+WARM*b*.007*(.4+up);
 // a slim round column between two arches, its edges lit from both sides
 float px=abs(mod(q.x,${P})-${P / 2}),w=q.y<.22||(q.y>2.12&&q.y<2.34)?.235:.165;if(q.y<2.34){float e=px/w,on=smoothstep(1.+.012/w,1.-.012/w,e);vec3 k=STONE*(COOL*1.3+WARM*(.020*up+.16*pow(min(e,1.),5.)*(.35+.65*up)));k*=1.-.4*(smoothstep(.02,.0,abs(q.y-.22))+smoothstep(.02,.0,abs(q.y-2.12)));c=mix(c*(1.-.45*smoothstep(1.9,1.,e)),k,on);}
 return c;}
vec3 through(vec2 q,vec2 l,vec3 d,bool cut){float s=0.;vec2 p=l;float k=length(d.xy)+.0005;for(int i=0;i<6;i++){s+=max(-arch(p),0.)/k;if(s>.6)break;p=l+d.xy*s;}
 vec3 c=vec3(0.);float back=smoothstep(-.012,.012,arch(l+d.xy*.6));if(back<1.)c=court(vec3(q+d.xy*.6,-.6),d);
 if(back>0.){s=min(s,.6);vec2 n=p.y<${HS}?vec2(-sign(p.x),0.):-normalize(vec2(p.x+sign(p.x)*${C},p.y-${HS}));float sun=max(dot(vec3(n,0.),normalize(vec3(uSun.xy,-1.))),0.);
  c=mix(c,STONE*(WARM*(.05+.30*s/.6)+WARM*sun*1.7*smoothstep(.0,.35,s)),back);}
 if(cut&&s>.25){vec2 a=q+d.xy*.25,b=q+d.xy*.37;float m1=texture(uWall,uv(a)).r,m2=texture(uWall,uv(b)).r;m1=smoothstep(.2,.8,m1);m2=smoothstep(.2,.8,m2);c=mix(STONE*WARM*.42,c,m2);c=mix(STONE*(COOL*1.5+WARM*.055),c,m1);}
 return c;}
void main(){vec2 w=(gl_FragCoord.xy-uA)/uU;w.x*=uMir;vec3 d=(vec3(w,0.)-uEye)/uEye.z;float D=uEye.z,aa=.75/uU,end,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c;
 if(w.y>0.){float i=floor(w.x/${P}+.5);vec2 l=vec2(w.x-i*${P},w.y);float a=arch(l);c=vec3(0.);bool cut=mod(i,3.)>.5;if(a<aa)c=through(w,l,d,cut);c=mix(c,face(w,a),smoothstep(-aa,aa,a));end=D;}
 else{end=uEye.y/-d.y;vec3 p=uEye+d*end;float z=p.z,foot=end*end/(uU*D*uEye.y);
  float n=texture(uNoise,p.xz*.17).g;vec2 g=abs(fract(p.xz/1.55)-.5)*1.55;float joint=max(smoothstep(.775-.012-foot*.3,.775,g.x),smoothstep(.775-.012-foot,.775,g.y))*exp(-foot*9.);
  vec3 al=vec3(.46,.42,.36)*(.86+.30*n)*(1.-.35*joint);
  float m=soft(vec2(p.x+uSun.x*z,uSun.y*z),log2(1.+${PX.toFixed(1)}*max(.013*z,foot*.30)),j);
  c=al*(COOL*1.2+WARM*.034*exp(-z*.16));c+=al*WARM*m*1.10;
  // polished stone: the bright arches stand upside down in it
  vec2 r=vec2(p.x+d.x*z,-d.y*z);float fr=.05+.62*pow(1.-clamp(-d.y/length(d),0.,1.),5.);r.x+=(n-.5)*.10*r.y;float rm=soft(r,2.8+r.y*.72,j);c+=rm*fr*.72*(1.-.4*joint)*mix(vec3(.80,.62,.40),vec3(.62,.80,.68),clamp(r.y/4.,0.,1.));}
 // light in the air
 float sum=0.,N=float(uSteps),t0=D*.18;for(int i=0;i<uSteps;i++){float t=mix(t0,end,(float(i)+j)/N);vec3 p=uEye+d*t;sum+=gap(p.xy+uSun.xy*p.z,4.3)*exp(-p.z*.10);}
 c+=WARM*vec3(.92,1.,1.02)*sum/N*(end-t0)*.024;
 c+=vec3(1.1,.78,.46)*(gap(w,5.)*.085+gap(w,6.5)*.10);
 c*=mix(1.,.16,smoothstep(1.4,uLow,-w.y))*mix(1.,.30,smoothstep(3.9,7.,w.y));
 o=vec4(dither(tone(c)),1.);}`;

export const createCourt = (canvas, options) => createStage(canvas, { open: false, ...options }, setup);

async function setup(gl, s) {
  const full = fullscreen(gl), noise = noiseTile(gl, full), wall = wallTile(gl), hall = program(gl, FULL, HALL);
  return {
    resize() {}, touch: () => null, anchors: () => null,
    draw() {
      const { x, y, r } = s.frame, T = s.time, k = Math.sin(T * 0.075), e = Math.sin(T * 0.11);
      gl.viewport(0, 0, s.w, s.h); gl.disable(gl.BLEND);
      hall.set({ uA: [x * s.dpr, s.h - y * s.dpr], uU: r * s.dpr, uMir: s.rtl ? -1 : 1, uTime: T, uLow: 7.5, uEye: [e * 0.55, 1.5 + (1 - Math.cos(T * 0.09)) * 0.06, 14], uSun: [-0.3 + 0.24 * k, 0.5 + 0.03 * e, 1], uWall: wall, uNoise: noise, uSteps: [9, 13, 20][s.q] }); full();
    },
  };
}
