/* Opening: move the camera until the after view sits on the before ghost, take it, then compare. */
{const st=$('.stage'),q=k=>$(`[data-${k}]`),vf=q('vf'),live=q('live'),sp=q('split'),fl=$('.flash');let s='seek',x=0,y=0,g=null,k=.5,moved=false,stop=()=>{};
const T={seek:['Line up the after shot.','The faded photo is the before. Drag the view until the two sit on top of each other.'],held:['Same spot. Take it.','The edges match, so the pair will too.'],pair:['Same kitchen, same angle.','Pair 1 is saved to the job. Drag the line to compare.']};
const paint=()=>{st.dataset.state=s;q('say').textContent=T[s][0];q('sub').textContent=T[s][1];q('status').textContent=s==='pair'?'Uploading in the background':'Lopez kitchen remodel';q('reset').hidden=s!=='pair';sp.hidden=s!=='pair'};
const put=(a,b)=>{const mx=vf.clientWidth*.19,my=vf.clientHeight*.19;x=clamp(a,-mx,mx);y=clamp(b,-my,my);live.style.transform=`translate(${x}px,${y}px)`};
const cut=v=>{k=clamp(v,.02,.98);vf.style.setProperty('--k',k);sp.setAttribute('aria-valuenow',Math.round(k*100))};
const check=()=>{const near=Math.hypot(x,y)<(s==='held'?30:22);if(near&&s==='seek'){s='held';paint()}else if(!near&&s==='held'){s='seek';paint()}};
const settle=()=>{live.classList.add('snap');if(s==='held')put(0,0)};
const start=()=>{s='seek';live.classList.add('snap');put(vf.clientWidth*-.12,vf.clientHeight*.13);paint()};
const take=()=>{if(s==='pair')return;if(s!=='held'){q('sub').textContent='Not lined up yet. Drag the view so the counter edges meet.';return}put(0,0);s='pair';paint();cut(1);
  if(calm){cut(.5)}else{fl.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-out'});stop=tween(1500,p=>cut(1-.5*ease(p)))}};
vf.addEventListener('pointerdown',e=>{if(e.target.closest('.shut')||e.button)return;moved=true;stop();vf.setPointerCapture(e.pointerId);live.classList.remove('snap');const r=vf.getBoundingClientRect();g=s==='pair'?r:[e.clientX-x,e.clientY-y];if(s==='pair')cut((e.clientX-r.left)/r.width)});
vf.addEventListener('pointermove',e=>{if(!g)return;if(s==='pair')cut((e.clientX-g.left)/g.width);else{put(e.clientX-g[0],e.clientY-g[1]);check()}});
['pointerup','pointercancel'].forEach(n=>vf.addEventListener(n,()=>{if(g&&s!=='pair')settle();g=null}));
vf.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d){if(e.key==='Enter'&&e.target===vf){e.preventDefault();take()}return}e.preventDefault();moved=true;stop();if(s==='pair')return cut(k+d[0]*.05);live.classList.add('snap');put(x+d[0]*12,y+d[1]*12);check()});
q('shut').onclick=take;q('reset').onclick=()=>{stop();start();vf.focus({preventScroll:true})};
start();/* a short drift shows that the view moves */
setTimeout(()=>{if(moved||calm)return;live.classList.remove('snap');const a=x,b=y;stop=tween(1300,p=>{const t=Math.sin(p*Math.PI)*.45;put(a*(1-t),b*(1-t))})},900)}

/* Review and reward tiers */
{const P=[['black','Island, wide','Blurry'],['grey','Counter edge','Duplicate'],['quartz','Backsplash','Not our work'],['marble','Sink wall','Too dark'],['black','Video, 0:31','Duplicate']],box=$('[data-rp]'),amt=$('[data-ra]'),c=$('[data-rc]');
const src=n=>getComputedStyle($(n==='marble'?'.after .wall':n==='grey'?'.before .slab':n==='quartz'?'.tx-q':'.after .slab')).backgroundImage.match(/url\([^)]*\)/)[0];
let shown=0,stop=()=>{},touched=false;
P.forEach(p=>{const b=document.createElement('button');b.type='button';b.style.backgroundImage=src(p[0]);b.dataset.v='';b.innerHTML=`<span class="tag">${$('.ic-y').innerHTML}${$('.ic-n').innerHTML}<span></span></span>`;b.onclick=()=>{touched=true;b.dataset.v=b.dataset.v==='yes'?'no':'yes';draw()};box.append(b)});const bs=$$('button',box);
function draw(){bs.forEach((b,i)=>{const v=b.dataset.v;$('.tag>span:last-child',b).textContent=v==='no'?P[i][2]:P[i][1];b.setAttribute('aria-label',`${P[i][1]}: ${v==='yes'?'approved':v==='no'?'sent back, '+P[i][2].toLowerCase():'not reviewed'}`)});
  const n=bs.slice(0,4).filter(b=>b.dataset.v==='yes').length,v=bs[4].dataset.v==='yes',to=n>1?(v?40:25):n?10:0,from=shown,ok=c.getAttribute('aria-checked')==='true',all=n+(v?1:0);stop();stop=tween(450,p=>amt.textContent='$'+Math.round(from+(to-from)*out(p)));shown=to;
  $('[data-rn]').textContent=to===40?'Two photos and a video. The top tier.':to===25?'Two photos reached. A video would make it $40.':to===10?'One photo. One more makes it $25.':v?'The video counts once two photos are approved.':'Nothing approved yet.';
  $('[data-rct]').textContent=ok?'Given for website and social':'Not given';$('[data-rx]').textContent=!all?'Nothing to publish yet.':ok?`${all} ${all>1?'items':'item'} can go on the website and in posts.`:'Maria still gets the reward. Nothing can be published.'}
c.onclick=()=>{touched=true;c.setAttribute('aria-checked',c.getAttribute('aria-checked')!=='true');draw()};draw();
seen($('.rev'),()=>[500,1100].forEach((t,i)=>setTimeout(()=>{if(touched)return;bs[i].dataset.v='yes';draw()},calm?0:t)),.5)}
