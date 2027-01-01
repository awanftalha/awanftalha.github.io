const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, NS='http://www.w3.org/2000/svg';

/* The sample idea, word for word from the Figma transcript. l quiet, x loud, _ pause.
   Times agree with the times printed on the screens; the rest are placeholders. */
const W=[['Okay',.2,'l'],['so,',.6,'l'],['um',1.1,'l um'],['_',1.6],['what',3],['if',3.3],['there',3.5],['was',3.8],['a',4],['map,',4.2,'x'],['but',4.9],['only',5.2,'x'],['of',5.7],['benches.',5.9,'x'],['_',6.7],['Like,',7.9,'l'],['good',8.3,'x'],['ones.',8.7],['Shade.',9.3],['A',10],['view.',10.2],['Nobody',10.8],['playing',11.3],['music.',12],['_',12.5],["You're",13.1],['walking,',13.6],['your',14.6],['back',15],['hurts,',16,'x'],['you',17],['open',17.4],['it,',17.8],['it',18.2],['says',18.5],['two',19,'x'],['minutes,',19.4,'x'],['left.',20.2,'x'],['People',21],['rate',21.6],['the',22],['sit.',22.3,'x'],['Not',23.2,'l'],['the',23.6,'l'],['place.',23.9,'l'],['The',25],['sit.',25.5,'x']]
  .map(([t,s,c=''])=>({t,s,c}));
const END=28, TURN=30, SPEED=2.6, STEP=.18;
const wordAt=t=>{let i=-1;while(i+1<W.length&&W[i+1].s<=t+.001)i++;return i};
const render=el=>W.map((w,i)=>{const s=document.createElement('span');
  if(w.t==='_')s.className='gap';else{s.className='w '+w.c;s.textContent=w.t}
  el.append(s,' ');return s});

/* One bar every STEP seconds, as tall as the word is loud. */
const AMP=[];for(let i=0,t=0;t<END;i++,t=i*STEP){const w=W[wordAt(t)],n=Math.abs(Math.sin(i*12.9898)*43758.5453)%1;
  const tail=w&&w===W.at(-1)&&t>26.4;
  AMP.push(!w||w.t==='_'||tail?0:(w.c.includes('x')?.5+n*.5:w.c.includes('l')?.1+n*.18:.24+n*.26))}

/* ---------- The dial ---------- */
const stage=$('.stage'),dial=$('.dial'),hub=$('[data-hub]'),hint=$('[data-hint]'),tx=$('[data-tx]'),say=$('[data-say]');
const words=render(tx), line=(p,a)=>{const l=document.createElementNS(NS,'line');for(const k in a)l.setAttribute(k,a[k]);p.append(l);return l};
const gBars=$('[data-bars]'),gDots=$('[data-dots]'),gKn=$('[data-knurl]'),gTr=$('[data-trail]');
const bars=AMP.map((a,i)=>line(gBars,{x1:0,x2:0,y1:-191,y2:-191-(a?8+a*34:.5),'stroke-width':3.4,class:'bar',transform:`rotate(${i*STEP*12})`}));
const dots=Array.from({length:60},(_,i)=>{const c=document.createElementNS(NS,'circle');c.setAttribute('cy',-199);c.setAttribute('r',1.8);c.setAttribute('class','dot');c.setAttribute('transform',`rotate(${i*6})`);gDots.append(c);return c});
for(let i=0;i<150;i++)line(gKn,{x1:0,x2:0,y1:-178,y2:-173.5,transform:`rotate(${i*2.4})`});
const trail=[.14,.26,.42,1].map(o=>{const c=document.createElementNS(NS,'circle');c.setAttribute('cy',-144);c.setAttribute('r',20);c.setAttribute('fill','#ffd21f');c.setAttribute('opacity',o);gTr.append(c);return{c,a:0}});

let state='ready',t=0,rec=0,grip=0,free=false,raf=0,last=0,turning=false;
const clock=s=>'0:'+String(Math.floor(s+.001)).padStart(2,'0');
const COPY={ready:['Ready','Record'],recording:['Recording','Pause'],paused:['Paused','Record'],kept:['Kept','Listen'],listening:['Listening','Pause']};
function paint(){
  stage.dataset.state=state;
  $('[data-status]').textContent=COPY[state][0];
  $('[data-toggle]').textContent=COPY[state][1];
  $('[data-reset]').hidden=state==='ready';
  say.hidden=state!=='ready';tx.hidden=state==='ready';
  hub.classList.toggle('is-word',state==='ready');hub.textContent=state==='ready'?'Hold':clock(t);
  const back=Math.round(rec-t);
  hint.textContent=state==='ready'?'Hold to talk. Tap to go hands-free.':state==='recording'?(free?'Tap to pause.':'Let go to keep it.'):state==='listening'?'Tap to pause.':state==='kept'?'Turn to move through it. Tap to listen.':back>0?`Hold to say the last ${back===1?'second':back+' seconds'} again.`:'Hold to keep going. Turn back to redo.';
  const now=wordAt(t),max=wordAt(rec-.001),play=state==='listening'||state==='kept';
  words.forEach((e,i)=>{e.hidden=i>max;e.classList.toggle('after',i>now||(state==='paused'&&rec>t&&W[i].s>=t));e.classList.toggle('now',play&&i===now&&W[i].t!=='_'&&t<END-.5)});
  const rot=-t*12;gBars.setAttribute('transform',`rotate(${rot})`);gKn.setAttribute('transform',`rotate(${rot})`);
  bars.forEach((b,i)=>{const s=i*STEP;b.style.display=s<rec?'':'none';b.classList.toggle('after',s>t)});
  /* Dots fill only the part of the ring with no recording on it. */
  dots.forEach((d,i)=>{const ahead=i*6/12,behind=TURN-ahead;d.style.display=(ahead<rec-t+.4&&rec>0)||(behind<t+.4)?'none':''});
  trail.forEach(o=>o.c.setAttribute('transform',`rotate(${o.a})`));
  dial.setAttribute('aria-valuemax',Math.round(rec));dial.setAttribute('aria-valuenow',Math.round(t));
  dial.setAttribute('aria-valuetext',COPY[state][0]+(state==='ready'?'':', '+clock(t)+(now>=0&&W[now].t!=='_'?', '+W[now].t:'')));
}
function tick(ts){
  const dt=Math.min(.05,(ts-last)/1000);last=ts;let busy=false;
  if(state==='recording'){t=Math.min(END,t+dt*SPEED);rec=t;busy=true;if(t>=END){state='kept';free=false}}
  if(state==='listening'){t=Math.min(END,t+dt*SPEED*.7);busy=true;if(t>=END)state='kept'}
  if(!turning&&grip){grip*=calm?0:Math.exp(-dt*9);if(Math.abs(grip)<.2)grip=0}
  trail.forEach((o,i)=>{const k=i===3||calm?1:1-Math.exp(-dt*(5+i*5));o.a+=(grip-o.a)*k;if(Math.abs(grip-o.a)>.2)busy=true;else o.a=grip});
  paint();raf=busy||turning||grip?requestAnimationFrame(tick):0;
}
const go=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
const record=()=>{if(t>=END)return;rec=t;state='recording';go()};
const pause=()=>{free=false;state=rec>=END?'kept':rec?'paused':'ready';go()};
function toggle(){
  if(state==='recording'||state==='listening')return pause();
  if(state==='kept'){if(t>=END-.5)t=0;state='listening';return go()}
  free=true;record();
}
const seek=v=>{if(!rec)return;if(state==='recording'||state==='listening')pause();t=Math.max(0,Math.min(rec,v));go()};

/* Press and wait: record. Press and turn: scrub. Quick tap: hands-free. */
let hold=0,prev=0,moved=0,held=false;
const ang=e=>{const r=dial.getBoundingClientRect();return Math.atan2(e.clientX-r.x-r.width/2,-(e.clientY-r.y-r.height/2))*180/Math.PI};
dial.addEventListener('pointerdown',e=>{if(e.button)return;dial.setPointerCapture(e.pointerId);prev=ang(e);moved=0;held=false;
  if(state==='recording'||state==='listening')return;
  hold=setTimeout(()=>{if(rec>=END)return;held=true;free=false;record()},220)});
dial.addEventListener('pointermove',e=>{if(!dial.hasPointerCapture(e.pointerId)||held||state==='recording')return;
  let d=ang(e)-prev;if(d>180)d-=360;if(d<-180)d+=360;moved+=d;
  if(!turning&&Math.abs(moved)<5){prev=ang(e);return}
  clearTimeout(hold);if(!rec)return;
  if(!turning){turning=true;if(state==='listening')pause()}
  prev=ang(e);const b=t;t=Math.max(0,Math.min(rec,t-d/12));grip+=(b-t)*12;go()});
const up=e=>{clearTimeout(hold);if(turning){turning=false;go();return}
  if(held){held=false;if(state==='recording')pause();return}
  if(e.type==='pointerup'&&Math.abs(moved)<5)toggle()};
dial.addEventListener('pointerup',up);dial.addEventListener('pointercancel',up);
dial.addEventListener('contextmenu',e=>e.preventDefault());
dial.addEventListener('keydown',e=>{const k=e.key;
  if(k===' '||k==='Enter'){e.preventDefault();if(!e.repeat)toggle();return}
  if(!rec)return;let i=wordAt(t);const fwd=k==='ArrowRight'||k==='ArrowUp',bk=k==='ArrowLeft'||k==='ArrowDown';
  if(k==='Home')seek(0);else if(k==='End')seek(rec);
  else if(fwd||bk){do i+=fwd?1:-1;while(W[i]&&W[i].t==='_');seek(W[i]?W[i].s:fwd?rec:0)}else return;
  e.preventDefault()});
$('[data-toggle]').onclick=toggle;
$('[data-reset]').onclick=()=>{state='ready';t=rec=grip=0;free=false;go();$('[data-toggle]').focus()};
paint();

/* ---------- Transcript specimen ---------- */
const spec=$('.spec');render($('[data-spec]'));
$$('[data-key]').forEach(b=>b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';$$('[data-key]').forEach(x=>x.setAttribute('aria-pressed',x===b&&on));on?spec.dataset.show=b.dataset.key:delete spec.dataset.show});

/* ---------- Recording to page ---------- */
const ai=$('.ai'),svg=$('.wave'),said=render($('[data-said]')),why=$('[data-why]');
let src=[[13,17]],curl=0,wl=[];
function build(){svg.textContent='';const n=svg.clientWidth<600?2:1;wl=AMP.flatMap((a,i)=>i%n?[]:[{a,s:i*STEP,e:line(svg,{'stroke-width':n>1?2.2:3.2})}]);wave()}
function wave(){const L=svg.clientWidth,H=svg.clientHeight,y0=H-6,k=curl*2*Math.PI*(END/TURN)/L;
  wl.forEach(({a,s,e})=>{const d=(s/END-.5)*(L-6),p=k*d,x=L/2+(k>1e-6?Math.sin(p)/k:d),y=y0+(k>1e-6?(1-Math.cos(p))/k:0),h=a?6+a*(H-16):.5;
    e.setAttribute('x1',x);e.setAttribute('y1',y);e.setAttribute('x2',x+Math.sin(p)*h);e.setAttribute('y2',y-Math.cos(p)*h);
    e.setAttribute('class',curl>.01||src.some(([a,b])=>s>=a&&s<b)?'':'off')})}
function source(b){$$('[data-src]').forEach(x=>x.setAttribute('aria-pressed',x===b));
  src=b.dataset.src?b.dataset.src.split(',').map(r=>r.split('-').map(Number)):[];
  said.forEach((e,i)=>{const on=W[i].t!=='_'&&src.some(([a,c])=>W[i].s>=a&&W[i].s<c);e.classList.toggle('on',on);e.classList.toggle('off',!on)});
  why.textContent=src.length?'':'No words light up, because this was never said. There is no moment to link to.';wave()}
$$('[data-src]').forEach(b=>b.onclick=()=>source(b));
build();source($('[data-src]'));let lw=svg.clientWidth;
new ResizeObserver(()=>{if(svg.clientWidth!==lw){lw=svg.clientWidth;build()}}).observe(svg);
if(!calm&&'IntersectionObserver'in window){curl=1;ai.classList.add('winding');wave();
  new IntersectionObserver((en,o)=>{if(!en[0].isIntersecting)return;o.disconnect();const s=performance.now()+350;
    (function f(n){const p=Math.max(0,Math.min(1,(n-s)/1500));curl=1-(p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2);if(p>.82)ai.classList.remove('winding');if(p>=1)curl=0;wave();if(p<1)requestAnimationFrame(f)})(performance.now())},{threshold:.35}).observe(ai)}


/* Screens open large, with previous and next. */
{const lb=$('.cs-lightbox'),shots=$$('.shots button');let i=0;
const show=n=>{i=(n+shots.length)%shots.length;const im=$('img',shots[i]),b=$('.cs-lightbox__stage img');b.src=im.src;b.alt=im.alt;$('.cs-lightbox__caption').textContent=$('figcaption b',shots[i].parentNode).textContent;$('.cs-lightbox__count').textContent=`${i+1} of ${shots.length}`};
shots.forEach((b,n)=>b.onclick=()=>{show(n);lb.showModal();window.__lenis?.stop()});
lb.addEventListener('close',()=>window.__lenis?.start());
lb.addEventListener('click',e=>{const a=e.target.dataset.lb;if(a==='close')lb.close();if(a==='prev')show(i-1);if(a==='next')show(i+1)});
lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)})}
