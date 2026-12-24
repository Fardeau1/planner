// Общие категории: вход по почте и совместные записи через Firebase. Только в отдельном приложении.
// Без входа всё остаётся на устройстве. В базу попадают категории, которыми человек поделился, и личная копия, если он сам её включил.
const SHARE={calendar:{n:'Календарь и дела',k:['event'],ok:d=>d.k!=='event'||d.wk==null},money:{n:'Деньги',f:['spend'],s:['cur','budget','cats','lim']},food:{n:'Питание и покупки',f:['meals'],i:['buy'],s:['nut']},notes:{n:'Заметки',k:['note'],not:['buy']},diary:{n:'Дневник',f:['mood','sleep','sq','journal','thx','tags']},goals:{n:'Цели',k:['goal','challenge'],i:['wheel'],s:['word']},habits:{n:'Привычки',k:['habit'],f:['habits','gentle']},health:{n:'Здоровье',f:['water','sleep','move','steps','read'],s:['water','cup','sleep','move','steps','read']},workouts:{n:'Тренировки',k:['lift','event'],i:['plan'],f:['wo'],ok:d=>d.k!=='event'||d.wk!=null}};
const flat=o=>Array.isArray(o)?'['+o.map(flat).join()+']':o&&typeof o==='object'?'{'+Object.keys(o).filter(k=>o[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+flat(o[k])).join()+'}':JSON.stringify(o)??'null',same=(a,b)=>flat(a??null)===flat(b??null);
const pickOf=(o,l)=>Object.fromEntries(l.filter(k=>o[k]!==undefined&&o[k]!==null&&o[k]!==''&&o[k]!==false&&!(typeof o[k]==='object'&&!Object.keys(o[k]).length)).map(k=>[k,o[k]]));
// Часть записи, которая относится к категории
function sliceOf(cat,id,d){const c=SHARE[cat];if(!d||id.startsWith('pic-')||id.startsWith('chat-'))return null;
  if(id==='settings'||d.k==='day'){const p=pickOf(d,(d.k==='day'?c.f:c.s)||[]);return Object.keys(p).length?(d.k==='day'?{k:'day',date:d.date,...clone(p)}:{k:'settings',...clone(p)}):null}
  return(c.i?.includes(id)||c.k?.includes(d.k)&&!c.not?.includes(id)&&(!c.ok||c.ok(d)))?clone(d):null}
function fillOf(cat,id,d,v){const c=SHARE[cat],l=id==='settings'?c.s:id.startsWith('d-')?c.f:null;if(!l)return v;const o={...(d||(id==='settings'?{k:'settings'}:{k:'day',date:id.slice(2)}))};for(const k of l)delete o[k];return{...o,...(v||{})}}
// Слияние правок двух людей относительно последней общей версии
function merge3(b,l,r){if(same(l,r))return r??null;if(b!==undefined){if(same(l,b))return r??null;if(same(r,b))return l??null}if(l==null||r==null)return l??r??null;
  if(Array.isArray(l)&&Array.isArray(r)){const cnt=a=>{const m=new Map();for(const x of a||[])m.set(flat(x),(m.get(flat(x))||0)+1);return m},B=cnt(b),L=cnt(l),out=r.map(x=>x),R=cnt(r);
    if(b===undefined||!Array.isArray(b)){for(const x of l){const k=flat(x);if((R.get(k)||0)>0)R.set(k,R.get(k)-1);else out.push(x)}return out}
    const drop=new Map([...B].map(([k,n])=>[k,n-(L.get(k)||0)]).filter(x=>x[1]>0)),kept=out.filter(x=>{const k=flat(x);if(drop.get(k)>0){drop.set(k,drop.get(k)-1);return false}return true});
    const K=cnt(kept);for(const x of l){const k=flat(x);if((L.get(k)||0)>(B.get(k)||0)&&(L.get(k)||0)>(K.get(k)||0)){L.set(k,L.get(k)-1);kept.push(x)}}return kept}
  if(typeof l==='object'&&typeof r==='object'&&!Array.isArray(l)&&!Array.isArray(r)){const o={};for(const k of new Set([...Object.keys(l),...Object.keys(r)])){const v=merge3(b===undefined?undefined:b?.[k]??null,l[k]??null,r[k]??null);if(v!=null)o[k]=v}return o}
  return b===undefined?r:l}

const CS='mayak-cloud-v1',cloud={fb:null,user:null,on:false,shares:new Map(),ask:[],view:{},ok:{},err:'',busy:false};
class Shared{
  constructor(id,meta,old){this.id=id;this.meta=meta;this.cat=meta.cat;this.mine=meta.owner===cloud.user.uid;this.base=new Map(old?.base||[]);this.dirty=new Set(old?.dirty||[]);this.m=new Map(old?.m||[]);this.fresh=false;this.log=null;this.map=null;this.q=new Map()}
  local(id){return this.mine?sliceOf(this.cat,id,store.own.get(id)):this.m.get(id)||null}
  setLocal(id,v){if(this.mine){const d=fillOf(this.cat,id,store.own.get(id),v);d?store.own.set(id,clone(d)):store.own.delete(id);store.push(id);cloud.vault?.touch([id])}else{v?this.m.set(id,v):this.m.delete(id);this.map=null}}
  ids(){return this.mine?[...store.own.keys()].filter(id=>this.local(id)):[...this.m.keys()]}
  remote(id,r){const l=this.local(id),known=this.base.has(id),v=this.dirty.has(id)||!known?this.mix(id,l,r):r;this.base.set(id,r);if(!same(v,l))this.setLocal(id,v);same(v,r)?this.dirty.delete(id):this.dirty.add(id)}
  mix(id,l,r){return merge3(this.base.has(id)?this.base.get(id):undefined,l,r)}
  ref(id){return cloud.fb.doc(cloud.fb.db,'shares',this.id,'items',id)}
  send(t,ref,x){x?t.set(ref,{j:JSON.stringify(x),by:cloud.user.email,at:cloud.fb.serverTimestamp()}):t.delete(ref)}
  fits(){return true}
  failed(e){if(e.code==='permission-denied')return cloud.drop(this.id);this.t=setTimeout(()=>this.flush(),6000)}
  // просмотр чужой категории: её записи поверх собственных настроек
  view(){if(!this.map){const s=store.own.get('settings');this.map=new Map([...store.own].filter(([id])=>id.startsWith('pic-')).concat([...this.m].filter(([id])=>id!=='settings')));const z={...(s||{k:'settings'})};for(const k of SHARE[this.cat].s||[])delete z[k];this.map.set('settings',{...z,...this.m.get('settings')})}return this.map}
  put(ch){for(const[id,d]of ch){const was=this.view().get(id),v=sliceOf(this.cat,id,d),o=this.m.get(id)||null;
      if(!v&&!o&&d&&id!=='settings'&&d.k!=='day'){store.own.set(id,clone(d));store.push(id);cloud.touch([[id]]);continue}
      if(d?.k==='day'&&(d.focus||0)!==(was?.focus||0)){const p={...(store.own.get(id)||{k:'day',date:d.date})};p.focus=(p.focus||0)+(d.focus||0)-(was?.focus||0);store.own.set(id,p);store.push(id);cloud.touch([[id]])}
      if(!same(v,o)){v?this.m.set(id,v):this.m.delete(id);this.dirty.add(id)}}
    this.map=null;this.later()}
  touch(ids){for(const id of ids)if(!same(this.local(id),this.base.get(id)))this.dirty.add(id);this.later()}
  later(){keepCloud();clearTimeout(this.t);this.t=setTimeout(()=>this.flush(),350)}
  async flush(){if(this.run||!this.fresh||!cloud.fb||!this.dirty.size)return;this.run=true;const F=cloud.fb,l=[...this.dirty];let bad=null;
    const one=async id=>{const ref=this.ref(id),sent=this.local(id);if(!this.fits(sent)){this.dirty.delete(id);return}
      const v=await F.runTransaction(F.db,async t=>{const s=await t.get(ref),r=s.exists()?JSON.parse(s.data().j):null,x=this.mix(id,sent,r);if(!same(x,r))this.send(t,ref,x);return x});
      const now=this.local(id);this.base.set(id,v);if(same(now,sent)){this.dirty.delete(id);if(!same(v,now))this.setLocal(id,v)}else this.setLocal(id,merge3(sent,now,v))};
    try{while(l.length)await Promise.all(l.splice(0,8).map(one))}catch(e){bad=e}
    this.run=false;for(const[id,r]of this.q)this.remote(id,r);this.q.clear();keepCloud();changed();if(bad)this.failed(bad);else{this.wait=0;this.done=Date.now();if(this.dirty.size)this.later()}}
  start(){const F=cloud.fb;this.stop?.();this.stop=F.onSnapshot(F.collection(F.db,'shares',this.id,'items'),{includeMetadataChanges:true},s=>{
      for(const c of s.docChanges()){const x=c.doc.data();let r=null;if(c.type!=='removed')try{r=JSON.parse(x.j)}catch{continue}if(x.by&&c.type!=='removed'){const at=x.at?.toMillis?.()||0;if(!this.log||at>=this.log.at)this.log={by:x.by,at}}this.run?this.q.set(c.doc.id,r):this.remote(c.doc.id,r)}
      if(!this.fresh&&!s.metadata.fromCache){const seen=new Set(s.docs.map(d=>d.id));for(const id of[...this.base.keys()])if(!seen.has(id)&&this.base.get(id))this.remote(id,null);this.fresh=true;this.touch(this.ids())}
      this.later();changed()},e=>{if(e.code==='permission-denied')cloud.drop(this.id)})}
}
// Личная копия всех записей под своим аккаунтом. Удаление хранится пометкой: пропажа документа из базы никогда не стирает запись на устройстве.
const VS='mayak-vault-v1',VD='mayak-vault-del',lsGet=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
function hash(v){const s=flat(v);let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}return(a>>>0).toString(36)+(b>>>0).toString(36)+s.length.toString(36)}
class Vault extends Shared{
  constructor(old){super('vault',{cat:'',owner:cloud.user.uid,emails:[]});this.gen=old?.gen||'';this.last=old?.last||0;this.kill=new Set(lsGet(VD)||[]);this.hs=new WeakMap();
    // запись на устройстве не совпала с отметкой или пропала: сверяемся с базой заново
    for(const[id,b]of old?.base||[]){const l=this.local(id);if(typeof b!=='string')this.base.set(id,b.v);else if(l&&hash(l)===b)this.base.set(id,l);else if(!l&&!this.kill.has(id))this.last=0}
    for(const id of old?.dirty||[])this.dirty.add(id);for(const id of this.kill)if(!store.own.has(id))this.dirty.add(id)}
  local(id){return id.startsWith('chat-')?null:clone(store.own.get(id)||null)}
  ids(){return[...store.own.keys()].filter(id=>!id.startsWith('chat-'))}
  setLocal(id,v){v?store.own.set(id,clone(v)):store.own.delete(id);store.push(id);for(const s of cloud.shares.values())if(s.mine)s.touch([id])}
  mix(id,l,r){if(!l&&this.kill.has(id))return null;return id==='settings'&&!this.base.has(id)&&l&&r?{...l,...r}:super.mix(id,l,r)}
  ref(id){return cloud.fb.doc(cloud.fb.db,'users',this.meta.owner,'items',id)}
  send(t,ref,x){t.set(ref,{j:JSON.stringify(x),at:cloud.fb.serverTimestamp()})}
  fits(v){return!v||JSON.stringify(v).length<400000}
  failed(e){this.bad=e.code==='permission-denied'?'Сервер не разрешил сохранить записи.':e.code==='resource-exhausted'?'Дневной лимит базы исчерпан, сохраню позже.':'';this.wait=Math.min((this.wait||3000)*2,300000);this.t=setTimeout(()=>this.flush(),this.wait)}
  async flush(){this.bad='';await super.flush();for(const id of this.kill)if(!this.dirty.has(id))this.kill.delete(id);if(!this.kill.size)localStorage.removeItem(VD)}
  start(){if(this.stop)return;const F=cloud.fb,c=F.collection(F.db,'users',this.meta.owner,'items');
    this.stop=F.onSnapshot(this.last?F.query(c,F.where('at','>',new Date(this.last-600000))):c,{includeMetadataChanges:true},s=>{store.hold=true;
      try{for(const x of s.docChanges()){if(x.type==='removed')continue;const d=x.doc.data();let r;try{r=JSON.parse(d.j)}catch{continue}this.last=Math.max(this.last,d.at?.toMillis?.()||0);this.run?this.q.set(x.doc.id,r):this.remote(x.doc.id,r)}
        if(!this.fresh&&!s.metadata.fromCache){this.fresh=true;this.done=Date.now();this.touch(this.ids())}}finally{store.free()}
      this.later();changed();redraw()},e=>{this.stop=null;this.failed(e);redraw()})}
  end(){this.stop?.();this.stop=null;clearTimeout(this.t)}
  h(v){let x=this.hs.get(v);if(!x)this.hs.set(v,x=hash(v));return x}
  save(){if(store.full)return;const base=[];for(const[id,v]of this.base){if(this.dirty.has(id))base.push([id,{v}]);else if(v)base.push([id,this.h(v)])}
    try{localStorage.setItem(VS,JSON.stringify({uid:this.meta.owner,gen:this.gen,last:this.last,dirty:[...this.dirty],base}))}catch{}}
  text(){const n=this.dirty.size;return this.bad||(!navigator.onLine?(n?'Нет интернета, правки сохранятся позже.':'Нет интернета. Всё прежнее уже сохранено.'):!this.fresh?'Сверяю записи…':n?'Сохраняю…':`Все записи сохранены в аккаунте${this.done?', '+new Date(this.done).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}):''}.`)}
}
let keepT=0;function keepCloud(){clearTimeout(keepT);keepT=setTimeout(saveCloud,250)}
function saveCloud(){if(!cloud.user)return;cloud.vault?.save();try{localStorage.setItem(CS,JSON.stringify({uid:cloud.user.uid,ok:cloud.ok,shares:[...cloud.shares.values()].map(s=>({id:s.id,meta:s.meta,base:[...s.base],dirty:[...s.dirty],m:[...s.m]}))}))}catch{toast('На устройстве мало места для общих записей')}}
addEventListener('pagehide',()=>{if(cloud.on)saveCloud()});addEventListener('online',()=>{cloud.vault?.flush();for(const s of cloud.shares.values())s.flush()});

Object.assign(cloud,{
  touch(ch){if(cloud.vault)cloud.vault.touch(ch.map(x=>x[0]));else if(localStorage.getItem(VS)){const l=ch.map(x=>x[0]).filter(id=>!store.own.has(id)&&!id.startsWith('chat-'));if(l.length)localStorage.setItem(VD,JSON.stringify([...new Set([...(lsGet(VD)||[]),...l])]))}
    for(const s of cloud.shares.values())if(s.mine)s.touch(ch.map(x=>x[0]))},
  drop(id){const s=cloud.shares.get(id);if(!s)return;s.stop?.();clearTimeout(s.t);cloud.shares.delete(id);if(!s.mine)toast(`Доступ к категории «${SHARE[s.cat].n}» закрыт`);keepCloud();changed();redraw()},
  // какая общая категория открыта на этой вкладке
  scope(tab){const s=cloud.shares.get(cloud.view[tab]);return s&&!s.mine&&s.cat===tab?s:null},
  async load(){if(cloud.fb)return cloud.fb;await new Promise((ok,no)=>{const s=document.createElement('script');s.src='cloud-sdk.js';s.onload=ok;s.onerror=()=>no(new Error('sdk'));document.head.append(s)});cloud.fb=window.FB.start(window.FBCFG);return cloud.fb},
  async boot(){if(cloud.on||!window.FBCFG)return;cloud.on=true;try{const F=await cloud.load();F.onAuthStateChanged(F.auth,u=>{cloud.user=u;u?.emailVerified?cloud.join():cloud.leave();redraw();changed()})}catch{cloud.on=false;cloud.err='Нет связи с сервером. Проверь интернет.'}},
  // личная копия: включаем сами, только если записи на устройстве точно этого человека
  real(){return[...store.own.keys()].some(id=>id!=='settings')},
  vaultOn(gen,fresh){const u=cloud.user,v=lsGet(VS);cloud.clash='';if(cloud.vault)return;
    if(v&&v.uid!==u.uid&&cloud.real()||!v&&!fresh&&cloud.real()){cloud.clash=v?'other':'mix';changed();redraw();return}
    cloud.vaultMake(gen,v?.uid===u.uid?v:null)},
  vaultMake(gen,v){if(v?.uid!==cloud.user.uid)localStorage.removeItem(VD);if(v&&v.gen!==gen)v={dirty:v.dirty,base:[]};cloud.vault=new Vault(v);cloud.vault.gen=gen;cloud.clash='';cloud.vault.start();keepCloud();changed();redraw()},
  async vaultAsk(){const F=cloud.fb,d=F.doc(F.db,'users',cloud.user.uid),x=(await F.getDoc(d)).data(),had=!!x?.save,gen=x?.save||newId();if(!had)await F.setDoc(d,{save:gen},{merge:true});localStorage.removeItem('mayak-why');cloud.vaultOn(gen,!had)},
  watch(){const F=cloud.fb,u=cloud.user;cloud.offMe=F.onSnapshot(F.doc(F.db,'users',u.uid),{includeMetadataChanges:true},s=>{if(s.metadata.fromCache||cloud.user!==u)return;const g=s.data()?.save||'';
      if(g){if(cloud.vault&&cloud.vault.gen!==g){cloud.vault.end();cloud.vault=null}if(!cloud.vault){if(!cloud.clash)cloud.vaultOn(g)}else cloud.vault.start()}
      else{if(cloud.vault){cloud.vault.end();cloud.vault=null;localStorage.removeItem(VS);localStorage.removeItem(VD)}cloud.clash=''}changed();redraw()},()=>{})},
  leave(){cloud.offMe?.();cloud.offMe=null;if(cloud.vault){cloud.vault.save();cloud.vault.end();cloud.vault=null}cloud.clash='';cloud.off?.();cloud.off=null;for(const s of cloud.shares.values()){s.stop?.();clearTimeout(s.t)}cloud.shares.clear();cloud.ask=[]},
  async join(){const F=cloud.fb,u=cloud.user;cloud.leave();let old=null;try{old=JSON.parse(localStorage.getItem(CS)||'null')}catch{}if(old?.uid!==u.uid){old=null;localStorage.removeItem(CS)}
    cloud.ok=old?.ok||{};for(const s of old?.shares||[])cloud.shares.set(s.id,new Shared(s.id,s.meta,s));
    const v=lsGet(VS);if(v?.uid===u.uid&&v.gen)cloud.vault=new Vault(v);cloud.watch();
    // связь может оборваться сразу после входа: включаем сохранение, пока не получится
    const ask=n=>{if(cloud.user!==u||cloud.vault||cloud.clash||!localStorage.getItem('mayak-why'))return;cloud.vaultAsk().catch(()=>{if(n<8)setTimeout(ask,2000*n,n+1)})};ask(1);
    try{const p=await F.getDoc(F.doc(F.db,'users',u.uid));if(p.exists())cloud.ok={...cloud.ok,...p.data().ok}}catch{}
    if(cloud.user!==u)return;
    cloud.off=F.onSnapshot(F.query(F.collection(F.db,'shares'),F.where('emails','array-contains',u.email)),{includeMetadataChanges:true},q=>{if(q.metadata.fromCache)return;const seen=new Set();cloud.ask=[];
      for(const d of q.docs){const x=d.data();if(!SHARE[x.cat])continue;if(x.owner!==u.uid&&!cloud.ok[d.id]){cloud.ask.push({id:d.id,...x});continue}seen.add(d.id);let s=cloud.shares.get(d.id);if(!s)cloud.shares.set(d.id,s=new Shared(d.id,x));s.meta=x;if(!s.live){s.live=true;s.start()}}
      for(const id of[...cloud.shares.keys()])if(!seen.has(id))cloud.drop(id);keepCloud();redraw();changed()},()=>{cloud.err='Общие категории сейчас недоступны.';redraw()})},
  mineOf(cat){return[...cloud.shares.values()].find(s=>s.mine&&s.cat===cat)},
  nameOf(m){return m.name||m.ownerEmail},
  async invite(cat,email){const F=cloud.fb,u=cloud.user,s=cloud.mineOf(cat);if(s){if(s.meta.emails.includes(email))return;await F.updateDoc(F.doc(F.db,'shares',s.id),{emails:F.arrayUnion(email)})}else await F.addDoc(F.collection(F.db,'shares'),{owner:u.uid,ownerEmail:u.email,name:(store.own.get('settings')?.name||'').slice(0,60),cat,emails:[u.email,email],at:F.serverTimestamp()})},
  async close(s){const F=cloud.fb,q=await F.getDocs(F.collection(F.db,'shares',s.id,'items'));s.stop?.();for(let i=0;i<q.docs.length;i+=400){const b=F.writeBatch(F.db);q.docs.slice(i,i+400).forEach(d=>b.delete(d.ref));await b.commit()}await F.deleteDoc(F.doc(F.db,'shares',s.id))}
});

// Строка над разделом: чьи записи открыты и кто в категории
function shareBar(tab){if(!window.FBCFG||!SHARE[tab])return'';const l=[...cloud.shares.values()].filter(s=>s.cat===tab&&!s.mine),me=cloud.mineOf(tab),sc=cloud.scope(tab),n=(me?.meta.emails.length||1)-1,a=(sc||me)?.log,wait=(sc||me)?.dirty.size;
  return`<div class="share">${l.length?`<div class="seg" role="group" aria-label="Чьи записи">${btn('scope','Мои',`data-v="" ${press(!sc)}`)}${l.map(s=>btn('scope',esc(cloud.nameOf(s.meta)),`data-v="${esc(s.id)}" ${press(sc===s)}`)).join('')}</div>`:''}<span class="soft sm g">${wait&&!navigator.onLine?'Нет интернета, правки отправятся позже':a?`Последняя правка: ${a.by===cloud.user?.email?'ты':esc(a.by)}${a.at?', '+new Date(a.at).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''}`:''}</span>${btn('people',`${ic('people')}${sc?'Общий доступ':n?'Участников: '+n:'Добавить участника'}${cloud.ask.length?` <i class="num">${cloud.ask.length}</i>`:''}`,`data-v="${tab}"`)}</div>`}

let pcat=null;const redraw=()=>{if(sheet.open&&$('#people')){const v=$('#pm')?.value,e=$('#pe')?.value,p=$('#pp')?.value;$('#people').innerHTML=peopleHtml();if($('#pm')&&v)$('#pm').value=v;if($('#pe')&&e)$('#pe').value=e;if($('#pp')&&p)$('#pp').value=p}};
const errText=e=>({'auth/invalid-credential':'Почта или пароль не подходят.','auth/wrong-password':'Почта или пароль не подходят.','auth/user-not-found':'Почта или пароль не подходят.','auth/email-already-in-use':'Такой аккаунт уже есть, нажми «Войти».','auth/weak-password':'Пароль слишком простой, нужно хотя бы 8 знаков.','auth/invalid-email':'Проверь адрес почты.','auth/too-many-requests':'Слишком много попыток, подожди несколько минут.','auth/network-request-failed':'Нет связи с сервером.','permission-denied':'Сервер не разрешил это действие.'})[e?.code]||'Не получилось. Проверь интернет и попробуй ещё раз.';
function peopleHtml(){const u=cloud.user,er=cloud.err?`<p role="alert" class="bad">${esc(cloud.err)}</p>`:'',dis=cloud.busy?'disabled':'';
  if(!cloud.fb)return`${er||'<p class="soft">Подключаюсь…</p>'}`;
  if(!u)return`<p class="soft">${cloud.why?`После входа все твои записи будут сами сохраняться в аккаунте. Очистишь браузер или сменишь устройство, войди снова, и всё вернётся.</p><p class="soft sm">Записи хранятся в базе Firebase (Google). Другие участники их не видят, но владелец базы технически может прочитать.`:'Аккаунт нужен, чтобы открыть категорию близкому человеку. Остальные записи останутся на этом устройстве.'}</p><label>Почта<input id="pe" type="email" autocomplete="email" maxlength="200"></label><label>Пароль<input id="pp" type="password" autocomplete="current-password" minlength="8" maxlength="200"></label>${er}<div class="row">${btn('cIn','Войти',dis,'go')}${btn('cUp','Создать аккаунт',dis)}${btn('cForgot','Забыли пароль?',dis,'txt')}</div>`;
  if(!u.emailVerified)return`<p>Мы отправили письмо на <b>${esc(u.email)}</b>. Открой ссылку из него, потом вернись сюда. Если письма нет, проверь спам.</p>${er}<div class="row">${btn('cCheck','Почта подтверждена',dis,'go')}${btn('cAgain','Отправить ещё раз',dis)}${btn('cOut','Выйти','','txt')}</div>`;
  const vt=cloud.vault,copy=`<h3>Мои записи</h3>${vt?`<p role="status">${esc(vt.text())}</p><div class="row">${btn('vOff',cloud.offSure?'Да, удалить копию из базы':'Не хранить в аккаунте',dis,'txt')}</div>${cloud.offSure?'<p class="soft sm">На этом устройстве записи останутся, но после очистки браузера вернуть их будет нельзя.</p>':''}`:cloud.clash?`<p>${cloud.clash==='other'?'На этом устройстве лежат записи другого аккаунта.':'И на этом устройстве, и в аккаунте уже есть записи.'} Что сделать?</p><div class="row">${btn('vMix','Объединить',dis,cloud.clash==='mix'?'go':'')}${btn('vSwap','Взять из аккаунта',dis,cloud.clash==='other'?'go':'')}</div><p class="soft sm">«Взять из аккаунта» уберёт записи с этого устройства, перед этим планер сохранит их копию файлом.</p>`:`<p class="soft">Сейчас они только на этом устройстве и пропадут, если очистить данные браузера.</p><div class="row">${btn('vOn','Сохранять в аккаунте',dis,'go')}</div><p class="soft sm">Записи хранятся в базе Firebase (Google). Другие участники их не видят, но владелец базы технически может прочитать.</p>`}`;
  const s=pcat&&cloud.mineOf(pcat),ask=cloud.ask.map(x=>`<li class="it"><span class="t">${esc(SHARE[x.cat].n)}<small>${x.name?esc(x.name)+', ':''}${esc(x.ownerEmail)}</small></span>${btn('cYes','Принять',`data-id="${esc(x.id)}" ${dis}`,'go')}${btn('cNo','Отклонить',`data-id="${esc(x.id)}" ${dis}`)}</li>`).join('');
  return`${ask?`<h3>Тебя приглашают</h3><ul class="list">${ask}</ul>`:''}${pcat?`<h3>${SHARE[pcat].n}: участники</h3>${s?`<ul class="list">${s.meta.emails.filter(e=>e!==u.email).map(e=>`<li class="it"><span class="t">${esc(e)}<small>видит и меняет эту категорию</small></span>${btn('cKick','Убрать',`data-v="${esc(e)}" ${dis}`)}</li>`).join('')||'<li class="soft">Пока только ты.</li>'}</ul>`:''}
  <label>Почта участника<input id="pm" type="email" autocomplete="off" maxlength="200" placeholder="name@example.com"></label><p class="soft sm">Участник увидит все твои записи раздела «${SHARE[pcat].n}» и сможет их менять, добавлять и удалять. Остальные разделы останутся закрыты. Общие записи хранятся в базе Firebase (Google), и владелец базы технически может их прочитать.</p>${er}<div class="row">${btn('cAdd','Пригласить',dis,'go')}${s?btn('cStop','Закрыть общий доступ',dis,'txt'):''}</div>`:copy+er}
  ${(l=>l.length?`<h3>Общие категории</h3><ul class="list">${l.map(x=>`<li class="it"><span class="t">${SHARE[x.cat].n}<small>${x.mine?'твоя, участников: '+(x.meta.emails.length-1):esc(cloud.nameOf(x.meta))}</small></span>${x.mine?btn('cManage','Участники',`data-v="${x.cat}"`):btn('cLeave','Выйти',`data-id="${esc(x.id)}" ${dis}`)}</li>`).join('')}</ul>`:'')([...cloud.shares.values()])}
  <p class="row sm"><span class="soft g">Вход: ${esc(u.email)}</span>${btn('cOut','Выйти из аккаунта',dis,'txt')}</p>`}
async function cDo(fn){if(cloud.busy)return;cloud.busy=true;cloud.err='';redraw();try{await fn()}catch(e){cloud.err=errText(e)}cloud.busy=false;redraw()}
const mailOf=i=>($(i)?.value||'').trim().toLowerCase();
Object.assign(A,{
vSave(el){localStorage.setItem('mayak-why','1');cloud.why=true;A.people(el);if(cloud.user?.emailVerified&&!cloud.vault&&!cloud.clash)A.vOn()},
vLater(){localStorage.setItem('mayak-later',Date.now()+6048e5);render()},
vOn(){cDo(()=>cloud.vaultAsk())},
vMix(){cDo(async()=>{const g=(await cloud.fb.getDoc(cloud.fb.doc(cloud.fb.db,'users',cloud.user.uid))).data()?.save;cloud.vaultMake(g,null)})},
vSwap(){cDo(async()=>{const g=(await cloud.fb.getDoc(cloud.fb.doc(cloud.fb.db,'users',cloud.user.uid))).data()?.save;A.backup();const l=[...store.own.keys()];store.own.clear();store.undo=null;l.forEach(id=>store.push(id));cloud.vaultMake(g,null)})},
vOff(){if(!cloud.offSure){cloud.offSure=true;return redraw()}cloud.offSure=false;cDo(async()=>{const F=cloud.fb,u=cloud.user.uid;await F.setDoc(F.doc(F.db,'users',u),{save:''},{merge:true});cloud.vault?.end();cloud.vault=null;localStorage.removeItem(VS);localStorage.removeItem(VD);
  const q=await F.getDocs(F.collection(F.db,'users',u,'items'));for(let i=0;i<q.docs.length;i+=400){const b=F.writeBatch(F.db);q.docs.slice(i,i+400).forEach(d=>b.delete(d.ref));await b.commit()}toast('Копия из базы удалена, записи остались на устройстве')})},
people(el){if(el.dataset.a!=='vSave'){cloud.why=!!localStorage.getItem('mayak-why')&&!el.dataset.v;cloud.offSure=false}pcat=el.dataset.v||null;cloud.err='';openSheet(`<h2>${pcat?'Общий доступ':'Аккаунт'}</h2><div id="people" class="col">${peopleHtml()}</div><div class="row">${btn('close','Закрыть')}</div>`);cloud.boot().then(redraw)},
scope(el){if(el.dataset.v)cloud.view[ui.tab]=el.dataset.v;else delete cloud.view[ui.tab];render()},
cManage(el){pcat=el.dataset.v;redraw()},
cIn(){const e=mailOf('#pe'),p=$('#pp').value;if(!e||!p){cloud.err='Впиши почту и пароль.';return redraw()}cDo(()=>cloud.fb.signInWithEmailAndPassword(cloud.fb.auth,e,p))},
cUp(){const e=mailOf('#pe'),p=$('#pp').value;if(!e||p.length<8){cloud.err='Впиши почту и пароль не короче 8 знаков.';return redraw()}cDo(async()=>{const r=await cloud.fb.createUserWithEmailAndPassword(cloud.fb.auth,e,p);await cloud.fb.sendEmailVerification(r.user)})},
cForgot(){const e=mailOf('#pe');if(!e){cloud.err='Сначала впиши почту.';return redraw()}cDo(async()=>{await cloud.fb.sendPasswordResetEmail(cloud.fb.auth,e);toast('Если такой аккаунт есть, письмо уже отправлено')})},
cAgain(){cDo(async()=>{await cloud.fb.sendEmailVerification(cloud.user);toast('Письмо отправлено')})},
cCheck(){cDo(async()=>{await cloud.user.reload();await cloud.user.getIdToken(true);cloud.user=cloud.fb.auth.currentUser;if(cloud.user.emailVerified)await cloud.join();else cloud.err='Почта пока не подтверждена. Открой ссылку из письма.'})},
cOut(){const n=[...cloud.shares.values()].reduce((a,s)=>a+s.dirty.size,cloud.vault?.dirty.size||0),go=()=>cDo(async()=>{const F=cloud.fb;cloud.leave();cloud.view={};localStorage.removeItem(CS);await F.signOut(F.auth)});if(n&&!cloud.sure){cloud.sure=true;cloud.err='Есть неотправленные правки. Нажми «Выйти» ещё раз, если они не нужны.';return redraw()}cloud.sure=false;go()},
cAdd(){const i=$('#pm'),e=mailOf('#pm');if(!e||!i.checkValidity()){cloud.err='Проверь адрес почты участника.';return redraw()}if(e===cloud.user.email){cloud.err='Это твоя почта.';return redraw()}if((cloud.mineOf(pcat)?.meta.emails.length||0)>=10){cloud.err='В одной категории может быть до 10 человек.';return redraw()}const c=pcat;cDo(async()=>{await cloud.invite(c,e);if($('#pm'))$('#pm').value='';const t=`Открываю тебе раздел «${SHARE[c].n}» в планере. Открой ${location.href.split('#')[0]}, нажми «Общий доступ» в настройках и создай аккаунт с почтой ${e}.`;openSheet(`<h2>Приглашение готово</h2><p class="soft">Приложение само писем с приглашением не отправляет. Перешли этот текст участнику:</p><label>Текст<textarea id="lt" rows="5" readonly>${esc(t)}</textarea></label><div class="row">${navigator.share?btn('cSend','Отправить','','go'):''}${btn('listCopy','Скопировать','',navigator.share?'':'go')}${btn('people','Участники',`data-v="${c}"`)}${btn('close','Закрыть')}</div>`)})},
async cSend(){try{await navigator.share({text:$('#lt').value})}catch(e){if(e?.name!=='AbortError')A.listCopy()}},
cKick(el){const s=cloud.mineOf(pcat),e=el.dataset.v;cDo(()=>cloud.fb.updateDoc(cloud.fb.doc(cloud.fb.db,'shares',s.id),{emails:cloud.fb.arrayRemove(e)}))},
cStop(){const s=cloud.mineOf(pcat);cDo(async()=>{await cloud.close(s);toast('Общий доступ закрыт, твои записи остались у тебя')})},
cYes(el){const id=el.dataset.id;cDo(async()=>{cloud.ok[id]=true;await cloud.fb.setDoc(cloud.fb.doc(cloud.fb.db,'users',cloud.user.uid),{ok:cloud.ok},{mergeFields:['ok']});const c=cloud.ask.find(x=>x.id===id)?.cat;await cloud.join();if(c){cloud.view[c]=id;sheet.close();location.hash=c}})},
cNo(el){cDo(()=>cloud.quit(el.dataset.id))},cLeave(el){cDo(()=>cloud.quit(el.dataset.id))}});
cloud.quit=async id=>{delete cloud.ok[id];await cloud.fb.updateDoc(cloud.fb.doc(cloud.fb.db,'shares',id),{emails:cloud.fb.arrayRemove(cloud.user.email)})};
const cloudHtml=()=>window.FBCFG?`<section class="pan"><h2>Аккаунт и сохранность</h2><p class="soft">${cloud.vault?esc(cloud.vault.text()):cloud.clash?'Нужно выбрать, какие записи оставить.':'Записи только на этом устройстве. Включи сохранение в аккаунте, и они не пропадут, даже если очистить браузер.'}</p><div class="row">${cloud.vault||cloud.clash?btn('people',cloud.clash?'Выбрать':'Аккаунт','','deep'):btn('vSave','Сохранять в аккаунте','','go')}${cloud.vault||cloud.clash?'':btn('people',cloud.ask.length?`Приглашений: ${cloud.ask.length}`:'Аккаунт и участники')}</div><p class="soft sm">Открыть категорию близкому человеку можно в самом разделе, кнопкой «Добавить участника».</p></section>`:'';
// напоминание на главной, пока записи лежат только на устройстве
const saveCard=()=>{if(!window.FBCFG||!store.ready||cloud.vault||!cloud.clash&&(!cloud.real()||cloud.wait||+localStorage.getItem('mayak-later')>Date.now()))return'';return`<section class="pan row eve">${comp('save')}<div class="g"><b>${cloud.clash?'Выбери, какие записи оставить':'Записи пока только на этом устройстве'}</b><p class="soft sm">${cloud.clash?'Записи есть и здесь, и в аккаунте.':'Если очистить браузер, они пропадут. Включи сохранение один раз, дальше всё само.'}</p></div>${cloud.clash?btn('people','Выбрать','','go'):btn('vSave','Сохранять в аккаунте','','go')+btn('vLater','Позже','','txt')}</section>`};
// Кто уже входил, у того общие записи подключаются сразу
{const w=setInterval(()=>{if(!store.ready)return;clearInterval(w);if(window.FBCFG&&(SHARE[ui.tab]||ui.tab==='options'||ui.tab==='today'))render();let has=false;try{has=!!localStorage.getItem('mayak-cloud-in')}catch{}if(has){cloud.wait=true;cloud.boot();setTimeout(()=>{cloud.wait=false;changed()},9000)}},300);const j=cloud.join;cloud.join=()=>{localStorage.setItem('mayak-cloud-in','1');return j()}}
// Обновление приложения: новая версия показывается сразу, а не со второго открытия. Открытую форму и набранный текст не трогаем.
if(navigator.serviceWorker?.controller){const born=Date.now();let once=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(once)return;once=true;
    const go=()=>{if(Date.now()-born>20000)return toast('Планер обновился, новое появится при следующем открытии');if(sheet.open||document.activeElement?.matches('input,textarea,select'))return setTimeout(go,1000);location.reload()};go()})}
