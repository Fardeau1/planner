// Питание: план готовки на неделю, продукты, КБЖУ блюд и оценка недели.
const SLOTS={b:'Завтрак',l:'Обед',d:'Ужин',s:'Перекус'};
// Начальные нормы: ориентир ЕС для взрослого (регламент 1169/2011)
const NORM={kcal:2000,p:50,f:70,c:260},NUT={kcal:['Калории','ккал','var(--p4)'],p:['Белки','г','var(--p1)'],f:['Жиры','г','var(--p3)'],c:['Углеводы','г','var(--p2)']};
// Справочник на 100 г: шаблон | ккал | белки | жиры | углеводы | обычная порция, г | вес штуки, г | группа (v овощи и фрукты, b рыба и бобовые)
const FOODS=`овсян|366|12|6|60|50|0
гречк|343|13|3|68|60|0
булгур|342|12|1|69|60|0
киноа|368|14|6|64|60|0
перлов|352|10|1|74|60|0
рис(?!овая)|350|7|1|78|60|0
макарон|паст[аоуы]|спагетти|360|12|2|72|80|0
лапш|350|11|2|71|80|0
батат|86|1.6|0|20|200|150|v
картоф|картошк|77|2|0|17|200|120
хлебц|360|11|3|70|20|10
лаваш|275|9|1|57|70|0
хлеб|тост|250|8|3|47|60|30
индейк|115|23|2|0|150|0
кури[а-я]* (?:бедр|окороч)|бедр[оа] кур|177|20|11|0|150|120
кур(?:иц|ин|оч)|филе|113|23|2|0|150|180
говядин|стейк|187|20|12|0|150|0
свинин|240|18|19|0|150|0
фарш|230|18|17|0|150|0
бекон|420|14|40|1|30|15
ветчин|145|18|7|1|40|0
сосис|270|11|24|2|100|50
колбас|300|12|28|1|40|0
лосос|с[её]мг|форел|205|20|13|0|150|0|b
тун(?:ец|ц)|110|25|1|0|100|0|b
сельд|скумбри|200|18|14|0|100|0|b
треск|минта|хек|рыб|80|18|1|0|150|0|b
креветк|95|20|1|0|120|0|b
яйц|яиц|155|13|11|1|110|55
творог|120|17|5|3|150|0
йогурт|65|5|3|5|150|0
кефир|50|3|2.5|4|250|0
молок|52|3|2.5|4.8|200|0
сметан|205|2.6|20|3.5|20|0
сливк|205|2.5|20|4|50|0
моцарелл|280|22|21|2|60|0
фет[аы]|265|14|21|4|40|0
сыр(?!ник)|350|25|27|1|30|0
масл[оа] сливоч|сливочн\\S* масл|740|0.8|82|0.8|10|0
масл|884|0|100|0|10|0
майонез|650|1|70|3|15|0
авокадо|160|2|15|9|80|150|v
помидор|томат|черри|18|1|0|4|120|100|v
огурц|огурец|15|0.7|0|3.6|120|100|v
капуст|27|1.8|0|5|150|0|v
брокколи|34|2.8|0.4|7|150|0|v
морков|41|0.9|0.2|10|80|80|v
перец|перц|27|1|0|6|100|130|v
кабач|цукини|17|1.2|0.3|3|150|200|v
баклажан|25|1|0|6|150|250|v
шпинат|салат\\b|зелен|23|2|0.4|3|50|0|v
свекл|43|1.6|0.2|10|100|150|v
тыкв|26|1|0|6|150|0|v
лук|40|1.1|0|9|40|80|v
чеснок|149|6|0.5|33|5|4
гриб|шампиньон|22|3|0.3|3|100|20|v
горош|80|5|0.4|14|80|0|b
кукуруз|86|3|1.2|19|80|0|v
фасол|120|8.5|0.5|21|120|0|b
чечевиц|350|25|1.1|60|60|0|b
нут(?!елл)|364|19|6|61|60|0|b
тофу|90|10|5|2|120|0|b
хумус|230|8|15|15|50|0|b
яблок|52|0.3|0.2|14|180|180|v
банан|89|1.1|0.3|23|120|120|v
апельсин|мандарин|47|0.9|0.1|12|150|120|v
груш|57|0.4|0.1|15|180|180|v
ягод|клубник|черник|малин|45|1|0.4|10|120|0|v
виноград|69|0.7|0.2|18|120|0|v
орех|миндал|кешью|610|20|53|18|30|0
арахисов\\S* паст|600|25|50|17|20|0
семечк|семен|580|20|50|20|15|0
м[её]д|320|0.5|0|80|15|0
сахар|400|0|0|100|10|0
шоколад|545|6|33|56|25|0
печень[ея]|450|7|18|66|40|15
протеин|380|78|6|7|30|0
мук[аи]|340|10|1|74|50|0
борщ|55|3|2.7|5|350|0|v
щи\\b|40|2|2|3.5|350|0|v
солянк|70|5|4|3|350|0
окрошк|60|3.5|3|5|350|0|v
суп|50|3|2|5.5|350|0
плов|180|8|8|20|300|0
пельмен|250|11|12|25|250|12
вареник|200|6|4|35|250|25
сырник|220|14|10|19|180|60
омлет|155|10|12|2|180|0
блин|230|6|9|32|150|50
котлет|220|15|15|8|120|80
запеканк|180|14|7|16|200|0
винегрет|95|1.5|6|9|200|0|v
оливье|190|5|16|7|200|0
цезар|170|10|12|7|250|0
пицц|265|11|10|33|250|120
бургер|250|13|12|24|230|230
шаурм|205|10|10|18|350|350
суши|ролл|150|6|4|23|250|30`.split('\n').map(l=>{const a=l.split('|'),i=a.findIndex(x=>/^\d/.test(x)),[k,p,f,c,w,u,g='']=a.slice(i);return{r:new RegExp('(?:^|[^а-яё])(?:'+a.slice(0,i).join('|')+')','i'),v:[+k,+p,+f,+c],w:+w,u:+u,g}});
const known=n=>FOODS.find(x=>x.r.test(n)),listOf=s=>String(s||'').split(/,(?!\d)|[;\n]+/).map(x=>x.trim()).filter(Boolean);
const round1=n=>Math.round(n*10)/10;
// «курица 200 г», «2 яйца», «молоко 0,2 л» превращаются в граммы
function grams(s,k){const m=s.toLowerCase().match(/(\d+(?:[.,]\d+)?)\s*(кг|гр|г|мл|л|шт|ст\.?\s*л|ч\.?\s*л)?(?![а-яё])/);if(!m)return k?.w||0;const n=num(m[1]),u=(m[2]||'').replace(/[.\s]/g,'');
  return u==='кг'||u==='л'?n*1000:u==='г'||u==='гр'||u==='мл'?n:u==='стл'?n*15:u==='чл'?n*5:n>=20&&!u?n:n*(k?.u||k?.w||0)}
// Подсчёт по справочнику. miss перечисляет то, чего в нём нет.
function countLocal(title,ing){const own=listOf(ing),parts=own.length?own:String(title).split(/,|\s(?:с|со|и|из|на)\s/).map(x=>x.trim()).filter(Boolean),t=[0,0,0,0],miss=[];
  for(const p of parts){const k=known(p),g=k?grams(p,k):0;if(!k||!g){miss.push(p);continue}k.v.forEach((x,i)=>t[i]+=x*g/100)}
  return t[0]?{kcal:Math.round(t[0]),p:round1(t[1]),f:round1(t[2]),c:round1(t[3]),miss:miss.length?miss.join(', '):''}:null}
const clean=r=>{const o={kcal:Math.round(num(r?.kcal,6000)),p:round1(num(r?.p,500)),f:round1(num(r?.f,500)),c:round1(num(r?.c,900))},e=o.p*4+o.f*9+o.c*4;
  if(e&&(!o.kcal||Math.abs(e-o.kcal)>o.kcal*.3))o.kcal=Math.round(e);return o.kcal?o:null};
async function countMeal(title,ing){if(sample)try{const r=clean(await sample.json(`Оцени КБЖУ ОДНОЙ порции блюда по обычным таблицам состава продуктов. Граммы бери из списка продуктов, вес крупы и макарон считай сухим, если не сказано иное. Чего в списке нет, оцени как для обычной домашней порции. Ответь только JSON {"kcal":число,"p":белки г,"f":жиры г,"c":углеводы г}.\nБлюдо: ${JSON.stringify(title)}\nПродукты на порцию: ${JSON.stringify(ing||'не указаны')}`,{cache:true}));if(r)return{...r,ai:true}}catch(e){if(e?.code==='not_granted')sample=null}
  return countLocal(title,ing)}

const calc=new Set();
const mealsOf=k=>store.day(k).meals||[];
const goalF=()=>({...NORM,...store.settings().nut});
const sumF=l=>l.reduce((a,m)=>{for(const q in NUT)a[q]+=+m[q]||0;return a},{kcal:0,p:0,f:0,c:0});
const patchMeals=(ids,p)=>{const ch=[];for(const d of store.all('day'))if(d.meals?.some(m=>ids.includes(m.id)))ch.push(patchDay(d.date,{meals:d.meals.map(m=>ids.includes(m.id)?{...m,...p}:m)}));if(ch.length)store.act('',ch,true)};
async function fillMeals(ids,title,ing){ids.forEach(i=>calc.add(i));render();const r=await countMeal(title,ing);ids.forEach(i=>calc.delete(i));if(r)patchMeals(ids,r);else toast(`Не знаю КБЖУ для «${title}». Напиши продукты с граммами или впиши числа с упаковки`);render()}
const fmt=(m)=>`${ru(m.kcal)} ккал, Б ${ru(Math.round(m.p))}, Ж ${ru(Math.round(m.f))}, У ${ru(Math.round(m.c))}`;

function rings4(t,g){return`<div class="rings nut">${Object.entries(NUT).map(([q,[n,u,c]])=>`<div>${ring(t[q],g[q],c,ru(Math.round(t[q])),'из '+ru(g[q])+(q==='kcal'?'':' г'))}<b>${n}</b></div>`).join('')}</div>`}
// Честная проверка недели: считаем только дни, где есть посчитанные блюда
function weekCheck(st){const g=goalF(),days=Array.from({length:7},(_,i)=>add(st,i)),all=days.map(mealsOf),on=all.filter(l=>l.some(m=>m.kcal)),n=on.length,t=sumF(on.flat()),avg=Object.fromEntries(Object.keys(NUT).map(q=>[q,n?t[q]/n:0]));
  const has=x=>all.filter(l=>l.some(m=>listOf(m.ing||'').concat(String(m.t).split(/,|\s(?:с|со|и|из|на)\s/)).some(p=>known(p)?.g===x))).length,kinds=new Set(all.flat().map(m=>m.t.toLowerCase())).size,r=[];
  if(n){const pp=avg.p/g.p,kk=avg.kcal/g.kcal,v=has('v'),b=has('b');
    r.push([pp>=.9,`Белок: в среднем ${ru(Math.round(avg.p))} из ${g.p} г в день`,pp>=.9?'Добираешь.':`Не хватает около ${ru(Math.round(g.p-avg.p))} г. Это, например, ${g.p-avg.p>22?'150 г курицы или пачка творога':'два яйца или йогурт'}.`]);
    r.push([kk>=.85&&kk<=1.15,`Калории: в среднем ${ru(Math.round(avg.kcal))} из ${ru(g.kcal)}`,kk<.85?'Меньше твоей нормы. Может быть, записаны не все приёмы пищи.':kk>1.15?'Больше твоей нормы.':'Рядом с нормой.']);
    r.push([v>=5,`Овощи и фрукты: ${v} дн. из 7`,v>=5?'Есть почти каждый день.':'Добавь к одному приёму пищи в день.']);
    r.push([b>=2,`Рыба или бобовые: ${b} дн. из 7`,b>=2?'Хорошо для разнообразия.':'Хватит двух дней в неделю.']);
    r.push([kinds>=7,`Разных блюд: ${kinds}`,kinds>=7?'Рацион разнообразный.':'Можно добавить что-то новое.'])}
  return{avg,n,r,ok:r.filter(x=>x[0]).length}}
const foodInfo=n=>{const k=known(n),v=store.get('foods')?.v?.[n.toLowerCase().trim()]||k?.v;return v?`На 100 г: ${ru(Math.round(v[0]))} ккал, Б ${ru(v[1])}, Ж ${ru(v[2])}, У ${ru(v[3])}`:''};
async function learnFoods(names){names=names.filter(n=>!foodInfo(n)).slice(0,20);if(!names.length||!sample)return;
  try{const r=await sample.json(`Дай КБЖУ на 100 г для каждого продукта по обычным таблицам состава. Если это не еда, пропусти. Ответь только JSON {"items":[{"i":номер,"kcal":..,"p":..,"f":..,"c":..}]}.\n${names.map((n,i)=>i+': '+JSON.stringify(n)).join('\n')}`,{cache:true}),v={...store.get('foods')?.v};
    for(const x of r?.items||[]){const c=clean(x);if(names[x.i]&&c)v[names[x.i].toLowerCase().trim()]=[Math.min(c.kcal,900),c.p,c.f,c.c]}store.act('',[['foods',{k:'foods',v:Object.fromEntries(Object.entries(v).slice(-300))}]],true)}catch{}}
const buyDoc=()=>clone(store.get('buy')||{k:'note',title:'Покупки',body:'',list:[],pin:true,color:'n1',at:Date.now()});

V.food=()=>{const st=monday(ui.fday||(ui.fday=key())),days=Array.from({length:7},(_,i)=>add(st,i)),g=goalF(),t=sumF(mealsOf(ui.fday)),w=weekCheck(st),buy=store.get('buy')?.list||[],mx=Math.max(g.p*1.15,...days.map(k=>sumF(mealsOf(k)).p)),left=buy.filter(x=>!x.d).length;
  const cell=(k,s)=>{const l=mealsOf(k).filter(m=>m.s===s);return`<div class="slot"><div class="sh"><p>${SLOTS[s]}</p>${btn('meal',ic('plus'),`data-k="${k}" data-s="${s}" aria-label="Добавить: ${SLOTS[s]}, ${esc(nice(k,{weekday:'long'}))}"`,'addm')}</div>${l.map(m=>`<button type="button" class="meal" data-a="meal" data-k="${k}" data-id="${esc(m.id)}"><b>${esc(m.t)}</b><small>${calc.has(m.id)?'Считаю…':m.kcal?`${m.man?'':'≈ '}${ru(m.kcal)} ккал, Б ${ru(Math.round(m.p))}`:'КБЖУ не посчитано'}</small></button>`).join('')}</div>`};
  return`<div class="w">${head('Питание',btn('nutGoal','Мои нормы')+btn('meal','Добавить блюдо',`data-k="${ui.fday}"`,'go'))}
  <div class="cols eq"><section class="pan w-meal"><div class="row"><h2 class="g">${esc(when(ui.fday).replace(/^./,c=>c.toUpperCase()))}</h2>${btn('coach',comp('meal',false,calc.size?'busy':''),'data-v="food" aria-label="Спросить агента Компот"','face')}</div>${rings4(t,g)}<p class="soft sm">${t.kcal?(t.p>=g.p?'Белка на этот день хватает.':`До нормы белка не хватает ${ru(Math.round(g.p-t.p))} г.`)+' Подсчёт примерный.':'Добавь блюда, и кольца заполнятся.'}</p></section>
  <section class="pan"><h2>Белок за неделю</h2><div class="prot" style="--g:${g.p/mx}">${days.map(k=>{const p=sumF(mealsOf(k)).p;return`<button type="button" data-a="fday" data-k="${k}" ${press(k===ui.fday)} data-tip="${esc(nice(k,{weekday:'long'}))}: ${ru(Math.round(p))} из ${g.p} г" aria-label="${esc(nice(k,{weekday:'long'}))}, белок ${ru(Math.round(p))} г"><span><i style="height:${p/mx*100}%"></i></span><b>${p?ru(Math.round(p)):''}</b>${DOW[dow(k)]}</button>`}).join('')}</div><p class="soft sm">Пунктир это твоя норма, ${g.p} г в день.</p></section></div>
  <section class="pan"><div class="row"><h2 class="g">План готовки</h2>${btn('fweek',ic('left'),'data-v="-7" aria-label="Прошлая неделя"','ico')}<span>${esc(nice(st,{day:'numeric',month:'short'}))} – ${esc(nice(add(st,6),{day:'numeric',month:'short'}))}</span>${btn('fweek',ic('right'),'data-v="7" aria-label="Следующая неделя"','ico')}</div>
  <div class="fstrip">${days.map(k=>btn('fday',`${DOW[dow(k)]}<b>${dt(k).getDate()}</b>`,`data-k="${k}" ${press(k===ui.fday)} aria-label="${esc(nice(k,{weekday:'long',day:'numeric',month:'long'}))}"`,mealsOf(k).length?'has':'')).join('')}</div>
  <div class="mw">${days.map(k=>`<div class="md ${k===ui.fday?'sel':''} ${k===key()?'cur':''}"><button type="button" class="mh" data-a="fday" data-k="${k}" ${press(k===ui.fday)}>${DOW[dow(k)]} ${dt(k).getDate()}<small>${ru(sumF(mealsOf(k)).kcal)} ккал</small></button>${Object.keys(SLOTS).map(s=>cell(k,s)).join('')}</div>`).join('')}</div>
  <div class="row">${sample?btn('coachAsk','Составить меню на неделю',`data-v="food" data-t="Составь простое меню на неделю с ${nice(st)} по ${nice(add(st,6))}: завтрак, обед и ужин с продуктами и граммами на порцию. Ориентируйся на мои нормы КБЖУ и не меняй то, что уже записано."`,'deep'):''}${btn('buyPlan','Продукты из плана в список')}</div></section>
  <div class="cols eq"><section class="pan"><div class="row"><h2 class="g">Продукты</h2>${btn('listPaste','Вставить список','','txt')}<span class="soft sm">${buy.length?'Осталось купить: '+left:''}</span></div><form data-f="prod" class="row"><input id="prod" class="g" autocomplete="off" maxlength="200" placeholder="Например, творог, яйца 10 шт" aria-label="Какие продукты нужны"><button class="go">Добавить</button></form>
  ${buy.length?`<ul class="list">${buy.map((x,i)=>`<li class="it ${x.d?'off':''}"><input type="checkbox" data-a="prodTick" data-i="${i}" ${x.d?'checked':''} aria-label="Куплено: ${esc(x.t)}"><span class="t">${esc(x.t)}<small>${esc(foodInfo(x.t))}</small></span>${btn('prodDel','×',`data-i="${i}" aria-label="Убрать: ${esc(x.t)}"`,'ico')}</li>`).join('')}</ul>${buy.some(x=>x.d)?btn('prodClean','Убрать купленное','','txt'):''}<div class="row">${btn('listSend','Отправить список')}</div>`:'<p class="soft">Впиши продукты или собери их из плана одной кнопкой.</p>'}</section>
  <section class="pan"><h2>Как проходит неделя</h2>${w.n?`<div class="rr">${ring(w.ok,w.r.length,'var(--p1)',`${w.ok} из ${w.r.length}`,'в порядке')}<p>${w.ok>=4?'Питаешься разнообразно и близко к своим нормам.':w.ok>=2?'Неплохая основа, есть что поправить.':'Пока мало записей или рацион однообразный.'}<br><span class="soft sm">Дней с посчитанной едой: ${w.n}</span></p></div><ul class="chk">${w.r.map(([ok,a,b])=>`<li class="${ok?'y':''}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ok?'M5 12.500l5 5L19.500 7':'M12 5v9M12 18.500v.500'}"/></svg><span><b>${a}</b><small>${b}</small></span></li>`).join('')}</ul>${sample?btn('coachAsk','Разобрать с Компотом','data-v="food" data-t="Посмотри на мой план еды за неделю: хватает ли белка, насколько рацион разнообразный и что проще всего поправить?"','deep'):''}`:'<p class="soft">Когда появятся блюда с КБЖУ, здесь будет видно, хватает ли белка, овощей и разнообразия.</p>'}<p class="soft sm">Это подсказка по твоим записям, а не медицинская оценка.</p></section></div></div>`};

W.meal=()=>{const k=key(),l=mealsOf(k),t=sumF(l),g=goalF();return`${more('food','Питание','meal')}${rings4(t,g)}<p class="soft sm">${l.length?esc(l.map(m=>m.t).join(', ')):'На сегодня блюд пока нет.'}</p>${btn('meal','Добавить блюдо',`data-k="${k}"`,'txt')}`};

const pastMeals=()=>{const m=new Map();for(const d of store.all('day').sort((a,b)=>a.date<b.date?-1:1))for(const x of d.meals||[])m.set(x.t.toLowerCase(),x);return m};
const FA={
fday(el){ui.fday=el.dataset.k;render()},fweek(el){ui.fday=add(ui.fday,+el.dataset.v);render()},
meal(el){const k=el.dataset.k,m=mealsOf(k).find(x=>x.id===el.dataset.id),h=new Date().getHours(),s=m?.s||el.dataset.s||(h<11?'b':h<16?'l':'d'),past=pastMeals(),st=monday(k);cur={k,id:m?.id};
  openSheet(`<h2>${m?'Изменить блюдо':'Новое блюдо'}</h2>${m?.kcal?`<p class="soft">${m.man?'':'Примерно '}${fmt(m)}${m.miss?`. Не посчитано: ${esc(m.miss)}`:''}</p>`:''}${inp('t','Что готовлю',m?.t,'required maxlength="80" list="past" autofocus')}<datalist id="past">${[...past.values()].slice(-60).map(x=>`<option value="${esc(x.t)}">`).join('')}</datalist><label>Продукты на одну порцию<textarea name="ing" id="f-ing" rows="3" maxlength="600" placeholder="курица 150 г, гречка 60 г, огурец 100 г">${esc(m?.ing||'')}</textarea></label><label>Приём пищи<select name="s">${opts(SLOTS,s)}</select></label>
  ${m?'':`<fieldset class="dd"><legend>На какие дни</legend>${Array.from({length:7},(_,i)=>add(st,i)).map(q=>`<label class="ck"><input type="checkbox" name="d" value="${q}" ${q===k?'checked':''}>${DOW[dow(q)]}</label>`).join('')}</fieldset>`}
  <details ${m?.man?'open':''}><summary>Вписать КБЖУ вручную</summary><div class="two">${Object.entries(NUT).map(([q,[n,u]])=>inp(q,`${n}, ${u}`,m?.man?m[q]:'','type="number" min="0" step="any"')).join('')}</div></details><p class="soft sm">${sample?'КБЖУ порции посчитает ассистент.':'КБЖУ порции посчитаю по справочнику продуктов.'}</p>${foot(m?'Сохранить':'Добавить',m&&'mealDel')}`,
  f=>{const x=F(f),t=x.t.trim(),ing=x.ing.trim(),days=m?[k]:new FormData(f).getAll('d');if(!t)return false;if(!days.length){toast('Выбери хотя бы один день');return false}
    const man=['kcal','p','f','c'].some(q=>x[q]!==''),nut=man?{...Object.fromEntries(Object.keys(NUT).map(q=>[q,num(x[q],6000)])),man:true}:null;if(nut&&!nut.kcal)nut.kcal=Math.round(nut.p*4+nut.f*9+nut.c*4);
    const old=past.get(t.toLowerCase()),same=m&&!m.man&&m.kcal&&m.t===t&&(m.ing||'')===ing,from=!m&&!ing&&old?.kcal?old:null,ids=[];
    const pick=o=>Object.fromEntries(['kcal','p','f','c','man','ai','miss'].filter(q=>o[q]).map(q=>[q,o[q]])),base={t,s:x.s,ing:ing||from?.ing||'',...(nut||(same?pick(m):from?pick(from):{}))};
    const ch=days.map(q=>{const id=m?.id||newId();ids.push(id);const l=mealsOf(q);return patchDay(q,{meals:m?l.map(y=>y.id===id?{id,...base}:y):[...l,{id,...base}].slice(-20)})});
    if(!store.act(`${t}: ${m?'сохранено':'в плане готовки'}`,ch))return false;ui.fday=days[0];if(!nut&&!same&&!from)fillMeals(ids,t,ing);else render();return true})},
mealDel(){const{k,id}=cur;store.act('Блюдо убрано',[patchDay(k,{meals:mealsOf(k).filter(m=>m.id!==id)})]);sheet.close()},
nutGoal(){const s=store.settings(),g=goalF(),b=s.body||{};openSheet(`<h2>Мои нормы в день</h2><div class="two">${Object.entries(NUT).map(([q,[n,u]])=>inp(q,`${n}, ${u}`,g[q],'type="number" min="1" step="any" required')).join('')}</div><p class="soft sm">Для начала стоит ориентир ЕС для взрослого: 2000 ккал, 50 г белка, 70 г жиров, 260 г углеводов.</p><details><summary>Подсказать по весу и росту</summary><div class="two">${inp('w','Вес, кг',b.w||'','type="number" min="30" max="300" step="any"')}${inp('h','Рост, см',b.h||'','type="number" min="120" max="230"')}${inp('a','Возраст, лет',b.a||'','type="number" min="1" max="110"')}<label>Формула<select name="x">${opts({m:'Мужская',f:'Женская'},b.x||'m')}</select></label><label>Активность<select name="q">${opts({1.2:'Почти сижу',1.375:'1–3 тренировки в неделю',1.55:'3–5 тренировок',1.725:'Почти каждый день'},String(b.q||1.375))}</select></label></div>${btn('nutCalc','Подставить числа')}<p class="soft sm">Оценка для поддержания веса. При беременности, болезни или планах похудеть лучше спросить врача.</p></details>${foot()}`,
  f=>{const x=F(f),nut=Object.fromEntries(Object.keys(NUT).map(q=>[q,Math.round(num(x[q],9000))||NORM[q]]));return store.act('Нормы питания сохранены',[['settings',{...store.settings(),k:'settings',nut,body:x.w&&x.h&&x.a?{w:+x.w,h:+x.h,a:+x.a,x:x.x,q:+x.q}:s.body||null}]])})},
nutCalc(){const f=sheet.querySelector('form'),x=F(f),w=+x.w,h=+x.h,a=+x.a;if(!w||!h||!a)return toast('Впиши вес, рост и возраст');if(a<18)return toast('Формула подходит только взрослым. До 18 лет нормы лучше узнать у врача');
  const k=Math.round((10*w+6.25*h-5*a+(x.x==='f'?-161:5))*x.q/10)*10,p=Math.round(w*(+x.q>1.3?1.4:1)),ft=Math.round(k*.3/9);for(const[n,v]of Object.entries({kcal:k,p,f:ft,c:Math.max(0,Math.round((k-p*4-ft*9)/4))}))f.elements[n].value=v},
prodTick(el){const n=buyDoc();n.list[el.dataset.i].d=!n.list[el.dataset.i].d;store.act('',[['buy',n]],true)},
prodDel(el){const n=buyDoc(),[x]=n.list.splice(el.dataset.i,1);save('buy',n,`${x.t}: убрано`)},prodClean(){const n=buyDoc();n.list=n.list.filter(x=>!x.d);save('buy',n,'Купленное убрано')},
buyPlan(){const st=monday(ui.fday),sum=new Map(),n=buyDoc(),name=s=>s.replace(/(\d+(?:[.,]\d+)?)\s*(кг|гр|г|мл|л|шт|ст\.?\s*л\.?|ч\.?\s*л\.?)?(?![а-яё])\.?/gi,'').replace(/\s+/g,' ').trim();
  for(let i=0;i<7;i++)for(const m of mealsOf(add(st,i)))for(const p of listOf(m.ing)){const t=name(p);if(!t)continue;const q=p.match(/(\d+(?:[.,]\d+)?)\s*(кг|гр|г|мл|л|шт)?(?![а-яё])/i),u=(q?.[2]||'').toLowerCase(),b=u==='кг'||u==='гр'||u==='г'?'г':u==='л'||u==='мл'?'мл':q?'шт':'',v=q?num(q[1])*(u==='кг'||u==='л'?1000:1):0,id=t.toLowerCase()+'|'+b,o=sum.get(id)||{t,b,v:0};o.v+=v;sum.set(id,o)}
  const add2=[...sum.values()].map(o=>o.t+(o.v?` ${ru(o.v)} ${o.b}`:'')),have=new Set(n.list.filter(x=>!x.d).map(x=>name(x.t.replace(/\s(?=\d{3})/g,'')).toLowerCase())),fresh=add2.filter(t=>!have.has(name(t.replace(/\s(?=\d{3})/g,'')).toLowerCase()));
  if(!add2.length)return toast('В блюдах этой недели пока не записаны продукты');if(!fresh.length)return toast('Всё из плана уже есть в списке');n.list.push(...fresh.map(t=>({t,d:false})));save('buy',n,`Добавлено продуктов: ${fresh.length}`);learnFoods(fresh)}
};
document.addEventListener('submit',e=>{if(e.target.dataset.f!=='prod')return;const i=$('#prod'),l=listOf(i.value);if(!l.length)return;const n=buyDoc();n.list.push(...l.map(t=>({t,d:false})));if(save('buy',n,l.length>1?`Добавлено продуктов: ${l.length}`:`${l[0]}: в списке`)){$('#prod').value='';$('#prod').focus();learnFoods(l)}});
