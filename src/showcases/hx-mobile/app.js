{const st=$('.stage'),n=$('[data-note]'),menu=$('[data-menu]'),q=k=>$(`[data-${k}]`);
let s='lock',t=535,base=536,brk=0,hold=0,opened=false,late=false;
const say={lock:'Clock in before you’ve even sat down.',live:'Clocked in. The app never opened.',break:'On a break. Work time has stopped.',out:'Day done, all from the lock screen.',morning:'You did not clock out yesterday.'};
const worked=()=>Math.max(0,t-base-brk);
function paint(){
  st.dataset.state=s;const live=s==='live'||s==='break';
  q('time').textContent=s==='morning'?'9:01':`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;q('date').textContent=s==='morning'?'Wednesday 11 November':'Tuesday 10 November';
  q('say').textContent=late&&s==='lock'?'Asked again at nine, not every minute.':say[s];q('status').textContent=s==='morning'?'Home, the next morning':"Ayesha’s lock screen";
  q('nt').textContent=s==='lock'?'You are at the Gulberg office':s==='out'?'Clocked out':s==='morning'?'Clock stopped at 18:00':s==='break'?'On a break':'Working at Gulberg office';
  q('ns').textContent=s==='lock'?(late?'Your shift has started. Clock in now?':'Your shift starts at 9:00. Clock in now?'):s==='out'?'08:56 to '+at(t)+'. See you tomorrow.':s==='morning'?'If you stayed later, fix it so the time is paid.':'Since 08:56, shift ends 18:00';
  q('nr').textContent=s==='lock'?'now':s==='morning'?'':hm(worked());q('nr').hidden=s==='morning';
  n.classList.toggle('live',s!=='lock');n.classList.toggle('open',opened);n.classList.toggle('paused',s==='break');
  q('barbox').hidden=!live;q('act').hidden=!live;q('fixbox').hidden=s!=='morning';menu.hidden=!opened;q('reset').hidden=s==='lock'&&!opened&&!late;
  q('bar').style.transform=`scaleX(${clamp((t-base)/(1080-base),0,1)})`;q('brk').textContent=s==='break'?'End break':'Start break';
  q('hint').textContent=s==='lock'?(opened?'':'Press and hold the notification'):live?'Take a break, clock out, or forget to':'';
  if(s==='lock'){n.tabIndex=0;n.setAttribute('role','button');n.setAttribute('aria-expanded',opened)}else{n.removeAttribute('tabindex');n.removeAttribute('role');n.removeAttribute('aria-expanded');n.removeAttribute('aria-label')}
}
const go=loop(d=>{if(s!=='live'&&s!=='break')return false;const k=d*36;t+=k;if(s==='break')brk+=k;if(t>=1080){t=1080;s='morning'}paint();return true});
const open=()=>{if(s!=='lock'||opened)return;opened=true;n.classList.remove('held');paint()};
n.addEventListener('pointerdown',e=>{if(s!=='lock'||opened||e.button)return;n.classList.add('held');hold=setTimeout(open,420)});
['pointerup','pointerleave','pointercancel'].forEach(x=>n.addEventListener(x,()=>{clearTimeout(hold);n.classList.remove('held')}));
n.addEventListener('contextmenu',e=>e.preventDefault());
n.addEventListener('keydown',e=>{if(s==='lock'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open();$('[data-in]').focus()}});
q('in').onclick=()=>{opened=false;if(late)base=541;s='live';t=base;go();q('brk').focus({preventScroll:true})};
q('later').onclick=()=>{opened=false;paint();n.classList.add('away');late=true;setTimeout(()=>{t=540;n.classList.remove('away');paint()},calm?0:900)};
q('brk').onclick=()=>{s=s==='break'?'live':'break';go()};q('out').onclick=()=>{s='out';paint();q('reset').focus({preventScroll:true})};
q('reset').onclick=()=>{s='lock';t=535;base=536;brk=0;opened=late=false;paint();n.focus({preventScroll:true})};
paint()}

/* The missed punch. 08:56 to 18:00 fills 75% of the bar, and 18:00 to 21:00 the rest. */
{const tr=$('[data-track]'),h=$('[data-handle]'),ov=$('[data-over]'),send=$('[data-send]'),m=$('[data-pm]');let v=1080,sent=false;
const set=x=>{v=clamp(Math.round(x/5)*5,1080,1260);sent=false;const o=v-1080,p=75+o/180*25;h.style.left=p+'%';ov.style.width=(p-75)+'%';tr.classList.remove('sent');
  $('[data-pt]').textContent=at(v);$('[data-po]').textContent=o?(o<60?o+'m':hm(o)):'None';h.setAttribute('aria-valuenow',v);h.setAttribute('aria-valuetext',at(v)+(o?`, ${hm(o)} overtime`:''));
  send.disabled=!o;send.textContent='Send to Bilal';m.textContent=o?'Pending until Bilal approves it.':'We stopped the clock at 18:00, the end of your shift.'};
const mv=e=>{const r=tr.getBoundingClientRect();set(1080+((e.clientX-r.left)/r.width-.75)/.25*180)};
tr.addEventListener('pointerdown',e=>{tr.setPointerCapture(e.pointerId);h.focus({preventScroll:true});touched=true;mv(e)});tr.addEventListener('pointermove',e=>{if(tr.hasPointerCapture(e.pointerId))mv(e)});
h.addEventListener('keydown',e=>{const k={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5,PageUp:30,PageDown:-30}[e.key];if(k){e.preventDefault();touched=true;set(v+k)}});
send.onclick=()=>{sent=true;tr.classList.add('sent');send.textContent='Sent';send.disabled=true;m.textContent='Sent to Bilal Ahmed. Tuesday shows as pending at the new hours.'};
let touched=false;seen($('.punch'),()=>tween(1400,p=>{if(!touched)set(1080+100*ease(p))}),.6)}
