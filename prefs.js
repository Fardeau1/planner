// Что показывать: разделы, виджеты и компаньоны. Выключенное только прячется, записи остаются на месте.
const SECW={today:['plan','free','focus'],calendar:['cal','cycle'],coaches:['agent'],money:['money'],food:['meal'],notes:['notes'],diary:['diary'],goals:['goals','ch'],habits:['habits'],health:['water','sleep','move','steps','mood','read','breath','own','week'],workouts:['train'],medals:['medals'],links:[],options:[]};
const secOf=w=>Object.keys(SECW).find(k=>SECW[k].includes(w));
const secOn=k=>!(store.settings().off||[]).includes(k);
const wPick=w=>FIXED[w]?!(store.settings().offw||[]).includes(w):store.settings().widgets.includes(w);
const wOn=w=>secOn(secOf(w))&&wPick(w);
// Где компаньона нет, пока его не включили. Виджеты по имени, разделы с решёткой: #money
const NOCOMP=['habits','goals','notes','steps','free','focus','read','own','medals'];
const noComp=()=>store.settings().nocomp||NOCOMP,cOn=k=>!noComp().includes(k);
const wComp=(w,cls)=>cOn(w)?comp(w,cls):'',wCloud=(w,cls)=>cOn(w)?cloudy(w,cls):'';
const putPrefs=(label,o)=>store.act(label,[['settings',{...store.settings(),k:'settings',...o}]]);
const flipIn=(l,k)=>l.includes(k)?l.filter(x=>x!==k):[...l,k];
const sw2=(a,v,n,on,sub='')=>`<label class="sw"><span class="g">${n}${sub?`<small>${sub}</small>`:''}</span><input type="checkbox" role="switch" id="sw-${a}-${v.replace('#','s-')}" data-a="${a}" data-v="${v}" ${on?'checked':''}></label>`;
const wAny=w=>FIXED[w]||WIDGETS[w],OPTS={main:'Основное',look:'Вид',show:'Виджеты и разделы',comp:'Компаньоны'};
const optTabs=()=>`<div class="seg opts" role="group" aria-label="Настройки">${Object.entries(OPTS).map(([k,n])=>btn('optTab',n,`data-v="${k}" ${press((ui.opt||'main')===k)}`)).join('')}</div>`;
// Карточки раскладываются по столбцам одинаковой высоты: каждая следующая идёт в самый короткий, остаток делят карточки
const prefCols=()=>Math.max(1,Math.floor((($('#main .w')?.clientWidth||innerWidth)-54)/300));
function packPrefs(l){const c=Array.from({length:prefCols()},()=>({h:0,t:''}));for(const x of l){const m=c.reduce((a,b)=>b.h<a.h?b:a);m.t+=x;m.h+=2+(x.match(/role="switch"/g)||[]).length}return`<div class="prefs" data-n="${c.length}">${c.map(x=>`<div>${x.t}</div>`).join('')}</div>`}
addEventListener('resize',()=>{const p=$('.prefs');if(p&&+p.dataset.n!==prefCols())render()});
const OPT={
look(s){return`<section class="pan"><h2>Тема</h2><div class="row">${Object.entries(LOOKS).map(([k,n])=>btn('look',n,`data-v="${k}" ${press((s.look||'dark')===k)}`,(s.look||'dark')===k?'deep':'')).join('')}</div><h2>Цвет</h2><div class="skins">${Object.entries(SKINS).map(([k,n])=>`<button type="button" data-a="skin" data-v="${k}" ${press((SKINS[s.skin]?s.skin:'garden')===k)}><i data-skin="${k}"></i>${n}</button>`).join('')}</div></section>
  <section class="pan"><h2>Меню</h2><p class="soft">Разделы можно переставить как удобно. На компьютере их можно тянуть прямо в меню слева.</p><div class="row">${btn('navEdit','Порядок разделов')}</div><div class="navsw">${sw2('navMin','x','Свернуть меню слева до иконок',s.navMin)}</div></section>`},
show(s){return`<p class="soft">Выключенный раздел пропадает из меню вместе со своими виджетами. Записи не удаляются: включи обратно, и всё будет на месте.</p>${packPrefs(TABS.filter(([k])=>k!=='options').map(([k,n])=>{const on=secOn(k),l=SECW[k];return`<section class="pan"><div class="ph2">${ic(k)}${k==='today'?`<b class="g">${n}</b>`:sw2('secOff',k,`<b>${n}</b>`,on)}</div>${l.length?`<div class="sub" ${on?'':'inert'}>${l.map(w=>sw2('wOff',w,wAny(w),wPick(w),w==='cycle'&&!s.cycle?'Сначала включи цикл в «Основном»':'')).join('')}</div>`:''}</section>`}))}`},
comp(){const w=Object.entries(SECW).flatMap(([,l])=>l).filter(wOn),t=TABS.filter(([k])=>k!=='today'&&secOn(k)),row=(k,c,n)=>`<div class="crow ${cOn(k)?'':'no'}"><span class="cpic">${comp(c)}</span>${sw2('cOff',k,n,cOn(k))}</div>`;
  return`<p class="soft">Выбери, где нужен компаньон. Вместе с ним включаются и напоминания в облачке.</p><div class="row">${btn('cAll','Включить везде','data-v="on"')}${btn('cAll','Убрать везде','data-v="off"')}${btn('cAll','Как было','data-v="def"','txt')}</div><section class="pan"><h2>На виджетах</h2><div class="crows">${row('hope','hope','Напутствие на день')}${w.map(k=>row(k,k,wAny(k))).join('')}</div></section><section class="pan"><h2>В разделах</h2><div class="crows">${t.map(([k,n])=>row('#'+k,TABC[k]||k,n)).join('')}</div></section>`}};
const PA={optTab(el){ui.opt=el.dataset.v;render();scrollTo(0,0)},
secOff(el){const k=el.dataset.v,on=el.checked,n=TABS.find(t=>t[0]===k)[1];putPrefs(`${n}: ${on?'раздел снова в меню':'раздел спрятан, записи сохранены'}`,{off:flipIn(store.settings().off||[],k)})},
wOff(el){const w=el.dataset.v,s=store.settings(),on=!wPick(w);putPrefs(`${wAny(w)}: ${on?'виджет включён':'виджет убран, записи сохранены'}`,FIXED[w]?{offw:flipIn(s.offw||[],w)}:{widgets:on?Object.keys(WIDGETS).filter(x=>x===w||s.widgets.includes(x)):s.widgets.filter(x=>x!==w)})},
cOff(el){const k=el.dataset.v,on=!cOn(k);putPrefs(on?'Компаньон включён':'Компаньон убран',{nocomp:flipIn(noComp(),k)})},
cAll(el){const v=el.dataset.v,all=['hope',...Object.values(SECW).flat(),...TABS.map(t=>'#'+t[0])];putPrefs(v==='on'?'Компаньоны включены везде':v==='off'?'Компаньоны убраны':'Компаньоны как было',{nocomp:v==='on'?[]:v==='off'?all:[...NOCOMP]})},
// меню сворачивается только у себя, даже в чужом общем разделе
navMin(){const was=store.own.get('settings'),s={...(was||store.settings()),k:'settings'};s.navMin=!s.navMin;store.write([['settings',s]],null)}};
