// Голосовой ввод: одна кнопка с микрофоном для быстрой записи и для разговора с агентами.
// Внутри Claude речь разбирает Claude, в отдельном приложении распознавание самого браузера, если оно там есть.
let dict=null;
const micBtn=id=>dict?btn('mic',ic('mic'),`data-v="${id}" aria-pressed="${dict.on&&dict.id===id}" aria-label="Голосовой ввод" title="Голосовой ввод" style="--mt:-${Date.now()%4000}ms"`,'ico nowatch mic'+(dict.on&&dict.id===id?' on':'')):'';
// Короткие паузы в речи не гасят свечение: выключаем его, только если тишина в состоянии держится
let micT=0;const micShow=()=>{clearTimeout(micT);micT=setTimeout(micDraw,dict?.on?0:350)};
const micDraw=()=>document.querySelectorAll('.mic').forEach(b=>{const on=dict?.on&&dict.id===b.dataset.v;if(on&&!b.classList.contains('on'))b.style.setProperty('--mt',`-${Date.now()%4000}ms`);b.classList.toggle('on',!!on);b.setAttribute('aria-pressed',!!on)});
function micPut(t,last){if(!dict?.id)return;const v=(dict.base+' '+t).trim(),q=$('#'+dict.id);if(q){q.value=v;q.scrollLeft=q.scrollWidth}if(dict.id==='quick')ui.quick=v;if(last)dict.base=v}
// Отправили: микрофон выключается, поздние слова в пустое поле уже не попадают
function micEnd(){if(!dict)return;if(dict.on)Promise.resolve(dict.d.stop()).catch(()=>{});dict.id=null;dict.on=false;micShow()}
function micReady(d){if(!d)return;dict={d,on:false,id:null,base:''};d.onPartial(({text})=>micPut(text));d.onFinal(({text})=>micPut(text,true));d.onState(({state})=>{dict.on=state!=='idle';micShow()});changed()}
function webVoice(){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return null;const h={};let r=null;return{onPartial:f=>h.p=f,onFinal:f=>h.f=f,onState:f=>h.s=f,stop(){r?.stop()},
  start:()=>new Promise((ok,no)=>{r=new R();r.lang='ru-RU';r.interimResults=true;r.continuous=!matchMedia('(pointer: coarse)').matches;r.onstart=()=>{h.s({state:'listening'});ok()};
    r.onresult=e=>{let live='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)h.f({text:t.trim()});else live+=t}if(live)h.p({text:live.trim()})};
    r.onerror=e=>no({code:e.error});r.onend=()=>{h.s({state:'idle'});no({code:'end'})};r.start()})}}
const VA={async mic(el){if(!dict)return;const id=el.dataset.v;if(dict.on){const same=dict.id===id;await dict.d.stop();dict.on=false;micShow();if(same)return}
  dict.id=id;dict.base=$('#'+id)?.value||'';
  try{const p=dict.d.start();dict.on=true;micShow();await p}catch(e){dict.on=false;micShow();const no=/not_granted|not-allowed|service-not-allowed/.test(e?.code);if(no&&window.claude){dict=null;render()}
    toast(no?(window.claude?'Микрофон недоступен, можно написать текстом':'Разреши микрофон для этого сайта в браузере'):e?.code==='no-speech'?'Не слышно, попробуй ещё раз':e?.code==='network'?'Для голосового ввода нужен интернет':'Микрофон недоступен, можно написать текстом')}}};
