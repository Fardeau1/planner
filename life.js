// Живые компаньоны: лицо, настроение по записям и облачко с напоминанием.
// Лицо рисуется поверх тела. calm это родные глаза и рот с картинки, остальные эмоции рисуем сами.
function faceOf(u,e){const[w,h,,eyes,mouth,[x1,y1,x2,y2,mx,my,r0]]=CDRAW[u],ink=u[0]==='L'?'#4B3A5C':'#4A3A36';
  if(e==='calm')return`<g class="ey">${eyes}</g>${mouth}`;
  const D0=Math.hypot(x2-x1,y2-y1),D=Math.max(D0,h*.23),a=Math.atan2(y2-y1,x2-x1),cx=(x1+x2)/2,cy=(y1+y2)/2,U=Math.max(D/85,h*.0034),r=Math.min(Math.max(r0,U*9.5),D*.21),dx=mx-cx,dy=my-cy,lx=dx*Math.cos(a)+dy*Math.sin(a),ly=Math.max(dy*Math.cos(a)-dx*Math.sin(a),U*6),
  n=v=>Math.round(v*10)/10,ln=(d,k=5)=>`<path d="${d}" fill="none" stroke="${ink}" stroke-width="${n(U*k)}" stroke-linecap="round" stroke-linejoin="round"/>`,
  arc=(x,up,s=11)=>ln(`M${n(x-U*s)} ${n(up*U*5)}Q${n(x)} ${n(-up*U*11)} ${n(x+U*s)} ${n(up*U*5)}`,6),
  dot=(x,k=1,big)=>`<circle cx="${n(x)}" cy="0" r="${n(r*k)}" fill="${ink}"/><circle cx="${n(x-r*k*.3)}" cy="${n(-r*k*.35)}" r="${n(r*k*.32)}" fill="#fff"/>${big?`<circle cx="${n(x+r*k*.35)}" cy="${n(r*k*.35)}" r="${n(r*k*.2)}" fill="#fff"/>`:''}`,
  L=-D/2,R=D/2,m=(d,k)=>mx?`<g transform="translate(${n(lx)} ${n(ly)})">${typeof d==='string'?d:ln(d[0],k)}</g>`:'',
  smile=[`M${n(-U*11)} ${n(-U*2)}Q0 ${n(U*11)} ${n(U*11)} ${n(-U*2)}`],
  open=`<path d="M${n(-U*12)} ${n(-U*3)}H${n(U*12)}Q${n(U*11)} ${n(U*13)} 0 ${n(U*13)}T${n(-U*12)} ${n(-U*3)}z" fill="${ink}" stroke="${ink}" stroke-width="${n(U*4)}" stroke-linejoin="round"/><ellipse cx="0" cy="${n(U*8)}" rx="${n(U*6)}" ry="${n(U*4)}" fill="#ff8fa8"/>`,
  brow=ln(`M${n(L-U*9)} ${n(-r-U*5)}L${n(L+U*8)} ${n(-r-U*12)}`,4.5)+ln(`M${n(R+U*9)} ${n(-r-U*5)}L${n(R-U*8)} ${n(-r-U*12)}`,4.5),
  star=x=>`<path transform="translate(${n(x)} 0) scale(${n(U*1.7)})" d="M0-9l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L0 5l-5.600 3 1.200-6.200L-9-2.500l6.300-.8z" fill="#ffd23f" stroke="${ink}" stroke-width="1.800" stroke-linejoin="round"/>`,
  heart=x=>`<path transform="translate(${n(x)} 0) scale(${n(U*1.6)})" d="M0 9C-13 0-9-9-4-9-1-9 0-6 0-5 0-6 1-9 4-9 9-9 13 0 0 9z" fill="#ff5f8f" stroke="${ink}" stroke-width="1.600"/>`,
  z={joy:arc(L,1)+arc(R,1)+m(open),smile:`<g class="ey">${dot(L)+dot(R)}</g>`+m(smile),wink:`<g class="ey">${dot(L)}</g>`+arc(R,1)+m(smile),love:heart(L)+heart(R)+m(smile),proud:star(L)+star(R)+m(open),
    wow:`<g class="ey">${dot(L,1.25,1)+dot(R,1.25,1)}</g>`+m(`<ellipse cx="0" cy="${n(U*4)}" rx="${n(U*6)}" ry="${n(U*8)}" fill="${ink}"/>`),
    sad:`<g class="ey">${dot(L,1.1,1)+dot(R,1.1,1)}</g>`+brow+m([`M${n(-U*10)} ${n(U*7)}Q0 ${n(-U*7)} ${n(U*10)} ${n(U*7)}`]),
    sleepy:arc(L,-1)+arc(R,-1)+m(`<ellipse cx="0" cy="${n(U*3)}" rx="${n(U*5)}" ry="${n(U*6)}" fill="${ink}"/>`)}[e]||'';
  return`<g transform="translate(${n(cx)} ${n(cy)}) rotate(${n(a*180/Math.PI)})">${z}</g>`}

const cheer={},opened=Date.now(),night=h=>h>=23||h<6;
// Когда всё спокойно, лица сменяются каждые двадцать минут и у всех разные
const MOODY=['calm','smile','joy','calm','wink','love','calm','wow','smile','joy'];
function idle(k,n=new Date()){let x=Math.floor(n.getTime()/12e5);for(const c of k)x=(x*31+c.charCodeAt(0))%9973;return MOODY[x%MOODY.length]}
const cut=(t,n=16)=>t.length>n?t.slice(0,n-1).trim()+'…':t;
// Кто за чем следит. Возвращает [эмоция, напоминание] или ничего, если повода нет. h это время дробью: 14.5 = 14:30
const WATCH={
water(d,s,h){const w=+d.water||0;if(w>=s.water)return['proud'];if(h<9||h>=22)return;const from=d.wt||(w?opened:dt(key()).getTime()+9*36e5),gap=(Date.now()-from)/36e5;
  if(gap>=2)return['sad',w?'Попей водички':'Начнём со стакана воды?'];if(gap>=1.5)return['sad']},
meal(d,s,h){const l=mealsOf(key()).length,t=sumF(mealsOf(key())),g=goalF();if(l&&t.kcal>=g.kcal*.8&&t.p>=g.p)return['proud'];if(h>=22)return;
  if(h>=15&&!l)return['sad','Мы сегодня ели?'];if(h>=20&&l<3)return['sad','А что на ужин?'];if(h>=14.5&&l<2)return['sad','Пора пообедать'];if(h>=11&&!l)return['sad','Что на завтрак?']},
sleep(d,s,h){const v=+d.sleep||0;if(h>=22.5||h<5)return['sleepy','Пора отдыхать'];if(!v)return h>=9?['sad','Как спалось сегодня?']:['sleepy'];if(v<s.sleep-2)return['sleepy',h>=18?'Ляжем пораньше?':'Маловато сна'];if(v>=s.sleep-.5)return['joy']},
mood(d,s,h){if(d.mood)return d.mood<3?['sad','Я рядом']:d.mood>4?['joy']:null;if(h>=12&&h<23)return['sad','Как ты сегодня?']},
move(d,s,h){const v=+d.move||0;if(v>=s.move)return['proud'];if(h>=23||d.gentle)return;if(h>=19&&!v)return['sad','Давай разомнёмся'];if(h>=15&&v<s.move/3)return['sad','Пора подвигаться']},
steps(d,s,h){const v=+d.steps||0;if(v>=s.steps)return['proud'];if(h>=22||d.gentle)return;if(h>=17&&v<s.steps*.4)return['sad','Прогуляемся?']},
read(d,s,h){const v=+d.read||0;if(v>=s.read)return['joy'];if(h>=19&&h<23&&!v&&!d.gentle)return['sad','Почитаем немного?']},
breath(d,s,h){if(d.breath)return['joy'];if(d.mood&&d.mood<3)return['wow','Подышим вместе?'];if(h>=15&&h<22)return['sad','Подышим минутку?']},
focus(d){if(ui.focusEnd)return['wow','Я слежу за временем'];if(d.focus)return['joy']},
train(d,s,h){if(d.wo)return['proud'];if(h>=22||d.gentle)return;const k=key(),p=store.get('plan');if(p&&store.all('event').some(e=>e.plan===p.id&&e.date===k&&!e.done?.[k]))return h>=19?['sad','Тренировка ждёт']:h>=12?['sad','Сегодня тренировка']:['wow','Сегодня тренировка'];
  const l=store.all('day').filter(x=>x.wo&&x.date<k).map(x=>x.date).sort().pop();if(l&&l<add(k,-3)&&h>=12)return['sad','Скучаю по тренировкам']},
habits(d,s,h){const l=todayHabits();if(!l.length)return;const n=l.filter(x=>!d.habits?.[x.id]);if(!n.length)return['proud'];if(d.gentle||h>=23)return;const r=Math.max(...n.map(x=>habitRun(x).run));
  if(h>=20&&r>2)return['sad',`Спасём серию ${days(r)}?`];if(h>=17)return['sad',n.length===1?'Осталась одна':`Осталось: ${n.length}`]},
goals(d,s,h){const k=key(),l=store.all('goal').filter(g=>!g.done&&g.due);if(l.some(g=>g.due<k))return['sad','Срок цели прошёл'];if(l.some(g=>g.due<=add(k,3)))return['wow','Срок уже близко']},
ch(d,s,h){const l=store.all('challenge').filter(c=>Object.keys(c.done||{}).length<c.days),n=l.filter(c=>!c.done?.[key()]);if(l.length&&!n.length)return['proud'];if(n.length&&h>=17&&h<23)return['sad','Отметим челлендж?']},
money(d,s,h){const m=month(key().slice(0,7));if(s.budget){if(m.out>s.budget)return['sad','Лимит превышен'];if(m.out>s.budget*.85)return['sad','Лимит уже близко']}if(h>=19&&h<23&&!d.spend?.length)return['sad','Были траты сегодня?']},
diary(d,s,h){if(d.journal||d.eve)return['joy'];if(h>=20&&h<23)return['sad','Расскажи о дне']},
own(d,s,h){const l=store.all('tracker').filter(t=>t.goal);if(!l.length)return;if(l.every(t=>(+d.tr?.[t.id]||0)>=t.goal))return['proud'];if(h>=19&&h<23)return['sad','Отметим трекер?']},
cal(d,s,h){const k=key(),l=itemsOn(k),t=l.filter(e=>e.task),n=t.filter(e=>!e.done?.[k]),at=e=>+e.time.slice(0,2)+e.time.slice(3,5)/60;if(t.length&&!n.length)return['proud'];if(h>=23)return;
  const near=l.filter(e=>e.time&&!e.done?.[k]).find(e=>at(e)>h&&at(e)-h<=1);if(near)return['wow','Скоро: '+cut(near.title||'событие')];
  const late=n.filter(e=>e.time&&at(e)<h-.5).length;if(late&&!d.gentle)return['sad',late===1?'Одно дело ждёт':`Ждут дела: ${late}`];if(h>=18&&n.length&&!d.gentle)return['sad',`Осталось дел: ${n.length}`]},
health(d,s,h){const l=['water','sleep','move','steps','mood'].filter(wOn).map(k=>WATCH[k](d,s,h)?.[0]);if(l.filter(e=>e==='sad').length>1)return['sad'];if(l.filter(e=>e==='proud'||e==='joy').length>2)return['proud']}};
WATCH.plan=WATCH.cal;WATCH.week=(d,s,h)=>WATCH.health(d,s,h);
// Что чувствует компаньон прямо сейчас
const feel=k=>{const r=feel0(k);return r[0]==='sleepy'&&up(k)?['smile',r[1]]:r};
function feel0(k){const n=new Date(),h=n.getHours()+n.getMinutes()/60;if(k==='hope')return hopeOpen()?['joy']:[['smile','joy','love','wink'][Math.floor(n.getTime()/12e5)%4]];if(!store.ready)return['calm'];
  const r=WATCH[k]?.(store.day(key()),store.norms(),h);if(r&&r[0]==='sad'&&k!=='mood'&&Date.now()-(cheer[k]||0)<6e5)return['joy'];
  if(Date.now()-(cheer[k]||0)<6e5&&!r)return['joy'];return r||[night(h)&&dozes(k)?'sleepy':idle(k,n)]}
// Ночью дремлет примерно каждый четвёртый, остальные бодрствуют. Кого разбудили нажатием, тот не спит ещё 20 минут
const awake={},up=k=>Date.now()-(awake[k]||0)<12e5,dozes=k=>[...k].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,7)%4===0;
function comp(k,cls=''){const u=COMP[k]||COMP.more,[w,h]=CDRAW[u],[e]=feel(k);
  return`<span class="pet cmp ${u[0]==='L'?'lie':''} c-${k} ${cls}" data-q="${k}" data-e="${e}" style="--r:${(w/h).toFixed(3)}" aria-hidden="true"><span class="bob"><img alt="" draggable="false" src="${csrc(u)}"><svg class="fc" viewBox="0 0 ${w} ${h}">${faceOf(u,e)}</svg></span><i class="zz">z</i><i class="zz">z</i><i class="zz">z</i><span class="emo">${EMO}</span></span>`}
// Облачко рядом с компаньоном
const cloudy=(k,cls='')=>{const t=feel(k)[1];return`<p class="cl ${cls}" data-cl="${k}" ${t?'':'hidden'}>${esc(t||'')}</p>`};
// Время идёт и без новых записей: раз в минуту меняем только то, что изменилось
function relive(){if(document.hidden||dg.on||dg.size)return;const f={},get=k=>f[k]??=feel(k);
  document.querySelectorAll('#main .cmp[data-q]').forEach(n=>{const[e]=get(n.dataset.q);if(e!==n.dataset.e){n.dataset.e=e;n.querySelector('.fc').innerHTML=faceOf(COMP[n.dataset.q]||COMP.more,e)}});
  document.querySelectorAll('#main [data-cl]').forEach(n=>{const t=get(n.dataset.cl)[1]||'';if(t!==n.textContent){n.textContent=t;n.hidden=!t}})}
setInterval(relive,6e4);document.addEventListener('visibilitychange',relive);

// Движения: у каждого свой набор из четырёх. Раз в несколько секунд кто-то один на экране потягивается, переворачивается или дремлет
const mid={transformOrigin:'50% 50%'},T=(t,o)=>({transform:t,offset:o}),M=(t,o)=>({...mid,...T(t,o)});
const ACTS={
stretch:[2400,[T('none',0),T('scale(1.09,.88)',.25),T('scale(1.1,.87)',.6),T('scale(.96,1.05)',.8),T('none',1)]],
flip:[6200,[T('none',0),T('scale(.08,1.04)',.05),T('scaleX(-1)',.1),T('scaleX(-1)',.88),T('scale(-.08,1.04)',.94),T('none',1)]],
belly:[5200,[M('none',0),M('rotate(-14deg)',.08),M('rotate(180deg)',.24),M('rotate(172deg)',.38),M('rotate(188deg)',.5),M('rotate(172deg)',.62),M('rotate(180deg)',.76),M('rotate(374deg)',.92),M('rotate(360deg)',1)],'joy'],
hop:[1500,[T('none',0),T('scale(1.08,.9)',.12),T('translateY(-14%) scale(.96,1.05)',.34),T('scale(1.06,.93)',.52),T('translateY(-7%)',.7),T('scale(1.03,.97)',.86),T('none',1)],'smile'],
sway:[3600,[T('none',0),T('rotate(-6deg)',.2),T('rotate(6deg)',.45),T('rotate(-5deg)',.7),T('rotate(3deg)',.87),T('none',1)]],
giggle:[1700,[T('none',0),...[1,2,3,4,5,6,7].map(i=>T(`translateX(${i%2?-2:2}%) rotate(${i%2?-2:2}deg)`,i/8)),T('none',1)],'joy'],
nap:[6400,[T('none',0),T('scale(1.04,.93)',.12),T('scale(1.02,.97)',.34),T('scale(1.05,.92)',.56),T('scale(1.02,.97)',.78),T('scale(.97,1.05)',.92),T('none',1)],'sleepy'],
bow:[2600,[T('none',0),T('rotate(13deg) scale(1,.96)',.25),T('rotate(13deg) scale(1,.96)',.6),T('none',1)],'smile'],
sit:[4200,[T('none',0),T('scale(1.09,.82)',.12),T('scale(1.07,.85)',.5),T('scale(1.09,.82)',.84),T('scale(.96,1.05)',.93),T('none',1)]],
spin:[1500,[T('none',0),T('translateY(-9%) scaleX(0)',.25),T('translateY(-11%) scaleX(-1)',.5),T('translateY(-7%) scaleX(0)',.75),T('none',1)],'joy'],
look:[4200,[T('none',0),T('translateX(-3%) rotate(-3deg)',.15),T('translateX(-3%) rotate(-3deg)',.42),T('translateX(3%) rotate(3deg)',.58),T('translateX(3%) rotate(3deg)',.84),T('none',1)],'wow']};
const MOVES={cal:'stretch look flip nap',money:'giggle belly flip stretch',meal:'sway hop belly look',water:'flip belly sway giggle',sleep:'nap flip belly stretch',mood:'giggle look flip hop',move:'hop flip stretch belly',train:'stretch hop belly giggle',habits:'flip giggle hop belly',goals:'hop belly stretch look',notes:'stretch nap flip belly',diary:'nap look belly giggle',read:'nap look flip stretch',health:'hop giggle flip nap',
steps:'sway hop spin look',breath:'sway stretch nap look',week:'spin look giggle sit',plan:'bow look sit hop',cycle:'giggle sway sit spin',focus:'look bow stretch sit',medals:'spin hop bow giggle',own:'hop sway look sit',agent:'spin sway bow hop',links:'giggle hop look sit',options:'look bow nap stretch',more:'sit nap look sway',free:'nap sit hop sway',ch:'hop spin bow stretch',save:'look sway bow nap'};
let lastAct='';
const running=new WeakMap(),drawF=(n,e)=>{n.querySelector('.fc').innerHTML=faceOf(COMP[n.dataset.q]||COMP.more,e)};
function act1(n,name,look){const[ms,f,e]=ACTS[name],mood=n.dataset.e,to=look||(mood!=='sad'&&e),was=running.get(n);running.delete(n);was?.cancel();n.dataset.on=name;if(to)drawF(n,to);
  const an=still.matches?n.animate([{opacity:1},{opacity:1}],2200):n.querySelector('.bob').animate(f,{duration:ms,easing:'ease-in-out'});running.set(n,an);
  const done=()=>{if(running.get(n)!==an)return;running.delete(n);delete n.dataset.on;drawF(n,n.dataset.e)};an.finished.then(done,done)}
// Нажали на компаньона: он просыпается или радуется поглаживанию. Реакции идут по кругу и не повторяются подряд
const PETTED=[['giggle','joy'],['hop','love'],['sway','wink'],['spin','proud'],['stretch','love'],['flip','joy'],['look','wow'],['belly','joy']];let petN=0;
function petIt(n){const q=n.dataset.q,slept=n.dataset.e==='sleepy'||n.dataset.on==='nap';awake[q]=Date.now();
  if(slept){document.querySelectorAll(`#main .cmp[data-q="${q}"]`).forEach(x=>{x.dataset.e=feel(q)[0];drawF(x,x.dataset.e)});act1(n,'hop','wow')}
  else{const l=PETTED[petN++%PETTED.length];act1(n,l[0],l[1])}party(n,9,'mood')}
document.addEventListener('click',e=>{const n=e.target.closest?.('#main .cmp[data-q]');if(n&&!n.closest('.hopeb,.arr'))petIt(n)});
// Пустое место виджета открывает его раздел
const OPENS={plan:'calendar',free:'calendar',agent:'coaches'},opensTo=w=>{const t=OPENS[w]||secOf(w);return t&&t!=='today'&&secOn(t)?t:''};
let typing=false;document.addEventListener('pointerdown',()=>{typing=!!document.activeElement?.matches?.('input,textarea,select')},true);
document.addEventListener('click',e=>{const n=e.target.closest?.('.board>[data-w]');if(!n||typing||document.querySelector('.arr')||String(getSelection()))return;
  if(e.target.closest('a,button,input,textarea,select,label,summary,form,canvas,[data-a],[data-tip],[role=slider],.slide,.cmp'))return;const t=opensTo(n.dataset.w);if(t)go(t)});
setInterval(()=>{if(document.hidden||still.matches||dg.on||dg.size||sheet.open)return;
  const l=[...document.querySelectorAll('#main .cmp[data-q]')].filter(n=>{if(n.dataset.on||n.dataset.q===lastAct||n.closest('.hope,.hopeb'))return false;const r=n.getBoundingClientRect();return r.width&&r.top>60&&r.bottom<innerHeight});
  if(!l.length){lastAct='';return}const n=l[Math.floor(Math.random()*l.length)],s=(MOVES[n.dataset.q]||MOVES.more).split(' ');lastAct=n.dataset.q;act1(n,s[Math.floor(Math.random()*s.length)])},2800);
