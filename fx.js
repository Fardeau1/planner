// Движение: предметы виджетов, вода, гантель, частицы и отклик агентов на отметки.
const still=matchMedia('(prefers-reduced-motion: reduce)');
const PROPS={
meal:'<g class="mv"><path fill="url(#x-g)" d="M7 23C5 13 12 7 18 10c3-7 13-6 15 1 7-1 10 6 8 12z"/><circle cx="19" cy="18" r="5" fill="url(#x-p)"/><circle cx="30" cy="17" r="4" fill="url(#x-y)"/></g><path fill="url(#x-v)" d="M4 23h40c0 11-7 19-20 19S4 34 4 23z"/><path d="M10 29c1 4 4 7 8 9" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6" fill="none"/>',
agent:'<path fill="url(#x-v)" d="M24 4c3 11 9 17 20 20-11 3-17 9-20 20-3-11-9-17-20-20C15 21 21 15 24 4z"/><path fill="#ffe27a" d="M39 5c1 4 3 6 6 7-3 1-5 3-6 7-1-4-3-6-6-7 3-1 5-3 6-7z"/>',
cal:'<rect x="6" y="9" width="36" height="34" rx="9" fill="#fff"/><path fill="url(#x-p)" d="M15 9h18a9 9 0 0 1 9 9v2H6v-2a9 9 0 0 1 9-9z"/><path d="M16 5v8M32 5v8" stroke="#ffe27a" stroke-width="4" stroke-linecap="round"/><path class="mv" d="M16 31l6 6 11-11" stroke="#1f8a47" stroke-width="4.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
money:'<g class="mv"><circle cx="24" cy="24" r="19" fill="url(#x-y)"/><circle cx="24" cy="24" r="13.500" fill="none" stroke="#c98a00" stroke-width="2.500" opacity=".6"/><path fill="#b87a00" d="M24 15l2.700 5.500 6 .9-4.300 4.200 1 6-5.400-2.800-5.400 2.800 1-6-4.300-4.200 6-.9z"/><path d="M12 17q4-7 11-8" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7" fill="none"/></g>',
mood:'<g class="mv"><g stroke="#ffc62e" stroke-width="4" stroke-linecap="round"><path d="M24 3v4M24 41v4M3 24h4M41 24h4M9 9l3 3M36 36l3 3M9 39l3-3M36 12l3-3"/></g><circle cx="24" cy="24" r="13" fill="url(#x-y)"/></g><path d="M18 26q6 6 12 0" stroke="#8a5a00" stroke-width="2.500" fill="none" stroke-linecap="round"/><circle cx="19" cy="21" r="1.900" fill="#8a5a00"/><circle cx="29" cy="21" r="1.900" fill="#8a5a00"/>',
water:'<g class="mv"><path fill="url(#x-b)" d="M24 4c8 10 14 17 14 25a14 14 0 0 1-28 0C10 21 16 14 24 4z"/><path d="M16 29a8 8 0 0 0 6 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></g>',
sleep:'<g class="mv"><path fill="url(#x-y)" d="M30 5A20 20 0 1 0 43 32 17 17 0 0 1 30 5z"/><circle cx="17" cy="27" r="3" fill="#e0a100" opacity=".4"/><circle cx="24" cy="36" r="2" fill="#e0a100" opacity=".4"/></g><path class="tw" fill="#fff" d="M38 9l1.500 3.500L43 14l-3.500 1.500L38 19l-1.500-3.500L33 14l3.500-1.500z"/>',
move:'<g class="mv"><path fill="url(#x-p)" d="M5 17c5 3 9 2 12-3l14 11c3 2 12 2 12 9v2H5z"/><path fill="#fff" d="M4 34h39v3a5 5 0 0 1-5 5H8a4 4 0 0 1-4-4z"/><path d="M20 20l4-4M25 24l4-4" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/></g>',
steps:'<g fill="url(#x-g)"><g class="mv"><ellipse cx="16" cy="19" rx="7" ry="11"/><ellipse cx="17" cy="36" rx="5" ry="5"/></g><g class="mv m2"><ellipse cx="33" cy="15" rx="7" ry="11"/><ellipse cx="32" cy="32" rx="5" ry="5"/></g></g>',
habits:'<path fill="url(#x-p)" d="M13 32h22l-3 12H16z"/><g class="mv"><path d="M24 32V16" stroke="#1f8a47" stroke-width="3.500" stroke-linecap="round"/><path fill="url(#x-g)" d="M24 22C13 23 8 16 8 8c10 0 16 5 16 14zM24 18c0-9 6-14 16-14 0 9-6 15-16 14z"/></g>',
focus:'<g class="mv"><path fill="#ffffffcc" d="M13 8h22c0 9-7 11-7 16s7 7 7 16H13c0-9 7-11 7-16s-7-7-7-16z"/><path fill="url(#x-y)" d="M17 14h14c-1 4-5 6-7 9-2-3-6-5-7-9zM15 40c1-6 6-6 9-10 3 4 8 4 9 10z"/><path d="M10 7h28M10 41h28" stroke="url(#x-v)" stroke-width="5" stroke-linecap="round"/></g>',
breath:'<g class="mv">'+[0,60,120,180,240,300].map(a=>`<ellipse cx="24" cy="13" rx="6.500" ry="10" fill="url(#x-b)" opacity=".85" transform="rotate(${a} 24 24)"/>`).join('')+'<circle cx="24" cy="24" r="6" fill="#ffe27a"/></g>',
read:'<path fill="url(#x-v)" d="M3 11q11-4 21 2 10-6 21-2v28q-11-4-21 2-10-6-21-2z"/><path fill="#fff" d="M6 12q9-3 17 2v23q-8-4-17-2zM42 12q-9-3-17 2v23q8-4 17-2z"/><path class="mv" style="transform-origin:24px 24px" fill="#e6defc" d="M42 12q-9-3-17 2v23q8-4 17-2z"/>',
goals:'<circle cx="22" cy="26" r="18" fill="#fff"/><circle cx="22" cy="26" r="13.500" fill="url(#x-p)"/><circle cx="22" cy="26" r="8" fill="#fff"/><circle cx="22" cy="26" r="3.500" fill="#d6437f"/><g class="mv"><path d="M22 26L38 10" stroke="#ffc62e" stroke-width="3.500" stroke-linecap="round"/><path fill="url(#x-g)" d="M36 12V5l6-3v5h5l-3 6h-7z"/></g>',
notes:'<rect x="7" y="7" width="29" height="35" rx="7" fill="url(#x-y)"/><path d="M14 17h15M14 24h15M14 31h8" stroke="#8a5a00" stroke-width="2.600" stroke-linecap="round" opacity=".6"/><g class="mv"><path d="M27 38l14-17" stroke="url(#x-v)" stroke-width="7" stroke-linecap="round"/><path fill="#fff" d="M24 42l1-7 5 4z"/></g>',
train:'<g class="mv"><path d="M12 24h24" stroke="#dfe6ee" stroke-width="5"/><rect x="8" y="10" width="9" height="28" rx="4" fill="url(#x-p)"/><rect x="31" y="10" width="9" height="28" rx="4" fill="url(#x-p)"/><rect x="2" y="15" width="7" height="18" rx="3.500" fill="url(#x-v)"/><rect x="39" y="15" width="7" height="18" rx="3.500" fill="url(#x-v)"/></g>',
week:'<g class="mv"><rect x="6" y="26" width="9" height="16" rx="4" fill="url(#x-y)"/><rect x="19.500" y="16" width="9" height="26" rx="4" fill="url(#x-v)"/><rect x="33" y="6" width="9" height="36" rx="4" fill="url(#x-g)"/></g>',
medals:'<path fill="url(#x-v)" d="M13 3h22l-6 18H19z"/><g class="mv"><circle cx="24" cy="30" r="14" fill="url(#x-y)"/><path fill="#b87a00" d="M24 21l2.600 5.500 6 .7-4.400 4.100 1.200 6-5.400-3-5.400 3 1.200-6-4.400-4.100 6-.7z"/></g>',
own:'<g class="mv"><rect x="5" y="5" width="17" height="17" rx="6" fill="url(#x-p)"/><rect x="26" y="5" width="17" height="17" rx="8.500" fill="url(#x-g)"/><rect x="5" y="26" width="17" height="17" rx="8.500" fill="url(#x-y)"/><rect x="26" y="26" width="17" height="17" rx="6" fill="url(#x-v)"/></g>',
cycle:'<g class="mv"><circle cx="24" cy="24" r="16" fill="none" stroke="url(#x-p)" stroke-width="7"/><circle cx="24" cy="8" r="6" fill="#ffe27a"/></g>'};
const prop=w=>`<svg class="px px-${w}" viewBox="0 0 48 48" aria-hidden="true">${PROPS[w]||''}</svg>`;
const fxDefs=()=>lg('x-v','#c3acff','#6338e0')+lg('x-p','#ffa6c9','#d6437f')+lg('x-y','#fff0a3','#ffb52e')+lg('x-g','#a4f2ae','#1f9a50')+lg('x-b','#c4f0ff','#2f8fe8');

// Частицы: монеты, звёзды, сердечки, листья или конфетти
const SHAPE={star:'M0-6l1.800 4 4.400.5-3.200 3 .8 4.300L0 3.700-3.800 5.800l.8-4.300-3.200-3 4.400-.5z',heart:'M0 6C-8 1-6-5-3-5-1-5 0-4 0-3 0-4 1-5 3-5 6-5 8 1 0 6z',leaf:'M-5 5C-6-3 0-6 6-6 6 1 2 6-5 5z',drop:'M0-6C3-2 5 0 5 2A5 5 0 0 1-5 2C-5 0-3-2 0-6z'};
const KIND={money:['coin','#ffc62e','#ffe27a'],sleep:['star','#ffe27a','#c3acff'],mood:['heart','#ff7fb2','#ffa6c9'],breath:['leaf','#8fd3f4','#c4f0ff'],habits:['leaf','#7ee68f','#35b863'],read:['star','#b6a2ff','#fff'],goals:['star','#ffd84d','#7ee68f'],notes:['star','#ffd84d','#fff'],move:['heart','#ff7fb2','#ffd84d'],steps:['leaf','#7ee68f','#ffd84d'],cal:['star','#7ee68f','#ffd84d'],focus:['star','#ffd84d','#b6a2ff'],own:['star','#ff7fb2','#7ee68f'],medals:['star','#ffd84d','#fff']};
const PC=['#7ee68f','#ff7fb2','#a58bff','#ffd84d','#4fb8e8'];let parts=[],pc=null;
function party(at,n=130,kind){navigator.vibrate?.(n>50?35:12);if(still.matches)return;const r=at?.getBoundingClientRect?.()||at||{x:innerWidth/2,y:innerHeight/2,width:0},K=KIND[kind],X=r.x+r.width/2,Y=Math.max(30,Math.min(innerHeight-40,r.y+(r.height||0)/2)),big=n>50,now=performance.now(),life=big?2600:1150;
  for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*(big?2.1:3.6),v=big?7+Math.random()*13:3+Math.random()*5;parts.push({x:X,y:Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:K?(big?1:.75)+Math.random()*.8:big?5+Math.random()*7:.75+Math.random()*.7,a:big?Math.random()*6:(Math.random()-.5),w:(Math.random()-.5)*(big?.35:.12),c:K?K[1+i%2]:PC[i%5],k:K?.[0],r:i%3,t:now,l:life,g:big?.33:.2})}
  if(pc)return;const c=pc=document.createElement('canvas'),g=c.getContext('2d'),q=Math.min(2,devicePixelRatio||1);c.id='party';c.width=innerWidth*q;c.height=innerHeight*q;(sheet.open?sheet:document.body).append(c);g.scale(q,q);const P={};for(const s in SHAPE)P[s]=new Path2D(SHAPE[s]);
  let was=now;(function f(t){const k=Math.min(3,Math.max(0,(t-was)/16.7));was=t;parts=parts.filter(p=>t-p.t<p.l);if(!parts.length||!c.isConnected){parts=[];pc=null;return c.remove()}g.clearRect(0,0,innerWidth,innerHeight);
    for(const p of parts){p.vx*=.985**k;p.vy=p.vy*.985**k+p.g*k;p.x+=p.vx*k;p.y+=p.vy*k;p.a+=p.w*k;g.save();g.globalAlpha=Math.max(0,Math.min(1,(p.l-t+p.t)/500));g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;
      if(p.k==='coin'){g.scale(Math.abs(Math.cos(p.a*5+t/160))*.85+.15,1);g.beginPath();g.arc(0,0,6*p.s,0,7);g.fill();g.fillStyle='#b87a0066';g.beginPath();g.arc(0,0,3.4*p.s,0,7);g.fill()}
      else if(p.k){g.scale(p.s,p.s);g.fill(P[p.k])}else if(p.r){g.scale(1,Math.abs(Math.cos(p.a*2))*.8+.2);g.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66)}else{g.beginPath();g.arc(0,0,p.s/2.4,0,7);g.fill()}g.restore()}requestAnimationFrame(f)})(now)}

// Что изменилось, тот виджет и его агент и радуются
const WA={cal:'keeper',agent:'keeper',money:'money',mood:'calm',water:'food',meal:'food',sleep:'sleep',move:'move',steps:'move',train:'move',habits:'goals',focus:'focus',breath:'calm',read:'study',goals:'goals',notes:'content',week:'keeper',medals:'goals',own:'keeper',cycle:'calm'};
let fxs=null,lastTap=null;document.addEventListener('pointerdown',e=>{lastTap={x:e.clientX,y:e.clientY,width:0,height:0,t:performance.now()}},true);
function fxOn(before,changes){const w=new Set(),cnt=o=>Object.values(o||{}).filter(Boolean).length,sum=o=>Object.values(o||{}).reduce((a,b)=>a+(+b||0),0);
  changes.forEach(([id,b],i)=>{const a=before[i]?.[1]||{};if(!b)return;
    if(b.k==='day'){for(const f of['water','sleep','move','steps','read','focus','breath'])if((+b[f]||0)>(+a[f]||0))w.add(f);if((b.wo||0)>(a.wo||0))w.add('train');if((b.spend||[]).length>(a.spend||[]).length)w.add('money');if((b.meals||[]).length>(a.meals||[]).length)w.add('meal');if(b.mood&&b.mood!==a.mood)w.add('mood');if(cnt(b.habits)>cnt(a.habits))w.add('habits');if(sum(b.tr)>sum(a.tr))w.add('own')}
    else if(b.k==='event'){if(cnt(b.done)>cnt(a.done)||!before[i]?.[1])w.add('cal')}
    else if(b.k==='goal'){if((b.done&&!a.done)||(b.steps||[]).filter(x=>x.d).length>(a.steps||[]).filter(x=>x.d).length||!a.k)w.add('goals')}
    else if(b.k==='challenge'||b.k==='habit'){if(cnt(b.done)>cnt(a.done)||!a.k)w.add('habits')}else if(b.k==='note')w.add('notes')});
  if(changes.some(([,b])=>b?.k==='day')&&changes.every(([,b])=>b?.k==='day')&&!w.has('water')&&changes.some(([id,b],i)=>(b?.water||0)<(before[i][1]?.water||0)))aq.tilt=1;
  if(!w.size||changes.length>30)return;for(const x of w)cheer[x]=Date.now();fxs={w,t:performance.now()};if(w.has('water'))aq.pour=34;if(w.has('train'))db.kick(2)}
function fxShow(){if(!fxs)return;const el=performance.now()-fxs.t;if(el>1900){fxs=null;return}const once=!fxs.b;fxs.b=1;
  const hit=[];for(const w of fxs.w)document.querySelectorAll('.w-'+w).forEach(n=>hit.push([n,w]));const ah=document.querySelector('.ahead');if(ah&&[...fxs.w].some(w=>WA[w]===chat.id))hit.push([ah]);
  for(const[n]of hit){n.classList.add('fx');n.style.setProperty('--el',-el+'ms');setTimeout(()=>n.classList.remove('fx'),1900-el)}
  if(once&&!fxs.w.has('train')){const tap=lastTap&&performance.now()-lastTap.t<900?lastTap:null;for(const w of fxs.w){if(w==='water'||!KIND[w])continue;const n=hit.find(x=>x[1]===w)?.[0],p=n?.querySelector('.px')?.getBoundingClientRect(),see=p&&p.y>0&&p.y<innerHeight;if(see||tap){party(see&&w!=='cal'?p:tap||p,14,w);break}}}}

// Стакан: поверхность воды это цепочка пружин, капли толкают её, пузырьки всплывают
const aq={lv:0,h:new Float32Array(27),v:new Float32Array(27),d:[],b:[],pour:0,tilt:0,t:0,draw:0};
function aquaStep(p,W){const n=aq.h.length,c=84;aq.lv+=(p-aq.lv)*.035;
  if(aq.tilt){for(let i=0;i<n;i++)aq.v[i]+=(i/(n-1)-.5)*3.2;aq.tilt=0}
  if(aq.pour>0){aq.pour--;aq.d.push({x:c+(Math.random()-.5)*9,y:-6,vx:(Math.random()-.5)*.35,vy:4+Math.random()*1.5,r:2.6+Math.random()*2.6,in:1})}
  const y0=aqY(aq.lv),hw=aqW(y0);
  for(let i=0;i<n;i++){const l=aq.h[Math.max(0,i-1)],r=aq.h[Math.min(n-1,i+1)];aq.v[i]=(aq.v[i]+(l+r-2*aq.h[i])*.2-aq.h[i]*.018)*.972}for(let i=0;i<n;i++)aq.h[i]=Math.max(-15,Math.min(15,aq.h[i]+aq.v[i]));
  for(const d of aq.d){d.vy+=d.in?.22:.3;d.x+=d.vx;d.y+=d.vy;const e=Math.abs(d.x-c)<hw-2;if(d.vy>0&&e&&d.y>=y0){d.dead=1;const i=Math.round(((d.x-c)/hw+1)/2*(n-1));for(let k=-2;k<=2;k++)if(aq.v[i+k]!=null)aq.v[i+k]+=(d.in?1.15:.4)*(1-Math.abs(k)/3);
      if(d.in){if(Math.random()<.6)aq.d.push({x:d.x,y:y0-2,vx:(Math.random()-.5)*4.6,vy:-3.2-Math.random()*4.4,r:1+Math.random()*2.1});if(Math.random()<.75&&aq.lv>4)aq.b.push({x:d.x+(Math.random()-.5)*30,y:y0+14+Math.random()*(186-y0)*.8,r:1.2+Math.random()*3.2,p:Math.random()*6})}}
    else if(!d.in&&d.y>206)d.dead=1}
  aq.d=aq.d.filter(d=>!d.dead).slice(-120);
  for(const b of aq.b){b.y-=.45+b.r*.22;b.p+=.13;b.x+=Math.sin(b.p)*.4;const m=aqW(b.y)-b.r-4;b.x=Math.max(c-m,Math.min(c+m,b.x));if(b.y<y0+3){b.dead=1;const i=Math.round(((b.x-c)/hw+1)/2*(n-1));if(aq.v[i]!=null)aq.v[i]-=.5}}aq.b=aq.b.filter(b=>!b.dead&&b.y<190).slice(-46);
  if(aq.lv>8&&Math.random()<.018)aq.b.push({x:c+(Math.random()-.5)*50,y:184,r:1+Math.random()*1.8,p:0})}
const aqY=p=>186-p*1.22,aqW=y=>39+(190-y)/140*13;
function aquaDraw(c,t){const D=Math.min(2,devicePixelRatio||1),S=c.clientWidth/168||1,g=c.getContext('2d'),w=Math.round(168*S*D),h=Math.round(208*S*D);if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  g.setTransform(S*D,0,0,S*D,0,0);g.clearRect(0,0,168,208);const X=84,n=aq.h.length,y0=aqY(aq.lv),hw=aqW(y0),ry=hw*.17,body=()=>{g.beginPath();g.moveTo(X-52,50);g.lineTo(X-39,190);g.quadraticCurveTo(X-38,200,X-27,201);g.quadraticCurveTo(X,204,X+27,201);g.quadraticCurveTo(X+38,200,X+39,190);g.lineTo(X+52,50)};
  let G=g.createLinearGradient(32,0,136,0);G.addColorStop(0,'rgba(200,232,255,.34)');G.addColorStop(.2,'rgba(200,232,255,.07)');G.addColorStop(.8,'rgba(200,232,255,.05)');G.addColorStop(1,'rgba(200,232,255,.3)');body();g.fillStyle=G;g.fill();
  g.strokeStyle='rgba(215,238,255,.45)';g.lineWidth=1.6;g.beginPath();g.ellipse(X,50,52,8.8,0,Math.PI,0);g.stroke();
  if(aq.lv>.6){const s=i=>aq.h[i]+Math.sin(t/620+i*.42)*.9,xi=i=>X+(i/(n-1)*2-1)*hw,cv=i=>Math.sqrt(Math.max(0,1-(i/(n-1)*2-1)**2))*ry,front=()=>{for(let i=0;i<n;i++)g.lineTo(xi(i),y0+cv(i)+s(i))},bw=aqW(188);
    g.beginPath();front();g.lineTo(X+bw-3,186);g.quadraticCurveTo(X+bw-5,194,X+24,195);g.quadraticCurveTo(X,198,X-24,195);g.quadraticCurveTo(X-bw+5,194,X-bw+3,186);g.closePath();
    G=g.createLinearGradient(0,y0,0,196);G.addColorStop(0,'rgba(98,205,255,.86)');G.addColorStop(.5,'rgba(47,143,232,.9)');G.addColorStop(1,'rgba(40,84,205,.95)');g.fillStyle=G;g.fill();
    g.save();g.clip();G=g.createLinearGradient(X-hw,0,X+hw,0);G.addColorStop(0,'rgba(12,36,120,.42)');G.addColorStop(.22,'rgba(255,255,255,.12)');G.addColorStop(.7,'rgba(255,255,255,0)');G.addColorStop(1,'rgba(12,36,120,.45)');g.fillStyle=G;g.fillRect(20,0,130,208);
    for(let i=0;i<3;i++){const q=t/1500+i*2.1;G=g.createRadialGradient(X+Math.sin(q)*22,y0+34+i*30,0,X+Math.sin(q)*22,y0+34+i*30,26);G.addColorStop(0,'rgba(190,240,255,.2)');G.addColorStop(1,'rgba(190,240,255,0)');g.fillStyle=G;g.fillRect(20,0,130,208)}
    for(const b of aq.b){g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.fillStyle='rgba(225,247,255,.22)';g.fill();g.strokeStyle='rgba(235,250,255,.8)';g.lineWidth=.8;g.stroke();g.beginPath();g.arc(b.x-b.r*.35,b.y-b.r*.35,b.r*.28,0,7);g.fillStyle='#fff';g.fill()}g.restore();
    g.beginPath();front();for(let i=n-1;i>=0;i--)g.lineTo(xi(i),y0-cv(i)+s(n-1-i)*.55);g.closePath();G=g.createLinearGradient(X-hw,y0-ry,X+hw,y0+ry);G.addColorStop(0,'#b9ecff');G.addColorStop(.5,'#74cdfb');G.addColorStop(1,'#d4f5ff');g.fillStyle=G;g.fill();g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=1.1;g.beginPath();front();g.stroke()}
  for(const d of aq.d){const l=Math.min(2.2,1+Math.abs(d.vy)*.13);G=g.createRadialGradient(d.x-d.r*.3,d.y-d.r*.4,0,d.x,d.y,d.r*l);G.addColorStop(0,'#fff');G.addColorStop(.4,'#8edcff');G.addColorStop(1,'#3a9cec');g.fillStyle=G;g.beginPath();g.ellipse(d.x,d.y,d.r,d.r*l,0,0,7);g.fill()}
  g.strokeStyle='rgba(225,243,255,.65)';g.lineWidth=2;body();g.stroke();g.beginPath();g.ellipse(X,50,52,8.8,0,0,Math.PI);g.stroke();
  G=g.createLinearGradient(0,56,0,180);G.addColorStop(0,'rgba(255,255,255,.75)');G.addColorStop(1,'rgba(255,255,255,.08)');g.strokeStyle=G;g.lineCap='round';g.lineWidth=5.500;g.beginPath();g.moveTo(X-42,68);g.lineTo(X-33,168);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(X+43,72);g.lineTo(X+38,122);g.stroke();
  g.fillStyle='rgba(235,247,255,.6)';for(const q of[25,50,75]){const y=aqY(q);g.fillRect(X+aqW(y)-12,y,8,1.500)}}

// Гантель: диски вдоль оси, которая кувыркается
const db={a:.12,to:.12,y:0,vy:0,f:0,ok:0,kick(n=1){db.to+=Math.PI*2*n;db.vy=-4.2-n*1.3}};
function dbDraw(c,t){const D=Math.min(2,devicePixelRatio||1),g=c.getContext('2d'),S=c.clientWidth/150||1,w=Math.round(150*S*D),h=Math.round(164*S*D);if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.setTransform(S*D,0,0,S*D,0,0);g.clearRect(0,0,150,164);
  const a=db.a+db.f*Math.PI*2+(still.matches?0:Math.sin(t/900)*.07),yaw=.52,ux=Math.cos(a)*Math.cos(yaw),uy=Math.sin(a)*Math.cos(yaw),uz=Math.sin(yaw),an=Math.atan2(uy,ux),cx=75,cy=102+db.y;
  g.fillStyle='rgba(0,0,0,.24)';g.beginPath();g.ellipse(75,154,40*Math.max(.35,Math.abs(ux))*(1+db.y/160),5,0,0,7);g.fill();
  const P=[[-58,-53,9,'#e6ecf3','#8f9aa8'],[-53,-43,19,'#b79cff','#4a22bd'],[-41,-27,29,'#ff9fc6','#b52a66'],[-27,-22,10,'#f3f6fa','#98a4b3'],[-22,22,5.5,'#f3f6fa','#7f8b9a'],[22,27,10,'#f3f6fa','#98a4b3'],[27,41,29,'#ff9fc6','#b52a66'],[43,53,19,'#b79cff','#4a22bd'],[53,58,9,'#e6ecf3','#8f9aa8']];
  for(const[s0,s1,r,l,d]of P){const nx=-Math.sin(an),ny=Math.cos(an),up=ny>0?-1:1,G=(m)=>{const X=cx+ux*m,Y=cy+uy*m,q=g.createLinearGradient(X+nx*r*up,Y+ny*r*up,X-nx*r*up,Y-ny*r*up);q.addColorStop(0,l);q.addColorStop(.35,l);q.addColorStop(1,d);return q};g.fillStyle=G((s0+s1)/2);
    for(let s=s0;s<=s1;s+=1.1){g.beginPath();g.ellipse(cx+ux*s,cy+uy*s,r*uz,r,an,0,7);g.fill()}
    g.beginPath();g.ellipse(cx+ux*s1,cy+uy*s1,r*uz,r,an,0,7);g.fillStyle=l;g.fill();if(r>12){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.2;g.stroke();g.beginPath();g.ellipse(cx+ux*s1,cy+uy*s1,r*uz*.62,r*.62,an,0,7);g.strokeStyle=d;g.globalAlpha=.4;g.stroke();g.globalAlpha=1}}}
let fxT=0,acc=0;
function fxLoop(t){requestAnimationFrame(fxLoop);if(document.hidden)return;const c=$('#aq'),d=$('#db');if(!c&&!d)return;
  const see=e=>{if(!e)return false;const b=e.getBoundingClientRect();return b.width&&b.bottom>0&&b.top<innerHeight},p=c?+c.dataset.p:0;
  const hot=aq.pour||aq.d.length||Math.abs(p-aq.lv)>.3||Math.abs(aq.h[3])+Math.abs(aq.v[13])>.15||db.vy||Math.abs(db.to-db.a)>.01||db.f>0;if(!hot&&t-fxT<40)return;const dt=Math.min(60,t-fxT);fxT=t;
  if(see(c)){if(still.matches){aq.lv=p;aq.pour=0;if(c.dataset.ok!==String(p)){c.dataset.ok=p;aquaDraw(c,0)}}else{acc+=dt;let k=0;while(acc>=16.6&&k++<4){aquaStep(p);acc-=16.6}if(k>4)acc=0;aquaDraw(c,t)}}
  if(see(d)){const k=dt/16.7;if(still.matches)db.a=db.to;else{db.a+=(db.to-db.a)*(1-.92**k);if(db.vy||db.y<0){db.y+=db.vy*k;db.vy+=.42*k;if(db.y>=0){db.y=0;db.vy=db.vy>2.2?-db.vy*.35:0}db.y=Math.max(-34,db.y)}}if(!still.matches||!d.dataset.ok||db.f){d.dataset.ok=1;dbDraw(d,t)}}}
requestAnimationFrame(fxLoop);
document.addEventListener('pointermove',e=>{if(e.target.id==='aq'){const r=e.target.getBoundingClientRect(),i=Math.round(((e.clientX-r.x)/r.width*168-84+48)/96*26);if(aq.v[i]!=null)aq.v[i]+=Math.max(-1,Math.min(1,e.movementY*.12+Math.abs(e.movementX)*.05))}
  // блик и лёгкий наклон стекла под курсором
  if(e.pointerType!=='mouse'||still.matches)return;const n=e.target.closest?.('.pan,.agent');if(!n||document.querySelector('.drag'))return;const r=n.getBoundingClientRect(),x=(e.clientX-r.x)/r.width,y=(e.clientY-r.y)/r.height;n.style.setProperty('--mx',x*100+'%');n.style.setProperty('--my',y*100+'%');if(r.height<700){n.style.setProperty('--ry',(x-.5)*3+'deg');n.style.setProperty('--rx',(.5-y)*3+'deg')}});

// Полоски и кольца доезжают от прежнего значения к новому
const anim=new Map();function tween(tab){document.querySelectorAll('#main [data-an]').forEach((n,i)=>{const k=tab+i,to=n.dataset.an,was=anim.get(k);anim.set(k,to);if(was===to)return;const ring=n.tagName==='circle',set=v=>ring?n.style.strokeDasharray=v+' 200':n.style.width=v+'%';set(was??0);n.getBoundingClientRect();n.style.transition='none';requestAnimationFrame(()=>requestAnimationFrame(()=>{n.style.transition='';set(to)}))})}
let picCss='';function syncPics(){const s=Object.keys(PETS).map(id=>{const p=picOf(id);return p?`.pic-${id}{background-image:url(${p})}`:''}).join('');if(s!==picCss){picCss=s;let e=$('#pics');if(!e){e=document.createElement('style');e.id='pics';document.head.append(e)}e.textContent=s}}
