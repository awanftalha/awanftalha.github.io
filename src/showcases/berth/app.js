/* The late truck flow: three people, one tap each, then the door fills by itself. */
{const px=i=>[Math.floor(i/4)*11,33-(i%4)*11],path=(a,b,f)=>{let d='';for(let i=a;i<b;i++)d+=f(...px(i));return d};
const sq=(x,y)=>`M${x+2} ${y}h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z`,ring=(x,y)=>`M${x+1.9} ${y+.6}h4.2a1.3 1.3 0 0 1 1.3 1.3v4.2a1.3 1.3 0 0 1-1.3 1.3h-4.2a1.3 1.3 0 0 1-1.3-1.3v-4.2a1.3 1.3 0 0 1 1.3-1.3z`,x8=(x,y)=>`M${x+2} ${y+2}l4 4M${x+6} ${y+2}l-4 4`;
const RING=path(0,16,ring),CROSS=path(0,52,x8);
/* A pallet meter: 13 by 4 pixels, filled from the bottom of the first column. */
function meter(s,p=0){if(s==='exp'||s==='at')return`<path d="${path(16,52,sq)}" fill="#e4e4e1"/><path d="${RING}" fill="none" stroke="${s==='at'?'#565652':'#8c8c87'}" stroke-width="${s==='at'?1.5:1}"/>`;
if(s==='closed')return`<path d="${path(0,52,sq)}" fill="#e4e4e1"/><path d="${CROSS}" stroke="#565652" stroke-width="1.1"/>`;const n=Math.round(p*52);return`<path d="${path(n,52,sq)}" fill="#e4e4e1"/><path d="${path(0,n,sq)}" fill="${s==='late'?'#f2b01e':s==='over'?'#d92d20':'#8c8c87'}"/>`}
const mm=m=>`${Math.floor(m/60)}:${String(Math.floor(m%60)).padStart(2,'0')}`,num=s=>s.replace(/\d\d:\d\d|\b07\b/g,'<span class="m">$&</span>');
const fill=(el,n,[s,name,line,p,tag],pick)=>{el.className=`dt ${s}${pick?' pick':''}`;el.innerHTML=`<div class="t">${n}<em>${tag||''}</em></div><svg viewBox="0 0 140 41" aria-hidden="true">${meter(s,p)}</svg><b>${num(name)}</b><small>${line}</small>`};
const w=(n,a,b)=>['work',n,`${mm(a)} of ${mm(b)}`,a/b],free=l=>['free','Free',l],exp=(n,l)=>['exp',n,l,0,'Expected'],door=(n,l)=>['at',n,l,0,'At door'];
/* The board as it is in Figma at 14:32 */
const D=[w('Northline',38,75),w('Crestway',52,60),free('Next 15:00'),w('Halden',12,45),['done','Orbis','Leaving',1,'Complete'],w('Pacton',31,45),free('Next 16:00'),door('Merrow','Arrived 14:30'),w('Tallis',44,75),w('Northline',20,90),['over','Kestrel','Next 14:45',1,'22 min over'],w('Brightlane',65,75),['closed','Closed','Back 16:30'],exp('Orbis','Called 14:27'),w('Halden',26,60),free('Next 14:50'),w('Crestway',9,45),w('Merrow',48,75),['late','Pacton','Next 15:15',1,'6 min over'],free('Next 15:45'),w('Tallis',35,45),door('Brightlane','Arrived 14:25'),w('Kestrel',58,75),free('Next 16:15')];
const box=$('[data-doors]'),act=$('[data-act]'),clock=$('[data-hh]'),who=$('[data-who]'),sub=$('[data-sub]'),count=$('[data-count]'),again=$('[data-reset]');
box.innerHTML='<div class="dt"></div>'.repeat(24);const T=[...box.children];D.forEach((d,i)=>fill(T[i],String(i+1).padStart(2,'0'),d));const seven=(d,pick)=>fill(T[6],'07',d,pick);const pop=()=>{T[6].classList.add('pop');T[6].addEventListener('animationend',()=>T[6].classList.remove('pop'),{once:true})};
const head=(tag,cls='',right='')=>`<div class="r">Fernhill<span class="tg ${cls}">${tag}</span>${right&&`<span class="m">${right}</span>`}</div>`;
const plate='<span class="pl"><i>TRL</i><span>48213</span></span>';
/* clock, who acts, what just happened, the card, the button, door 07, the board's line */
const S=[
{t:866,who:'Gate clerk',sub:'Fernhill turns up three hours late. Nothing is typed twice, and the driver hears a kind answer.',h:`${head('No-show')}<div class="ids">${plate}<span>${num('Slot 11:30, now 2 h 56 min late')}</span></div><p class="say2"><small>Tell the driver</small>${num('“Your slot closed at 13:30, but we can still fit you in today. We’ll text you a door.”')}</p>`,b:'Reopen and check in',d:free('Next 16:00'),c:'5 doors are free'},
{t:872,who:'Supervisor',sub:'Six minutes later it has a door. Berth suggests 07. The supervisor clicks once.',h:`${head('Late','','6 min')}<div class="ids">${plate}<span>${num('Slot 11:30')}</span></div><p class="say2">${num('Was a no-show, reopened at the gate. Door 07 is free and fits.')}</p>`,b:num('Send to door 07'),d:['free','Free until 16:00','Fits Fernhill'],p:1,c:'5 doors are free'},
{t:876,who:'Dock crew',sub:num('The driver got a text: “Go to door 07. Turn left after the gate and follow the blue line.”'),h:`${head('At door')}<div class="ids">${plate}</div><dl><div><dt>Door</dt><dd>07</dd></div><div><dt>Arrived</dt><dd>14:36</dd></div><div><dt>Next truck</dt><dd>16:00</dd></div></dl>`,b:'Start unloading',d:door('Fernhill','Arrived 14:36'),c:'4 doors are free'},
{t:954,who:'Everyone',sub:'Unloaded and gone. And it’s all on record: who waited, how long, and why.',h:`${head('Finished','ok')}<dl><div><dt>Arrived late by</dt><dd>2 h 56 min</dd></div><div><dt>Waited in the yard</dt><dd>10 min</dd></div><div><dt>At the door</dt><dd>1 h 18 min</dd></div><div><dt>On site in total</dt><dd>1 h 28 min</dd></div></dl>`,b:'Run the late truck again',d:['done','Fernhill','Left 15:54',1,'Complete'],p:1,c:'4 doors are free'}];
let n=0,now=866,stop=()=>{};
const tick=m=>{now=m;clock.textContent=at(m)};
function run(to,ms,f,done){stop();const a=now;stop=tween(ms,p=>{const e=f?p:ease(p);tick(a+(to-a)*e);f&&f(now)},done)}
function show(focus){const s=S[n];$('.be .stage').dataset.n=n;who.textContent=s.who;sub.innerHTML=s.sub;act.innerHTML=s.h+`<button type="button" class="bbtn"><span>${s.b}</span></button>`;const b=$('button',act);b.onclick=next;if(focus)b.focus({preventScroll:true});count.textContent=s.c;seven(s.d,s.p);if(focus)pop();again.hidden=n===0||n===3}
function unload(){who.textContent='Everyone';sub.textContent='Everyone can see it. One door, one truck, the whole visit.';again.hidden=false;act.innerHTML=`${head('Unloading')}<div class="ids">${plate}</div><dl><div><dt>Unloading</dt><dd data-u></dd></div><div><dt>Should finish</dt><dd>15:53</dd></div><div><dt>Next truck</dt><dd>16:00</dd></div></dl>`;const u=$('[data-u]',act);tick(878);
run(946,3800,m=>{const x=clamp(m-878,0,68);u.textContent=`${mm(x)} of 1:15`;seven(['work','Fernhill',`${mm(x)} of 1:15`,x/68],1)},()=>{n=3;run(954,400);show(1)})}
function next(){if(n===3)return reset();if(n===2)return unload();n++;run(S[n].t,700);show(1)}
function reset(){n=0;run(866,500);show(1)}
again.onclick=reset;tick(866);show();

/* One tile, nine states */
const one=$('[data-one]'),list=$('[data-states]');one.innerHTML='<div class="dt"></div>';
const N=[['Free',free('Next 15:00')],['Suggested',['free','Free until 16:00','Fits Fernhill'],1],['Expected',exp('Fernhill','Called 14:32')],['At door',door('Fernhill','Arrived 14:36')],['Working',w('Fernhill',38,75)],['Running over',['late','Fernhill','Next truck 16:00',1,'6 min over']],['Over time',['over','Fernhill','Next truck 16:00',1,'22 min over']],['Complete',['done','Fernhill','Leaving',1,'Complete']],['Closed',['closed','Closed','Back 16:30']]];
list.innerHTML=N.map(s=>`<button type="button" aria-pressed="false">${s[0]}</button>`).join('');const L=$$('button',list);let halt=()=>{};
function pick(i){halt();const s=N[i];press(L,L[i]);const e=one.firstChild,d=s[1];const p=d[3]||0;if(p)halt=tween(700,q=>fill(e,'07',[...d.slice(0,3),p*out(q),d[4]],s[2]));else fill(e,'07',d,s[2])}
L.forEach((b,i)=>b.onclick=()=>pick(i));pick(4)}
