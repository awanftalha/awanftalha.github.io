const ROOT=document.getElementById('showcase');/* the site's own menu and the case study share attribute names */
const $=(s,r=ROOT)=>r.querySelector(s), $$=(s,r=ROOT)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2, out=p=>1-Math.pow(1-p,4);
const hm=m=>`${Math.floor(m/60)}h ${String(Math.round(m%60)).padStart(2,'0')}m`, at=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(Math.floor(m%60)).padStart(2,'0')}`;
/* Run f(progress) over ms. Jumps to the end when motion is reduced. */
function tween(ms,f,done){if(calm){f(1);done&&done();return()=>{}}let off=false;const s=performance.now();(function t(n){if(off)return;const p=clamp((n-s)/ms,0,1);f(p);p<1?requestAnimationFrame(t):done&&done()})(s);return()=>{off=true}}
/* A frame loop that only runs while fn returns true. */
function loop(fn){let id=0,l=0;const f=n=>{const d=Math.min(.05,(n-l)/1000);l=n;id=0;if(fn(d)&&!id)id=requestAnimationFrame(f)};return()=>{if(!id){l=performance.now();id=requestAnimationFrame(f)}}}
/* Call f once, when el scrolls into view. */
function seen(el,f,t=.35){if(calm||!('IntersectionObserver'in window))return f();new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();f()}},{threshold:t}).observe(el)}
const press=(list,b)=>list.forEach(x=>x.setAttribute('aria-pressed',x===b));
