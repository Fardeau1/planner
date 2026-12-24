// Действия, окна, тренировки, импорт и запуск.
$('#defs').innerHTML=petDefs()+fxDefs();
const sheet=$('#sheet');let onClose=null,sheetSave=null;
function openSheet(html,save){sheetSave=save||null;sheet.innerHTML=`<form data-f="sheet">${html}</form>`;if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
sheet.addEventListener('close',()=>{document.body.append($('#toast'));onClose?.();onClose=null;sheet.replaceChildren()});
const foot=(ok='Сохранить',del)=>`<div class="row"><button class="go">${ok}</button>${btn('close','Закрыть')}${del?btn(del,'Удалить','','txt end'):''}</div>`;
const F=f=>Object.fromEntries(new FormData(f));
const opts=(o,v)=>Object.entries(o).map(([k,n])=>`<option value="${k}" ${k===v?'selected':''}>${n}</option>`).join('');
const inp=(n,l,v='',a='')=>`<label>${l}<input name="${n}" id="f-${n}" value="${esc(v)}" ${a}></label>`;
let cur=null;
const today=()=>store.day(key());
const setDay=(p,label,quiet,k=key())=>store.act(label,[patchDay(k,p)],quiet);
const save=(id,o,label)=>store.act(label,[[id,o]]);
const liOf=el=>el.closest('[data-id]');

function eventForm(e,k){cur=e?.id||null;const v={task:true,title:'',date:k==null?'':k,time:'',end:'',cat:'other',repeat:'none',remind:'',...e};
  openSheet(`<h2>${e?'Изменить':'Новое дело'}</h2>${inp('title','Название',v.title,'required maxlength="300" autofocus')}<div class="two"><label>Вид<select name="task" id="f-task"><option value="1" ${v.task?'selected':''}>Дело с отметкой</option><option value="" ${v.task?'':'selected'}>Событие</option></select></label><label>Категория<select name="cat" id="f-cat">${opts(CATS,v.cat)}</select></label>${inp('date','День',v.date,'type="date"')}${inp('time','Начало',v.time,'type="time"')}${inp('end','Конец',v.end,'type="time"')}<label>Повтор<select name="repeat" id="f-repeat">${opts(REP,v.repeat)}</select></label><label>Напомнить<select name="remind" id="f-remind">${opts({'':'Нет',0:'В начале',10:'За 10 минут',30:'За 30 минут',60:'За час',1440:'За день'},String(v.remind??''))}</select></label></div><label class="ck"><input type="checkbox" name="main" ${v.main?'checked':''}>Важное</label><label class="ck"><input type="checkbox" name="fix" ${v.fix||(e&&!e.task)?'checked':''}>Время не двигать</label>${e?.date?`<div class="row">${btn('toTomorrow','Перенести на завтра')}${e.repeat&&e.repeat!=='none'?btn('skip','Пропустить этот раз',`data-k="${esc(k)}"`):''}</div>`:''}${foot('Сохранить',e&&'delCur')}`,
  f=>{const x=F(f);if((x.time||x.repeat!=='none')&&!x.date)x.date=key();const o={...(e?strip(e):{k:'event',done:{}}),...x,title:x.title.trim(),task:!!x.task,main:!!x.main,fix:!!x.fix,remind:x.remind===''?'':+x.remind};
    if(e&&!e.date&&o.date&&o.done?.any)o.done={};return save(cur||newId(),o,`${o.title}: ${o.date?'календарь, '+when(o.date):'без даты'}`)})}
function finish(ids,label){ // переносы сразу нескольких дел
  store.act(label,ids)}
const setDate=(e,d)=>[e.id,{...strip(e),date:d}];

// Правка одного раза: у повторяющегося дела этот день пропускается и появляется отдельная копия
function moved(e,id,p){const{id:_,...o}=clone(e),k=key();return(o.repeat||'none')==='none'?[[id,{...o,...p}]]:[[id,{...o,skip:{...o.skip,[k]:true}}],[newId(),{...o,date:k,repeat:'none',skip:{},done:{},until:'',...p}]]}
function moveOne(e,id,p,t){if(e)store.act(`${e.title}: ${t}`,moved(e,id,p))}

const A={
close(){sheet.close()},
edit(el){const l=liOf(el),e=store.get(l.dataset.id);if(e)eventForm({id:l.dataset.id,...e},l.dataset.k==='any'?'':l.dataset.k)},
new(el){eventForm(null,el.dataset.k||'')},
done(el){const l=liOf(el),e=store.get(l.dataset.id),k=l.dataset.k;if(!e)return;if(e.wk!=null&&!e.done?.[k]){const p=store.get('plan');}
  const o=strip(e);o.done={...o.done};o.done[k]?delete o.done[k]:o.done[k]=true;save(l.dataset.id,o,o.done[k]?`Сделано: ${e.title}`:`Снова в плане: ${e.title}`);medalCheck()},
toTomorrow(){const e=store.get(cur);if(!e)return;const t=add(key(),1);save(cur,{...strip(e),date:t},`${e.title}: завтра`);sheet.close()},
skip(el){const e=store.get(cur);save(cur,{...strip(e),skip:{...e.skip,[el.dataset.k]:true}},`${e.title}: пропущено ${when(el.dataset.k)}`);sheet.close()},
delCur(){const e=store.get(cur);if(store.act(`Удалено: ${e?.title||'запись'}`,[[cur,null]]))sheet.close()},
tailsToday(){const t=tails();finish(t.map(e=>setDate(e,key())),`Перенесено на сегодня: ${t.length}`)},
tailsFree(){const t=tails();finish(t.map(e=>[e.id,{...strip(e),date:'',time:''}]),`Без даты: ${t.length}`)},
mood(el){setDay({mood:+el.dataset.v},`Настроение: ${MOODS[el.dataset.v-1]}`);medalCheck()},
gentle(){const k=key(),l=itemsOn(k).filter(e=>e.task&&!e.done?.[k]).sort((a,b)=>(b.main?1:0)-(a.main?1:0)),rest=l.slice(3),mv=rest.filter(e=>(e.repeat||'none')==='none');
  store.act(`Спокойный день. На завтра: ${mv.length}`,[patchDay(k,{gentle:true,moved:rest.map(e=>e.id)}),...mv.map(e=>setDate(e,add(k,1))),...rest.filter(e=>!mv.includes(e)).map(e=>[e.id,{...strip(e),skip:{...e.skip,[k]:true}}])]);medalCheck()},
fullDay(){const k=key(),t=add(k,1),ch=[];for(const id of today().moved||[]){const e=store.get(id);if(!e)continue;if((e.repeat||'none')==='none'){if(e.date===t&&!e.done?.[t])ch.push([id,{...e,date:k}])}else{const skip={...e.skip};delete skip[k];ch.push([id,{...e,skip}])}}store.act('Полный день вернулся',[patchDay(k,{gentle:false,moved:[]}),...ch])},
openDay(el){ui.day=el.dataset.k;ui.month=ui.day.slice(0,7);go('calendar');render()},
slip(el){moveOne(store.get(el.dataset.id),el.dataset.id,{date:add(key(),1)},'завтра')},
shiftDay(){openSheet(`<h2>Сдвинуть остаток дня</h2><p>Несделанные дела со временем уедут позже. Те, у которых отмечено «Время не двигать», останутся на месте.</p><label>На сколько<select name="n">${opts({15:'15 минут',30:'30 минут',60:'1 час',120:'2 часа'},'30')}</select></label>${foot('Сдвинуть')}`,f=>{const n=+F(f).n,k=key();let late=0;const ch=[];
  for(const e of itemsOn(k)){if(!e.task||!e.time||e.fix||e.done?.[k])continue;const a=mins(e.time)+n;if(a>=1440){late++;continue}const p={time:hhmm(a),end:e.end?hhmm(Math.min(1439,mins(e.end)+n)):''};ch.push(...moved(e,e.id,p))}
  if(!ch.length){toast('Сдвигать нечего');return false}return store.act(`День сдвинут на ${n} мин${late?`. За полночь не поместилось: ${late}`:''}`,ch)})},
cycleNew(){store.act('Дата цикла обновлена',[['settings',{...store.settings(),k:'settings',cycleStart:key()}]])},
gv(el){ui.gv=el.dataset.v;render()},span(el){ui.span=el.dataset.v;render()},year(el){ui.year+=+el.dataset.v;render()},
pace(el){store.act('Режим: '+PACE[el.dataset.v][0],[['settings',{...store.settings(),k:'settings',pace:el.dataset.v}]])},
inc(el){const m=el.dataset.m,v=+el.dataset.v,n=Math.max(0,(today()[m]||0)+v);const was=today()[m]||0,g=store.norms()[m];setDay({[m]:n},`${WIDGETS[m]}: ${ru(n)}`);if(was<g&&n>=g)party(el);medalCheck()},
habit(el){const k=el.dataset.k,h={...store.day(k).habits};h[el.dataset.id]?delete h[el.dataset.id]:h[el.dataset.id]=true;setDay({habits:h},h[el.dataset.id]?'Привычка отмечена':'Отметка снята',false,k);medalCheck()},
newHabit(el){cur=el.dataset.id||null;const h=cur&&store.get(cur),d=h?.days||[0,1,2,3,4,5,6];openSheet(`<h2>${h?'Изменить привычку':'Новая привычка'}</h2>${inp('title','Что делаем',h?.title,'required autofocus')}<div class="row">${DOW.map((n,i)=>`<label class="ck"><input type="checkbox" name="d" value="${i}" ${d.includes(i)?'checked':''}>${n}</label>`).join('')}</div>${foot('Сохранить',h&&'delCur')}`,f=>{const x=new FormData(f),days=x.getAll('d').map(Number);return save(cur||newId(),{...(h||{k:'habit',at:Date.now()}),title:x.get('title').trim(),days:days.length?days:[0,1,2,3,4,5,6]},`${x.get('title')}: привычки`)})},
editTracker(el){cur=el.dataset.id||null;const t=cur&&store.get(cur);openSheet(`<h2>Свой трекер</h2>${inp('title','Что считаем',t?.title,'required autofocus')}<div class="two">${inp('unit','Единица',t?.unit||'раз')}${inp('step','Шаг кнопки',t?.step||1,'type="number" min="0.01" step="any" required')}${inp('goal','Норма в день',t?.goal||'','type="number" min="0" step="any"')}</div>${foot('Сохранить',t&&'delCur')}`,f=>{const x=F(f);return save(cur||newId(),{k:'tracker',title:x.title.trim(),unit:x.unit,step:+x.step||1,goal:+x.goal||0},`${x.title}: свои трекеры`)})},
tr(el){const id=el.dataset.id,t=store.get(id),d=today(),n=Math.max(0,Math.round(((d.tr?.[id]||0)+el.dataset.v*t.step)*100)/100);setDay({tr:{...d.tr,[id]:n}},`${t.title}: ${ru(n)}`)},
cash(el){const k=el.dataset.k||key(),i=el.dataset.i,x=i!=null?store.day(k).spend[i]:null,inn=x?!!x.in:el.dataset.v==='in',c=inn?INC:outs(),sel=x?(c[x.cat]?x.cat:'other'):el.dataset.cat||(inn?'salary':'food');
  openSheet(`<h2>${inn?'Доход':'Расход'}</h2>${inp('v','Сумма',x?.v,'type="number" min="0.01" step="0.01" inputmode="decimal" required autofocus')}<fieldset class="cats"><legend>Категория</legend>${Object.entries(c).map(([q,n])=>`<label><input type="radio" name="cat" value="${esc(q)}" ${q===sel?'checked':''}><span>${inn?'':cic(q)}<span>${n}</span></span></label>`).join('')}</fieldset><div class="two">${inp('t','Где или на что',x?.t,'maxlength="200"')}${inp('date','День',k,'type="date" required')}</div>${foot('Сохранить',x&&'cashDel')}`,f=>{const y=F(f),o={t:y.t.trim()||(inn?INC[y.cat]:(store.settings().cats||[]).find(q=>q.id===y.cat)?.n||OUT[y.cat]),v:+y.v,cat:y.cat,...(inn?{in:true}:{})},ch=new Map();const put=(q,fn)=>ch.set(q,fn(ch.get(q)||store.day(q).spend||[]));
    if(x&&y.date===k)put(k,l=>l.map((z,j)=>j==i?o:z));else{if(x)put(k,l=>l.filter((_,j)=>j!=i));put(y.date,l=>[...l,o])}
    const ok=store.act(`${o.t}, ${cash(o.v)}: ${inn?'доходы':'расходы'}`,[...ch].map(([q,l])=>patchDay(q,{spend:l})));medalCheck();return ok});cur={k,i}},
cat(el){ui.cat=ui.cat===el.dataset.v?'':el.dataset.v;render()},
newCat(){openSheet(`<h2>Своя категория</h2>${inp('n','Название','','required maxlength="30" autofocus')}${foot('Добавить')}`,f=>{const s=store.settings(),n=F(f).n.trim();if(!n)return false;return store.act(`Категория «${n}» добавлена`,[['settings',{...s,k:'settings',cats:[...(s.cats||[]),{id:'u'+newId(),n}]}]])})},
catLim(){const s=store.settings(),c=ui.cat;openSheet(`<h2>Лимит на месяц</h2><p>${outs()[c]}</p>${inp('n','Не больше',s.lim?.[c]||'','type="number" min="0" step="any" autofocus')}${foot()}`,f=>store.act('Лимит категории сохранён',[['settings',{...s,k:'settings',lim:{...s.lim,[c]:+F(f).n||0}}]]))},
catDel(){const s=store.settings(),c=ui.cat;ui.cat='';store.act('Категория убрана, её записи теперь в «Другое»',[['settings',{...s,k:'settings',cats:(s.cats||[]).filter(x=>x.id!==c)}]])},
agents(){ui.ag=false;render()},again(){ui.again=true;render()},wkMin(el){ui.wkMin=+el.dataset.v;render()},
slideKey(el,e){const b=el.parentElement;if(e.detail===0)slideOk(el,b,b.clientWidth-el.offsetWidth-8)},flip(){db.kick()},
look(el){store.act('Тема: '+LOOKS[el.dataset.v],[['settings',{...store.settings(),k:'settings',look:el.dataset.v}]])},
pic(){cropPic(chat.id)},picFile(){pickFile('image/*',loadPic,true)},picOff(){const id=chat.id;if(store.act('Вернулся нарисованный зверёк',[['pic-'+id,null]]))sheet.close()},
cashDel(){const{k,i}=cur;setDay({spend:store.day(k).spend.filter((_,j)=>j!=i)},'Запись удалена',false,k);sheet.close()},
budget(){const s=store.settings();openSheet(`<h2>Лимит и валюта</h2>${inp('b','Расходов в месяц не больше',s.budget||'','type="number" min="0" step="any"')}<label>Знак валюты<select name="c">${opts(CUR,s.cur)}</select></label>${foot()}`,f=>{const x=F(f);return store.act('Лимит сохранён',[['settings',{...s,k:'settings',budget:+x.b||0,cur:x.c}]])})},
shiftMonth(el){const d=dt(ui.month+'-01');d.setMonth(d.getMonth()+ +el.dataset.v);ui.month=key(d).slice(0,7);render()},
calOn(el){syncCal(el.dataset.v)},calSync(){syncCal(store.settings().cal)},
calOff(){store.act('Календарь отключён',[['settings',{...store.settings(),k:'settings',cal:''}],...store.all('event').filter(e=>e.ext).map(e=>[e.id,null])])},
pickHealth(){pickFile('.zip,.xml',importHealth,true)},pickCsv(){pickFile('.csv,text/csv',importCsv)},
async install(){const e=installer;installer=null;if(sheet.open)sheet.close();await e?.prompt();render()},
focusLen(el){ui.focusLen=+el.dataset.v;render()},
focusGo(){ui.focusEnd=Date.now()+ui.focusLen*6e4;beep(0);render()},
focusStop(){const m=Math.floor(ui.focusLen-(ui.focusEnd-Date.now())/6e4);ui.focusEnd=0;if(m>0)setDay({focus:(today().focus||0)+m},`Фокус: +${m} мин`);else render()},
breathe(){let t=120,phase=-1;openSheet(`<h2>Дыхание</h2><div class="breath" id="br">Готов(а)?</div><p id="brt" style="text-align:center" class="soft"></p>${btn('close','Закрыть')}`);
  const start=Date.now()+1500,seq=[['Вдох',4],['Пауза',4],['Выдох',6]];
  const iv=setInterval(()=>{const s=(Date.now()-start)/1000;if(s<0)return;if(s>=126){clearInterval(iv);setDay({breath:(today().breath||0)+1},'Дыхательная пауза записана');medalCheck();$('#br').textContent='Готово';return}
    const q=s%14,i=q<4?0:q<8?1:2;$('#brt').textContent=`Осталось ${Math.ceil(126-s)} с`;if(i!==phase){phase=i;const b=$('#br');b.textContent=seq[i][0];b.style.transitionDuration=seq[i][1]+'s';b.style.transform=i===2?'scale(.62)':'scale(1)'}},200);
  onClose=()=>clearInterval(iv)},
// календарь
mode(el){ui.mode=el.dataset.v;render()},pick(el){ui.day=el.dataset.k;ui.month=ui.day.slice(0,7);render()},goToday(){ui.day=key();ui.month=ui.day.slice(0,7);render()},
shift(el){const v=+el.dataset.v;if(ui.mode==='week'){ui.day=add(ui.day,7*v);ui.month=ui.day.slice(0,7)}else{const d=dt(ui.month+'-01');d.setMonth(d.getMonth()+v);ui.month=key(d).slice(0,7);ui.day=ui.month===key().slice(0,7)?key():key(d)}render()},
// заметки
editNote(el){cur=el.dataset.id||null;const n=cur&&store.get(cur);openSheet(`<h2>Заметка</h2>${inp('title','Заголовок',n?.title,'autofocus')}<label>Текст<textarea name="body" id="f-body" rows="6">${esc(n?.body)}</textarea></label><label>Список, по пункту в строке<textarea name="list" id="f-list" rows="4">${esc((n?.list||[]).map(x=>x.t).join('\n'))}</textarea></label><label>Цвет<select name="color">${HUES.map(([k,t])=>`<option value="${k}" ${k===(n?.color||'')?'selected':''}>${t}</option>`).join('')}</select></label><label class="ck"><input type="checkbox" name="pin" ${n?.pin?'checked':''}>Закрепить сверху</label>${foot('Сохранить',n&&'delCur')}`,
  f=>{const x=F(f),old=[...(n?.list||[])];const list=x.list.split('\n').map(s=>s.trim()).filter(Boolean).map(t=>{const i=old.findIndex(o=>o.t===t);return{t,d:i>=0?old.splice(i,1)[0].d:false}});if(!x.title.trim()&&!x.body.trim()&&!list.length){toast('Напиши хоть что-нибудь');return false}const ok=save(cur||newId(),{k:'note',title:x.title.trim(),body:x.body,list,color:x.color,pin:!!x.pin,at:Date.now()},'Заметка сохранена');medalCheck();return ok})},
noteTick(el){const n=clone(store.get(el.dataset.id));n.list[el.dataset.i].d=!n.list[el.dataset.i].d;store.act('',[[el.dataset.id,n]],true)},
noteClean(el){const n=clone(store.get(el.dataset.id));n.list=n.list.filter(x=>!x.d);save(el.dataset.id,n,'Отмеченное убрано')},
// цели
editGoal(el){cur=el.dataset.id||null;const g=cur&&store.get(cur);openSheet(`<h2>${g?'Изменить цель':'Новая цель'}</h2>${inp('title','Чего хочу достичь',g?.title,'required autofocus')}<label>Зачем мне это<textarea name="why" id="f-why">${esc(g?.why)}</textarea></label><div class="two">${inp('due','Срок',g?.due,'type="date"')}<label>Горизонт<select name="span" id="f-span">${opts(SPANS,g?.span||ui.span||'year')}</select></label></div><label>Шаги, по одному в строке<textarea name="steps" id="f-steps" rows="6">${esc((g?.steps||[]).map(x=>x.t).join('\n'))}</textarea></label>${foot('Сохранить',g&&'delCur')}`,
  f=>{const x=F(f),old=[...(g?.steps||[])];const steps=x.steps.split('\n').map(s=>s.trim()).filter(Boolean).map(t=>{const i=old.findIndex(o=>o.t===t);return{t,d:i>=0?old.splice(i,1)[0].d:false}});return save(cur||newId(),{...(g||{k:'goal',at:Date.now()}),title:x.title.trim(),why:x.why,due:x.due,span:x.span,steps},`${x.title}: цели`)})},
step(el){const g=clone(store.get(el.dataset.id)),s=g.steps[el.dataset.i];s.d=!s.d;save(el.dataset.id,g,s.d?'Шаг сделан':'Шаг снова открыт');medalCheck()},
stepDay(el){const g=store.get(el.dataset.id),s=g.steps[el.dataset.i];save(newId(),{k:'event',task:true,title:s.t,date:key(),time:'',cat:'other',repeat:'none',remind:'',done:{},goal:el.dataset.id},`${s.t}: сегодня`)},
goalDone(el){const g=clone(store.get(el.dataset.id));g.done=!g.done;save(el.dataset.id,g,g.done?`Цель достигнута: ${g.title}`:'Цель снова в работе');if(g.done)party(el);medalCheck()},
newChallenge(){openSheet(`<h2>Новый челлендж</h2>${inp('title','Что делаю каждый день','','required autofocus')}${inp('days','Сколько дней, от 5 до 31',21,'type="number" min="5" max="31" required')}${foot('Начать')}`,f=>{const x=F(f);return save(newId(),{k:'challenge',title:x.title.trim(),days:+x.days,start:key(),done:{}},`${x.title}: челленджи`)})},
chTick(el){const c=clone(store.get(el.dataset.id)),k=key();c.done={...c.done};c.done[k]?delete c.done[k]:c.done[k]=true;save(el.dataset.id,c,c.done[k]?'День отмечен':'Отметка снята');medalCheck()},
chTalk(el){const c=store.get(el.dataset.id);ui.ag=true;go('coaches');chat.id='keeper';render();if($('#ci'))$('#ci').value=`Челлендж «${c.title}», отмечено дней: ${Object.keys(c.done||{}).length} из ${c.days}. Сегодня `;$('#ci')?.focus()},
chDel(el){store.act('Челлендж удалён',[[el.dataset.id,null]])},
// помощники
hope(){ui.hope=true;render()},
hopeOk(){const s=store.get('settings');ui.hope=false;if(s&&s.hi!==key())store.write([['settings',{...s,hi:key()}]]);render()},
coach(el){if(chat.busy)return toast('Дождись ответа или нажми «Стоп»');Object.assign(chat,{id:el.dataset.v,pending:null,error:'',ask:''});ui.ag=true;go('coaches');render();scrollTo(0,0)},
coachAsk(el){if(chat.busy)return;Object.assign(chat,{id:el.dataset.v,pending:null});ui.ag=true;go('coaches');render();say(el.dataset.t)},
chatStop(){chat.ctl?.abort()},chatClear(){store.act('Разговор очищен',[['chat-'+chat.id,null]])},
propYes(){const p=plan(chat.pending);if(store.act('Добавлено: '+p.labels.length,p.changes)){chat.pending=null;render();medalCheck()}},propNo(){chat.pending=null;render()},
async mic(el){if(!dict)return;if(dict.on){await dict.d.stop();return}try{const p=dict.d.start();dict.on=true;dict.base=ui.quick;$('#mic').classList.add('go');await p}catch(e){dict.on=false;$('#mic')?.classList.remove('go');if(e?.code==='not_granted'){dict=null;render()}toast('Микрофон недоступен, можно написать текстом')}},
// тренировки
newPlan(){openSheet(`<h2>План на 4 недели</h2><div class="two"><label>Цель<select name="goal">${opts(EXN,'strong')}</select></label><label>Дней в неделю<select name="per">${opts({2:'2',3:'3',4:'4',5:'5'},'3')}</select></label><label>Уровень<select name="lvl">${opts({0:'Начинаю',1:'Средний',2:'Уверенный'},'0')}</select></label>${inp('time','Во сколько','18:00','type="time"')}${inp('start','Первая неделя с',key(),`type="date" min="${key()}" required`)}</div><p class="soft sm">Если есть травмы или болезни, сначала посоветуйся с врачом. Незаконченные тренировки старого плана исчезнут из календаря.</p>${foot('Собрать план')}`,
  f=>{const x=F(f),per=+x.per,pid=newId(),gap={2:[0,3],3:[0,2,4],4:[0,1,3,5],5:[0,1,2,4,5]}[per],list=[],ch=[],n=EX[x.goal].length;
    for(let w=0;w<4;w++)gap.forEach((g,j)=>{const i=w*per+j,ex=Array.from({length:5+(w>1?1:0)},(_,q)=>(i*3+q)%n),date=add(x.start,w*7+g);list.push({ex,date,work:25+x.lvl*8+w*5,rounds:w<2?2:3});ch.push([newId(),{k:'event',task:true,title:`${EXN[x.goal]}: тренировка ${i+1}`,date,time:x.time||'',cat:'sport',repeat:'none',remind:30,done:{},wk:i,plan:pid}])});
    for(const e of store.all('event'))if(e.wk!=null&&!e.done?.[e.date])ch.push([e.id,null]);
    return store.act(`План в календаре: ${list.length} тренировок`,[['plan',{k:'plan',id:pid,goal:x.goal,per,list}],...ch])})},
playWk(el){const p=store.get('plan'),l=liOf(el),e=l&&store.get(l.dataset.id),i=e?e.wk:+el.dataset.i,s=p?.list[i];if(!s||(e&&e.plan!==p.id)){if(e)eventForm({id:l.dataset.id,...e},l.dataset.k);return}player(p.goal,s.ex,s.work,s.rounds,i)},
quickWk(el){player(el.dataset.v,[0,1,2,3,4,5,6,7].sort(()=>Math.random()-.5).slice(0,5),35,2,null)},
newLift(el){cur=el.dataset.id||null;const l=cur&&store.get(cur);openSheet(`<h2>Силовые подходы</h2>${inp('title','Упражнение',l?.title,'required autofocus')}${inp('sets','Подходы: вес × повторы, через запятую',l?l.sets.map(q=>q.w+'x'+q.r).join(', '):'','required placeholder="60x8, 60x8, 65x6"')}${inp('date','День',l?.date||key(),'type="date" required')}${foot('Сохранить',l&&'delCur')}`,
  f=>{const x=F(f),sets=[...x.sets.matchAll(/(\d+(?:[.,]\d+)?)\s*[xх×*]\s*(\d+)/gi)].map(m=>({w:num(m[1],2000),r:+m[2]}));if(!sets.length){toast('Запиши подходы так: 60x8, 60x8');return false}const ok=save(cur||newId(),{k:'lift',title:x.title.trim(),date:x.date,sets},`${x.title}: силовые`);medalCheck();return ok})},
// настройки
skin(el){store.act('Цвет: '+SKINS[el.dataset.v],[['settings',{...store.settings(),k:'settings',skin:el.dataset.v}]])},
quiz(){quiz()},pickIcs(){pickFile('.ics,text/calendar',importIcs)},pickJson(){pickFile('.json',importJson)},
backup(){saveFile(`mayak-${key()}.json`,JSON.stringify({app:'mayak',v:1,data:[...store.own]}))},saveIcs(){saveFile('mayak.ics',toIcs())}};

function quiz(){const s=store.settings();openSheet(`<h2>Настроим планер под тебя</h2><div class="two">${inp('name','Как к тебе обращаться?',s.name,'autofocus')}${inp('title','Как назвать планер?',s.title||NAME,'maxlength="40"')}<label>Цвет<select name="skin">${opts(SKINS,s.skin)}</select></label></div><div class="two">${inp('water','Сколько воды в день, мл',s.water,'type="number" min="250" required')}${inp('sleep','Сколько часов сна тебе нужно',s.sleep,'type="number" min="3" max="14" step="0.5" required')}${inp('move','Сколько минут двигаться в день',s.move,'type="number" min="5" required')}</div><h3>Что хочешь видеть каждый день?</h3><div class="two" style="gap:0">${Object.entries(WIDGETS).map(([k,n])=>`<label class="ck"><input type="checkbox" name="w" value="${k}" ${s.widgets.includes(k)?'checked':''}>${n}</label>`).join('')}</div>${inp('goal','Одна цель на ближайший год, если есть')}${typeof cloud!=='undefined'&&window.FBCFG&&!cloud.user?`<p class="row">${btn('vSave','У меня уже есть аккаунт','','txt')}</p>`:''}${inp('habit','Одна маленькая привычка, если есть')}${foot('Начать')}`,
  f=>{const x=new FormData(f),ch=[['settings',{...s,k:'settings',name:x.get('name').trim(),title:x.get('title').trim(),skin:x.get('skin'),water:+x.get('water'),sleep:+x.get('sleep'),move:+x.get('move'),widgets:x.getAll('w')}]];
    if(x.get('goal').trim())ch.push([newId(),{k:'goal',title:x.get('goal').trim(),why:'',due:'',steps:[],at:Date.now()}]);if(x.get('habit').trim())ch.push([newId(),{k:'habit',title:x.get('habit').trim(),days:[0,1,2,3,4,5,6],at:Date.now()}]);return store.act('Планер настроен',ch)})}

// Проигрыватель тренировки: фигурка, кольцо и счёт голосом
let actx;function beep(v=1,f=880){try{actx??=new AudioContext();const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;g.gain.value=v*.12;o.connect(g).connect(actx.destination);o.start();o.stop(actx.currentTime+.18)}catch{}}
let voice=true;function speak(t){if(!voice)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ru-RU';speechSynthesis.speak(u)}catch{}}
function player(goal,ex,work,rounds,wk){const seq=[];for(let r=0;r<rounds;r++)for(const i of ex)seq.push({i,r});let n=0,phase='rest',left=6,last=performance.now(),paused=false,rep=0,moved=0;
  openSheet(`<h2 id="pn"></h2><svg class="fig" viewBox="0 0 100 100" role="img" aria-label="Фигурка показывает упражнение"><circle cx="50" cy="50" r="48" fill="none" stroke="var(--line)" stroke-width="3"/><circle id="pr" cx="50" cy="50" r="48" fill="none" stroke="var(--acc)" stroke-width="3" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 50 50)"/><g transform="translate(14 13) scale(.72)" stroke="var(--ink)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"><path id="pb" opacity=".45"/><path id="pf"/><circle id="ph" r="7" fill="var(--ink)" stroke="none"/></g></svg><div class="clock" id="pc"></div><p id="pd" style="text-align:center"></p><div class="row" style="justify-content:center">${btn('pPause','Пауза')}${btn('pNext','Дальше')}${btn('pVoice','Голос: вкл')}${btn('close','Закончить')}</div>`);
  const draw=(a,b,t)=>{const p=a.map((v,i)=>v+(b[i]-v)*t),P=i=>p[i]+' '+p[i+1];$('#ph').setAttribute('cx',p[0]);$('#ph').setAttribute('cy',p[1]);$('#pf').setAttribute('d',`M${P(2)}L${P(4)}L${P(6)}L${P(8)}M${P(2)}L${P(14)}L${P(16)}`);$('#pb').setAttribute('d',`M${P(4)}L${P(10)}L${P(12)}M${P(2)}L${P(18)}L${P(20)}`)};
  const label=()=>{const e=EX[goal][seq[n].i];$('#pn').textContent=phase==='rest'?`Дальше: ${e[0]}`:e[0];$('#pd').textContent=e[1]+` Круг ${seq[n].r+1} из ${rounds}.`;speak(phase==='rest'?`Приготовься. ${e[0]}`:'Начали')};
  const next=()=>{if(phase==='rest'){phase='work';left=work;rep=0}else{if(++n>=seq.length)return end();phase='rest';left=15}beep();label()};
  const end=()=>{clearInterval(iv);const min=Math.max(1,Math.round(moved/60)),d=today(),ch=[patchDay(key(),{move:(d.move||0)+min,wo:(d.wo||0)+1})];if(wk!=null){const e=store.all('event').find(e=>e.wk===wk&&e.plan===store.get('plan').id);if(e)ch.push([e.id,{...strip(e),done:{...e.done,[e.date]:true}}])}store.act(`Тренировка готова: +${min} мин движения`,ch);speak('Тренировка закончена. Отлично!');sheet.close();ui.again=false;party();medalCheck()};
  A.pPause=el=>{paused=!paused;el.textContent=paused?'Продолжить':'Пауза'};A.pNext=()=>next();A.pVoice=el=>{voice=!voice;el.textContent='Голос: '+(voice?'вкл':'выкл');if(!voice)try{speechSynthesis.cancel()}catch{}};
  const iv=setInterval(()=>{const t=performance.now(),d=(t-last)/1000;last=t;if(paused)return;left-=d;moved+=d;if(left<=0)return next();
    const name=POSES[goal][seq[n].i],[a,b]=POSE[name],T=goal==='flex'?6:3,el=phase==='work'?work-left:moved,q=(1-Math.cos(el/T*2*Math.PI))/2;draw(a,b,q);
    $('#pc').textContent=Math.ceil(left);$('#pr').setAttribute('stroke-dasharray',`${phase==='work'?100-pct(left,work):0} 100`);
    if(phase==='work'&&goal!=='flex'&&!STILL.includes(name)){const r=Math.floor(el/T);if(r>rep){rep=r;speak(String(r));$('#pd').textContent=`Повтор ${r}`}}},50);
  label();onClose=()=>{clearInterval(iv);try{speechSynthesis.cancel()}catch{}}}

// Отметка тренировки ползунком и конфетти
function wkFinish(el){const n=nextWk(),d=today(),min=n?n.min:ui.wkMin||30,ch=[patchDay(key(),{move:(d.move||0)+min,wo:(d.wo||0)+1})];if(n)ch.push([n.e.id,{...strip(n.e),done:{...n.e.done,[n.e.date]:true}}]);
  const at=el.getBoundingClientRect();if(!store.act(`Тренировка сделана: +${min} мин движения`,ch))return;ui.again=false;party(at);medalCheck()}
let sl=null;
document.addEventListener('pointerdown',e=>{const t=e.target.closest('.thumb');if(!t||e.button)return;const b=t.parentElement;sl={t,b,x:e.clientX,m:b.clientWidth-t.offsetWidth-8,d:0};b.classList.add('drag');t.setPointerCapture(e.pointerId)});
document.addEventListener('pointermove',e=>{if(!sl)return;sl.d=Math.max(0,Math.min(sl.m,e.clientX-sl.x));sl.b.style.setProperty('--d',sl.d+'px');sl.b.style.setProperty('--o',1-sl.d/sl.m*1.4);db.f=sl.d/sl.m});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>{if(!sl)return;const{t,b,d,m}=sl;sl=null;b.classList.remove('drag');if(n==='pointerup'&&d>m*.85&&t.isConnected)slideOk(t,b,m);else{b.style.setProperty('--d','0px');b.style.setProperty('--o',1);db.a+=db.f*Math.PI*2;db.f=0}});
function slideOk(t,b,m){if(b.classList.contains('ok'))return;b.style.setProperty('--d',m+'px');b.style.setProperty('--o',0);b.classList.add('ok');db.a+=db.f*Math.PI*2;db.to+=db.f?Math.PI*2:0;db.f=0;setTimeout(()=>wkFinish(t),still.matches?0:420)}
document.addEventListener('click',e=>{if(e.target.closest('#nav a[href="#coaches"]')&&!chat.busy){ui.ag=false;if(ui.tab==='coaches')render()}});

let had=null;function medalCheck(){if(store.sc)return;const e=earned();if(had){const n=e.find(x=>!had.includes(x));if(n){const m=MEDALS.find(x=>n===x[0]+n.slice(-1)&&n.slice(0,-1)===x[0]);if(m){const show=()=>$('#toast button')?setTimeout(show,1500):toast(`Новая медаль: ${m[1]}, ${TIERS[+n.slice(-1)][0]}`);setTimeout(show,1600)}}}had=e}

// Своя картинка агента: кадр выбирается пальцем, хранится маленький квадрат в личных записях
const crop={img:null,x:0,y:0,z:1,drag:null};
function cropPic(id){openSheet(`<h2>Картинка для агента «${PETS[id][0]}»</h2><p class="soft">Выбери картинку, подвинь её и увеличь нужного персонажа. Она сохранится только в твоих записях.</p>${crop.img?'':btn('picFile','Выбрать картинку','','deep')}<canvas id="crop" width="320" height="320" ${crop.img?'':'hidden'} aria-label="Кадр картинки, двигай пальцем или мышью"></canvas><div id="cropc" class="col" style="gap:10px" ${crop.img?'':'hidden'}><label>Увеличение<input type="range" id="cz" min="0" max="100" step="1" value="${Math.log(crop.z)/Math.log(16)*100}"></label><label class="ck"><input type="checkbox" id="cb" checked>Убрать ровный фон</label>${btn('picFile','Другая картинка')}</div>${foot('Сохранить',picOf(id)&&'picOff')}`,()=>{if(!crop.img){toast('Сначала выбери картинку');return false}let u='';for(const n of[224,176,128]){const c=document.createElement('canvas');c.width=c.height=n;cropDraw(c);u=c.toDataURL('image/webp',.86);if(u.length<60000)break}return PIC.test(u)&&store.act(`${PETS[id][0]}: новая картинка`,[['pic-'+id,{k:'pic',src:u}]])});if(crop.img)cropShow()}
async function loadPic(f){const i=new Image();i.src=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});await i.decode();Object.assign(crop,{img:i,x:.5,y:.5,z:1});cropPic(chat.id)}
function cropDraw(c){const g=c.getContext('2d',{willReadFrequently:true}),n=c.width,i=crop.img,w=Math.min(i.width,i.height)/crop.z;g.clearRect(0,0,n,n);g.drawImage(i,crop.x*i.width-w/2,crop.y*i.height-w/2,w,w,0,0,n,n);if($('#cb')?.checked)cutBg(g,n)}
const cropShow=()=>{const c=$('#crop');if(c&&crop.img)cropDraw(c)};
// Фон считается ровным, если углы кадра одного цвета; заливаем от краёв внутрь
function cutBg(g,n){const D=g.getImageData(0,0,n,n),p=D.data;if([0,n-1,n*n-n,n*n-1].filter(i=>p[i*4+3]<20).length>2)return; // фон уже прозрачный
  const at=i=>[p[i*4],p[i*4+1],p[i*4+2]],C=[0,n-1,n*n-n,n*n-1].map(at),d=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]),B=C.find(a=>C.filter(b=>d(a,b)<36).length>2);if(!B)return;
  const seen=new Uint8Array(n*n),q=[];for(let i=0;i<n;i++)q.push(i,n*n-n+i,i*n,i*n+n-1);while(q.length){const i=q.pop();if(seen[i])continue;const e=d(at(i),B);if(e>66)continue;seen[i]=1;p[i*4+3]=e<40?0:Math.round((e-40)/26*200);const x=i%n;if(x)q.push(i-1);if(x<n-1)q.push(i+1);if(i>=n)q.push(i-n);if(i<n*n-n)q.push(i+n)}g.putImageData(D,0,0)}
document.addEventListener('input',e=>{if(e.target.id==='cz')crop.z=16**(e.target.value/100);if(['cz','cb'].includes(e.target.id))cropShow()});
document.addEventListener('pointerdown',e=>{if(e.target.id==='crop'){crop.drag=[e.clientX,e.clientY,crop.x,crop.y];e.target.setPointerCapture(e.pointerId)}});
document.addEventListener('pointermove',e=>{if(!crop.drag||!crop.img)return;const i=crop.img,k=Math.min(i.width,i.height)/crop.z/$('#crop').clientWidth,q=v=>Math.max(0,Math.min(1,v));crop.x=q(crop.drag[2]-(e.clientX-crop.drag[0])*k/i.width);crop.y=q(crop.drag[3]-(e.clientY-crop.drag[1])*k/i.height);cropShow()});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>crop.drag=null);

// Файлы
function pickFile(accept,fn,raw){const i=document.createElement('input');i.type='file';i.accept=accept;i.onchange=async()=>{if(i.files[0])try{await fn(raw?i.files[0]:await i.files[0].text())}catch{toast('Не получилось прочитать файл')}};i.click()}
async function saveFile(filename,data){try{if(downloads)await downloads.save({filename,data});else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=filename;a.click()}}catch{toast('Файл не сохранён')}}
function importJson(t){const j=JSON.parse(t);if(j?.app!=='mayak'||!Array.isArray(j.data))throw 0;const d=j.data.filter(x=>Array.isArray(x)&&/^[\w-]{1,80}$/.test(x[0])&&x[1]&&typeof x[1].k==='string');store.act(`Загружено записей: ${d.length}`,d)}
function importIcs(t){const L=t.replace(/\r?\n[ \t]/g,'').split(/\r?\n/),ch=[];let e=null,odd=0,inner=0;
  const un=s=>s.replace(/\\n/gi,' ').replace(/\\([,;\\])/g,'$1');
  const when=(p,v)=>{const m=v.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d\d(Z)?)?/);if(!m)return null;if(m[6]){const d=new Date(Date.UTC(m[1],m[2]-1,m[3],m[4],m[5]));return[key(d),p2(d.getHours())+':'+p2(d.getMinutes())]}return[`${m[1]}-${m[2]}-${m[3]}`,m[4]?m[4]+':'+m[5]:'']};
  for(const l of L){const c=l.indexOf(':');if(c<0)continue;const n=l.slice(0,c).split(';')[0].toUpperCase(),v=l.slice(c+1);
    if(n==='BEGIN'){if(v==='VEVENT'){e={k:'event',task:false,title:'Без названия',date:'',time:'',end:'',cat:'other',repeat:'none',remind:'',done:{}};inner=0}else if(e)inner++}
    else if(n==='END'){if(v==='VEVENT'&&e){if(isDate(e.date)&&e.id!==0){const{uid,...o}=e;ch.push([uid,o])}e=null}else if(e)inner--}
    else if(e&&!inner){if(n==='SUMMARY')e.title=un(v).slice(0,300);if(n==='UID')e.uid='ics'+[...v].reduce((a,x)=>(a*31+x.charCodeAt(0))>>>0,7).toString(36)+v.replace(/[^\w]/g,'').slice(0,30);
      if(n==='DTSTART'){const w=when(l,v);if(w)[e.date,e.time]=w}if(n==='DTEND'){const w=when(l,v);if(w&&w[0]===e.date)e.end=w[1]}
      if(n==='RRULE'){const r=Object.fromEntries(v.split(';').map(x=>x.split('=')));const m={DAILY:'daily',WEEKLY:'weekly',MONTHLY:'monthly',YEARLY:'yearly'}[r.FREQ];
        if(m&&!(+r.INTERVAL>1)&&!r.COUNT){e.repeat=r.BYDAY==='MO,TU,WE,TH,FR'?'weekdays':m;if((r.BYDAY||'').includes(',')&&e.repeat!=='weekdays')odd++;if(r.UNTIL)e.until=when('',r.UNTIL)?.[0]}else odd++}}}
  for(const x of ch)x[0]??=newId();if(!ch.length)return toast('В файле нет событий');store.act(`Добавлено событий: ${ch.length}${odd?`. Сложных повторов: ${odd}, проверь их`:''}`,ch)}
function toIcs(){const q=s=>String(s).replace(/([\\,;])/g,'\\$1').replace(/\n/g,'\\n'),o=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mayak//RU'],st=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
  for(const e of store.all('event')){if(!e.date)continue;const d=e.date.replace(/-/g,''),T=t=>t.replace(':','')+'00';o.push('BEGIN:VEVENT','UID:'+e.id+'@mayak','DTSTAMP:'+st,'SUMMARY:'+q(e.title),e.time?`DTSTART:${d}T${T(e.time)}`:`DTSTART;VALUE=DATE:${d}`);
    if(e.time&&e.end>e.time)o.push(`DTEND:${d}T${T(e.end)}`);const r={daily:'FREQ=DAILY',weekdays:'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR',weekly:'FREQ=WEEKLY',monthly:'FREQ=MONTHLY',yearly:'FREQ=YEARLY'}[e.repeat];if(r)o.push('RRULE:'+r+(e.until?';UNTIL='+e.until.replace(/-/g,'')+(e.time?'T235959':''):''));
    for(const k of Object.keys(e.skip||{}))o.push(e.time?`EXDATE:${k.replace(/-/g,'')}T${T(e.time)}`:`EXDATE;VALUE=DATE:${k.replace(/-/g,'')}`);
    if(e.remind!==''&&e.remind!=null)o.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+q(e.title),`TRIGGER:-PT${+e.remind}M`,'END:VALARM');o.push('END:VEVENT')}
  return[...o,'END:VCALENDAR',''].join('\r\n')}

// Календарь через подключения Claude
const CAL={notion:['Notion','notion-calendar-list-events'],google:['Google Calendar','list_events']};
async function syncCal(src,quiet){if(!mcp||!CAL[src])return;const[sv,tool]=CAL[src],from=add(key(),-7),to=add(key(),60),iso=k=>dt(k).toISOString();if(!quiet)toast('Читаю календарь…');
  try{let a={timeMin:iso(from),timeMax:iso(to),timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone};
    if(src==='google'){const p=(await mcp.describeTool(sv,tool))?.inputSchema?.properties||{};const o={};for(const[ks,v]of[[['timeMin','startTime','start_time','time_min'],a.timeMin],[['timeMax','endTime','end_time','time_max'],a.timeMax],[['timeZone','time_zone'],a.timeZone],[['maxResults','pageSize','max_results'],250]]){const n=ks.find(x=>p[x]);if(n)o[n]=v}a=o}
    const r=await mcp.callTool(sv,tool,a);let d=r.payload??r.structuredContent;if(typeof d==='string')d=JSON.parse(d);
    const list=[...(d?.events||d?.items||[]),...(d?.accounts||[]).flatMap(x=>x.calendars||[]).flatMap(c=>c.events||[])],ch=[],seen=new Set();
    const part=x=>{const v=typeof x==='string'?x:x?.dateTime||x?.date||'';if(/^\d{4}-\d\d-\d\d$/.test(v))return[v,''];const q=new Date(v);return isNaN(q)?null:[key(q),p2(q.getHours())+':'+p2(q.getMinutes())]};
    for(const e of list){const s=part(e.start??e.period?.start),z=part(e.end??e.period?.end);if(!s||e.status==='cancelled')continue;const id='cal-'+[...(String(e.id||e.eventId||e.summary)+s.join())].reduce((h,c)=>(Math.imul(h,31)+c.charCodeAt(0))>>>0,7).toString(36);if(seen.has(id))continue;seen.add(id);
      const o={k:'event',ext:src,task:false,fix:true,title:txt(e.summary||e.title||'Событие'),date:s[0],time:s[1],end:z&&z[0]===s[0]?z[1]:'',cat:store.get(id)?.cat||'work',repeat:'none',remind:'',done:{}};if(JSON.stringify(store.get(id))!==JSON.stringify(o))ch.push([id,o])}
    for(const e of store.all('event'))if(e.ext&&!seen.has(e.id)&&(e.ext!==src||(e.date>=from&&e.date<=to)))ch.push([e.id,null]);
    store.act(`Календарь подключён, событий: ${seen.size}`,[...ch,['settings',{...store.settings(),k:'settings',cal:src,calAt:Date.now()}]],quiet)}
  catch(e){if(!quiet)toast(e?.code==='server_not_connected'||e?.code==='not_connected'?`Сначала подключи ${sv} в настройках Claude`:'Не получилось прочитать календарь. Проверь подключение в Claude.')}}

// Данные здоровья: архив iPhone разбирается потоком, без отправки куда-либо
async function healthStream(f){if(/\.xml$/i.test(f.name))return f.stream();
  const tail=new DataView(await f.slice(Math.max(0,f.size-66000)).arrayBuffer());let p=tail.byteLength-22;while(p>=0&&tail.getUint32(p,true)!==0x06054b50)p--;if(p<0)throw 0;
  const cd=new DataView(await f.slice(tail.getUint32(p+16,true),tail.getUint32(p+16,true)+tail.getUint32(p+12,true)).arrayBuffer());let best=null;
  for(let i=0;i+46<=cd.byteLength&&cd.getUint32(i,true)===0x02014b50;){const n=cd.getUint16(i+28,true),name=new TextDecoder().decode(new Uint8Array(cd.buffer,i+46,n)),size=cd.getUint32(i+20,true);if(/\.xml$/i.test(name)&&!/cda/i.test(name)&&(!best||size>best.size))best={size,off:cd.getUint32(i+42,true),m:cd.getUint16(i+10,true)};i+=46+n+cd.getUint16(i+30,true)+cd.getUint16(i+32,true)}
  if(!best)throw 0;const h=new DataView(await f.slice(best.off,best.off+30).arrayBuffer()),st=best.off+30+h.getUint16(26,true)+h.getUint16(28,true),s=f.slice(st,st+best.size).stream();return best.m===8?s.pipeThrough(new DecompressionStream('deflate-raw')):s}
async function importHealth(f){const from=add(key(),-90),acc={},rd=(await healthStream(f)).pipeThrough(new TextDecoderStream()).getReader();let buf='',n=0;
  const T={StepCount:'steps',AppleExerciseTime:'move',DietaryWater:'water',SleepAnalysis:'sleep'},at=(s,a)=>s.match(new RegExp('\\b'+a+'="([^"]*)"'))?.[1]||'';
  for(;;){const{done,value}=await rd.read();if(value)buf+=value;let last=0;const re=/<Record\s([^>]*)>/g;let m;while((m=re.exec(buf))){last=re.lastIndex;const t=T[at(m[1],'type').replace(/^HK(Quantity|Category)TypeIdentifier/,'')];if(!t)continue;const st=at(m[1],'startDate'),en=at(m[1],'endDate'),d=(t==='sleep'?en:st).slice(0,10);if(!isDate(d)||d<from)continue;let v=+at(m[1],'value');
      if(t==='sleep'){if(!/Asleep/.test(at(m[1],'value')))continue;const ms=x=>Date.parse(x.replace(' ','T').replace(/ ([+-]\d\d)(\d\d)$/,'$1:$2'));v=(ms(en)-ms(st))/36e5}if(t==='water'){const u=at(m[1],'unit');v*=u==='L'?1000:/fl_oz/.test(u)?29.57:1}
      if(!(v>0))continue;const src=at(m[1],'sourceName');((acc[d]??={})[t]??={})[src]=(acc[d][t][src]||0)+v}
    const cut=buf.lastIndexOf('<Record ');buf=cut>=last?buf.slice(cut):buf.slice(last).slice(-9);if(done)break;if(++n%200===0)await new Promise(r=>setTimeout(r))}
  putHealth(Object.entries(acc).map(([d,x])=>[d,Object.fromEntries(Object.entries(x).map(([t,s])=>[t,Math.max(...Object.values(s))]))]))}
function putHealth(rows){const ch=rows.map(([d,x])=>{const o={};for(const t in x){const v=t==='sleep'?Math.round(Math.min(x[t],24)*4)/4:Math.round(x[t]);if(v>(store.day(d)[t]||0))o[t]=v}return Object.keys(o).length?patchDay(d,o):null}).filter(Boolean);if(!ch.length)return toast('Новых данных в файле нет');store.act(`Данные здоровья: обновлено дней ${ch.length}`,ch);medalCheck()}
function importCsv(t){const L=t.trim().split(/\r?\n/).map(l=>l.split(/[;,\t]/).map(x=>x.trim().replace(/^"|"$/g,''))),H=L.shift().map(x=>x.toLowerCase()),c=n=>H.findIndex(h=>n.test(h)),C={date:c(/^(дата|date|day)/),steps:c(/шаг|step/),sleep:c(/сон|sleep/),water:c(/вод|water/),move:c(/движ|актив|active|exercise/)};if(C.date<0)throw 0;
  putHealth(L.filter(r=>isDate(r[C.date])).map(r=>[r[C.date],Object.fromEntries(['steps','sleep','water','move'].filter(k=>C[k]>=0&&num(r[C[k]])>0).map(k=>[k,num(r[C[k]])]))]))}

Object.assign(A,FA,HA,DA,NA);
// События страницы
const go=t=>{if(location.hash!=='#'+t)location.hash=t;ui.tab=t};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const f=A[b.dataset.a];if(f){if(b.type==='checkbox'&&!store.ready)e.preventDefault();f(b,e)}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='quick')ui.quick=t.value;if(t.dataset.i==='nq'){ui.q=t.value;render()}if(t.id==='sl')$('#slv').textContent=ru(t.value);t.closest('[data-f=settings]')?.setAttribute('data-dirty','1')});
document.addEventListener('change',e=>{const c=e.target.dataset.c,v=e.target.value;if(c==='sleep')setDay({sleep:+v},`Сон: ${ru(v)} ч`);if(c==='steps')setDay({steps:Math.max(0,Math.round(+v||0))},`Шаги: ${ru(v)}`);if(c==='journal'&&v!==(today().journal||''))setDay({journal:v},'Запись в дневнике сохранена');if(c==='word')store.act('Слово года сохранено',[['settings',{...store.settings(),k:'settings',word:v.trim()}]]);if(c==='wheel'){const w=[...(store.get('wheel')?.v||SPHERES.map(()=>5))];w[e.target.dataset.n]=+v;store.act('',[['wheel',{k:'wheel',v:w}]],true)}if(c)medalCheck()});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,t=f.dataset.f;
  if(t==='sheet'){if(sheetSave?.(f))sheet.close()}
  if(t==='agent'){const v=$('#ag').value;if(!v.trim()||chat.busy)return;if(sample)$('#ag').value='';if(e.submitter?.value==='web')searchWeb(v);else{chat.id='keeper';say(v)}}
  if(t==='chat'){const v=$('#ci').value;if(v.trim()&&!chat.busy){if(sample)$('#ci').value='';say(v)}}
  if(t==='settings'){const x=new FormData(f),s={...store.settings(),k:'settings'};for(const k of['water','cup','sleep','move','steps','read','cycleLen','periodLen'])s[k]=+x.get(k)||s[k];s.name=x.get('name').trim();s.title=x.get('title').trim();s.widgets=x.getAll('widgets');s.cycle=!!x.get('cycle');s.cycleStart=x.get('cycleStart');delete f.dataset.dirty;store.act('Настройки сохранены',[['settings',s]])}
  if(t==='quick'){const v=ui.quick.trim();if(!v||ui.thinking)return;if(!store.ready)return toast('Подожди секунду, данные ещё загружаются');ui.thinking=true;render();let r,off='';
    try{r=await understand(v)}catch(err){r=parseLocal(v);off=' (без ИИ)';if(err?.code==='not_granted')sample=null}
    ui.thinking=false;let p=plan(r);if(!p.labels.length)p=plan(parseLocal(v));if(store.act(p.labels.join('; ')+off,p.changes))ui.quick='';if($('#quick'))$('#quick').value=ui.quick;render();medalCheck()}});
// смахнуть дело вправо, чтобы отметить
let sw=null;document.addEventListener('pointerdown',e=>{const l=e.target.closest('[data-swipe]');if(l&&e.pointerType!=='mouse')sw={l,x:e.clientX,y:e.clientY,d:0}});
document.addEventListener('pointermove',e=>{if(!sw)return;sw.d=e.clientX-sw.x;if(sw.d>8)sw.l.style.transform=`translateX(${Math.min(sw.d,110)}px)`});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>{if(!sw)return;const{l,d}=sw;sw=null;l.style.transform='';if(n==='pointerup'&&d>80){l.addEventListener('click',e=>{e.stopPropagation();e.preventDefault()},{capture:true,once:true});A.done(l);}});
const route=()=>{const h=location.hash.slice(1);ui.tab=V[h]?h:'today';render();$('#page').scrollIntoView?.()};
addEventListener('hashchange',route);

// Подсказка у графиков
const tip=document.createElement('div');tip.id='tip';document.body.append(tip);
document.addEventListener('pointerover',e=>{const t=e.target.closest?.('[data-tip]');tip.hidden=!t;if(t){tip.textContent=t.dataset.tip;const r=t.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.x+r.width/2-tip.offsetWidth/2))+'px';tip.style.top=Math.max(8,r.y-tip.offsetHeight-6)+'px'}});
// Объёмный гироскоп дня: три кольца из шариков, светится выполненная часть. Его можно крутить пальцем.
const gy={x:.5,y:0,drag:null,t:0},calm=matchMedia('(prefers-reduced-motion: reduce)');
function gyro(t){requestAnimationFrame(gyro);const c=$('#gy');if(!c||document.hidden||t-gy.t<32)return;const moving=!calm.matches||gy.drag;if(!moving&&c.dataset.ok)return;const box=c.getBoundingClientRect();if(box.bottom<0||!box.width)return;
  if(!gy.drag&&!calm.matches)gy.y+=(t-gy.t)*.00035;gy.t=t;c.dataset.ok=1;const D=Math.min(2,devicePixelRatio||1),S=Math.round(box.width*D);if(c.width!==S)c.width=c.height=S;
  const g=c.getContext('2d'),R=S/2,q=[],cx=Math.cos(gy.x),sx=Math.sin(gy.x);g.clearRect(0,0,S,S);
  [['w',.9,'255,216,77',0],['m',.74,'255,127,178',1.05],['s',.58,'165,139,255',2.1]].forEach(([k,r,col,tw],n)=>{const N=54-n*8,lit=c.dataset[k]/100*N,a=gy.y*(1+n*.35)+tw,ca=Math.cos(a),sa=Math.sin(a),ct=Math.cos(tw),st=Math.sin(tw);
    for(let i=0;i<N;i++){const f=i/N*6.2832-1.57,px=Math.cos(f)*r,py=Math.sin(f)*r,y1=py*ct,z1=py*st,x2=px*ca+z1*sa,z2=-px*sa+z1*ca;q.push([x2,y1*cx-z2*sx,y1*sx+z2*cx,col,i<lit])}});
  q.sort((a,b)=>a[2]-b[2]);for(const[x,y,z,col,on]of q){const p=1/(1.55-z*.42),X=R+x*R*p*1.42,Y=R+y*R*p*1.42,s=R*.036*p*1.6*(on?1.25:.7),al=on?.55+.45*(z+1)/2:.16+.12*(z+1);
    if(on){const h=g.createRadialGradient(X-s*.35,Y-s*.4,0,X,Y,s);h.addColorStop(0,`rgba(255,255,255,${al})`);h.addColorStop(.35,`rgba(${col},${al})`);h.addColorStop(1,`rgba(${col},${al*.55})`);g.fillStyle=h}else g.fillStyle=`rgba(${col},${al})`;g.beginPath();g.arc(X,Y,s,0,6.2832);g.fill()}}
requestAnimationFrame(gyro);
document.addEventListener('pointerdown',e=>{if(e.target.id==='gy')gy.drag=[e.clientX,e.clientY,gy.x,gy.y]});
document.addEventListener('pointermove',e=>{if(gy.drag){gy.y=gy.drag[3]+(e.clientX-gy.drag[0])*.012;gy.x=Math.max(-1.2,Math.min(1.2,gy.drag[2]+(e.clientY-gy.drag[1])*.01))}});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>gy.drag=null);

// Часы в шапке: стрелки и цифры обновляются ровно на смене секунды
function clock(){const n=new Date(),s=n.getSeconds(),m=n.getMinutes()+s/60,h=n.getHours()%12+m/60,put=(i,t)=>{const e=$(i);if(e.textContent!==t)e.textContent=t};
  for(const[i,d]of[['h',h*30],['m',m*6],['s',s*6]])$('#ck-'+i).setAttribute('transform',`rotate(${d.toFixed(1)} 20 20)`);
  put('#ck-t',p2(n.getHours())+':'+p2(n.getMinutes()));put('#ck-d',nice(key(n),{weekday:'long',day:'numeric',month:'long'}));setTimeout(clock,1005-n.getMilliseconds())}
clock();
const rung=new Set();let dayNow=key();
setInterval(()=>{if(ui.focusEnd){tickFocus();if(Date.now()>=ui.focusEnd){ui.focusEnd=0;beep();setDay({focus:(today().focus||0)+ui.focusLen},`Фокус: +${ui.focusLen} мин`);medalCheck()}}},500);
setInterval(()=>{const n=Date.now();for(const o of[0,1])for(const e of itemsOn(add(key(),o))){if(e.remind===''||e.remind==null||!e.time||e.done?.[add(key(),o)])continue;const k=add(key(),o),[h,m]=e.time.split(':'),d=dt(k);d.setHours(h,m);const at=d-e.remind*6e4,id=e.id+k;if(n>=at&&n-at<6e4*2&&!rung.has(id)){rung.add(id);beep();toast(`${e.time} ${e.title}`)}}
  if(key()!==dayNow){if(ui.day===dayNow){ui.day=key();ui.month=ui.day.slice(0,7)}dayNow=key();changed()}else if(ui.tab==='today'&&!sheet.open&&!sw)changed()},30000);

(async()=>{const h=window.claude?.hot;const start=d=>{if(d?.quick)ui.quick=d.quick;if(d?.focusEnd)Object.assign(ui,{focusEnd:d.focusEnd,focusLen:d.focusLen});route()};
  h?.snapshot?.(()=>({quick:ui.quick,focusEnd:ui.focusEnd,focusLen:ui.focusLen}));h?.ready?h.ready(start):start(h?.data);
  const use=n=>window.claude?.use?claude.use(n).catch(()=>null):Promise.resolve(null);
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e;changed();if(INST.has('install')&&store.get('settings')&&!sheet.open)openSheet(`<h2>Установить планер</h2><p>Планер откроется в своём окне, с чётким значком на панели задач. Записи останутся на месте.</p><div class="row end">${btn('close','Не сейчас','','txt')}${btn('install','Установить','','go')}</div>`)});
  addEventListener('appinstalled',()=>{installer=null;toast('Планер установлен');changed()});
  use('mcp').then(m=>{mcp=m;changed();const w=setInterval(()=>{if(!store.ready)return;clearInterval(w);const s=store.settings();if(m&&s.cal&&Date.now()-(s.calAt||0)>18e5)syncCal(s.cal,true)},500)});
  use('sample').then(s=>{sample=s;changed()});use('downloads').then(d=>downloads=d);
  use('dictation').then(d=>{if(!d)return;dict={d,on:false,base:''};const put=t=>{ui.quick=(dict.base+' '+t).trim();const q=$('#quick');if(q)q.value=ui.quick};d.onPartial(({text})=>put(text));d.onFinal(({text})=>{put(text);dict.base=ui.quick});d.onState(({state})=>{dict.on=state!=='idle';$('#mic')?.classList.toggle('go',dict.on)});changed()});
  await store.open();
  const wait=setInterval(()=>{if(!store.ready)return;clearInterval(wait);had=earned();if(!store.get('settings')&&!sheet.open)quiz()},200)})();
