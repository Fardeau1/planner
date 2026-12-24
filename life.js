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
    cry:arc(L,-1,12)+arc(R,-1,12)+brow+m(`<path d="M${n(-U*11)} ${n(U*12)}Q${n(-U*11)} ${n(-U*4)} 0 ${n(-U*4)}T${n(U*11)} ${n(U*12)}Q0 ${n(U*6)} ${n(-U*11)} ${n(U*12)}z" fill="${ink}" stroke="${ink}" stroke-width="${n(U*3)}" stroke-linejoin="round"/>`),
    sleepy:arc(L,-1)+arc(R,-1)+m(`<ellipse cx="0" cy="${n(U*3)}" rx="${n(U*5)}" ry="${n(U*6)}" fill="${ink}"/>`)}[e]||'',
  tear=(x,y,c)=>`<path class="tear ${c}" transform="translate(${n(x)} ${n(y+U*8)})" style="--d:${n(U*46)}px" d="M0 0C${n(U*8)} ${n(U*12)} ${n(U*9)} ${n(U*15)} ${n(U*9)} ${n(U*19)}A${n(U*9)} ${n(U*9)} 0 0 1 ${n(-U*9)} ${n(U*19)}C${n(-U*9)} ${n(U*15)} ${n(-U*8)} ${n(U*12)} 0 0z" fill="#5cc4ff" stroke="#fff" stroke-width="${n(U*2)}"/>`;
  return`<g transform="translate(${n(cx)} ${n(cy)}) rotate(${n(a*180/Math.PI)})">${z}</g>${e==='cry'?tear(x1,y1,'')+tear(x2,y2,'t2'):''}`}

const cheer={},opened=Date.now(),night=h=>h>=23||h<6;
// Когда всё спокойно, лица сменяются каждые двадцать минут и у всех разные
const MOODY=['calm','smile','joy','calm','wink','love','calm','wow','smile','joy'];
function idle(k,n=new Date()){let x=Math.floor(n.getTime()/12e5);for(const c of k)x=(x*31+c.charCodeAt(0))%9973;return MOODY[x%MOODY.length]}
const cut=(t,n=16)=>t.length>n?t.slice(0,n-1).trim()+'…':t;
// Кто за чем следит. Возвращает [эмоция, напоминание] или ничего, если повода нет. h это время дробью: 14.5 = 14:30
const WATCH={
water(d,s,h){const w=+d.water||0;if(w>=s.water)return['proud'];if(h<9||h>=22)return;const from=d.wt||(w?opened:dt(key()).getTime()+9*36e5),gap=(Date.now()-from)/36e5;
  if(gap>=2)return['cry',w?'Попей водички':'Начнём со стакана воды?'];if(gap>=1.5)return['sad']},
meal(d,s,h){const l=mealsOf(key()).length,t=sumF(mealsOf(key())),g=goalF();if(l&&t.kcal>=g.kcal*.8&&t.p>=g.p)return['proud'];if(h>=22)return;
  if(h>=15&&!l)return['cry','Мы сегодня ели?'];if(h>=20&&l<3)return['sad','А что на ужин?'];if(h>=14.5&&l<2)return['sad','Пора пообедать'];if(h>=11&&!l)return['sad','Что на завтрак?']},
sleep(d,s,h){const v=+d.sleep||0;if(h>=22.5||h<5)return['sleepy','Пора отдыхать'];if(!v)return h>=9?['sad','Как спалось?']:['sleepy'];if(v<s.sleep-2)return['sleepy',h>=18?'Ляжем пораньше?':'Маловато сна'];if(v>=s.sleep-.5)return['joy']},
mood(d,s,h){if(d.mood)return d.mood<3?['sad','Я рядом']:d.mood>4?['joy']:null;if(h>=12&&h<23)return['sad','Как ты сегодня?']},
move(d,s,h){const v=+d.move||0;if(v>=s.move)return['proud'];if(h>=23||d.gentle)return;if(h>=19&&!v)return['cry','Давай разомнёмся'];if(h>=15&&v<s.move/3)return['sad','Пора подвигаться']},
steps(d,s,h){const v=+d.steps||0;if(v>=s.steps)return['proud'];if(h>=22||d.gentle)return;if(h>=17&&v<s.steps*.4)return['sad','Прогуляемся?']},
read(d,s,h){const v=+d.read||0;if(v>=s.read)return['joy'];if(h>=19&&h<23&&!v&&!d.gentle)return['sad','Почитаем немного?']},
breath(d,s,h){if(d.breath)return['joy'];if(d.mood&&d.mood<3)return['wow','Подышим вместе?']},
focus(d){if(ui.focusEnd)return['wow','Я слежу за временем'];if(d.focus)return['joy']},
train(d,s,h){if(d.wo)return['proud'];if(h>=22||d.gentle)return;const k=key(),p=store.get('plan');if(p&&store.all('event').some(e=>e.plan===p.id&&e.date===k&&!e.done?.[k]))return h>=19?['cry','Тренировка ждёт']:h>=12?['sad','Сегодня тренировка']:['wow','Сегодня тренировка'];
  const l=store.all('day').filter(x=>x.wo&&x.date<k).map(x=>x.date).sort().pop();if(l&&l<add(k,-3)&&h>=12)return['sad','Скучаю по тренировкам']},
habits(d,s,h){const l=todayHabits();if(!l.length)return;const n=l.filter(x=>!d.habits?.[x.id]);if(!n.length)return['proud'];if(d.gentle||h>=23)return;const r=Math.max(...n.map(x=>habitRun(x).run));
  if(h>=20&&r>2)return['cry',`Спасём серию ${days(r)}?`];if(h>=17)return['sad',n.length===1?'Осталась одна':`Осталось: ${n.length}`]},
goals(d,s,h){const k=key(),l=store.all('goal').filter(g=>!g.done&&g.due);if(l.some(g=>g.due<k))return['sad','Срок цели прошёл'];if(l.some(g=>g.due<=add(k,3)))return['wow','Срок уже близко']},
ch(d,s,h){const l=store.all('challenge').filter(c=>Object.keys(c.done||{}).length<c.days),n=l.filter(c=>!c.done?.[key()]);if(l.length&&!n.length)return['proud'];if(n.length&&h>=17&&h<23)return['sad','Отметим челлендж?']},
money(d,s,h){const m=month(key().slice(0,7));if(s.budget){if(m.out>s.budget)return['cry','Лимит превышен'];if(m.out>s.budget*.85)return['sad','Лимит уже близко']}if(h>=20&&h<23&&m.rows.length&&!d.spend?.length)return['sad','Запишем траты?']},
diary(d,s,h){if(d.journal||d.eve)return['joy'];if(h>=20&&h<23)return['sad','Расскажи о дне']},
own(d,s,h){const l=store.all('tracker').filter(t=>t.goal);if(!l.length)return;if(l.every(t=>(+d.tr?.[t.id]||0)>=t.goal))return['proud'];if(h>=19&&h<23)return['sad','Отметим трекер?']},
cal(d,s,h){const k=key(),l=itemsOn(k),t=l.filter(e=>e.task),n=t.filter(e=>!e.done?.[k]),at=e=>+e.time.slice(0,2)+e.time.slice(3,5)/60;if(t.length&&!n.length)return['proud'];if(h>=23)return;
  const near=l.filter(e=>e.time&&!e.done?.[k]).find(e=>at(e)>h&&at(e)-h<=1);if(near)return['wow','Скоро: '+cut(near.title||'событие')];
  const late=n.filter(e=>e.time&&at(e)<h-.5).length;if(late&&!d.gentle)return['sad',late===1?'Одно дело ждёт':`Ждут дела: ${late}`];if(h>=18&&n.length&&!d.gentle)return['sad',`Осталось дел: ${n.length}`]},
health(d,s,h){const l=['water','sleep','move','steps','mood'].map(k=>WATCH[k](d,s,h)?.[0]);if(l.filter(e=>e==='cry').length)return['sad'];if(l.filter(e=>e==='proud'||e==='joy').length>2)return['proud']}};
WATCH.plan=WATCH.cal;WATCH.week=WATCH.health;
// Что чувствует компаньон прямо сейчас
function feel(k){const n=new Date(),h=n.getHours()+n.getMinutes()/60;if(k==='hope')return hopeOpen()?['joy']:[['smile','joy','love','wink'][Math.floor(n.getTime()/12e5)%4]];if(!store.ready)return['calm'];
  const r=WATCH[k]?.(store.day(key()),store.norms(),h);if(r&&/^(cry|sad)$/.test(r[0])&&k!=='mood'&&Date.now()-(cheer[k]||0)<6e5)return['joy'];
  if(Date.now()-(cheer[k]||0)<6e5&&!r)return['joy'];return r||[night(h)?'sleepy':idle(k,n)]}
function comp(k,cls=''){const u=COMP[k]||COMP.more,[w,h]=CDRAW[u],[e]=feel(k);
  return`<span class="pet cmp ${u[0]==='L'?'lie':''} c-${k} ${cls}" data-q="${k}" data-e="${e}" style="--r:${(w/h).toFixed(3)}" aria-hidden="true"><span class="bob"><img alt="" draggable="false" src="${csrc(u)}"><svg class="fc" viewBox="0 0 ${w} ${h}">${faceOf(u,e)}</svg></span><i class="zz">z</i><i class="zz">z</i><i class="zz">z</i><span class="emo">${EMO}</span></span>`}
// Облачко рядом с компаньоном
const cloudy=(k,cls='')=>{const t=feel(k)[1];return`<p class="cl ${cls}" data-cl="${k}" ${t?'':'hidden'}>${esc(t||'')}</p>`};
// Время идёт и без новых записей: раз в минуту меняем только то, что изменилось
function relive(){if(document.hidden||dg.on||dg.size)return;const f={},get=k=>f[k]??=feel(k);
  document.querySelectorAll('#main .cmp[data-q]').forEach(n=>{const[e]=get(n.dataset.q);if(e!==n.dataset.e){n.dataset.e=e;n.querySelector('.fc').innerHTML=faceOf(COMP[n.dataset.q]||COMP.more,e)}});
  document.querySelectorAll('#main [data-cl]').forEach(n=>{const t=get(n.dataset.cl)[1]||'';if(t!==n.textContent){n.textContent=t;n.hidden=!t}})}
setInterval(relive,6e4);document.addEventListener('visibilitychange',relive);
