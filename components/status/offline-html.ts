import am from '@/context/translations/am';
import ar from '@/context/translations/ar';
import en from '@/context/translations/en';
import om from '@/context/translations/om';
import { PHONE_DISPLAY, telHref, whatsappUrl } from '@/lib/site';
import { CRASH_TEXTS, OFFLINE_TEXTS, SCENE_TEXTS } from './texts';
import { BROKE_TEXTS } from './texts-small';

/**
 * The offline page as one complete file: words in four languages, drawing, logo, packing list, styles and script inside.
 * So exactly one small file is stored on the device, and it works when nothing else does.
 */

// The same list and the same place in the browser as components/pilgrimage/PackingList.tsx: a tick made here is there too.
const PACKING = ['ihram', 'soap', 'passport', 'visa', 'vaccine', 'sandals', 'mat', 'medicine'] as const;
const PACKING_KEY = 'darulsafar-packing';

const words = Object.fromEntries(
  Object.entries({ en, am, om, ar }).map(([lang, t]) => {
    const key = lang as keyof typeof OFFLINE_TEXTS;
    const { offline, offlineText } = CRASH_TEXTS[key];
    return [key, { ...OFFLINE_TEXTS[key], ...SCENE_TEXTS[key], offline, offlineText, again: BROKE_TEXTS[key].again, count: t.umrah.packing.count, done: t.umrah.packing.done, ...Object.fromEntries(PACKING.map((one) => [one, t.umrah.packing[one]])) }];
  }),
);

/**
 * The sizes are those of app/globals.css (Section, Text, Lead, Small), written out: this page has no other file.
 * #sea is the bright morning of the home page, made small and drawn with CSS only: a light blue sky with the sun high in it, three soft clouds that drift (.c),
 * a calm turquoise sea with a little sparkle under the logo (#sea:before), and a white edge where it meets the page (#sea:after, on wide screens). No green, no night colour, no gold.
 */
const CSS = `
:root{--t:#00788a;--ink:#043440;--ink2:#2f5a64;--line:#c4e4e9}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100dvh;display:flex;flex-direction:column;background:#fff;color:var(--ink);font:400 clamp(1rem,.977rem + .095vw,1.0625rem)/1.6 'DS Text','DS Text Ar',system-ui,sans-serif}
h1{margin:0;font-size:clamp(1.625rem,1.393rem + .952vw,2.25rem);font-weight:700;line-height:1.2;letter-spacing:-.022em;text-wrap:balance}
html[lang=am] h1{line-height:1.3;letter-spacing:0}html[lang=ar] h1{line-height:1.35;letter-spacing:0}
p{margin:.5rem 0 0;color:var(--ink2)}
#sea{position:relative;flex:0 0 auto;height:clamp(15rem,40vh,24rem);overflow:hidden;display:grid;place-items:center;background:radial-gradient(70% 46% at 50% -10%,rgb(255 255 255/.9),rgb(255 255 255/0) 72%),linear-gradient(#86c0e2,#bfe2f1 42%,#e3f4f8 69.6%,#84d2dc 70%,#aee5ea 80%,#e4f7f8 92%,#fff 99%);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#sea:before{content:'';position:absolute;inset:71% 0 6%;background:repeating-linear-gradient(rgb(255 255 255/.8) 0 2px,transparent 2px 10px);-webkit-mask-image:radial-gradient(8rem 78% at 50% 0,#000,transparent);mask-image:radial-gradient(8rem 78% at 50% 0,#000,transparent);animation:sway 5s ease-in-out infinite alternate}
.c{position:absolute;height:1.5rem;border-radius:50%;background:radial-gradient(closest-side,#fff,rgb(255 255 255/.55) 55%,rgb(255 255 255/0));filter:blur(3px);animation:drift 46s ease-in-out -17s infinite alternate}
.c1{top:9%;left:4%;width:52%}.c2{top:25%;left:44%;width:62%;height:1.15rem;opacity:.85;animation-duration:64s;animation-delay:-40s;animation-direction:alternate-reverse}.c3{top:43%;left:10%;width:38%;height:1rem;opacity:.7;animation-duration:58s;animation-delay:-9s}
#sea svg.logo{position:relative;width:min(56vw,15rem);height:auto;margin-bottom:1rem}
#sea i{position:absolute;width:9rem;height:2.6rem;margin:-1.3rem -4.5rem;border:2px solid #fff;border-radius:50%;animation:ring 2.4s ease-out both;pointer-events:none}
#sea i:nth-of-type(2n){border-color:#5fbfcc}
#tap{position:absolute;bottom:.6rem;border:1px solid var(--line);border-radius:99px;min-height:44px;padding:0 1rem;background:rgb(255 255 255/.92);color:var(--ink);font:inherit;font-weight:600;font-size:.875rem;cursor:pointer}
main{width:100%;max-width:36rem;margin:0 auto;padding:2rem 1.25rem 3rem}
.row{display:grid;gap:.75rem;margin-top:1.25rem}
.b{display:flex;align-items:center;justify-content:center;gap:.6rem;min-height:52px;padding:.7rem 1.4rem;border-radius:26px;border:1.5px solid var(--line);background:#fff;color:var(--ink);font:inherit;font-weight:600;text-align:center;text-decoration:none;cursor:pointer}
.b.go{background:var(--t);border-color:var(--t);color:#fff}
bdi{white-space:nowrap}.b svg{width:22px;height:22px;flex:none;color:var(--t)}.b.go svg{color:inherit}
:focus-visible{outline:3px solid var(--t);outline-offset:3px}
#say{font-weight:600;color:#006575}#say:empty{margin:0}
h2{margin:2rem 0 0;padding-top:1.5rem;border-top:1px solid var(--line);font-size:1.125rem;line-height:1.45}
ul{list-style:none;margin:.5rem 0 0;padding:0}
label{display:flex;align-items:center;gap:.8rem;min-height:48px;cursor:pointer}
input{width:24px;height:24px;margin:0;flex:none;accent-color:var(--t)}
input:checked+span{color:var(--ink2);text-decoration:line-through}
@keyframes ring{from{transform:scale(.1);opacity:.95}to{transform:scale(1.5);opacity:0}}
@keyframes sway{from{transform:translateX(-5px)}to{transform:translateX(5px) scaleX(1.06)}}
@keyframes drift{from{transform:translateX(-11%)}to{transform:translateX(11%)}}
@media(min-width:900px){body{flex-direction:row}#sea{flex:1 1 50%;align-self:flex-start;height:100vh;position:sticky;top:0}#sea:before{background-size:100% 13px;opacity:.8}#sea:after{content:'';position:absolute;inset:0;inset-inline-start:auto;width:34%;background:linear-gradient(to right,rgb(255 255 255/0),#fff);pointer-events:none}html[dir=rtl] #sea:after{transform:scaleX(-1)}#sea svg.logo{width:min(26vw,24rem)}.c{height:2.4rem;filter:blur(5px)}main{flex:1 1 50%;max-width:none;margin:auto 0;padding:3rem clamp(2rem,5vw,6rem)}main>*{max-width:34rem}.row{max-width:24rem}}
@media(prefers-reduced-motion:reduce){#sea:before,.c{animation:none}#tap,#sea i{display:none}}
`;

// Runs in the browser. Plain old-style script on purpose: there is no build step for it.
const SCRIPT = `
(function(){
  var lang='en',d=document,$=function(i){return d.getElementById(i)},say=$('say');
  function get(s,k){try{return s().getItem(k)}catch(e){return null}}
  function set(s,k,v){try{s().setItem(k,v)}catch(e){}}
  function here(){return localStorage}function visit(){return sessionStorage}
  var kept=get(here,'darulsafar-lang');if(kept&&Object.prototype.hasOwnProperty.call(W,kept))lang=kept;
  var t=W[lang];d.documentElement.lang=lang;d.documentElement.dir=lang==='ar'?'rtl':'ltr';d.title=t.offline;
  d.querySelectorAll('[data-t]').forEach(function(e){e.textContent=t[e.getAttribute('data-t')]});

  var boxes=[].slice.call(d.querySelectorAll('input')),ticks=[];
  try{ticks=JSON.parse(get(here,PACK)||'[]')}catch(e){}if(!Array.isArray(ticks))ticks=[];
  function count(){var n=boxes.filter(function(b){return b.checked}).length;$('count').textContent=n===boxes.length?t.done:t.count.replace('{count}',n)}
  boxes.forEach(function(b){b.checked=ticks.indexOf(b.value)>-1;b.onchange=function(){set(here,PACK,JSON.stringify(boxes.filter(function(x){return x.checked}).map(function(x){return x.value})));count()}});count();

  var sea=$('sea');
  function ring(x,y){for(var n=0;n<3;n++){var i=d.createElement('i');i.style.left=x+'px';i.style.top=y+'px';i.style.animationDelay=n*260+'ms';i.onanimationend=function(){this.remove()};sea.appendChild(i)}}
  sea.addEventListener('pointerdown',function(e){var r=sea.getBoundingClientRect(),y=e.clientY-r.top;if(e.target.id!=='tap'&&y>r.height*.66)ring(e.clientX-r.left,y)});
  $('tap').onclick=function(){var r=sea.getBoundingClientRect();ring(r.width*(.25+Math.random()*.5),r.height*.8)};

  // Back to the page by itself. This page stands at the address of the page that could not be fetched, so a reload opens that page.
  var busy=false,wait=3000,timer,list=location.pathname.replace(/\\/+$/,'')==='/offline',show=list&&/[?&]show/.test(location.search);
  function mayGo(){var now=Date.now(),last=[];try{last=JSON.parse(get(visit,'ds-back')||'[]').filter(function(x){return now-x<60000})}catch(e){}if(last.length>2)return false;last.push(now);set(visit,'ds-back',JSON.stringify(last));return true}
  function look(pressed){
    if(busy||(show&&!pressed))return;busy=true;clearTimeout(timer);
    var stop='AbortController' in window?new AbortController():null,late=setTimeout(function(){if(stop)stop.abort()},10000);
    fetch(location.pathname+location.search,{method:'HEAD',cache:'no-store',signal:stop?stop.signal:undefined}).then(function(){
      clearTimeout(late);busy=false;
      if(!pressed&&!mayGo()){plan();return}
      say.textContent=t.back;if(list)location.replace('/');else location.reload();
    },function(){clearTimeout(late);busy=false;if(pressed)say.textContent=t.still;plan()});
  }
  function plan(){clearTimeout(timer);timer=setTimeout(function(){if(d.visibilityState==='visible')look(false);else plan()},wait);wait=Math.min(wait*1.5,20000)}
  $('again').onclick=function(){say.textContent='';look(true)};
  addEventListener('online',function(){wait=3000;look(false)});
  d.addEventListener('visibilitychange',function(){if(d.visibilityState==='visible'){wait=3000;look(false)}});
  plan();
})();
`;

// Text inside a script tag: "<" is written so that no word can end the script.
const js = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

const PHONE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/></svg>';
const WHATSAPP_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.9a8.1 8.1 0 1 1-4.3 15l-.4-.2-2.6.7.7-2.5-.3-.4A8.1 8.1 0 0 1 12 3.9Zm-3.5 4c-.2 0-.5 0-.7.3-.3.3-1 .9-1 2.3 0 1.3 1 2.6 1.1 2.8.1.2 1.9 3 4.7 4.1 2.3.9 2.8.7 3.3.7.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.1-.3-.2-.6-.3l-1.9-.9c-.3-.1-.4-.1-.6.1l-.9 1.100c-.1.2-.3.2-.6.1-.3-.1-1.2-.4-2.2-1.4-.8-.7-1.4-1.6-1.5-1.9-.2-.3 0-.4.1-.6l.4-.5.3-.5v-.5l-.9-2c-.2-.5-.4-.4-.6-.4Z"/></svg>';

/**
 * `logo` is the text of public/scene/logo-day.svg, the logo of the home page: deep ocean wings, teal land, the white plane with dark feathers. Its globe is see-through there, because the live scene draws it; here a white disc is put behind it.
 * Without internet the fonts of the website are usually not there: the phone's own letters (system-ui) stand in.
 * A font inside this file would be stopped by the security rules in next.config.ts (font-src 'self').
 */
export function offlineHtml(logo: string): string {
  const t = words.en as Record<string, string>;
  const line = (key: string) => `data-t="${key}">${t[key]}`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><meta name="theme-color" content="#86c0e2"><title>${t.offline}</title>
<style>@font-face{font-family:'DS Text';src:url(/fonts/ds-text-latin.woff2);font-weight:400 700;font-display:optional}${CSS.replace(/\n/g, '')}</style></head>
<body><div id="sea"><span class="c c1"></span><span class="c c2"></span><span class="c c3"></span>${logo.replace(/<svg([^>]*)>/, '<svg class="logo" role="img" aria-label="Darul Safar"$1><circle cx="356.4" cy="222" r="109" fill="#fff"/>')}<button id="tap" type="button" ${line('tap')}</button></div>
<main><h1 ${line('offline')}</h1><p ${line('offlineText')}</p>
<div class="row"><button class="b go" id="again" type="button" ${line('again')}</button><a class="b" href="${telHref}">${PHONE_ICON}<span ${line('call')}</span> <bdi dir="ltr">${PHONE_DISPLAY}</bdi></a><a class="b" href="${whatsappUrl('Salam Darul Safar.')}">${WHATSAPP_ICON}<span ${line('whatsapp')}</span></a></div><p id="say" role="status"></p><p ${line('noNet')}</p>
<h2 ${line('pack')}</h2><p id="count"></p><ul>${PACKING.map((one) => `<li><label><input type="checkbox" value="${one}"><span ${line(one)}</span></label></li>`).join('')}</ul></main>
<script>var W=${js(words)},PACK=${js(PACKING_KEY)};${SCRIPT}</script></body></html>`;
}
