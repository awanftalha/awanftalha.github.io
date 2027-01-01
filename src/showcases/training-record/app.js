/* The gate. A pilot crosses only when the record is complete and signed. */
{const st=$('.tr .stage'),g=$('[data-gate]'),p=$('[data-pilot]'),seat=$('[data-seat]'),item=$('[data-item]'),pin=$('[data-pin]');let x=0,o=null,signed=false,inn=false,stop=()=>{},drag=null;
const put=v=>{x=v;p.style.transform=`translateX(${v}px)`};
const wall=()=>g.clientWidth/2-5-p.offsetLeft-p.offsetWidth,home=()=>{const a=g.getBoundingClientRect(),b=seat.getBoundingClientRect();return b.left-a.left-p.offsetLeft+(b.width-p.offsetWidth)/2};
const go=(to,ms,f)=>{stop();const a=x;stop=tween(ms,k=>put(a+(to-a)*out(k)),f)};
const say=(a,b)=>{$('[data-say]').textContent=a;$('[data-sub]').textContent=b};
const WHY=()=>!o?['The roster says no.','Jason has no outcome on Hydraulic failure. Record one and try again.']:['Still no.','The outcome is in, but nobody has signed it. A record counts once it’s signed.'];
function refuse(){p.classList.remove('hit');void p.offsetWidth;p.classList.add('hit');say(...WHY());$('[data-reset]').hidden=false;if(!o){item.classList.remove('miss');void item.offsetWidth;item.classList.add('miss')}setTimeout(()=>go(0,700),calm?0:180)}
function land(){inn=true;go(home(),700,()=>{$('[data-seatt]').textContent=''});say('Jason is flying.','Valid to 30 Apr 2027, on the roster, and the operator can prove it.');$('[data-status]').textContent='Tomorrow, H145 D3: crew complete';p.setAttribute('aria-label','Jason Smith is on tomorrow’s flight')}
const attempt=()=>{if(inn)return;if(signed)return land();x>=wall()-1?refuse():go(wall(),calm?0:420,refuse)};
p.onpointerdown=e=>{if(inn)return;stop();p.setPointerCapture(e.pointerId);drag={x:e.clientX,o:x,m:0}};
p.onpointermove=e=>{if(!drag)return;const d=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.abs(d));const v=clamp(drag.o+d,0,signed?home():wall());put(v);if(!signed&&v>=wall()){drag=null;p.dataset.drop=1;refuse()}};
p.onpointerup=()=>{if(!drag)return;const m=drag.m;drag=null;if(m<6)return;p.dataset.drop=1;signed&&x>wall()*.8?land():go(0,500)};p.onpointercancel=()=>{drag=null;go(0,400)};
p.onclick=()=>{if(p.dataset.drop){delete p.dataset.drop;return}attempt()};
function paint(){st.dataset.state=signed?'open':o?'ready':'shut';$$('[data-o]').forEach(b=>{b.className=b.dataset.o===o?'on '+o:'';b.setAttribute('aria-pressed',b.dataset.o===o);b.disabled=signed});
 $('[data-rowmsg]').style.color=o?'#505258':'';$('[data-rowmsg]').textContent=o?'Recorded by M. Kowalski':'No outcome yet, blocks completion';pin.disabled=!o||signed;pin.textContent=signed?'Signed':'Enter PIN and sign';
 $('[data-signm]').textContent=signed?'Validity is written to the roster.':o?'You are the last signature. This cannot be undone from here.':'Disabled until every trainee has an outcome on every item.';$('[data-signic]').innerHTML=signed?`{{m:check_circle}}`:`{{m:lock}}`}
$$('[data-o]').forEach(b=>b.onclick=()=>{o=b.dataset.o;paint();say('Recorded. Now sign it.','One signature writes Jason’s validity to the roster.');$('[data-reset]').hidden=false});
pin.onclick=()=>{signed=true;paint();say('The gate is open.','Drag Jason across again.');p.focus({preventScroll:true})};
$('[data-reset]').onclick=()=>{o=null;signed=inn=false;$('[data-seatt]').textContent='Seat open';$('[data-status]').textContent='Tomorrow’s roster, H145 D3';$('[data-reset]').hidden=true;p.setAttribute('aria-label','Put Jason Smith on tomorrow’s flight');paint();say('Put Jason on tomorrow’s flight.','Drag the card across, or press it.');go(0,500)};
addEventListener('resize',()=>{stop();put(inn?home():0)});paint()}
/* Four places the module stops, each with its reason and its route. */
{const W=[['Three things before you can submit','No regulatory reference, no pass criteria and no delivery mode. Nothing is submitted until all three are cleared.','Go to the first one','Submit for approval','All three are cleared'],
['One check is blocking this enrollment','Aisha is already enrolled on AW139 Type Rating v1.2. Only an enrollment manager can continue past it.','Give a reason for the override','Continue','The reason is stored on the record'],
['Start session stays disabled until the brief is acknowledged','Aisha has not opened the brief. An instructor can start anyway and record why.','Start anyway and say why','Start session','The reason is stored on the session'],
['One outcome still missing','Jason Smith on TI-303, Hydraulic failure. The session cannot be ended until it is recorded.','Go to it','End session','Every trainee has an outcome']],c=$('.four__card'),t=$$('.four__tabs button');let n=0;
const set=ok=>{const w=W[n];c.classList.toggle('ok',ok);$('[data-wt]').textContent=ok?w[4]:w[0];$('[data-wm]').textContent=ok?'The button is on.':w[1];$('[data-fix]').textContent=ok?'Put it back':w[2];$('[data-wb]').textContent=w[3];$('[data-wb]').disabled=!ok};
t.forEach((b,i)=>b.onclick=()=>{n=i;press(t,b);set(false)});$('[data-fix]').onclick=()=>set(!c.classList.contains('ok'));$('[data-wb]').onclick=()=>t[(n+1)%4].click();set(false)}
