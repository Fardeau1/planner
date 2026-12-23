// ИИ: разбор быстрых записей и чат с агентами.
let sample=null,dict=null,downloads=null;
const FORMAT=()=>`Каждый элемент items: {"type":...} и поля по типу:
task|event: title, date "YYYY-MM-DD" или null, time "HH:MM" или null, end, cat (${Object.keys(CATS).join('|')}), repeat (${Object.keys(REP).join('|')}), remind (минут до начала). День рождения: event, repeat yearly, cat people.
note: title, body, list [строки]; buy: list [покупки]; goal: title, why, due, steps [строки]; challenge: title, days (5..31); habit: title.
water: value мл (добавить); sleep: value часов; move: value минут (добавить); steps: value шагов; read: value минут; spend (расход): value, title, cat (${Object.entries(outs()).map(([a,b])=>a+' это '+b).join(', ')}); income (доход): value, title, cat (${Object.keys(INC).join('|')}); mood: value 1..5 (1 очень плохо);
meal (блюдо в плане еды): date, slot (b завтрак, l обед, d ужин, s перекус), title, ing (продукты на одну порцию с граммами, через запятую), kcal, p, f, c (примерное КБЖУ одной порции: ккал и граммы белков, жиров, углеводов); lift: title, sets [{"w":кг,"r":повторы}]; tracker: id, value (добавить).
done: id (дело или привычка), date; change: id (дело), date, time, title; remove: id (дело).
date указывай, если речь не о сегодняшнем дне. id бери только из данных.`;
function context(){const t=key(),s=store.settings(),L=[`Сейчас ${nice(t,{weekday:'long',day:'numeric',month:'long',year:'numeric'})} (${t}), ${new Date().toTimeString().slice(0,5)}. Имя: ${s.name||'не указано'}. Режим: ${(PACE[s.pace]||PACE.normal)[0]}. Слово года: ${s.word||'нет'}.`];
  const ev=(e,k)=>`${e.id} | ${k} ${e.time||''} | ${e.title} | ${CATS[e.cat]||''}${e.done?.[k]?' | сделано':''}${e.main?' | важное':''}${e.fix?' | время не двигать':''}`;
  L.push('Хвосты:',...tails().slice(0,20).map(e=>ev(e,e.date)),'Дела на 14 дней:');
  for(let i=0;i<14;i++)L.push(...itemsOn(add(t,i)).slice(0,15).map(e=>ev(e,add(t,i))));
  L.push('Без даты:',...store.all('event').filter(e=>!e.date&&!e.done?.any).slice(0,25).map(e=>`${e.id} | ${e.title}`));
  L.push('Цели:',...store.all('goal').map(g=>`${g.id} | ${g.title} | до ${g.due||'?'} | шаги: ${(g.steps||[]).map(x=>(x.d?'[готово] ':'')+x.t).join('; ')}`.slice(0,500)));
  L.push('Челленджи:',...store.all('challenge').map(c=>`${c.title}: ${Object.keys(c.done||{}).length} из ${c.days}`));
  L.push('Привычки:',...store.all('habit').map(h=>`${h.id} | ${h.title}`),'Свои трекеры:',...store.all('tracker').map(h=>`${h.id} | ${h.title}, ${h.unit}`));
  L.push('Заметки:',...store.all('note').slice(0,15).map(n=>`${n.title}: ${n.body||''} ${(n.list||[]).map(x=>x.t).join(', ')}`.slice(0,220)));
  const mm=month(t.slice(0,7));L.push(`Деньги за месяц: доходы ${mm.inc}, расходы ${mm.out}, лимит расходов ${s.budget||'не задан'}. По категориям: ${Object.entries(mm.by).map(([a,b])=>outs()[a]+' '+b).join(', ')}`);
  {const g=goalF();L.push(`Нормы питания в день: ${g.kcal} ккал, белки ${g.p} г, жиры ${g.f} г, углеводы ${g.c} г. План еды (КБЖУ примерное):`);for(let i=-7;i<14;i++){const q=add(t,i),l=mealsOf(q);if(l.length)L.push(`${q}: ${l.map(m=>`${SLOTS[m.s]} ${m.t}${m.kcal?` (${m.kcal} ккал, Б ${m.p}, Ж ${m.f}, У ${m.c})`:''}`).join('; ')}`.slice(0,500))}L.push('Список продуктов: '+(store.get('buy')?.list||[]).filter(x=>!x.d).map(x=>x.t).join(', ').slice(0,600))}
  L.push(`Нормы: вода ${s.water} мл, сон ${s.sleep} ч, движение ${s.move} мин. Последние 7 дней:`);
  for(let i=6;i>=0;i--){const d=store.day(add(t,-i));L.push(`${d.date}: вода ${d.water||0}, сон ${d.sleep||'?'}, движение ${d.move||0}, шаги ${d.steps||0}, настроение ${d.mood?MOODS[d.mood-1]:'?'}${d.tags?.length?', метки '+d.tags.join(', '):''}`)}
  return L.join('\n')}
const num=(v,max=1e6)=>{const n=Number(String(v).replace(',','.'));return isFinite(n)&&n>=0?Math.min(n,max):0};
const txt=(v,n=300)=>typeof v==='string'||typeof v==='number'?String(v).trim().slice(0,n):'';
// Превращает items в изменения и понятные подписи «что куда попало».
function plan(items){const w=new Map(),labels=[],t=key();
  const get=id=>w.has(id)?clone(w.get(id)):store.get(id)?clone(store.get(id)):null;
  const day=(k,f)=>{const d=get('d-'+k)||{k:'day',date:k};f(d);w.set('d-'+k,d)};
  const arr=a=>Array.isArray(a)?a.map(x=>txt(typeof x==='object'?x?.t??x?.title:x)).filter(Boolean):[];
  for(const x of(Array.isArray(items)?items:[]).slice(0,40)){if(!x||typeof x!=='object')continue;
    const k=isDate(x.date)?x.date:t,ti=txt(x.title),v=num(x.value),e=txt(x.id)&&get(txt(x.id));
    switch(x.type){
      case'task':case'event':if(!ti)break;{const d=isDate(x.date)?x.date:isTime(x.time)||(x.repeat&&x.repeat!=='none')?t:null;
        w.set(newId(),{k:'event',title:ti,task:x.type==='task',date:d,time:isTime(x.time)?x.time:'',end:isTime(x.end)?x.end:'',cat:CATS[x.cat]?x.cat:'other',repeat:REP[x.repeat]?x.repeat:'none',remind:x.remind==null||x.remind===''?'':num(x.remind,20160),done:{}});
        labels.push(`${ti}: ${d?'календарь, '+when(d)+(isTime(x.time)?' в '+x.time:''):'дела без даты'}`)}break;
      case'note':w.set(newId(),{k:'note',title:ti,body:txt(x.body,8000),list:arr(x.list).map(t=>({t,d:false})),at:Date.now(),color:''});labels.push(`${ti||'Заметка'}: заметки`);break;
      case'buy':{const l=arr(x.list);if(!l.length)break;const n=get('buy')||{k:'note',title:'Покупки',body:'',list:[],pin:true,color:'n1',at:Date.now()};n.list.push(...l.map(t=>({t,d:false})));w.set('buy',n);labels.push(`${l.join(', ')}: список покупок`)}break;
      case'goal':if(!ti)break;w.set(newId(),{k:'goal',title:ti,why:txt(x.why,1000),due:isDate(x.due)?x.due:'',steps:arr(x.steps).map(t=>({t,d:false})),at:Date.now()});labels.push(`${ti}: цели`);break;
      case'challenge':if(!ti)break;w.set(newId(),{k:'challenge',title:ti,days:Math.max(5,Math.min(31,Math.round(num(x.days))||21)),start:t,done:{}});labels.push(`${ti}: челленджи`);break;
      case'habit':if(!ti)break;w.set(newId(),{k:'habit',title:ti,days:[0,1,2,3,4,5,6],at:Date.now()});labels.push(`${ti}: привычки`);break;
      case'water':if(v)day(k,d=>d.water=(d.water||0)+Math.min(v,5000)),labels.push(`+${v} мл: вода`);break;
      case'move':if(v)day(k,d=>d.move=(d.move||0)+Math.min(v,1440)),labels.push(`+${v} мин: движение`);break;
      case'read':if(v)day(k,d=>d.read=(d.read||0)+Math.min(v,1440)),labels.push(`+${v} мин: чтение`);break;
      case'sleep':if(v)day(k,d=>d.sleep=Math.min(v,24)),labels.push(`${v} ч: сон`);break;
      case'steps':if(v)day(k,d=>d.steps=Math.round(v)),labels.push(`${v}: шаги`);break;
      case'mood':if(v>=1&&v<=5)day(k,d=>d.mood=Math.round(v)),labels.push(`${MOODS[Math.round(v)-1]}: настроение`);break;
      case'spend':case'income':if(v){const inn=x.type==='income',c=inn?INC:outs(),o={t:ti||(inn?'Доход':'Покупка'),v,cat:c[x.cat]?x.cat:'other',...(inn?{in:true}:{})};day(k,d=>d.spend=[...(d.spend||[]),o]);labels.push(`${o.t}, ${cash(v)}: ${inn?'доходы':'расходы'}`)}break;
      case'meal':if(!ti)break;{const s=SLOTS[x.slot]?x.slot:'d',ing=Array.isArray(x.ing)?arr(x.ing).join(', ').slice(0,600):txt(x.ing,600),n=clean(x)||countLocal(ti,ing)||{};day(k,d=>d.meals=[...(d.meals||[]),{id:newId(),t:ti.slice(0,80),s,ing,...n}].slice(-20));labels.push(`${ti}: ${SLOTS[s].toLowerCase()}, ${when(k)}${n.kcal?`, ≈ ${n.kcal} ккал`:''}`)}break;
      case'lift':{const s=(Array.isArray(x.sets)?x.sets:[]).slice(0,30).map(q=>({w:num(q?.w,2000),r:Math.round(num(q?.r,1000))})).filter(q=>q.r);if(ti&&s.length){w.set(newId(),{k:'lift',title:ti,date:k,sets:s});labels.push(`${ti}: силовые`)}}break;
      case'tracker':if(e?.k==='tracker'&&v)day(k,d=>d.tr={...d.tr,[x.id]:(d.tr?.[x.id]||0)+v}),labels.push(`+${v} ${e.unit}: ${e.title}`);break;
      case'done':if(e?.k==='event'){const q=e.date?(isDate(x.date)?x.date:(e.repeat||'none')==='none'?e.date:t):'any';e.done={...e.done,[q]:true};w.set(x.id,e);labels.push(`${e.title}: сделано`)}
        else if(e?.k==='habit')day(k,d=>d.habits={...d.habits,[x.id]:true}),labels.push(`${e.title}: отмечено`);break;
      case'change':if(e?.k==='event'){if(isDate(x.date))e.date=x.date;if(isTime(x.time))e.time=x.time;if(!e.date&&e.time)e.date=t;if(ti)e.title=ti;w.set(x.id,e);labels.push(`${e.title}: ${e.date?when(e.date):'без даты'}${e.time?' в '+e.time:''}`)}break;
      case'remove':if(e?.k==='event'){w.set(x.id,null);labels.push(`${e.title}: удалить`)}break}}
  return{changes:[...w],labels}}
// Простой разбор без ИИ
function parseLocal(s){let t=s.trim(),l=t.toLowerCase(),m;const T=key();
  if(/(выпил|вод[аыу]|стакан)/.test(l)){m=l.match(/(\d+(?:[.,]\d+)?)\s*(мл|л(?![а-яё])|стакан)/);if(m){const n=num(m[1]);return[{type:'water',value:m[2]==='мл'?n:m[2]==='л'?n*1000:n*store.settings().cup}]}if(/^(выпил[а]?\s+)?(стакан(\s+воды)?|воды?)$/.test(l))return[{type:'water',value:store.settings().cup}]}
  if((m=l.match(/^(?:я\s+)?спал[а]?\s+(\d+(?:[.,]\d+)?)/)))return[{type:'sleep',value:num(m[1])}];
  if((m=l.match(/(\d[\d\s]*)\s*шаг/)))return[{type:'steps',value:num(m[1].replace(/\s/g,''))}];
  if((m=t.match(/^(?:доход|получил[а]?|зарплата)\s+(.*?)(\d+(?:[.,]\d+)?)\s*(.*)$/i)))return[{type:'income',value:m[2],title:(m[1]+m[3]).trim()||(/^зарплата/i.test(t)?'Зарплата':'Доход'),cat:/^зарплата/i.test(t)?'salary':'other'}];
  if((m=t.match(/^(?:расход|потратил[а]?)\s+(\d+(?:[.,]\d+)?)\s*(?:на\s+)?(.*)$/i)))return[{type:'spend',value:m[1],title:m[2],cat:guessCat(m[2])}];
  if((m=t.match(/^купить\s+(.+)/i)))return[{type:'buy',list:m[1].split(/,|\s+и\s+/)}];
  if((m=t.match(/^(?:заметка|запиши)[:\s]+(.+)/is)))return[{type:'note',title:m[1].slice(0,60),body:m[1].length>60?m[1]:''}];
  if((m=t.match(/^цель[:\s]+(.+)/i)))return[{type:'goal',title:m[1]}];
  const x={type:'task',date:null,repeat:'none',cat:'other'};const cut=r=>{t=t.replace(r,' ')};
  if(/послезавтра/i.test(t)){x.date=add(T,2);cut(/послезавтра/i)}else if(/завтра/i.test(t)){x.date=add(T,1);cut(/завтра/i)}else if(/сегодня/i.test(t)){x.date=T;cut(/сегодня/i)}
  const wd=['понедельник','вторник','сред[ау]','четверг','пятниц[ау]','суббот[ау]','воскресенье'];
  for(let i=0;i<7&&!x.date;i++){const r=new RegExp('(?:в[о]?\\s+)?'+wd[i],'i');if(r.test(t)){x.date=add(T,((i-dow(T)+7)%7)||7);cut(r)}}
  const mo=['янв','фев','мар','апр','ма[йя]','июн','июл','авг','сен','окт','ноя','дек'];
  for(let i=0;i<12&&!x.date;i++){const r=new RegExp('(\\d{1,2})\\s+'+mo[i]+'[а-яё]*','i');if((m=t.match(r))){let y=dt(T).getFullYear(),k=`${y}-${p2(i+1)}-${p2(m[1])}`;if(k<T)k=`${y+1}-${p2(i+1)}-${p2(m[1])}`;if(isDate(k)){x.date=k;cut(r)}}}
  if((m=t.match(/(?:в\s+)?(\d{1,2}):(\d\d)/))||(m=t.match(/(?:^|\s)в\s+(\d{1,2})(?:\s+час[а-я]*)?(?=\s|$)/i))){const h=p2(m[1])+':'+(m[2]||'00');if(isTime(h)){x.time=h;cut(m[0])}}
  if(/каждый день|ежедневно/i.test(t)){x.repeat='daily';cut(/каждый день|ежедневно/i)}else if(/каждую неделю/i.test(t)){x.repeat='weekly';cut(/каждую неделю/i)}
  if(/день рождения/i.test(t)){x.type='event';x.repeat='yearly';x.cat='people'}
  x.title=t.replace(/\s+/g,' ').trim()||s;return[x]}
async function understand(s){const q=parseLocal(s);
  if(!sample||['water','sleep','steps'].includes(q[0].type)&&s.length<32)return q;
  const r=await sample.json(`Ты разбираешь записи в личный планер. Преврати фразу пользователя в действия и ответь только JSON {"items":[...]}. В одной фразе может быть несколько действий. Ничего не придумывай сверх сказанного. Если это дело без даты, date null. "Купить ..." это buy. Названия коротко, на языке фразы.\n${FORMAT()}\n\nДанные планера:\n${context()}\n\nФраза пользователя: ${JSON.stringify(s)}`,{cache:false});
  return Array.isArray(r?.items)?r.items:q}
const chat={id:'keeper',busy:false,text:'',pending:null,ask:'',error:'',ctl:null};
async function searchWeb(q){q=q.trim();if(!q||chat.busy)return;if(!sample)return toast('Поиск работает, когда планер открыт в Claude со входом в аккаунт');
  Object.assign(chat,{id:'keeper',busy:true,text:'Ищу…',ask:q,error:'',pending:null,ctl:new AbortController()});ui.src=[];render();
  try{if(!(await sample.limits?.())?.webSearch)throw{code:'no_search'};const r=await sample(`Найди в интернете и ответь коротко, обычным текстом без разметки, на языке вопроса: ${q}`,{webSearch:true,cache:false,signal:chat.ctl.signal,onText:({text})=>{const e=$('#live');if(e)e.textContent=text}});
    ui.last=r.text;ui.src=(r.sources||[]).filter(x=>/^https:\/\//.test(x.url)).slice(0,5)}catch(e){chat.error=e?.code==='no_search'?'Поиск в сети здесь недоступен.':e?.code==='rate_limited'?'Лимит запросов к ИИ исчерпан, попробуй позже.':'Не получилось найти. Попробуй ещё раз.'}
  chat.busy=false;chat.text='';chat.ask='';render()}
async function say(text){text=text.trim();if(!text||chat.busy)return;const id=chat.id,c=COACHES.find(x=>x[0]===id),doc='chat-'+id;
  if(!sample){toast('ИИ доступен, когда планер открыт в Claude со входом в аккаунт');return}
  Object.assign(chat,{busy:true,text:'',pending:null,ask:text,error:'',ctl:new AbortController()});render();
  const old=(store.get(doc)?.msgs||[]);let prop=[];
  const rules=`Тебя зовут ${PETS[id][0]}, ты агент «${c[1]}» внутри личного планера «${store.settings().title||NAME}». ${c[3]} Отвечай на языке пользователя, тепло, конкретно и коротко, обычным текстом без разметки. Ты видишь данные планера ниже. Чтобы что-то записать, перенести, отметить или убрать, вызови инструмент propose: пользователь увидит список и сам нажмёт «Добавить». Не говори, что уже записано. Не ставь диагнозы и не назначай лечение, диеты или дозы: с такими вопросами направляй к врачу.\n${FORMAT()}\n\nДанные планера:\n${context()}`;
  try{const r=await sample([{role:'user',content:rules},{role:'assistant',content:'Понятно, готов помочь.'},...old.slice(-12).map(m=>({role:m.r,content:m.t})),{role:'user',content:text}],
      {cache:false,signal:chat.ctl.signal,onText:({text:t})=>{chat.text=t;const e=$('#live');if(e)e.textContent=t},
       tools:[{name:'propose',description:'Предложить изменения в планере. Они ждут согласия пользователя.',inputSchema:{type:'object',properties:{items:{type:'array',items:{type:'object'}}},required:['items']},execute:({items})=>{const p=plan([...prop,...(items||[])]);if(p.labels.length<=plan(prop).labels.length)throw new Error('Не удалось разобрать items, проверь поля');prop.push(...items);return'Показано пользователю: '+p.labels.join('; ')}}]});
    if(prop.length)chat.pending=prop;
    const msgs=[...(store.get(doc)?.msgs||[]),{r:'user',t:text.slice(0,4000)},{r:'assistant',t:(r.text||'Вот что предлагаю.').slice(0,8000)}].slice(-40);
    store.act('',[[doc,{k:'chat',msgs}]],true);if(id==='keeper'){ui.last=msgs.at(-1).t;ui.src=[]}chat.ask=''}
  catch(e){chat.error=e?.code==='rate_limited'?'Лимит запросов к ИИ на сейчас исчерпан. Попробуй позже.':e?.code==='not_granted'?'Доступ к ИИ не разрешён. Его можно дать, когда страница спросит снова.':chat.ctl.signal.aborted?'Остановлено.':'Не получилось получить ответ. Попробуй ещё раз.';if(e?.code==='not_granted')sample=null}
  chat.busy=false;chat.text='';if(!chat.error)ui.said=Date.now();render()}
