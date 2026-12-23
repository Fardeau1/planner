// Компаньоны агентов. Персонажи с картинки владельца: pet-<id>.webp, четыре кадра в ряд:
// туловище, голова, голова моргает, голова смеётся. Предмет в лапах рисуется поверх.
const PETS={
keeper:['Фитиль','#f2a51f','<path fill="none" stroke="#ffd45e" stroke-width="3.500" d="M89 92v-5a6 6 0 0 1 12 0v5"/><rect x="85" y="91" width="20" height="21" rx="6" fill="#ffd45e"/><path class="no" fill="#f2703d" d="M95 95c5 5 5 11 0 13-5-2-5-8 0-13z"/>'],
sleep:['Дрёма','#7185bd','<rect x="42" y="93" width="36" height="18" rx="7" fill="#fff6e6"/><path class="no" fill="#ffd45e" d="M60 95l2.400 5 5.500.7-4 3.800 1 5.500-4.900-2.700-4.900 2.700 1-5.500-4-3.800 5.500-.7z"/>'],
food:['Компот','#f7b93f','<path fill="#ef4f4f" d="M60 114c-9-4-13-11-12-18 2-5 8-6 12-3 4-3 10-2 12 3 1 7-3 14-12 18z"/><path fill="#5fb865" d="M51 92q4-4 9-1 5-3 9 1-4 5-9 3-5 2-9-3z"/><path class="no" fill="none" stroke="#ffe2b0" stroke-width="2.200" stroke-linecap="round" d="M55 99v1M65 99v1M60 104v1"/>'],
move:['Скок','#7a72c4','<path fill="none" stroke="#4b3140" stroke-width="5" d="M34 100h52"/><rect x="24" y="88" width="11" height="24" rx="4.500" fill="#ffd45e"/><rect x="85" y="88" width="11" height="24" rx="4.500" fill="#ffd45e"/>'],
focus:['Прищур','#a17bb0','<circle cx="60" cy="101" r="12" fill="#fff"/><path class="no" d="M60 95v6l4 3" fill="none" stroke="#4b3140" stroke-width="2.600" stroke-linecap="round"/>'],
calm:['Облачко','#e3c7a0','<path fill="#f2647d" d="M60 113c-17-9-16-23-7-23 4 0 6 2 7 5 1-3 3-5 7-5 9 0 10 14-7 23z"/>'],
soft:['Тишка','#86ab92','<path fill="#f28ba6" d="M42 95q-1-6 5-6h30a6 6 0 0 1 0 19H47q-6 0-5-6z"/><path class="no" fill="none" stroke="#c9577a" stroke-width="2.400" stroke-linecap="round" d="M78 103a4 4 0 1 1 3-5"/>'],
study:['Щепка','#cf9f8c','<path fill="#5b7fd1" d="M34 90l26 6 26-6v19l-26 6-26-6z"/><path class="no" fill="#fff" d="M38 93.500l20 4.500v13l-20-4.500zM82 93.500l-20 4.500v13l20-4.500z"/>'],
lang:['Чирик','#ff9640','<path fill="#fff" d="M45 88h30a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6h-9l-6 6v-6H45a6 6 0 0 1-6-6V94a6 6 0 0 1 6-6z"/><path class="no" d="M47 96h26M47 103h16" stroke="#8f7fd6" stroke-width="3" stroke-linecap="round" fill="none"/>'],
style:['Полоска','#ef5a4c','<path fill="#8f7fd6" d="M60 99L43 90q-3 9 0 18zM60 99l17-9q3 9 0 18z"/><circle cx="60" cy="99" r="5.500" fill="#ffd45e"/>'],
content:['Кадрик','#7fa9cc','<rect x="42" y="91" width="36" height="21" rx="6" fill="#4b4a66"/><circle cx="58" cy="102" r="7" fill="#a6e2f7"/><circle class="no" cx="72" cy="96" r="2.300" fill="#ffd45e"/>'],
goals:['Вершок','#f5493f','<path fill="#ffd45e" d="M60 87l4 8.200 9 1.200-6.600 6.200 1.700 9-8.100-4.400-8.100 4.400 1.700-9-6.600-6.200 9-1.200z"/>'],
money:['Зёрнышко','#f5862f','<circle cx="60" cy="101" r="12.500" fill="#ffd45e"/><path class="no" fill="#d99a1c" d="M60 93.500l2.400 5 5.500.7-4 3.800 1 5.500-4.900-2.700-4.900 2.700 1-5.500-4-3.800 5.500-.7z"/>']};
const lg=(id,a,b)=>`<linearGradient id="${id}" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const petArt=id=>{const it=PETS[id][2];return`<span class="bob rig"><i class="cf b"></i><span class="head"><i class="cf h"></i><i class="cf lid"></i><i class="cf smile"></i></span><svg class="item" viewBox="0 0 120 134"><g class="ol">${it}</g>${it}</svg></span>`};
// Своя картинка из личных записей заменяет рисунок, движение остаётся
const PIC=/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/,picOf=id=>{const s=store.get('pic-'+id)?.src;return PIC.test(s||'')?s:''};
function pet(id,cls=''){if(!PETS[id])id='keeper';return`<span class="pet p-${id} ${cls}" aria-hidden="true">${picOf(id)?`<i class="bob pic pic-${id}"></i>`:petArt(id)}<span class="emo"><svg viewBox="0 0 24 24"><path d="M12 21C1 14 3 4 8.500 4 10.500 4 12 6 12 7c0-1 1.500-3 3.500-3C21 4 23 14 12 21z"/></svg><svg viewBox="0 0 24 24"><path d="M12 2l3 6.500 7 .9-5.200 4.900L18.200 21 12 17.600 5.800 21l1.400-6.700L2 9.400l7-.9z"/></svg><svg viewBox="0 0 24 24"><path d="M12 21C1 14 3 4 8.500 4 10.500 4 12 6 12 7c0-1 1.500-3 3.500-3C21 4 23 14 12 21z"/></svg></span></span>`}
