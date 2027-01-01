/* Minutes since midnight. These add up to the day summary: 5h 12m + 2h 42m, 55m of breaks, 14m idle. */
const C={pay:'var(--pay)',tax:'var(--tax)',bank:'var(--bank)',brk:'var(--brk)',drop:'var(--idle)'},NAME={pay:'Payroll revamp',tax:'Tax filing portal',bank:'Mobile banking'};
const A=542,Z=1085,IDLE=986,ASK=1000,SPEED=17;
{const st=$('.stage'),rib=$('[data-rib]'),key=$('[data-go]'),ic=$('[data-ic]'),clock=$('[data-clock]'),sub=$('[data-sub]'),say=$('[data-say]'),now=$('[data-now]');
const ICON={play:`{{i:play-fill}}`,stop:`{{i:stop-fill}}`};let s='ready',t=A,proj='pay',seg=[],asked=false,icon='';
const X=m=>(m-540)/(1087-540)*100;
const cut=k=>{const l=seg.at(-1);if(l&&l.k===k)return;const e=document.createElement('b');e.style.setProperty('--c',C[k]);e.style.left=X(t)+'%';rib.append(e);seg.push({k,a:t,b:t,e})};
const sum=k=>seg.reduce((n,x)=>n+(k.includes(x.k)?x.b-x.a:0),0);
function paint(){
  st.dataset.state=s;const l=seg.at(-1),run=s==='on'||s==='break'||s==='stopped';
  $('[data-status]').textContent=s==='done'?'18:05, day ended':at(t)+({on:', tracking',break:', on a break',idle:', idle',stopped:', stopped'}[s]||'');
  $('[data-break]').hidden=s!=='on';$('[data-reset]').hidden=s==='ready';$('[data-tasks]').hidden=s!=='on'&&s!=='stopped';$('[data-ask]').hidden=s!=='idle';
  clock.hidden=!run;say.hidden=run;
  if(run&&l){const d=l.b-l.a;clock.textContent=`${Math.floor(d/60)}:${String(Math.floor(d%60)).padStart(2,'0')}:${String(Math.floor(d*60%60)).padStart(2,'0')}`}
  say.textContent=s==='idle'?'You were away for 14 minutes.':s==='done'?hm(sum(['pay','tax','bank']))+' worked.':'Press it to start the day.';
  sub.textContent=s==='ready'?'Nine hours go by in half a minute.':s==='on'?'Switch project whenever you like. The last entry is saved.':s==='break'?`Work is paused at ${hm(sum(['pay','tax','bank']))}.`:s==='stopped'?'Saved. Press to carry on.':s==='idle'?'No keyboard or mouse since 16:26. What was this time?':'Already in your clock sheet. Nothing to fill in.';
  const i=s==='on'||s==='idle'?'stop':'play';if(i!==icon)ic.innerHTML=ICON[icon=i];
  key.disabled=s==='idle';key.setAttribute('aria-label',{ready:'Start timer',on:'Stop timer',break:'Resume work',stopped:'Start timer',idle:'Waiting for your answer',done:'Start the day again'}[s]);
  seg.forEach(x=>x.e.style.width=(X(x.b)-X(x.a))+'%');now.style.left=`min(${X(t)}%,100% - 3px)`;press($$('[data-p]'),$(`[data-p=${proj}]`));
}
const go=loop(d=>{if(s!=='on'&&s!=='break'){paint();return false}
  t=Math.min(Z,t+d*SPEED);seg.at(-1).b=t;
  if(s==='on'&&!asked&&t>=ASK){asked=true;const l=seg.at(-1);t=ASK;if(l.a<IDLE){l.b=IDLE;const k=t;t=IDLE;cut('drop');t=k;seg.at(-1).b=ASK;s='idle'}}
  if(t>=Z)s='done';paint();return s==='on'||s==='break'});
const start=()=>{cut(proj);s='on';go()};
function reset(){seg.forEach(x=>x.e.remove());seg=[];t=A;s='ready';proj='pay';asked=false;paint()}
key.onclick=()=>{if(s==='on'){s='stopped';paint()}else{if(s==='done')reset();start()}};
$('[data-break]').onclick=()=>{cut('brk');s='break';go();key.focus()};$('[data-reset]').onclick=()=>{reset();key.focus()};
$$('[data-p]').forEach(b=>b.onclick=()=>{proj=b.dataset.p;s==='on'?(cut(proj),paint()):start()});
$$('[data-a]').forEach(b=>b.onclick=()=>{const g=seg.at(-1),k={keep:proj,brk:'brk',drop:'drop'}[b.dataset.a];g.k=k;g.e.style.setProperty('--c',C[k]);if(k===proj){const p=seg.at(-2);p.b=ASK;g.e.remove();seg.pop()}start();key.focus()});
paint()}

/* Idle time: one gap, four answers. */
{const a=920,b=1085,x=m=>(m-a)/(b-a)*100,sl=$('[data-slice]');
[['pay',a,986],['drop',986,1000],['pay',1000,b]].forEach(([k,f,g])=>{const e=document.createElement('b');e.style.cssText=`left:${x(f)}%;width:${x(g)-x(f)}%;--c:${C[k]}`;if(k==='drop')e.className='gap';sl.append(e)});
const gap=$('.gap',sl),tot=$('[data-total]');let v=474,stop=()=>{};
$$('[data-o]').forEach(o=>o.onclick=()=>{press($$('[data-o]'),o);const k=o.dataset.o,to=k==='pay'||k==='tax'?488:474,from=v;gap.classList.remove('fall');gap.style.background=k==='drop'?C.drop:C[k];if(k==='drop'){void gap.offsetWidth;gap.classList.add('fall')}stop();stop=tween(450,p=>{v=from+(to-from)*out(p);tot.textContent=hm(v)})});
seen($('.idle'),()=>setTimeout(()=>gap.classList.add('fall'),calm?0:900),.6)}
