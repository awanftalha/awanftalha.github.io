const km=n=>Math.round(n).toLocaleString('en-US');
/* Opening: hold to drive. The odometer rolls, the estimate drifts, and the dash corrects it. */
{const st=$('.stage'),q=k=>$(`[data-${k}]`),od=q('odo'),go=q('go');
for(let i=0;i<5;i++){if(i===2)od.insertAdjacentHTML('beforeend','<span class="c">,</span>');od.insertAdjacentHTML('beforeend',`<span class="w"><b>${[0,1,2,3,4,5,6,7,8,9,0].map(d=>`<i>${d}</i>`).join('')}</b></span>`)}
const wh=$$('.w b',od),S=48290;let s='rest',n=S,sure=S,trip=0,v=0,top=0,hold=false,pos=0,from=S,stop=()=>{};
/* Each wheel turns only while the one to its right passes from 9 to 0. */
const roll=()=>{let carry=n%1;for(let i=4;i>=0;i--){const d=Math.floor(n/10**(4-i))%10,o=d+carry;wh[i].style.transform=`translateY(${-o*100/11}%)`;carry=d===9?carry:0}};
const T={rest:()=>['48,290 km, read off the dash.','Hold the button and go for a drive.'],drive:()=>['Corolla connected. It counts by itself.',`${trip.toFixed(1)} km this trip`],stop:()=>['Corolla connected. It counts by itself.',`${trip.toFixed(1)} km this trip`],ask:()=>['Was this a drive?',`${trip.toFixed(1)} km, top speed ${Math.round(top)} km/h. That could be a walk.`],est:()=>[trip?'Saved. The ~ means estimate.':'Not counted.',trip?`${trip.toFixed(1)} km added. Nobody typed anything.`:'The trip is gone and the mileage is unchanged.'],fix:()=>['Now it’s exact again.',gap?`The dash said ${gap} km less than the estimate. That’s normal.`:'The dash and the estimate agree.']};let gap=0;
const words=()=>{const t=T[s]();q('say').textContent!==t[0]&&(q('say').textContent=t[0]);q('sub').textContent=t[1]};
const paint=()=>{st.dataset.state=s;words();od.classList.toggle('true',s==='rest'||s==='fix'||(s==='est'&&n===sure));od.setAttribute('aria-label',`Odometer: ${km(n)} kilometres`);q('status').textContent={rest:'Corolla, parked',drive:'Driving now',stop:'Driving now',ask:'Needs an answer',est:'Corolla, parked',fix:'Confirmed just now'}[s];q('yes').hidden=q('no').hidden=s!=='ask';go.hidden=s==='ask';q('dash').hidden=!(s==='est'&&n>sure);q('reset').hidden=s!=='fix'&&!(s==='est')};
const run=loop(d=>{if(calm)d=.05;v=hold?Math.min(96,v+d*(16+v*.55)):Math.max(0,v-d*110);top=Math.max(top,v);const go=v*d*.075;n+=go;trip+=go;pos=(pos+v*d*9)%160;q('road').style.transform=`translateX(${-pos}px)`;q('spd').textContent=Math.round(v);roll();words();
  if(!hold&&v===0){q('spd').textContent=0;if(top<25){s='ask'}else s='est';stop=settle();paint();return false}return true});
/* park the wheels on whole numbers */
const settle=()=>{const a=n,b=Math.ceil(n-.001);return tween(300,p=>{n=p===1?b:a+(b-a)*out(p);roll();if(p===1)od.setAttribute('aria-label',`Odometer: ${km(n)} kilometres`)})};
const down=()=>{if(hold||s==='ask')return;stop();n=Math.round(n);if(s!=='stop'){trip=0;top=0;from=n}hold=true;s='drive';go.firstElementChild.nextElementSibling.textContent='Let go to park';paint();run()},up=()=>{if(!hold)return;hold=false;s='stop';go.firstElementChild.nextElementSibling.textContent='Hold to drive'};
go.addEventListener('pointerdown',e=>{if(e.button)return;go.setPointerCapture(e.pointerId);down()});['pointerup','pointercancel','lostpointercapture'].forEach(k=>go.addEventListener(k,up));go.addEventListener('contextmenu',e=>e.preventDefault());
go.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)down()}});go.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')up()});go.addEventListener('blur',up);
const to=(b,ms)=>{const a=n;stop();stop=tween(ms,p=>{n=p===1?b:a+(b-a)*ease(p);roll();if(p===1)od.setAttribute('aria-label',`Odometer: ${km(b)} kilometres`)})};
q('yes').onclick=()=>{s='est';n=Math.round(n);paint();go.focus({preventScroll:true})};q('no').onclick=()=>{const k=n;trip=0;s='est';n=from;paint();n=k;to(from,600);go.focus({preventScroll:true})};
q('dash').onclick=()=>{n=Math.round(n);gap=Math.max(1,Math.round((n-sure)*.016));const b=n-gap;s='fix';sure=b;paint();to(b,700);go.focus({preventScroll:true})};
q('reset').onclick=()=>{sure=S;s='rest';trip=0;paint();to(S,700);go.focus({preventScroll:true})};
q('spd').textContent=0;paint();roll();
/* on arrival the last wheels roll into place */
if(!calm){n=S-14;roll();setTimeout(()=>{if(s==='rest')to(S,1400)},500)}}

/* Drift: 22 km over 34 days is the sample in the app's own odometer check. */
{const b=$$('[data-m]'),p=$('[data-dp]'),f=$('[data-df]'),n=$('[data-do]'),l=$('[data-dl]');let k=0,stop=()=>{},used=false;const Y=v=>298-v*4.1;
/* k: 0 = corrected every 34 days, 1 = never corrected */
const draw=(k,w=1)=>{const P=[[0,0]];for(let i=0;i<3;i++){const st=22*i*k;P.push([1000*(i+1)/3,st+22]);if(i<2)P.push([1000*(i+1)/3,22*(i+1)*k])}const d=P.map((a,i)=>(i?'L':'M')+a[0].toFixed(1)+' '+Y(a[1]).toFixed(1)).join('');p.setAttribute('d',d);f.setAttribute('d',d+'L1000 298L0 298Z');p.style.strokeDasharray=w<1?`${w} 1`:'none';f.style.clipPath=`inset(-20% ${(1-w)*100}% 0 0)`;n.textContent=Math.round(22+44*k)};
const say=m=>l.textContent=m==='ask'?'off at most. Each reading sets it back to zero.':'off after 102 days, and still growing.';
b.forEach(x=>x.onclick=()=>{used=true;press(b,x);const a=k,to=x.dataset.m==='no'?1:0;say(x.dataset.m);stop();stop=tween(800,t=>{k=a+(to-a)*ease(t);draw(k)})});say('ask');if(calm)draw(0);else{draw(0,0);seen($('.drift'),()=>{if(!used)stop=tween(1600,t=>draw(0,ease(t)))})}}

/* What's due: drag the car along the road. */
{const A=48312,B=55000,el=$('.due'),ln=$('[data-lane]'),car=$('[data-car]'),pins=$$('[data-pin]'),it=[{n:'Oil change',at:49500,every:5000},{n:'Tyre rotation',at:52432,every:10000}];let n=A,g=null,done='',stop=()=>{},used=false;
const span=()=>ln.clientWidth-car.offsetWidth,x=v=>(v-A)/(B-A)*span()+car.offsetWidth*.92;
const draw=()=>{const nx=[...it].sort((a,b)=>a.at-b.at)[0],r=nx.at-n;car.style.transform=`translateX(${(n-A)/(B-A)*span()}px)`;car.setAttribute('aria-valuenow',Math.round(n));
  pins.forEach((p,i)=>{const on=it[i].at<=B;p.hidden=!on;p.style.left=Math.min(x(it[i].at),ln.clientWidth-4)+'px';$('em',p).textContent=km(it[i].at)+' km'});
  const s=done?'done':r<0?'late':r<=500?'soon':'ok';el.dataset.due=s;$('[data-uk]').textContent=(n===A?'~':'')+km(n);
  const h=done?`${done} done. Next at ${km(it.find(i=>i.n===done).at)}.`:r<0?`${nx.n} is ${km(-r)} km overdue.`:r<1?`${nx.n} is due now.`:`${nx.n} in ${km(r)} km.`;$('[data-uh]').textContent=h;car.setAttribute('aria-valuetext',`${km(n)} kilometres. ${h}`);
  $('[data-uf]').textContent=done?'It goes into the history with the cost, the workshop and the receipt.':s==='ok'?'On track':s==='soon'?'Due soon':'Overdue';$('[data-log]').hidden=s==='ok'||s==='done'};
const set=v=>{n=clamp(Math.round(v),A,B);done='';draw()};
ln.addEventListener('pointerdown',e=>{if(e.button)return;used=true;stop();ln.setPointerCapture(e.pointerId);g=e.clientX-(n-A)/(B-A)*span();if(!e.target.closest('.car')){const r=ln.getBoundingClientRect();set(A+(e.clientX-r.left-car.offsetWidth/2)/span()*(B-A));g=e.clientX-(n-A)/(B-A)*span()}});
ln.addEventListener('pointermove',e=>{if(g!==null)set(A+(e.clientX-g)/span()*(B-A))});['pointerup','pointercancel'].forEach(k=>ln.addEventListener(k,()=>g=null));
car.addEventListener('keydown',e=>{const d={ArrowRight:100,ArrowUp:100,ArrowLeft:-100,ArrowDown:-100,PageUp:500,PageDown:-500}[e.key];if(e.key==='Home'||e.key==='End'||d){e.preventDefault();used=true;stop();set(e.key==='Home'?A:e.key==='End'?B:n+d)}});
$('[data-log]').onclick=()=>{const nx=[...it].sort((a,b)=>a.at-b.at)[0];nx.at=Math.round(n)+nx.every;done=nx.n;draw();car.focus({preventScroll:true})};addEventListener('resize',draw);draw();
seen(el,()=>{if(calm)return;setTimeout(()=>{if(!used)stop=tween(1500,p=>set(A+880*ease(p)))},500)},.6)}

/* Limits */
{const L=[['Car Bluetooth doesn’t share the odometer','Bluetooth only names the car. GPS measures, check-ins correct, and estimates carry a ~.'],['Android 12 blocks location from starting in the background','The car is linked through Android’s Companion Device system, which allows that start.'],['Battery savers kill background apps','Tracking health checks the permissions and walks through the settings for each phone brand.'],['A walk with earbuds looks like a drive','Trips under 25 km/h go to a review list instead of counting.'],['Location all the time is a big ask','Raw GPS points never leave the phone. Only distance and times are stored.'],['iPhones can’t watch for a car’s Bluetooth','Android only for now, with car detection kept in its own native module.']],box=$('[data-lb]'),a=$('[data-la]');
L.forEach((v,i)=>{const b=document.createElement('button');b.type='button';b.textContent=v[0];b.onclick=()=>{press(bs,b);a.textContent=v[1];if(!calm)a.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.16,1,.3,1)'})};box.append(b)});const bs=$$('button',box);press(bs,bs[0]);a.textContent=L[0][1]}

/* Screens open large, with previous and next. */
{const lb=$('.cs-lightbox'),shots=$$('.shots button');let i=0;
const show=n=>{i=(n+shots.length)%shots.length;const im=$('img',shots[i]),b=$('.cs-lightbox__stage img');b.src=im.src;b.alt=im.alt;$('.cs-lightbox__caption').textContent=$('figcaption b',shots[i].parentNode).textContent;$('.cs-lightbox__count').textContent=`${i+1} of ${shots.length}`};
shots.forEach((b,n)=>b.onclick=()=>{show(n);lb.showModal();window.__lenis?.stop()});
lb.addEventListener('close',()=>window.__lenis?.start());
lb.addEventListener('click',e=>{const a=e.target.dataset.lb;if(a==='close')lb.close();if(a==='prev')show(i-1);if(a==='next')show(i+1)});
lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)})}
