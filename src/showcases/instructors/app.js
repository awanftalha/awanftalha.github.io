const EX=[['1.1','Warning recognition','Pass, partial or repeat?'],['1.2','Hydraulic failure in the cruise','Heading ±10°, altitude ±100 ft, airspeed ±10 kt'],['1.3','Failure on approach','Pass, partial or repeat?'],['2.1','Engine failure in the hover','Pass, partial or repeat?'],['2.2','Failure after take-off','Pass, partial or repeat?'],['3.1','Tail rotor, loss of drive','Pass, partial or repeat?'],['3.2','Fixed pitch, high power','Pass, partial or repeat?'],['3.3','Fixed pitch, low power','Pass, partial or repeat?'],['4.1','Rapid descent to safe altitude','Pass, partial or repeat?']];
{const st=$('.stage'),q=k=>$(`[data-${k}]`),nine=q('nine'),SEC=5.5;
/* One small altitude trace per exercise. */
const Y=[x=>20-3*Math.sin(x*9),x=>14+4*Math.sin(x*16)*x+(x>.45?6*(x-.45):0),x=>6+30*x+3*Math.sin(x*14),x=>x<.45?26:26+12*Math.min(1,(x-.45)*6),x=>x<.35?38-50*x:20+22*(x-.35),x=>16+7*Math.sin(x*22)*(1-x*.5),x=>8+26*x*x,x=>8+28*Math.sqrt(x),x=>x<.3?6:Math.min(38,6+60*(x-.3))];
const cells=EX.map((e,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<i>${e[0]}</i><svg viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" stroke-dasharray="1 2" d="M${Array.from({length:41},(_,k)=>`${3+k*2.35} ${Y[i](k/40).toFixed(1)}`).join('L')}"/></svg>`;nine.append(b);return b});
const paths=cells.map(c=>$('path',c));let s='ready',cur=0,p=0,val=[],pend='',late=-1;
const miss=()=>EX.map((_,i)=>i).filter(i=>!val[i]);const LAB={pass:'pass',part:'partial',rep:'repeat'};
function paint(){st.dataset.state=s;const run=s==='run'||s==='why',i=late>=0?late:cur,m=miss();
  q('status').textContent=run?(late>=0?'Recording a missed one':`Flying ${i+1} of 9`):s==='miss'?'Session ended':s==='sign'?'Review done':s==='done'?'Signed':'Session 3, AW139 simulator';
  q('say').textContent=run?EX[i][1]:s==='miss'?`${m.length===1?'One is':['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'][m.length]+' are'} still not recorded.`:s==='sign'?'Nine of nine. Sign it.':s==='done'?'Nothing left to type up.':"Grade it while it’s still flying.";
  q('sub').textContent=run?(s==='why'?'Anything other than a pass says why. The session keeps running.':EX[i][2]):s==='miss'?`Tap ${m.map(x=>EX[x][0]).join(', ')} below to grade what you saw.`:s==='sign'?'Signing closes this sheet for good. This is the last reversible moment.':s==='done'?`${val.filter(v=>v==='pass').length} pass, ${val.filter(v=>v==='part').length} partial, ${val.filter(v=>v==='rep').length} repeat. Recorded where it happened.`:'Nine exercises, one instructor, no desk afterwards.';
  q('start').hidden=s!=='ready';q('grades').hidden=s!=='run';q('why').hidden=s!=='why';q('pad').hidden=s!=='sign';q('done').hidden=s!=='done'&&s!=='miss';q('done').innerHTML=s==='miss'?m.length+'<span>to record before you can sign</span>':'0<span>sheets of paper</span>';q('reset').hidden=s==='ready';
  cells.forEach((c,k)=>{val[k]?c.dataset.v=val[k]:delete c.dataset.v;c.classList.toggle('cur',run&&k===i);const ms=s==='miss'&&!val[k];c.classList.toggle('miss',ms);c.tabIndex=ms?0:-1;c.setAttribute('aria-label',`${EX[k][0]} ${EX[k][1]}, ${val[k]?LAB[val[k]]:'not recorded'}`)})}
const draw=()=>paths.forEach((e,k)=>e.style.strokeDashoffset=1-(s==='ready'?0:k<cur||s==='miss'||s==='sign'||s==='done'?1:k===cur?p:0));
const end=()=>{late=-1;s=miss().length?'miss':'sign';paint();draw();if(s==='sign')size()};
const next=()=>{if(late>=0)return end();if(cur>=8)return end();cur++;p=0;s='run';paint()};
const go=loop(d=>{if((s!=='run'&&s!=='why')||late>=0)return false;p=Math.min(1,p+d/SEC);draw();if(p>=1&&s==='run'){next()}return s==='run'||s==='why'});
const save=g=>{val[late>=0?late:cur]=g;next();go()};
q('start').onclick=()=>{s='run';cur=0;p=0;paint();go();$('[data-g]').focus({preventScroll:true})};
$$('[data-g]').forEach(b=>b.onclick=()=>{if(b.dataset.g==='pass')return save('pass');pend=b.dataset.g;s='why';paint()});
$$('.why button').forEach(b=>b.onclick=()=>save(pend));
cells.forEach((c,k)=>c.onclick=()=>{if(s!=='miss'||val[k])return;late=k;s='run';paint()});
/* Signature */
const cv=q('sig'),cx=cv.getContext('2d');let ink=0,last=null;
function size(){const r=cv.getBoundingClientRect(),k=devicePixelRatio||1;cv.width=r.width*k;cv.height=r.height*k;cx.scale(k,k);cx.lineWidth=3.5;cx.lineCap=cx.lineJoin='round';cx.strokeStyle='#14181f';ink=0;q('sign').disabled=true;q('padhint').textContent='Sign with your finger'}
const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);last=pt(e)});
cv.addEventListener('pointermove',e=>{if(!last)return;const n=pt(e);cx.beginPath();cx.moveTo(...last);cx.lineTo(...n);cx.stroke();ink+=Math.hypot(n[0]-last[0],n[1]-last[1]);last=n;if(ink>60){q('sign').disabled=false;q('padhint').textContent='Capt. Marek Novak'}});
['pointerup','pointercancel'].forEach(x=>cv.addEventListener(x,()=>last=null));
cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','Signature pad. Draw here, or press Enter to sign.');
cv.addEventListener('keydown',e=>{if(e.key!=='Enter')return;size();const w=cv.clientWidth,h=cv.clientHeight;cx.beginPath();for(let i=0;i<=80;i++){const x=w*.2+w*.55*i/80,y=h*.5+Math.sin(i*.42)*h*.14*(1-i/130);i?cx.lineTo(x,y):cx.moveTo(x,y)}cx.stroke();q('sign').disabled=false;q('padhint').textContent='Capt. Marek Novak'});
q('clear').onclick=size;q('sign').onclick=()=>{s='done';paint();q('reset').focus({preventScroll:true})};
q('reset').onclick=()=>{s='ready';cur=p=0;val=[];late=-1;paint();draw();q('start').focus({preventScroll:true})};
paint();draw()}

/* The note, and what is left of it an hour later. n: how late a word fades (0 first, 1 never). */
{const T='Identified|.5 the|.3 failure|.95 inside|.15 five|.05 seconds|.12 and|.4 flew|.55 it|.5 accurately,|.35 heading|.1 and|.1 altitude|.1 never|.2 moved.|.25 Ran|.8 the|.7 abnormal|.3 checklist|1 from|.9 memory|.95 again|.28 instead|.45 of|.45 reading|.45 it.|.45'.match(/\S+\|\S+/g).map(x=>x.split('|'));
const box=$('[data-memo]'),r=$('[data-range]'),l=$('[data-delay]');const W=T.map(([w,n])=>{const e=document.createElement('span');e.textContent=w;box.append(e,' ');return[e,+n]});
let t=false;const set=v=>{r.value=v;const x=v/100;W.forEach(([e,n])=>{const f=clamp((x*1.02-n)*6+.5,0,1)*(x>0?1:0);e.style.opacity=1-f*.86;e.style.filter=f>.02?`blur(${(f*5).toFixed(1)}px)`:''});const s=x<.04?'In the air':x<.34?'Engine off, walking back':x<.7?'Half an hour later':'An hour later, at a desk';l.textContent=s;r.setAttribute('aria-valuetext',s)};
r.oninput=()=>{t=true;set(+r.value)};set(0);seen($('.memo'),()=>setTimeout(()=>tween(3200,p=>{if(!t)set(Math.sin(p*Math.PI)*92)},()=>{if(!t)set(0)}),500),.6)}
