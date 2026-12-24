// Хранилище. Каждая запись это отдельный документ в личной части базы.
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const p2=n=>String(n).padStart(2,'0');
const key=(d=new Date())=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
const dt=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const add=(k,n)=>{const d=dt(k);d.setDate(d.getDate()+n);return key(d)};
const dow=k=>(dt(k).getDay()+6)%7;
const monday=k=>add(k,-dow(k));
const isDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&key(dt(s))===s;
const isTime=s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const nice=(k,o={day:'numeric',month:'long'})=>dt(k).toLocaleDateString('ru-RU',o);
const when=k=>{const t=key();return k===t?'сегодня':k===add(t,1)?'завтра':k===add(t,-1)?'вчера':nice(k,{weekday:'short',day:'numeric',month:'long'})};
const newId=()=>'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const LS='mayak-local-v1';

// own это записи владельца, m то, что показано сейчас: свои или общая категория (sc)
const store={m:new Map(),own:null,sc:null,ready:false,mode:'load',cols:null,dirty:new Set(),busy:new Set(),undo:null,
  get(id){return this.m.get(id)},
  all(k){const r=[];for(const[id,d]of this.m)if(d.k===k)r.push({id,...d});return r},
  day(k){return{k:'day',date:k,...this.m.get('d-'+k)}},
  settings(){const v=this.m.get('settings'),r={water:2000,cup:250,sleep:8,move:30,name:'',cycle:false,cycleStart:'',cycleLen:28,periodLen:5,steps:8000,read:20,title:'',cur:'',budget:0,cal:'',skin:'garden',widgets:Object.keys(WIDGETS),...v};
    if(v&&!v.wv)r.widgets=[...new Set([...(v.widgets||[]),...NEWW])];if(v&&(v.wv||0)<3)r.widgets=[...r.widgets,'meal'];r.widgets=Object.keys(WIDGETS).filter(w=>r.widgets.includes(w));r.wv=3;return r},
  // нормы с учётом выбранного режима
  norms(){const s=this.settings(),m=(PACE[s.pace]||PACE.normal)[2];return{...s,move:Math.max(1,Math.round(s.move*m)),steps:Math.max(1,Math.round(s.steps*m))}},
  // changes: [[id, документ или null], ...]
  act(label,changes,quiet){
    if(!this.ready){toast('Подожди секунду, данные ещё загружаются');return false}
    const before=changes.map(([id])=>[id,this.m.has(id)?clone(this.m.get(id)):null]);
    if(!quiet)fxOn(before,changes);this.write(changes);
    if(!quiet){this.undo={ch:before,sc:this.sc};toast(label,true)}
    return true},
  // у новой траты свой номер: две одинаковые покупки не сольются в одну
  // и время последнего глотка воды, чтобы компаньон знал, когда напомнить
  mark(ch){for(const[id,d]of ch){if(d?.k==='day'&&d.date===key()&&(+d.water||0)>(+this.m.get(id)?.water||0))d.wt=Date.now()}for(const[id,d]of ch)if(d?.k==='day'&&d.spend?.some(x=>!x.u)){const old=new Set((this.m.get(id)?.spend||[]).map(x=>JSON.stringify(x)));for(const x of d.spend)if(!x.u&&!old.has(JSON.stringify(x)))x.u=newId()}},
  // много правок подряд сохраняем на устройстве один раз
  free(){this.hold=false;if(this.held){this.held=false;this.push('')}},
  write(ch,sc=this.sc){this.mark(ch);if(sc){sc.put(ch);this.m=this.sc?this.sc.view():this.own}else{for(const[id,d]of ch){d?this.own.set(id,clone(d)):this.own.delete(id);this.push(id)}if(typeof cloud!=='undefined')cloud.touch(ch)}changed()},
  back(){const u=this.undo;this.undo=null;if(u){this.write(u.ch,u.sc);toast('Вернул как было')}},
  ref(id){return(id.startsWith('d-')?this.cols.days:this.cols.items).doc(id)},
  async push(id){this.dirty.add(id);
    if(this.mode==='local'){this.dirty.delete(id);if(this.hold){this.held=true;return}try{localStorage.setItem(LS,JSON.stringify([...this.own]));this.full=false}catch{this.full=true;toast('Браузер не даёт сохранить данные')}return}
    if(this.busy.has(id))return;this.busy.add(id);let tries=0;
    while(this.dirty.has(id)){this.dirty.delete(id);const d=this.own.get(id);
      try{await(d?this.ref(id).set(clone(d)):this.ref(id).delete())}
      catch(e){if((e?.code==='unavailable'||e?.code==='resource_exhausted')&&tries++<3){await new Promise(r=>setTimeout(r,900*tries+Math.random()*600));this.dirty.add(id)}
        else banner(e?.code==='quota_exceeded'?'Место в планере закончилось: удали старые записи.':'Последняя правка не сохранилась. Проверь интернет и обнови страницу.')}}
    this.busy.delete(id)},
  async open(){
    const local=msg=>{try{this.m=this.own=new Map(JSON.parse(localStorage.getItem(LS)||'[]'))}catch{}this.mode='local';this.ready=true;banner(msg);changed()};
    if(!window.claude?.use){navigator.storage?.persist?.().catch(()=>{});
      // планер открыт ещё в одном окне: подхватываем его правки, чтобы не затереть
      addEventListener('storage',e=>{if(e.key!==LS||!e.newValue)return;try{const n=JSON.parse(e.newValue);this.own.clear();for(const[a,b]of n)this.own.set(a,b);changed()}catch{}});return local('')};
    const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
    const uid=await user?.id();
    if(!db||!uid)return local('Общее хранилище недоступно: записи останутся только в этом браузере. Проверь, что вход в Claude выполнен.');
    this.mode='db';const c=db.collection('data/users/'+uid);
    this.cols={items:c,days:db.collection('data/users/'+uid+'/lists/days')};
    const late=setTimeout(()=>banner('Нет связи с хранилищем. Жду интернет…'),10000);const got={};
    const sub=(q,name)=>q.onSnapshot(s=>{
      const isDay=name==='days',seen=new Set();
      for(const d of s.docs){seen.add(d.id);if(!this.dirty.has(d.id)&&!this.busy.has(d.id))this.own.set(d.id,d.data())}
      for(const id of[...this.own.keys()])if(id.startsWith('d-')===isDay&&!seen.has(id)&&!this.dirty.has(id)&&!this.busy.has(id))this.own.delete(id);
      if(!s.metadata.fromCache){got[name]=1;if(got.items&&got.days&&!this.ready){this.ready=true;clearTimeout(late);banner('')}}
      if(this.ready||s.docs.length)changed()},
      ()=>{clearTimeout(late);this.ready=false;banner('Связь с хранилищем прервалась. Обнови страницу, чтобы продолжить.')});
    sub(c.limit(1000),'items');sub(this.cols.days.orderBy('date','desc').limit(800),'days')}
};
store.own=store.m;
let tt;
function toast(text,undo){const b=document.createElement('div'),s=document.createElement('span');s.textContent=text;b.append(s);
  if(undo){const u=document.createElement('button');u.textContent='Отменить';u.onclick=()=>store.back();b.append(u)}
  // showModal кладёт окно поверх страницы, поэтому подсказку переносим внутрь него
  ($('#sheet').open?$('#sheet'):document.body).append($('#toast'));$('#toast').replaceChildren(b);clearTimeout(tt);tt=setTimeout(()=>$('#toast').replaceChildren(),undo?8000:4000)}
function banner(t){const b=$('#banner');b.hidden=!t;b.textContent=t}

// Календарная логика
function occurs(e,k){
  if(!e.date||k<e.date||e.skip?.[k]||(e.until&&k>e.until))return false;if(k===e.date)return true;
  const a=dt(e.date),b=dt(k);
  switch(e.repeat){case'daily':return true;case'weekdays':return dow(k)<5;case'weekly':return dow(k)===dow(e.date);
    case'monthly':{const last=new Date(b.getFullYear(),b.getMonth()+1,0).getDate();return b.getDate()===Math.min(a.getDate(),last)}
    case'yearly':{const last=new Date(b.getFullYear(),a.getMonth()+1,0).getDate();return b.getMonth()===a.getMonth()&&b.getDate()===Math.min(a.getDate(),last)}}
  return false}
const itemsOn=k=>store.all('event').filter(e=>occurs(e,k)).sort((a,b)=>(a.time||'99')<(b.time||'99')?-1:(a.time||'99')>(b.time||'99')?1:0);
const tails=()=>{const t=key(),from=add(t,-30);return store.all('event').filter(e=>e.task&&e.date&&e.date<t&&e.date>=from&&(e.repeat||'none')==='none'&&!e.done?.[e.date])};
const strip=o=>{const{id,...r}=o;return clone(r)};
const patchDay=(k,p)=>['d-'+k,{...store.day(k),...p}];
const habitOn=(h,k)=>(h.days||[0,1,2,3,4,5,6]).includes(dow(k));
function cycleDay(k){const s=store.settings();if(!s.cycle||!isDate(s.cycleStart)||k<s.cycleStart)return false;
  const n=Math.round((dt(k)-dt(s.cycleStart))/864e5);return n%s.cycleLen<s.periodLen}
function cycleInfo(k){const s=store.settings();if(!s.cycle||!isDate(s.cycleStart)||k<s.cycleStart)return null;
  const n=Math.round((dt(k)-dt(s.cycleStart))/864e5)%s.cycleLen+1,o=s.cycleLen-14;
  const[p,t]=n<=s.periodLen?['Месячные','Можно взять день полегче, если хочется.']:n<o-2?['Первая половина','Многим сейчас легче начинать новое.']:n<=o+1?['Середина цикла','Примерное время овуляции.']:['Вторая половина','Хорошее время спокойно завершать начатое.'];return{n,p,t}}
const mins=t=>{const[h,m]=t.split(':');return h*60+ +m},hhmm=n=>p2(Math.floor(n/60))+':'+p2(n%60);
function score(k){const s=store.norms(),d=store.day(k),on=w=>s.widgets.includes(w),r=[],l=itemsOn(k).filter(e=>e.task),h=store.all('habit').filter(x=>habitOn(x,k));
  if(l.length)r.push(l.filter(e=>e.done?.[k]).length/l.length);if(on('habits')&&h.length)r.push(h.filter(x=>d.habits?.[x.id]).length/h.length);
  for(const m of['water','sleep','move'])if(on(m))r.push(Math.min(1,(d[m]||0)/s[m]));return r.length?Math.round(r.reduce((a,b)=>a+b,0)/r.length*100):0}
// встроенные категории расходов и свои, добавленные в настройках
const outs=()=>{const{other,...o}=OUT;return{...o,...Object.fromEntries((store.settings().cats||[]).map(c=>[c.id,esc(c.n)])),other}};
const cash=v=>(Math.round((+v||0)*100)/100).toLocaleString('ru-RU')+(store.settings().cur?' '+store.settings().cur:'');
function month(m){const O=outs(),r={inc:0,out:0,by:{},rows:[]};for(const d of store.all('day'))if(d.date.startsWith(m))(d.spend||[]).forEach((x,i)=>{const v=+x.v||0;r.rows.push({...x,date:d.date,i});if(x.in)r.inc+=v;else{r.out+=v;const c=O[x.cat]?x.cat:'other';r.by[c]=(r.by[c]||0)+v}});
  r.rows.sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:b.i-a.i);return r}
function stats(){const s=store.settings(),d=store.all('day').sort((a,b)=>a.date<b.date?-1:1),sum=f=>d.reduce((a,x)=>a+(+f(x)||0),0);
  let run=0,best=0,prev='';for(const x of d){if((x.water||0)>=s.water){run=prev&&add(prev,1)===x.date?run+1:1;prev=x.date;best=Math.max(best,run)}}
  const g=store.all('goal');
  return{stepsWalk:sum(x=>x.steps),read:sum(x=>x.read),spendDays:d.filter(x=>x.spend?.length).length,challenges:store.all('challenge').filter(c=>Object.keys(c.done||{}).length>=c.days).length,breath:sum(x=>x.breath),lifts:store.all('lift').length,notes:store.all('note').length,
    waterDays:d.filter(x=>x.water>=s.water).length,waterRun:best,sleepDays:d.filter(x=>x.sleep>=s.sleep).length,moveMin:sum(x=>x.move),focus:sum(x=>x.focus),workouts:sum(x=>x.wo),moods:d.filter(x=>x.mood).length,gentle:d.filter(x=>x.gentle).length,habits:sum(x=>Object.values(x.habits||{}).filter(Boolean).length),
    tasks:store.all('event').reduce((a,e)=>a+Object.values(e.done||{}).filter(Boolean).length,0),goals:g.filter(x=>x.done).length,steps:g.reduce((a,x)=>a+(x.steps||[]).filter(y=>y.d).length,0)}}
const earned=()=>{const s=stats();return MEDALS.flatMap(([m,,,t])=>t.map((n,i)=>s[m]>=n?m+i:0)).filter(Boolean)};
