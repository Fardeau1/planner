// Главная: порядок виджетов и их перетаскивание мышью, пальцем и кнопками.
const FIXED={plan:'План дня',ch:'Челленджи',free:'Без даты',diary:'Дневник'};
// Три колонки со всеми виджетами, даже скрытыми сейчас: так скрытый вернётся на своё место.
function homeCols(){const all=[...Object.keys(FIXED),...Object.keys(WIDGETS)],rest=Object.keys(WIDGETS).filter(w=>!SIDE.includes(w)),base=[[...Object.keys(FIXED),...SIDE],rest.filter((_,i)=>i%2===0),rest.filter((_,i)=>i%2===1)];
  const l=store.settings().layout;if(!l)return null;const seen=new Set(),cols=['a','b','c'].map(q=>(Array.isArray(l[q])?l[q]:[]).filter(w=>all.includes(w)&&!seen.has(w)&&seen.add(w)));
  base.forEach((b,i)=>b.forEach(w=>{if(!seen.has(w))cols[i].push(w)}));return cols}
// Без сохранённого порядка раскладываем только видимые, поровну в две колонки
const homeShown=(vis)=>{const c=homeCols();if(c)return c.map(l=>l.filter(w=>vis.includes(w)));const r=vis.filter(w=>!FIXED[w]&&!SIDE.includes(w));return[vis.filter(w=>FIXED[w]||SIDE.includes(w)),r.filter((_,i)=>i%2===0),r.filter((_,i)=>i%2===1)]};
function saveHome(label='Виджеты переставлены'){const now=[...document.querySelectorAll('.home>[data-col]')].map(c=>[...c.querySelectorAll(':scope>[data-w]')].map(n=>n.dataset.w)),shown=new Set(now.flat()),old=homeCols()||homeShown([...Object.keys(FIXED),...Object.keys(WIDGETS)]);
  old.forEach((l,i)=>l.forEach((w,j)=>{if(shown.has(w))return;const p=l[j-1],c=now.find(x=>x.includes(p));c?c.splice(c.indexOf(p)+1,0,w):now[i].unshift(w)}));
  const s=store.settings();store.act(label,[['settings',{...s,k:'settings',layout:{a:now[0],b:now[1],c:now[2]}}]])}
const wName=w=>FIXED[w]||WIDGETS[w];

const dg={on:null,wait:null,late:false};
// Соседи плавно отъезжают на новые места
function shiftOthers(move){const l=[...document.querySelectorAll('.home [data-w]:not(.drag)')],a=l.map(n=>n.getBoundingClientRect());move();if(calm.matches)return;
  l.forEach((n,i)=>{const b=n.getBoundingClientRect(),x=a[i].x-b.x,y=a[i].y-b.y;if(x||y)n.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'})})}
function dragStart(){const{n,x,y,id}=dg.wait;clearTimeout(dg.wait.t);dg.wait=null;const r=n.getBoundingClientRect(),gap=document.createElement('div');gap.className='gap';gap.style.height=r.height+'px';
  document.activeElement?.blur?.();n.after(gap);const home=[n.parentElement,gap];n.classList.add('drag');Object.assign(n.style,{width:r.width+'px',left:r.x+'px',top:r.y+'px'});
  const q=n.getBoundingClientRect();n.style.left=2*r.x-q.x+'px';n.style.top=2*r.y-q.y+'px';dg.on={n,gap,home,x,y,px:x,py:y,id};document.documentElement.classList.add('dragging');navigator.vibrate?.(12);getSelection()?.removeAllRanges();requestAnimationFrame(dragTick)}
function dragPlace(){const{gap,px,py}=dg.on,off=(v,a,b)=>v<a?a-v:v>b?v-b:0;let best=null;
  for(const c of document.querySelectorAll('.home>[data-col]')){const r=c.getBoundingClientRect(),d=[off(px,r.left,r.right),off(py,r.top,r.bottom)];if(!best||d[0]<best.d[0]-1||Math.abs(d[0]-best.d[0])<=1&&d[1]<best.d[1])best={c,d}}
  const next=[...best.c.querySelectorAll(':scope>[data-w]:not(.drag)')].find(n=>{const r=n.getBoundingClientRect();return py<r.top+r.height/2})||null;
  let at=gap.nextElementSibling;while(at&&(at.classList.contains('drag')||!at.dataset.w))at=at.nextElementSibling;
  if(gap.parentElement!==best.c||at!==next)shiftOthers(()=>best.c.insertBefore(gap,next))}
function dragTick(){const o=dg.on;if(!o)return;const top=$('#clock').offsetHeight+50,low=innerHeight-(innerWidth<=1000?130:60),v=o.py<top?(o.py-top)/6:o.py>low?(o.py-low)/6:0;if(v)scrollBy(0,Math.max(-16,Math.min(16,v)));
  o.n.style.transform=`translate(${o.px-o.x}px,${o.py-o.y}px) scale(1.02)`;if(performance.now()-(o.last||0)>90){o.last=performance.now();dragPlace()}requestAnimationFrame(dragTick)}
function dragEnd(ok){if(dg.wait){clearTimeout(dg.wait.t);dg.wait=null}const o=dg.on;if(!o)return;if(ok)dragPlace();dg.on=null;const{n,gap,home}=o,from=n.getBoundingClientRect(),same=ok&&gap.previousElementSibling===n;
  if(!ok)home[0].insertBefore(gap,n.nextSibling);gap.replaceWith(n);n.classList.remove('drag');n.removeAttribute('style');document.documentElement.classList.remove('dragging');
  const to=n.getBoundingClientRect();if(!calm.matches)n.animate([{transform:`translate(${from.x-to.x}px,${from.y-to.y}px)`},{transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'});
  addEventListener('click',e=>{e.stopPropagation();e.preventDefault()},{capture:true,once:true,signal:AbortSignal.timeout(60)});
  if(ok&&!same)setTimeout(()=>saveHome(),calm.matches?0:240);else if(dg.late)changed();dg.late=false}
document.addEventListener('pointerdown',e=>{if(dg.on||dg.wait||e.button)return;const n=e.target.closest('.home [data-w]');if(!n)return;
  if(ui.arrange){if(e.target.closest('.mvb button'))return}else if(!e.target.closest('.wh,h2')||e.target.closest('.wh button,.wh a'))return;
  dg.wait={n,x:e.clientX,y:e.clientY,id:e.pointerId,touch:e.pointerType!=='mouse',t:0};if(dg.wait.touch)dg.wait.t=setTimeout(()=>dg.wait&&dragStart(),ui.arrange?160:420)});
document.addEventListener('pointermove',e=>{if(dg.wait&&e.pointerId===dg.wait.id){const far=Math.hypot(e.clientX-dg.wait.x,e.clientY-dg.wait.y);if(dg.wait.touch){if(far>9){clearTimeout(dg.wait.t);dg.wait=null}}else if(far>6)dragStart()}
  if(dg.on&&e.pointerId===dg.on.id){dg.on.px=e.clientX;dg.on.py=e.clientY}});
document.addEventListener('pointerup',e=>{if(!dg.on||e.pointerId===dg.on.id)dragEnd(true)});document.addEventListener('pointercancel',()=>dragEnd(false));
document.addEventListener('touchmove',e=>{if(dg.on&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>{if(dg.on||dg.wait?.touch)e.preventDefault()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(dg.on)dragEnd(false);else if(ui.arrange&&!sheet.open){ui.arrange=false;render()}}});
addEventListener('hashchange',()=>{ui.arrange=false;dragEnd(false)});

const HA={
arrange(){ui.arrange=!ui.arrange;render()},
// для клавиатуры и тех, кому неудобно тянуть
wMove(el){const w=el.dataset.v,up=el.dataset.d==='-1',l=[...document.querySelectorAll('.home [data-w]')],i=l.findIndex(n=>n.dataset.w===w),t=l[i+(up?-1:1)];if(!t)return;
  shiftOthers(()=>up?t.before(l[i]):t.after(l[i]));saveHome(`${wName(w)}: ${up?'выше':'ниже'}`);requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=document.querySelector(`[data-a=wMove][data-v="${w}"][data-d="${up?-1:1}"]`);b?.focus();b?.closest('[data-w]').scrollIntoView({block:'nearest'})}))},
wReset(){const{layout,...s}=store.settings();store.act('Обычный порядок возвращён',[['settings',{...s,k:'settings'}]])}};
