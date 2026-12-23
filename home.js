// Главная: порядок и размер виджетов, перетаскивание мышью, пальцем и кнопками.
const FIXED={plan:'План дня',ch:'Челленджи',free:'Без даты',diary:'Дневник'};
const ORDER=['plan','agent','cal','water','meal','money','mood','sleep','move','steps','habits','train','goals','notes','free','diary','focus','breath','read','week','medals','own','cycle','ch'];
// Размеры и сколько дорожек из 12 они занимают на компьютере, планшете и телефоне
const SIZE={s:['Маленький','S'],m:['Средний','M'],l:['Большой','L'],x:['Во всю ширину','XL']},SPAN=[{s:2,m:4,l:8,x:12},{s:3,m:6,l:12,x:12},{s:6,m:12,l:12,x:12}];
const boardW=()=>$('.board')?.clientWidth||Math.min(innerWidth-32,1168),level=(W=boardW())=>W>=930?0:W>=560?1:2;
const sizeOf=w=>SIZE[store.settings().sizes?.[w]]?store.settings().sizes[w]:w==='plan'?'l':'m';
// Порядок всех виджетов, даже скрытых сейчас: так скрытый вернётся на своё место
function homeOrder(){const s=store.settings(),l=s.layout||{},old=['a','b','c'].map(q=>Array.isArray(l[q])?l[q]:[]),zip=old[0].length||old[1].length?Array.from({length:40},(_,i)=>old.map(c=>c[i])).flat():[];
  const r=[...new Set(Array.isArray(s.order)?s.order:zip)].filter(w=>ORDER.includes(w));if(!r.length)return[...ORDER];
  ORDER.forEach((w,i)=>{if(!r.includes(w))r.splice(i?r.indexOf(ORDER[i-1])+1:0,0,w)});return r}
const homeShown=vis=>homeOrder().filter(w=>vis.includes(w));
const putHome=(label,o)=>{const{layout,...s}=store.settings();store.act(label,[['settings',{...s,order:homeOrder(),...o,k:'settings'}]])};
function saveHome(label='Виджеты переставлены'){const now=[...document.querySelectorAll('.board>[data-w]')].map(n=>n.dataset.w),shown=new Set(now),old=homeOrder();
  old.forEach((w,i)=>{if(!shown.has(w))now.splice(i?now.indexOf(old[i-1])+1:0,0,w)});putHome(label,{order:now})}
const saveSize=(w,z)=>putHome(`${wName(w)}: ${SIZE[z][0].toLowerCase()}`,{sizes:{...store.settings().sizes,[w]:z}});

// Раскладка: каждый виджет встаёт туда, где сейчас выше всего
function place(){const B=$('.board');if(!B)return;const W=B.clientWidth,g=W<560?12:20,tiny=W<290,sp=SPAN[level(W)],l=[...B.children].filter(n=>!n.classList.contains('drag'));
  const span=l.map(n=>tiny?12:sp[n.dataset.z]||12);l.forEach((n,i)=>{const w=((W+g)*span[i]/12-g).toFixed(1)+'px';if(n.style.width!==w)n.style.width=w});
  const H=l.map(n=>n.offsetHeight),top=Array(12).fill(0);
  l.forEach((n,i)=>{const s=span[i],step=Math.min(s,sp.s);let at=0,y=1/0;for(let c=0;c+s<=12;c+=step){const v=Math.max(...top.slice(c,c+s));if(v<y-12){y=v;at=c}}y=Math.max(...top.slice(at,at+s));
    n.style.left=((W+g)*at/12).toFixed(1)+'px';n.style.top=y+'px';top.fill(y+H[i]+g,at,at+s)});
  dg.h=Math.max(0,...top)-g;B.style.height=dg.h+'px'}
let placing=0;const watchBoard=new ResizeObserver(()=>{cancelAnimationFrame(placing);placing=requestAnimationFrame(place)});
function showBoard(){watchBoard.disconnect();const B=$('.board');if(!B)return;place();watchBoard.observe(B);for(const n of B.children)watchBoard.observe(n)}
const wName=w=>FIXED[w]||WIDGETS[w];

const dg={on:null,wait:null,size:null,late:false,h:0,html:null};
// Соседи плавно отъезжают на новые места
function shiftOthers(move){const l=[...document.querySelectorAll('.board>[data-w]:not(.drag)')],a=l.map(n=>n.getBoundingClientRect());move();place();if(calm.matches)return;
  l.forEach((n,i)=>{const b=n.getBoundingClientRect(),x=a[i].x-b.x,y=a[i].y-b.y;if(x||y)n.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'})})}
function dragStart(){const{n,x,y,id}=dg.wait;clearTimeout(dg.wait.t);dg.wait=null;const r=n.getBoundingClientRect(),gap=document.createElement('div');gap.className='gap';gap.dataset.z=n.dataset.z;gap.style.height=r.height+'px';
  document.activeElement?.blur?.();n.after(gap);const home=n.nextElementSibling.nextElementSibling;n.classList.add('drag');Object.assign(n.style,{width:r.width+'px',left:r.x+'px',top:r.y+'px'});
  const q=n.getBoundingClientRect();n.style.left=2*r.x-q.x+'px';n.style.top=2*r.y-q.y+'px';place();dg.on={n,gap,home,x,y,px:x,py:y,id};document.documentElement.classList.add('dragging');navigator.vibrate?.(12);getSelection()?.removeAllRanges();requestAnimationFrame(dragTick)}
// Виджет под указателем. Считаем по раскладке, а не по анимации, иначе соседи дрожат
function dragOver(){const{px,py,gap}=dg.on,B=$('.board'),r=B.getBoundingClientRect(),x=px-r.x,y=py-r.y;if(y>B.offsetHeight)return'end';
  return[...B.children].find(n=>!n.classList.contains('drag')&&n!==gap&&x>=n.offsetLeft&&x<=n.offsetLeft+n.offsetWidth&&y>=n.offsetTop&&y<=n.offsetTop+n.offsetHeight)||null}
function dragPlace(){const o=dg.on,t=dragOver();if(t===o.over)return;o.over=t;if(!t)return;const B=$('.board');
  if(t==='end'){if([...B.children].filter(n=>n!==o.n).pop()!==o.gap)shiftOthers(()=>B.append(o.gap));return}
  shiftOthers(()=>o.gap.compareDocumentPosition(t)&4?t.after(o.gap):t.before(o.gap));o.over=dragOver()}
function dragTick(){const o=dg.on;if(!o)return;const top=$('#clock').offsetHeight+50,low=innerHeight-(innerWidth<=1000?130:60),v=o.py<top?(o.py-top)/6:o.py>low?(o.py-low)/6:0;if(v)scrollBy(0,Math.max(-16,Math.min(16,v)));
  o.n.style.transform=`translate(${o.px-o.x}px,${o.py-o.y}px) scale(1.02)`;if(performance.now()-(o.last||0)>90){o.last=performance.now();dragPlace()}requestAnimationFrame(dragTick)}
function dragEnd(ok){if(dg.wait){clearTimeout(dg.wait.t);dg.wait=null}const o=dg.on;if(!o)return;dg.on=null;const{n,gap,home}=o,from=n.getBoundingClientRect(),same=ok&&gap.previousElementSibling===n;
  if(!ok)$('.board').insertBefore(gap,home);gap.replaceWith(n);n.classList.remove('drag');n.removeAttribute('style');place();document.documentElement.classList.remove('dragging');
  const to=n.getBoundingClientRect();if(!calm.matches)n.animate([{transform:`translate(${from.x-to.x}px,${from.y-to.y}px)`},{transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'});
  addEventListener('click',e=>{e.stopPropagation();e.preventDefault()},{capture:true,once:true,signal:AbortSignal.timeout(60)});
  if(ok&&!same)setTimeout(()=>saveHome(),calm.matches?0:240);else if(dg.late)changed();dg.late=false}
// Размер за уголок: ширина тянется за указателем и защёлкивается на ближайшем размере
const sizesNow=()=>['s','m','l','x'].slice(0,level()?3:4);
function sizeStart(n,e){e.preventDefault();dg.size={n,id:e.pointerId,x:e.clientX,y:e.clientY,w:n.offsetWidth,from:n.dataset.z,z:n.dataset.z};n.classList.add('sizing');document.documentElement.classList.add('dragging')}
function setZ(n,z){shiftOthers(()=>{n.dataset.z=z;n.querySelector('.in').innerHTML=dg.html(n.dataset.w,z);n.querySelectorAll('.mvb [data-z]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.z===z))})}
function sizeMove(e){const o=dg.size,W=boardW(),sp=SPAN[level()],phone=level()===2,want=phone?null:o.w+e.clientX-o.x,L=sizesNow();
  // на телефоне средний и большой одной ширины, поэтому большой это потянуть вниз
  const z=phone?(o.w+e.clientX-o.x<W*.72?'s':e.clientY-o.y>(o.from==='l'||o.from==='x'?-60:60)?'l':'m'):L.reduce((a,q)=>Math.abs(W*sp[q]/12-want)<Math.abs(W*sp[a]/12-want)?q:a);
  if(z!==o.z&&!(z===L[L.length-1]&&o.z==='x')){o.z=z;setZ(o.n,z);navigator.vibrate?.(8)}}
function sizeEnd(ok){const o=dg.size;if(!o)return;dg.size=null;o.n.classList.remove('sizing');document.documentElement.classList.remove('dragging');
  addEventListener('click',e=>{e.stopPropagation();e.preventDefault()},{capture:true,once:true,signal:AbortSignal.timeout(60)});
  if(ok&&o.z!==o.from)saveSize(o.n.dataset.w,o.z);else{if(o.z!==o.from)setZ(o.n,o.from);if(dg.late)changed()}dg.late=false}
document.addEventListener('pointerdown',e=>{if(dg.on||dg.wait||dg.size||e.button)return;const n=e.target.closest('.board>[data-w]');if(!n)return;if(e.target.closest('.rz')){sizeStart(n,e);return}
  if(ui.arrange){if(e.target.closest('.mvb button'))return}else if(!e.target.closest('.wh,h2')||e.target.closest('.wh button,.wh a,.row button'))return;
  dg.wait={n,x:e.clientX,y:e.clientY,id:e.pointerId,touch:e.pointerType!=='mouse',t:0};if(dg.wait.touch)dg.wait.t=setTimeout(()=>dg.wait&&dragStart(),ui.arrange?160:420)});
document.addEventListener('pointermove',e=>{if(dg.size?.id===e.pointerId)return sizeMove(e);if(dg.wait&&e.pointerId===dg.wait.id){const far=Math.hypot(e.clientX-dg.wait.x,e.clientY-dg.wait.y);if(dg.wait.touch){if(far>9){clearTimeout(dg.wait.t);dg.wait=null}}else if(far>6)dragStart()}
  if(dg.on&&e.pointerId===dg.on.id){dg.on.px=e.clientX;dg.on.py=e.clientY}});
document.addEventListener('pointerup',e=>{if(dg.size?.id===e.pointerId)return sizeEnd(true);if(!dg.on||e.pointerId===dg.on.id)dragEnd(true)});document.addEventListener('pointercancel',()=>{sizeEnd(false);dragEnd(false)});
document.addEventListener('touchmove',e=>{if((dg.on||dg.size)&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>{if(dg.on||dg.wait?.touch)e.preventDefault()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(dg.size)sizeEnd(false);else if(dg.on)dragEnd(false);else if(ui.arrange&&!sheet.open){ui.arrange=false;render()}}});
addEventListener('hashchange',()=>{ui.arrange=false;sizeEnd(false);dragEnd(false)});

const HA={
arrange(){ui.arrange=!ui.arrange;render()},
// для клавиатуры и тех, кому неудобно тянуть
wMove(el){const w=el.dataset.v,up=el.dataset.d==='-1',l=[...document.querySelectorAll('.board>[data-w]')],i=l.findIndex(n=>n.dataset.w===w),t=l[i+(up?-1:1)];if(!t)return;
  shiftOthers(()=>up?t.before(l[i]):t.after(l[i]));saveHome(`${wName(w)}: ${up?'раньше':'позже'}`);requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=document.querySelector(`[data-a=wMove][data-v="${w}"][data-d="${up?-1:1}"]`);b?.focus();b?.closest('[data-w]').scrollIntoView({block:'nearest'})}))},
wSize(el){const{v:w,z}=el.dataset;if(sizeOf(w)===z)return;saveSize(w,z);requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=document.querySelector(`[data-a=wSize][data-v="${w}"][data-z="${z}"]`);b?.focus({preventScroll:true});b?.closest('[data-w]').scrollIntoView({block:'nearest'})}))},
wReset(){const{layout,order,sizes,...s}=store.settings();store.act('Обычный порядок и размеры возвращены',[['settings',{...s,k:'settings'}]])},
wOpen(el){location.hash=el.dataset.v},
slp(el){const v=Math.max(0,Math.min(14,(+today().sleep||0)+ +el.dataset.v));setDay({sleep:v},`Сон: ${ru(v)} ч`);medalCheck()},
moodPick(){openSheet(`<h2>Как ты сегодня?</h2><fieldset class="pick"><legend class="soft">Настроение</legend>${MOODS.map((m,i)=>`<label class="row"><input type="radio" name="m" value="${i+1}" ${today().mood===i+1?'checked':''} required>${m}</label>`).join('')}</fieldset>${foot('Сохранить')}`,f=>{const v=+F(f).m;setDay({mood:v},`Настроение: ${MOODS[v-1]}`);medalCheck();return true})},
diarySheet(){openSheet(`<h2>Дневник</h2><label>Что сегодня было важным?<textarea name="j" rows="8" autofocus>${esc(today().journal)}</textarea></label>${foot('Сохранить')}`,f=>{setDay({journal:F(f).j},'Дневник сохранён');return true})}};

// Маленькие виджеты: число, подпись, полоса и одна кнопка
const MP={plan:['cal','keeper'],ch:['medals','goals'],free:['habits','keeper'],diary:['notes','content']};
const MINI={
agent:()=>['Привет!','Спроси что угодно',null,btn('coach','Спросить','data-v="keeper"','deep')],
cal:()=>{const k=key(),n=itemsOn(k).length;return[dt(k).getDate(),nice(k,{weekday:'long'})+(n?`, записей: ${n}`:''),null,btn('new','Добавить',`data-k="${k}"`)]},
money:()=>{const m=month(key().slice(0,7)),b=store.settings().budget;return[cash(m.inc-m.out),'остаток за месяц',b?pct(m.out,b):null,btn('cash','+ Расход','data-v="out"','go')]},
mood:d=>[d.mood?MOODS[d.mood-1]:'Как ты?',d.mood?'сегодня':'ещё не отмечено',null,btn('moodPick',d.mood?'Изменить':'Отметить')],
meal:()=>{const t=sumF(mealsOf(key())),g=goalF();return[ru(Math.round(t.kcal)),`из ${ru(g.kcal)} ккал`,pct(t.kcal,g.kcal),btn('meal','+ Блюдо',`data-k="${key()}"`)]},
water:(d,s)=>[ru(d.water),`из ${ru(s.water)} мл`,pct(d.water,s.water),btn('inc',`+ ${s.cup} мл`,`data-m="water" data-v="${s.cup}"`,'go')],
sleep:(d,s)=>[ru(d.sleep)+' ч',`из ${ru(s.sleep)} ч`,pct(d.sleep,s.sleep),btn('slp','−','data-v="-0.5" aria-label="Меньше на полчаса"')+btn('slp','+','data-v="0.5" aria-label="Больше на полчаса"')],
move:(d,s)=>[ru(d.move),`из ${ru(s.move)} мин`,pct(d.move,s.move),btn('inc','+10 мин','data-m="move" data-v="10"')],
steps:(d,s)=>[ru(d.steps),`из ${ru(s.steps)}`,pct(d.steps,s.steps),btn('inc','+1000','data-m="steps" data-v="1000"')],
read:(d,s)=>[ru(d.read),`из ${ru(s.read)} мин`,pct(d.read,s.read),btn('inc','+10 мин','data-m="read" data-v="10"')],
habits:d=>{const l=store.all('habit').filter(h=>habitOn(h,key())),n=l.filter(h=>d.habits?.[h.id]).length;return l.length?[`${n} из ${l.length}`,'на сегодня',pct(n,l.length),btn('wOpen','Отметить','data-v="habits"')]:['0','пока нет',null,btn('newHabit','Добавить')]},
focus:d=>[`<span id="ft">${ui.focusEnd?'':ui.focusLen+':00'}</span>`,`сегодня ${ru(d.focus)} мин`,null,ui.focusEnd?btn('focusStop','Остановить'):btn('focusGo','Начать','','deep')],
breath:d=>[d.breath?'Готово':'2 мин','вдох и выдох',null,btn('breathe',d.breath?'Ещё раз':'Подышать','','deep')],
goals:()=>{const l=store.all('goal'),n=l.filter(g=>g.done).length;return[l.length-n,'в работе',l.length?pct(n,l.length):null,btn('editGoal','Новая цель')]},
notes:()=>[store.all('note').length,'всего заметок',null,btn('editNote','Записать')],
train:d=>{const p=store.get('plan'),n=p?p.list.filter((_,j)=>wkDone(j)).length:0;return[p?`${n} из ${p.list.length}`:d.wo?'Есть!':'8 мин',p?'по плану':d.wo?'сегодня сделано':'на разминку',p?pct(n,p.list.length):null,btn('wOpen','Открыть','data-v="workouts"','deep')]},
week:()=>{const v=last(7,k=>+store.day(k).move||0);return[ru(v.reduce((a,b)=>a+b,0)),'мин движения за 7 дней',null,spark(v,last(7,k=>nice(k,{weekday:'short',day:'numeric'})),'var(--pink)',52)]},
medals:()=>[earned().length,`из ${MEDALS.length*5}`,pct(earned().length,MEDALS.length*5),btn('wOpen','Смотреть','data-v="medals"')],
own:d=>{const t=store.all('tracker')[0];return t?[ru(d.tr?.[t.id]),esc(t.title)+(t.goal?', из '+ru(t.goal):''),t.goal?pct(d.tr?.[t.id],t.goal):null,btn('tr','−',`data-id="${esc(t.id)}" data-v="-1" aria-label="Меньше"`)+btn('tr','+',`data-id="${esc(t.id)}" data-v="1" aria-label="Больше"`,'deep')]:['0','пока нет',null,btn('editTracker','Добавить')]},
cycle:()=>{const c=cycleInfo(key());return c?['День '+c.n,c.p,null,btn('wOpen','Календарь','data-v="calendar"')]:['—','укажи дату',null,btn('wOpen','Настроить','data-v="options"')]},
plan:()=>{const l=itemsOn(key()).filter(e=>e.task),n=l.filter(e=>e.done?.[key()]).length;return[`${n} из ${l.length}`,'дел сделано',pct(n,l.length),btn('new','Добавить',`data-k="${key()}"`,'deep')]},
ch:()=>[store.all('challenge').filter(c=>Object.keys(c.done||{}).length<c.days).length,'идут сейчас',null,btn('wOpen','Открыть','data-v="goals"')],
free:()=>[store.all('event').filter(e=>!e.date&&!e.done?.any).length,'дел ждут',null,btn('new','Добавить')],
diary:d=>[d.journal?'Есть':'Пусто','запись за сегодня',null,btn('diarySheet',d.journal?'Дописать':'Записать')]};
function mini(w,d,s){const[v,t,p,b]=MINI[w](d,s),[i,a]=MP[w]||[w,WA[w]];
  return`<div class="wh">${prop(i)}${btn('coach',pet(a),`data-v="${a}" aria-label="Спросить агента ${PETS[a][0]}"`,'face')}</div><h2>${wName(w)}</h2><p><span class="big">${v}</span><small class="soft">${t}</small></p>${p==null?'':bar(p,100)}<div class="ma">${b}</div>`}
