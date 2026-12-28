// A quiet hall at the edge of a courtyard, on a bright morning: pale stone, blue sky. The place is made up.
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

// Colors are written as the screen shows them (no tone curve), as in day.js, so white is exactly white.
// The light is one sun: it stands outside, behind the wall and to the left (uSun). Faces that look at it are a warm white; all others lie in cool shade and are lit by the sky and by the sunny floor.
const HALL = GLSL + `uniform vec2 uA;uniform float uU,uMir;uniform vec3 uEye,uSun;uniform sampler2D uWall,uNoise;uniform int uSteps;
const vec3 LIT=vec3(1.,.991,.970),SHADE=vec3(.765,.848,.885),ROCK=vec3(.978,.975,.964);
float arch(vec2 p){p.x=abs(p.x);return p.y<${HS}?p.x-${W}:length(p-vec2(-${C},${HS}))-${(W + C).toFixed(3)};}
// the same, with the direction that leads away from the opening
vec3 archg(vec2 p){float s=p.x<0.?-1.:1.;p.x=abs(p.x);if(p.y<${HS})return vec3(p.x-${W},s,0.);vec2 v=p-vec2(-${C},${HS});float l=length(v);return vec3(l-${(W + C).toFixed(3)},s*v.x/l,v.y/l);}
vec2 uv(vec2 q){return vec2(q.x/${WIDE.toFixed(3)}+${(0.5 / 3).toFixed(5)},1.-q.y/${TOP.toFixed(2)});}
float gap(vec2 q,float l){return q.y<0.?0.:textureLod(uWall,uv(q),l).r;}
// four soft looks instead of one, so blurred edges stay smooth
float soft(vec2 q,float l,float j){float r=exp2(l)/${PX.toFixed(1)}*.55,a=j*6.283,m=0.;vec2 o=vec2(cos(a),sin(a))*r;m=gap(q+o,l)+gap(q-o,l)+gap(q+vec2(-o.y,o.x)*.6,l)+gap(q+vec2(o.y,-o.x)*.6,l);return m*.25;}
// how much sun lies on the hall floor before this part of the wall: the floor throws that light back up
float glow(float x){return textureLod(uWall,uv(vec2(x+uSun.x*1.4,.9)),6.2).r;}
// the clear blue sky of the home page, with a breath of high cloud
vec3 sky(vec3 d){vec3 c=mix(vec3(.80,.925,.97),vec3(.38,.68,.87),1.-exp(-max(d.y,0.)*10.));float n=texture(uNoise,vec2(d.x*.9+.31,d.y*4.2+.07)).r;return mix(c,vec3(.97,.985,.995),smoothstep(.50,.80,n)*.32);}
// The far side of the courtyard: a low arcade. It looks away from the sun, so it lies in open shade. Behind its arches runs a walkway: daylight falls in at the front, the floor and the back wall grow darker inside. e = size of a pixel there
vec3 farSide(vec2 q,vec3 d,float e){if(q.y>3.2+e)return sky(d);
 float i=floor(q.x/2.4+.5);vec2 l=vec2(q.x-i*2.4,q.y);float a=arch(l*1.42)/1.42,n=texture(uNoise,q*.25).g;
 vec3 c=mix(vec3(.795,.848,.890),vec3(.845,.886,.918),smoothstep(0.,3.,q.y))*(.975+.05*n);
 c*=1.-.06*smoothstep(.18,.0,q.y);
 c*=1.+.035*smoothstep(.0,.03,a)*smoothstep(.17,.14,a);c*=1.-.07*smoothstep(.05,.0,abs(a-.185));
 // a cornice on top: it shades the wall under it, and its upper edge catches the sun
 float co=smoothstep(2.94,2.955,q.y);c*=1.+.04*co-.15*smoothstep(2.74,2.94,q.y)*(1.-co);c=mix(c,LIT,smoothstep(3.15,3.17,q.y));
 // the heads of the piers: a thin band that stands out, with its shadow under it
 float pier=smoothstep(.0,.03,a)*step(q.y,1.75);c*=1.+.035*pier*smoothstep(1.555,1.565,q.y)*smoothstep(1.655,1.645,q.y)-.085*pier*smoothstep(1.47,1.555,q.y)*step(q.y,1.555);
 // each arch is cut in two steps: the inner one lies a little deeper, in the shade of the outer one
 float ai=a+.085;c*=1.-.065*smoothstep(e,-e,a)-.10*smoothstep(-.05,.0,a)*step(a,0.);
 if(ai<e){vec3 k;vec3 A=archg((l+d.xy*.55)*1.42);float a2=A.x/1.42+.085;
  if(a2>0.){float f=clamp(ai/(ai-a2),0.,1.);k=mix(vec3(.765,.815,.857),vec3(.585,.64,.69),f)*(1.+.10*A.z);} // the side of the opening: the wall is thick
  else{vec2 b=q+d.xy*4.6;float bi,ab;
   if(b.y<0.){float sf=q.y/-d.y,xf=q.x+d.x*sf;bi=floor(xf/2.4+.5);ab=abs(xf-bi*2.4)-.70; // its floor: daylight falls in through each arch and fades inside
    k=mix(vec3(.46,.51,.565),vec3(.88,.90,.905),exp(-sf*.55)*(.45+.55*smoothstep(.25+sf*.25,-.25-sf*.25,ab)));}
   else{bi=floor(b.x/2.4+.5);ab=arch(vec2(b.x-bi*2.4,b.y)*1.42)/1.42;float li=smoothstep(.75,-.55,ab)*smoothstep(2.6,.15,b.y); // the back wall: lightest opposite each arch, low down
    k=mix(vec3(.455,.51,.57),vec3(.715,.74,.755),li*li*(3.-2.*li))*(.97+.06*n);k*=1.-.20*smoothstep(.30,.0,b.y);}
   k*=1.-.18*smoothstep(-.26,.0,ai);} // the arch shades the way in
  c=mix(k,c,smoothstep(-e,e,ai));}
 c=mix(c,vec3(.86,.92,.95),.06);return mix(c,sky(d),smoothstep(3.2-e,3.2+e,q.y));}
// The outline of a cypress. k: which of the two (they differ), h: its height, wd: half its width, b: how soft its edge is. u = where across the tree the point lies, -1 to 1
float crown(vec2 p,float k,float h,float wd,float b,out float u){u=0.;float y=(p.y-.3)/(h-.3);if(y<0.||y>1.)return 0.;
 p.x-=(k-.5)*.24*y*y;
 float n=texture(uNoise,vec2(p.x*.5+k*.37,p.y*.30+k*.61)).g-.5,m=texture(uNoise,vec2(p.x*3.+k*.2,p.y*1.3+k)).g-.5;
 float w=wd*pow(sin(3.1416*pow(y,.55+.10*k)),.8)*(1.-.32*y-.20*y*y)*(1.+.5*n)+(m*.075+(texture(uNoise,vec2(p.x*.7+k,p.y*1.9)).a-.5)*.035)*smoothstep(0.,.1,y)*(1.-.6*y);
 u=p.x/max(w,.03);return smoothstep(b,-b,abs(p.x)-w)*smoothstep(0.,.03,w);}
// A cypress, with the sun behind it and to the left: the left flank shines and its thin edge glows through, the right flank lies in its own shade
vec4 tree(vec2 p,float k,float h,float wd,float e){if(abs(p.x)>wd*1.7+.3||p.y<0.||p.y>h+.05)return vec4(0.);
 float u,a=crown(p,k,h,wd,e,u),tr=smoothstep(e,-e,abs(p.x)-.048)*step(p.y,.5);
 vec3 c=mix(vec3(.62,.57,.50),vec3(.33,.30,.28),smoothstep(-.035,.02,p.x));
 if(a>0.){float f1=texture(uNoise,vec2(p.x*1.5+k*.3,p.y*.40+k*.7)).g,f2=texture(uNoise,vec2(p.x*4.6+k,p.y*1.5+k*.4)).g,f3=texture(uNoise,vec2(p.x*3.4+k*.6,p.y*.8)).b,f4=texture(uNoise,p*vec2(1.7,1.1)+k).a,y=(p.y-.3)/(h-.3);
  float sun=smoothstep(.42,-.80,u+(f1-.5)*1.1),thin=smoothstep(.45,1.,-u)+smoothstep(.86,1.,y)*.6;
  vec3 g=mix(vec3(.060,.160,.125),vec3(.165,.310,.195),smoothstep(.25,.80,f1*.5+f2*.6))*(1.-.22*smoothstep(-.2,.9,u));
  g=mix(g,mix(vec3(.35,.52,.225),vec3(.64,.75,.34),smoothstep(.30,.80,f2)),sun*(.66+.34*smoothstep(.25,.70,f2)));
  g=mix(g,vec3(.66,.78,.40),clamp(thin,0.,1.)*.45*sun);
  g*=(.90+.20*f3)*(.84+.32*f4)*mix(.74,1.,smoothstep(0.,.22,y));
  c=mix(c,g,a);}
 return vec4(mix(c,vec3(.80,.90,.93),.07),max(tr,a));}
float box(float x,float z,float w,float z0,float z1,float fx,float fz){return clamp(.5-max((abs(x)-w)/fx,max(z0-z,z-z1)/fz),0.,1.);}
// The courtyard floor: pale paving in the sun, the long basin with its raised rim, the shade of the arcade and of the two trees. e = size of a pixel on the wall
vec3 ground(vec3 p,vec3 d,float e){float t=p.y/-d.y;vec3 g=p+d*t;float Z=-g.z,fx=e*(14.+Z)/14.,fz=fx*(14.+Z)/1.5,uu;float fo=fx+abs(d.x)*fz;
 vec2 sl=vec2(g.x+Z,g.x-Z)*.6149+.5,jf=abs(fract(sl)-.5)*1.15;float fd=.7071*(fo+fz);float id=h21(floor(sl)),gn=texture(uNoise,vec2(g.x,Z)*.45).g;
 float joint=max(smoothstep(.563-fd,.572,jf.x),smoothstep(.563-fd,.572,jf.y))*clamp(.020/fd,0.,1.);
 vec3 al=vec3(.990,.987,.978)*(.955+.04*gn+.030*(id-.5)*clamp(.35/fz,0.,1.))*(1.-.11*joint);
 // shade: of the arcade behind, and of the trees, which fall towards us and to the right
 float ta=8.9-Z,tb=9.1-Z,sa=0.,sb=0.,far=smoothstep(-.10,.10,Z-(16.-3.2/uSun.y));
 if(ta>0.){vec2 h=vec2(g.x+uSun.x*ta+1.34,uSun.y*ta);float b=.02+.022*ta;sa=max(crown(h,0.,3.58,.33,b,uu),smoothstep(b,-b,abs(h.x)-.048)*step(h.y,.4));}
 if(tb>0.){vec2 h=vec2(g.x+uSun.x*tb-1.40,uSun.y*tb);float b=.02+.022*tb;sb=max(crown(h,1.,3.12,.36,b,uu),smoothstep(b,-b,abs(h.x)-.048)*step(h.y,.4));}
 float lit=(1.-far)*(1.-.93*max(sa,sb));vec3 day=mix(vec3(.752,.826,.888),LIT,lit),c=al*day;
 // a square of earth round each trunk
 float pit=max(box(g.x+1.34,Z,.36,8.54,9.26,fx,fz),box(g.x-1.40,Z,.36,8.74,9.46,fx,fz));c=mix(c,vec3(.57,.52,.455)*(.9+.2*gn)*day,pit);
 // The basin sits in the floor: a low stone rim all round, that touches the paving, and the water a little below it.
 // g1: where the ray is at the height of the rim, gw: at the height of the water. o: inside the outer edge of the rim, i: inside its inner edge
 float t1=(p.y-.045)/-d.y,tw=(p.y+.025)/-d.y;vec3 g1=p+d*t1,gw=p+d*tw;float Z1=-g1.z,Zw=-gw.z;
 float o1=box(g1.x,Z1,.77,2.15,13.15,fx,fz),i1=box(g1.x,Z1,.62,2.3,13.,fx,fz),o0=box(g.x,Z,.77,2.15,13.15,fx,fz),iw=box(gw.x,Zw,.62,2.3,13.,fx,fz);
 // soft shade on the paving where the rim stands on it
 float dx=abs(g.x)-.77,dn=2.15-Z,df=Z-13.15,cs=exp(-max(dx,0.)*13.)*exp(-max(max(dn,df),0.)*7.);c*=1.-.15*cs*(1.-o0);
 // the side of the rim that looks at us, darker where it meets the ground
 float yf=p.y+d.y*(2.15+p.z);c=mix(c,ROCK*vec3(.845,.868,.886)*(1.-.16*smoothstep(.04,.0,yf)),(1.-o1)*o0);
 c=mix(c,al*mix(vec3(.80,.86,.905),LIT,lit),o1*(1.-i1));
 // its inner sides, down to the water: the right one looks at the sun
 if(i1>0.&&iw<1.)c=mix(c,ROCK*(Zw>13.?vec3(.735,.795,.84):gw.x>0.?mix(vec3(.80,.85,.885),LIT,lit):vec3(.715,.785,.835)),i1*(1.-iw));
 if(i1*iw>0.){float rn=texture(uNoise,vec2(gw.x*.55,Zw*.13)).r-.5,r2=texture(uNoise,vec2(gw.x*2.1,Zw*.5)).g-.5;vec3 r=vec3(d.x+rn*.012,-d.y,-1.);
  vec3 back=farSide(vec2(gw.x+r.x*(16.-Zw),(-d.y+(rn*.6+r2*.4)*.010)*(16.-Zw)),r,e*4.);
  // the water is still. A thin line of shade lies on it under the rim
  float edge=1.-.20*max(exp(-(.62-abs(gw.x))*26.),max(exp(-(Zw-2.3)*5.),exp(-(13.-Zw)*5.)));
  c=mix(c,(mix(mix(vec3(.37,.75,.80),vec3(.47,.83,.86),lit),back,.50)+.05*smoothstep(.08,.28,rn)*lit)*edge,i1*iw);}
 return c;}
vec3 court(vec3 p,vec3 d,float e){vec2 qf=p.xy+d.xy*(16.+p.z);vec3 c;if(qf.y>0.)c=farSide(qf,d,e*30./14.);else c=ground(p,d,e);
 float et=e*23./14.;vec4 t=tree(p.xy+d.xy*(9.1+p.z)-vec2(1.40,0.),1.,3.12,.36,et);c=mix(c,t.rgb,t.a);
 t=tree(p.xy+d.xy*(8.9+p.z)+vec2(1.34,0.),0.,3.58,.33,et);return mix(c,t.rgb,t.a);}
// limestone: a fine grain, soft stains, and blocks that are each a little different
vec3 stone(vec2 q){float row=floor(q.y/.44),bx=q.x/1.1+row*.5,id=h21(vec2(floor(bx),row)),n=texture(uNoise,q*.9).g,st=texture(uNoise,q*vec2(.35,.07)).r;
 float jx=abs(fract(bx)-.5)*1.1,jy=abs(fract(q.y/.44)-.5)*.44,joint=max(smoothstep(.538,.548,jx),smoothstep(.210,.219,jy));
 vec3 c=ROCK*(.962+.040*n+.022*(st-.5)+.024*(id-.5));c.b*=1.-.012*id;return c*(1.-.075*joint);}
// Light where no sun falls, inside the hall: cool light from the room, more of it on faces that look down at the bright floor, and warm light that the sunny floor throws back up. gl, gr: how much sun lies on the floor to the left and to the right
vec3 inside(vec3 n,float y,float gl,float gr){float low=exp(-max(y,0.)*.30);
 return vec3(.918,.930,.938)*(.885+.115*n.z)*(1.-.10*n.y)+vec3(.082,.071,.050)*low*(gl*(.5-.5*n.x)+gr*(.5+.5*n.x))*(1.-.5*n.y);}
// the inner side of the wall. l: the place counted from the middle of its arch, A: archg there, g: glow
vec3 face(vec2 q,vec2 l,vec3 A,float g){float a=A.x,ao=1.;vec3 al=stone(q),n=vec3(0.,0.,1.);
 if(a<.30){ // a raised band of wedge stones follows each arch: a slope towards the opening, a rounded edge outside
  float sl=(1.-smoothstep(.0,.05,a))*.9-smoothstep(.20,.235,a)*(1.-smoothstep(.262,.295,a))*1.15;n=normalize(vec3(-sl*A.yz,1.));
  vec2 v=vec2(abs(l.x)+${C},l.y-${HS});float th=atan(v.y,v.x)/.233,jo,id;
  if(l.y<${HS}){jo=smoothstep(.210,.219,abs(fract(l.y/.44)-.5)*.44);id=h21(vec2(floor(l.y/.44+.5),floor(q.x/${P / 2})));}
  else{jo=smoothstep(.013,.005,min(fract(th),1.-fract(th))*.233*length(v));id=h21(vec2(floor(th)+9.,floor(q.x/${P / 2})));}
  al=mix(ROCK*(.962+.040*texture(uNoise,q*.9).g+.028*(id-.5))*(1.-.075*jo),al,smoothstep(.262,.275,a));}
 ao*=1.-.085*smoothstep(.262,.295,a)*exp(-max(a-.29,0.)*13.); // the band shades the wall beside it
 float sk=smoothstep(.36,.31,q.y);n=normalize(n+vec3(0.,.9*sk*smoothstep(.25,.31,q.y),0.));ao*=1.-.11*exp(-q.y*15.)-.05*smoothstep(.07,.0,abs(q.y-.37)); // the foot of the wall stands out a little
 return al*inside(n,q.y,g,g)*ao;}
vec3 through(vec2 q,vec2 l,vec3 d,bool cut,vec3 S,float g,float e){float s=0.;vec2 p=l;float k=length(d.xy)+.0005;for(int i=0;i<6;i++){s+=max(-arch(p),0.)/k;if(s>.6)break;p=l+d.xy*s;}
 vec3 c=vec3(0.);float back=smoothstep(-.012,.012,arch(l+d.xy*.6)),m0=1.;bool scr=cut&&s>.25;
 if(scr)m0=smoothstep(.25,.75,texture(uWall,uv(q+d.xy*.25)).r);
 if(m0>.004){
  if(back<1.)c=court(vec3(q+d.xy*.6,-.6),d,e);
  if(back>0.){s=min(s,.6);vec3 A=archg(p),n=vec3(-A.yz,0.); // the side of the opening: the wall is thick. Where it looks at the sun it is warm and bright
   float sun=clamp(dot(n,S)*4.,0.,1.);if(cut&&s<.31)sun*=smoothstep(.3,.7,texture(uWall,uv(q+d.xy*s+uSun.xy*(.31-s))).r);
   vec3 sh=mix(vec3(.842,.872,.898),vec3(.925,.938,.945),s/.6)*(1.-.08*n.y);
   float jo=p.y<${HS}?smoothstep(.210,.219,abs(fract(p.y/.44)-.5)*.44):0.;
   c=mix(c,ROCK*(.965+.04*texture(uNoise,vec2(s+q.x,p.y)*.9).g)*(1.-.07*jo)*mix(sh,LIT,sun)*(1.-.07*exp(-s*9.)),back);}
  if(scr){ // the cut stone screen is a hand thick: through its holes we see their sides. Those that look at the sun shine
   vec2 qm=q+d.xy*.31,gr=vec2(textureLod(uWall,uv(qm+vec2(.014,0.)),1.5).r-textureLod(uWall,uv(qm-vec2(.014,0.)),1.5).r,textureLod(uWall,uv(qm+vec2(0.,.014)),1.5).r-textureLod(uWall,uv(qm-vec2(0.,.014)),1.5).r);
   vec2 n2=length(gr)>.03?normalize(gr):-d.xy/k;float sn=clamp(dot(n2,S.xy)*2.8,0.,1.);
   vec3 side=ROCK*mix(vec3(.835,.868,.895)*(1.-.12*n2.y),LIT,sn);
   float m1=smoothstep(.25,.75,texture(uWall,uv(q+d.xy*.29)).r),m2=smoothstep(.25,.75,texture(uWall,uv(q+d.xy*.33)).r),m3=smoothstep(.25,.75,texture(uWall,uv(q+d.xy*.37)).r);
   c=mix(side,c,m1*m2*m3);}}
 if(scr){float a=arch(l+d.xy*.25);c=mix(ROCK*(.965+.04*texture(uNoise,q*.9).g)*inside(vec3(0.,0.,1.),q.y,g,g)*(.992-.075*exp(a*9.)),c,m0);}
 return c;}
// A round column of the same stone stands before every pier, with a wider foot and head. The sun never reaches it: the floor lights it, from the side where more sun lies
vec4 column(vec2 w,vec3 d,float e){float xc=(floor(w.x/${P})+.5)*${P},u=w.x-xc,a=1.+d.x*d.x,b=u*d.x+.12,dist=abs(u-.12*d.x)/sqrt(a);if(dist>.225+e)return vec4(0.);
 float z=0.,y=0.,cov=0.,h=b*b-a*(u*u+.0144-.050625);vec3 n=vec3(0.);
 if(h>0.){float zz=(b+sqrt(h))/a,yy=w.y-d.y*zz;if(zz>0.&&((yy>0.&&yy<.20)||(yy>2.10&&yy<2.32))){z=zz;y=yy;n=vec3(u-d.x*zz,0.,zz-.12)/.225;cov=smoothstep(.225+e,.225-e,dist)*smoothstep(2.32,2.32-e*1.5,yy);}}
 h=b*b-a*(u*u+.0144-.0256);
 if(h>0.){float zz=(b+sqrt(h))/a,yy=w.y-d.y*zz;if(zz>z&&yy>=.20&&yy<=2.10){z=zz;y=yy;n=vec3(u-d.x*zz,0.,zz-.12)/.16;cov=smoothstep(.16+e,.16-e,dist);}}
 float zz=(w.y-.20)/d.y;vec2 r=vec2(u-d.x*zz,zz-.12);if(d.y<0.&&zz>z&&dot(r,r)<.050625){z=zz;y=.20;n=vec3(0.,1.,0.);cov=smoothstep(.225+e,.225-e,dist);}
 zz=(w.y-2.10)/d.y;r=vec2(u-d.x*zz,zz-.12);if(d.y>0.&&zz>z&&dot(r,r)<.050625){z=zz;y=2.10;n=vec3(0.,-1.,0.);cov=smoothstep(.225+e,.225-e,dist);}
 if(z<=0.)return vec4(0.);
 float ao=1.-.13*exp(-y*13.);
 if(n.y==0.){ // rounded edges on foot and head, a thin ring under the head, and the joints of the drums
  if(y<.20)n=normalize(n+vec3(0.,.9*smoothstep(.13,.20,y),0.));
  else if(y>2.10)n=normalize(n+vec3(0.,-.9*smoothstep(2.19,2.10,y),0.));
  else{float ring=(y-1.99)/.028;if(abs(ring)<1.)n=normalize(n+vec3(0.,ring*.9,0.));ao*=1.-.11*exp(-(y-.20)*10.)-.15*exp(-(2.10-y)*7.)-.05*smoothstep(.012,.004,abs(fract((y-.20)/.633)-.5)*.633);}}
 else ao*=n.y>0.?1.-.12*smoothstep(.20,.16,length(r)):1.-.10*smoothstep(.22,.16,length(r));
 vec3 al=ROCK*(.965+.045*textureLod(uNoise,vec2(atan(n.x,n.z)*.16+xc*.37,y)*.9,1.).g);
 return vec4(al*inside(n,y,glow(xc-1.55),glow(xc+1.55))*ao,cov);}
void main(){vec2 w=(gl_FragCoord.xy-uA)/uU;w.x*=uMir;vec3 d=(vec3(w,0.)-uEye)/uEye.z,S=normalize(vec3(uSun.xy,-1.));float D=uEye.z,aa=.75/uU,end,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c;
 float xc=(floor(w.x/${P})+.5)*${P};
 if(w.y>0.){float i=floor(w.x/${P}+.5),g=glow(w.x);vec2 l=vec2(w.x-i*${P},w.y);vec3 A=archg(l);c=vec3(0.);bool cut=mod(i,3.)>.5;if(A.x<aa)c=through(w,l,d,cut,S,g,1./uU);
  vec3 f=face(w,l,A,g)*(1.-.12*exp(-max(abs(w.x-xc)-.17,0.)*8.)*smoothstep(2.6,2.25,w.y)); // the column shades the wall behind it
  c=mix(c,f,smoothstep(-aa,aa,A.x));end=D;}
 else{end=uEye.y/-d.y;vec3 p=uEye+d*end;float z=p.z,foot=end*end/(uU*D*uEye.y);
  float n=texture(uNoise,p.xz*.17).g,gn=texture(uNoise,p.xz*.9).g;vec2 g=abs(fract(p.xz/1.55)-.5)*1.55;float joint=max(smoothstep(.775-.012-foot*.3,.775,g.x),smoothstep(.775-.012-foot,.775,g.y))*exp(-foot*9.);
  vec3 al=vec3(.985,.99,.99)*(.975+.03*n+.02*(gn-.5)*exp(-foot*12.)+.014*(h21(floor(p.xz/1.55))-.5))*(1.-.07*joint);
  // sun through the arches and the screens. The wall is thick: its inner and its outer edge both cut the beam
  vec2 q0=vec2(p.x+uSun.x*z,uSun.y*z),q2=q0+uSun.xy*.6;float lod=log2(1.+${PX.toFixed(1)}*max(.008*z,foot*.30)),bl=exp2(lod)/${PX.toFixed(1)}*.7,ci=floor(q0.x/${P}+.5);
  float m=soft(q0+uSun.xy*.31,lod,j)*smoothstep(bl,-bl,arch(vec2(q0.x-ci*${P},q0.y)))*smoothstep(bl,-bl,arch(vec2(q2.x-ci*${P},q2.y)));
  // everything else is soft blue-grey shadow, lighter towards us and beside the sun. It is deepest at the foot of the wall and round the columns
  vec3 sh=mix(SHADE,vec3(.90,.937,.953),smoothstep(0.,9.,z))+vec3(.034,.028,.018)*gap(q0,6.3)*exp(-z*.12);
  sh*=1.-.09*exp(-z*3.2)-.20*exp(-max(length(vec2(p.x-xc,z-.12))-.225,0.)*7.);
  c=al*mix(sh,LIT*1.012,m);
  // polished stone: the arches with their sky stand upside down in it
  vec2 r=vec2(p.x+d.x*z,-d.y*z);float fr=.05+.62*pow(1.-clamp(-d.y/length(d),0.,1.),5.);r.x+=(n-.5)*.10*r.y;float rm=soft(r,2.8+r.y*.72,j);
  c=mix(c,mix(vec3(.875,.905,.928),mix(vec3(.93,.945,.94),vec3(.52,.76,.90),smoothstep(1.7,2.9,r.y)),rm),fr*(.75-.25*m));}
 if(w.y>-.08&&w.y<2.6){vec4 k=column(w,d,aa);c=mix(c,k.rgb,k.a);}
 // light in the air
 float sum=0.,N=float(uSteps),t0=D*.18;for(int i=0;i<uSteps;i++){float t=mix(t0,end,(float(i)+j)/N);vec3 p=uEye+d*t;sum+=gap(p.xy+uSun.xy*p.z,4.3)*exp(-p.z*.10);}
 c=mix(c,vec3(1.,.995,.975),clamp(sum/N*(end-t0)*.050,0.,.5));
 // high up the wall melts into the white of the page: the still picture ends there, and its upper edge must not show
 c=mix(c,vec3(1.),smoothstep(4.5,5.85,w.y));
 o=vec4(dither(clamp(c,0.,1.)),1.);}`;

export const createCourt = (canvas, options) => createStage(canvas, { open: false, ...options }, setup);

async function setup(gl, s) {
  const full = fullscreen(gl), noise = noiseTile(gl, full), wall = wallTile(gl), hall = program(gl, FULL, HALL);
  return {
    resize() {}, touch: () => null, anchors: () => null,
    draw() {
      const { x, y, r } = s.frame, T = s.time, k = Math.sin(T * 0.075), e = Math.sin(T * 0.11);
      gl.viewport(0, 0, s.w, s.h); gl.disable(gl.BLEND);
      hall.set({ uA: [x * s.dpr, s.h - y * s.dpr], uU: r * s.dpr, uMir: s.rtl ? -1 : 1, uEye: [e * 0.55, 1.5 + (1 - Math.cos(T * 0.09)) * 0.06, 14], uSun: [-0.3 + 0.24 * k, 0.5 + 0.03 * e, 1], uWall: wall, uNoise: noise, uSteps: [9, 13, 20][s.q] }); full();
    },
  };
}
