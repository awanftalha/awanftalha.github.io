/* Opening: drag the coin to Daniyal, then watch twelve network checks. */
{const st=$('.stage'),q=k=>$(`[data-${k}]`),coin=q('coin'),to=q('to'),ring=q('ring'),root=$('.cc');
let s='ready',n=0,x=0,y=0,timer=0,grab=null,stop=()=>{};
ring.innerHTML=Array.from({length:12},(_,i)=>{const a=(i*30-90+5)*Math.PI/180,b=(i*30-90+25)*Math.PI/180,p=t=>`${(200+182*Math.cos(t)).toFixed(1)} ${(200+182*Math.sin(t)).toFixed(1)}`;return`<path d="M${p(a)}A182 182 0 0 1 ${p(b)}"/>`}).join('');const seg=$$('path',ring);
const T={ready:['Drag the coin to Daniyal.','It works like handing it over.'],sending:['On its way to Daniyal.',''],failed:['It never left your wallet.','The network dropped. No fee was charged.'],done:['Daniyal has your 0.07832 ETH.','Twelve checks done. It can’t be reversed.']};
const put=(a,b,k=1)=>{x=a;y=b;coin.style.transform=`translate(${a}px,${b}px) scale(${k})`};
const goal=()=>{const c=$('.to__face').getBoundingClientRect(),k=coin.offsetParent.getBoundingClientRect();return[c.left+c.width/2-k.left-coin.offsetLeft-coin.offsetWidth/2,c.top+c.height/2-k.top-coin.offsetTop-coin.offsetHeight/2]};
function paint(){st.dataset.state=s;q('say').textContent=T[s][0];q('sub').textContent=s==='sending'?`${n} of 12 network checks`:T[s][1];q('chk').textContent=s==='sending'?(n<12?`About ${(12-n)*5} seconds left`:''):'';
  q('status').textContent={ready:'$4,218.37 in your wallet',sending:'Live, updated just now',failed:'$4,218.37 in your wallet',done:'Delivered'}[s];q('drop').hidden=s!=='sending';q('reset').hidden=s!=='done'&&s!=='failed';
  seg.forEach((p,i)=>p.classList.toggle('on',i<n));coin.setAttribute('aria-disabled',s==='sending'||s==='done')}
function send(){if(s!=='ready')return;to.classList.remove('near');s='sending';n=0;coin.classList.add('fly');const g=goal();put(g[0],g[1],.62);paint();const t=()=>{n++;paint();if(n>=12){timer=setTimeout(()=>{s='done';paint();put(...goal(),.62)},calm?0:450);return}timer=setTimeout(t,n<3?420:640)};timer=setTimeout(t,800)}
function home(k){clearTimeout(timer);coin.classList.add('fly');n=0;s=k;put(0,0);paint()}
q('drop').onclick=()=>{home('failed');q('reset').focus({preventScroll:true})};q('reset').onclick=()=>{home('ready');coin.focus({preventScroll:true})};
coin.addEventListener('pointerdown',e=>{if(s==='failed')home('ready');if(s!=='ready'||e.button)return;moved=true;stop();coin.setPointerCapture(e.pointerId);coin.classList.remove('fly');grab=[e.clientX-x,e.clientY-y]});
coin.addEventListener('pointermove',e=>{if(!grab)return;put(e.clientX-grab[0],e.clientY-grab[1]);const g=goal();to.classList.toggle('near',Math.hypot(x-g[0],y-g[1])<to.offsetWidth*.55)});
['pointerup','pointercancel'].forEach(k=>coin.addEventListener(k,()=>{if(!grab)return;grab=null;const g=goal();coin.classList.add('fly');Math.hypot(x-g[0],y-g[1])<to.offsetWidth*.55?send():put(0,0);to.classList.remove('near')}));
coin.addEventListener('click',e=>{if(e.detail===0){moved=true;if(s==='failed')home('ready');send()}});
addEventListener('resize',()=>{if(s==='sending'||s==='done')put(...goal(),.62)});
let moved=false;paint();/* a small nudge shows that the coin moves */
setTimeout(()=>{if(moved||calm)return;stop=tween(1100,p=>{const k=Math.sin(p*Math.PI);put(46*k,-46*k)})},900);
/* Brand switch re-skins every sketch through three variables. */
const bs=$$('[data-b]');bs.forEach(b=>b.onclick=()=>{press(bs,b);root.dataset.brand=b.dataset.b;$$('[data-bi]').forEach(i=>i.classList.toggle('on',i.dataset.bi===b.dataset.b))})}

/* Lookalike addresses */
{const p=$('.fake'),b=$$('[data-f]'),m=$('[data-fm]');let used=false;const set=k=>{p.dataset.fake=k;press(b,b.find(x=>x.dataset.f===k));m.textContent=k==='short'?'Two different people. Can you tell?':'The middle is different, so the app stops you and offers the saved one.'};
b.forEach(x=>x.onclick=()=>{used=true;set(x.dataset.f)});set('short');if(calm)set('full');else seen(p,()=>setTimeout(()=>{if(!used)set('full')},1900),.6)}
