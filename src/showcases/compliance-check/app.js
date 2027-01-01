/* 214 pages. Scrub them yourself, or let the check read them all. */
{const R=[{q:'Does the manual state how changes requiring prior approval are submitted to the authority?',p:19,s:'2.1',v:'par',t:'Partially covered',c:'Closest match in Section 2.1, page 19. Medium confidence.'},
{q:'Does the manual describe the operator’s management system and the accountable manager’s responsibilities?',p:8,s:'1.2',v:'cov',t:'Covered',c:'Matched in Section 1.2, page 8. High confidence.'},
{q:'Does the manual set out how the authority is given access to facilities, documents and records?',p:14,s:'1.7',v:'cov',t:'Covered',c:'Matched in Section 1.7, page 14. High confidence.'},
{q:'Is there a procedure for immediate reaction to a safety problem published by the authority?',p:0,v:'no',t:'Not covered',c:'No matching passage found in 214 pages.'}];
const st=$('.cc .stage'),cv=$('[data-cv]'),g=cv.getContext('2d'),rg=$('[data-range]'),pg=$('[data-pg]'),read=$('[data-read]');let n=0,page=112,seenTo=0,running=false,stop=()=>{},drawn=0;
const rnd=i=>{const x=Math.sin(i*127.1)*43758.5453;return x-Math.floor(x)};
const H=Array.from({length:215},(_,i)=>.25+.4*rnd(i));
const near=i=>{const t=R[n].p;if(!t)return 0;return Math.exp(-Math.pow((i-t)/3.2,2))};
function draw(){const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(w*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);const s=w/214;
 for(let i=1;i<=214;i++){const cur=i===page,q=Math.exp(-Math.pow((i-page)/5,2)),hit=i<=seenTo&&i===R[n].p||page===R[n].p&&cur;const k=Math.min(1,H[i]*.62+q*.3+(hit?.5:0));g.globalAlpha=cur||hit?1:i<=seenTo?.75:.34;g.fillStyle='#1d2127';const bw=cur||hit?Math.max(3,s*.9):Math.max(1,s*.42);g.fillRect((i-.5)*s-bw/2,(h-20)*(1-k),bw,(h-20)*k)}
 g.globalAlpha=1;g.font='600 14px "Plus Jakarta Sans",sans-serif';const t='Page '+page,m=g.measureText(t).width;g.fillText(t,clamp((page-.5)*s-m/2,0,w-m),h-2)}
const REAL='<small>2. MANAGEMENT SYSTEM</small><h4>2.1 Notification of changes</h4><p>The operator maintains a management system that includes the safety policy, the safety accountabilities of nominated persons, and the procedures used to manage change within the organisation.</p><p class="hl">Changes to the management system shall be notified to the competent authority before implementation, and records of such notifications are retained for five years.</p><p>Where a change requires prior approval, the operator does not implement the change until the approval has been received in writing.</p>';
function leaf(){if(drawn===page*10+n)return;drawn=page*10+n;if(page===19){pg.innerHTML=n===0?REAL:REAL.replace(' class="hl"','');return}
 const hit=page===R[n].p;let s=`<small>Page ${page}</small>`+(hit?`<h4>Section ${R[n].s}</h4>`:'');for(let i=0;i<15;i++){const r=rnd(page*31+i);s+=(i%5===4)?'<span class="ln gap" style="background:none"></span>':`<span class="ln${hit&&(i===5||i===6||i===7)?' hl':''}" style="width:${i%5===3?40+r*30:86+r*14}%"></span>`}pg.innerHTML=s}
function words(){const r=R[n],k=near(page),done=seenTo>=214;let v='none',a,b;
 if(r.p&&page===r.p){v=r.v;a=r.t;b=r.c}else if(!r.p&&done){v='no';a=r.t;b=r.c}
 else if(running){a='Reading';b=`${seenTo} of 214 pages.`}
 else if(k>.25){a='Warmer';b='The passage is a page or two away.'}
 else if(k>.01){a='Getting closer';b='The right chapter, not the right page.'}
 else{a='Nothing here';b='Drag through the pages below and look for it.'}
 st.dataset.v=v;$('[data-vd]').textContent=a;$('[data-sub]').textContent=b;rg.setAttribute('aria-valuetext',`Page ${page}. ${a}`)}
const all=()=>{draw();leaf();words()};
rg.oninput=()=>{stop();running=false;read.disabled=false;page=+rg.value;all()};
read.onclick=()=>{stop();running=true;read.disabled=true;const t=R[n].p;stop=tween(1900,p=>{seenTo=Math.round(1+213*p);page=seenTo;if(p===1&&t)page=t;if(p===1)running=false;rg.value=page;all()},()=>{read.disabled=false})};
const qs=$$('[data-r]');qs.forEach(b=>b.onclick=()=>{stop();running=false;read.disabled=false;n=+b.dataset.r;press(qs,b);seenTo=0;page=112;rg.value=112;$('[data-q]').textContent=R[n].q;all()});
$('[data-q]').textContent=R[0].q;new ResizeObserver(draw).observe(cv);document.fonts&&document.fonts.ready.then(draw);all()}
{const b=$$('[data-c]'),s=$('[data-cs]');b.forEach(x=>x.onclick=()=>{press(b,x);const t=x.dataset.c==='1';s.classList.toggle('txt',t);s.textContent=t?'Closest match in Section 2.1, page 19. Medium confidence.':'0.62';$('[data-cn]').textContent=t?'Open page 19 and decide.':'What do you do next?'})}
