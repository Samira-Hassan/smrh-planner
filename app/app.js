/* ===== data layer: same keys and format as v1 (localStorage "my2027", db data/users/<id>/<key> = {v,t}) ===== */
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
let LS='planner2027';let S={},col=null,dl=null,mode='هذا المتصفح فقط',cloudFail=false,timers={};
try{S=JSON.parse(localStorage.getItem(LS))||{}}catch(e){}
/* keep an untouched copy of the v1 data before this version writes anything */
const snapshotV1=()=>{try{if(Object.keys(S).length&&!localStorage.getItem(LS+'_pre_v2'))localStorage.setItem(LS+'_pre_v2',JSON.stringify(S))}catch(e){}};
const get=(k,d)=>{try{return S[k]?JSON.parse(S[k].v):structuredClone(d)}catch(e){return structuredClone(d)}};
function put(k,v){S[k]={v:JSON.stringify(v),t:Date.now()};local();push(k)}
function local(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
function push(k){if(!col)return;clearTimeout(timers[k]);timers[k]=setTimeout(async()=>{try{await col.doc(k).set(S[k]);mode='حسابك (ونسخة على هذا الجهاز)'}catch(e){mode='محفوظ على هذا الجهاز وسيتزامن لاحقاً';toast(mode)}},600)}
async function pull(){const snap=await col.get(),seen={};snap.docs.forEach(d=>{const x=d.data();seen[d.id]=x.t;if(!S[d.id]||x.t>S[d.id].t)S[d.id]={v:x.v,t:x.t}});local();snapshotV1();Object.keys(S).forEach(k=>{if(!(k in seen)||S[k].t>seen[k])push(k)})}

const F=s=>s.split(',').map(x=>{const[n,l,t='text']=x.split(':');return{n,l,t:t.split('|')[0],o:t.includes('|')?t.split('|').slice(1):null}});
const proj='name:المشروع,idea:الفكرة والهدف:area,state:الحالة:select|نشط|متوقف|مكتمل|مؤرشف,stages:المراحل (مرحلة في كل سطر):area,notes:ملاحظات وإنجازات:area,links:ملفات وروابط:area,due:الموعد المستهدف:date,pct:نسبة التقدم:number';
const CATS_OUT=['أساسية','تسوق','مطاعم','صحة وعناية','سفر','اشتراكات','تعليم','ترفيه','أخرى'];
const C={
tasks:['المهام','title:المهمة,date:التاريخ:date,pr:الأولوية:select|عالية|متوسطة|منخفضة,project:المشروع,state:الحالة:select|مفتوحة|بانتظار رد|متعثرة|مكتملة'],
events:['المواعيد والتحاليل','title:الموعد,date:التاريخ:date,notes:ملاحظات'],
duas:['أدعيتي','title:الدعاء:area'],
weight:['الوزن والقياسات','date:التاريخ:date,v:الوزن كجم:number,notes:القياسات'],
workouts:['التمارين','date:التاريخ:date,title:النوع:select|مقاومة|كارديو|تعافي|راحة,min:الدقائق:number'],
meals:['الوجبات','date:التاريخ:date,title:الوجبة,cal:سعرات (اختياري):number,protein:بروتين غ:number,veg:خضار وفواكه:select|نعم|لا'],
labs:['التحاليل والضغط','title:الفحص (مثل مخزون الحديد),date:التاريخ:date,v:النتيجة:number,notes:الوحدة وملاحظات'],
cycle:['الدورة والأعراض والأدوية','date:التاريخ:date,title:النوع:select|دورة|عرض|دواء|مكمل,notes:التفاصيل'],
care:['منتجاتي وملاحظاتي','title:المنتج أو الملاحظة,state:الحالة:select|أستخدمه|أحتاج شراءه|أعجبني|لم يعجبني|ملاحظة,date:التاريخ:date'],
challenges:['تحديات العناية','title:التحدي,date:البداية:date,days:المدة:select|30|60|90,done:أيام منجزة سابقاً:number'],
work:['مشاريع العمل',proj],
career:['إنجازاتي المهنية','date:التاريخ:date,title:الإنجاز,cat:النوع:select|إطلاق|ميزة|حل مشكلة|تجربة مستخدم|فعالية|شهادة|تقدير|ذكاء اصطناعي,notes:الأثر:area'],
jobs:['الفرص والمقابلات','title:الوظيفة والجهة,date:التاريخ:date,state:الحالة:select|مهتمة|تقدمت|مقابلة|عرض|مغلقة,notes:ملاحظات'],
study:['ساعات التعلم','date:التاريخ:date,title:المجال:select|ذكاء اصطناعي|AI Agents|RAG|هندسة برمجيات|UI/UX|كوري - كلمات|كوري - قواعد|كوري - محادثة|كوري - استماع وقراءة|إنجليزي|أخرى,h:الساعات:number,notes:ملاحظات ومستوى TOPIK'],
skills:['مهاراتي','title:المهارة,match:تُحسب من المجالات التي تبدأ بـ,level:مستواي الحالي,target:الهدف,hours:هدف الساعات:number'],
courses:['الدورات والشهادات','title:الدورة,state:الحالة:select|مخططة|حالية|شهادة محققة,pct:الإكمال %:number'],
library:['مكتبتي','title:العنوان,link:الرابط,notes:ملاحظات:area'],
tx:['المعاملات','date:التاريخ:date,type:النوع:select|مصروف|دخل|ادخار,cat:التصنيف:select|'+CATS_OUT.join('|')+'|راتب|دخل إضافي|مشاريع|عمل حر|مكافأة|طوارئ|أهداف,amt:المبلغ ر.س:number,title:البيان'],
piggy:['حصالاتي','title:هدف الادخار,target:المبلغ المستهدف:number'],
budgets:['الميزانية الشهرية','title:التصنيف:select|'+CATS_OUT.join('|')+',amt:المبلغ:number'],
subs:['الاشتراكات والمشتريات القادمة','title:الاسم,type:النوع:select|اشتراك|مشترى مستقبلي,amt:المبلغ:number'],
side:['مشاريعي الشخصية',proj+',cost:التكلفة:number,rev:الإيراد المحتمل:number'],
ideas:['صندوق الأفكار','title:الفكرة:area'],
media:['أفلام ومسلسلات','title:العنوان,kind:النوع:select|فيلم|مسلسل,state:الحالة:select|أريد المشاهدة|أشاهد|شاهدت|لم أكمل,date:التاريخ:date,rate:التقييم من 10:number,notes:ملاحظات'],
travel:['السفر','title:المكان أو النشاط,state:الحالة:select|أمنية|مخطط|تم,amt:الميزانية:number,notes:التفاصيل والذكريات:area'],
moments:['ذكريات وتجارب','title:اللحظة,date:التاريخ:date,cat:النوع:select|عائلة|صديقات|مطعم ومقهى|هواية|وقت لي|تجربة جديدة'],
rewards:['مكافآتي الشخصية','title:المكافأة,pts:النقاط المطلوبة:number'],
goals:['أهدافي','title:الهدف,cat:المجال:select|مهني|تعليمي|مالي|ديني|صحي وشخصي,type:طريقة قياس التقدم:select|مراحل|رقمي|تراكمي|استمرارية|تقييم شخصي|نسبة يدوية,target:المستهدف (للرقمي والتراكمي والاستمرارية):number,cur:الحالي (رقمي) أو التقييم من 10:number,habit:العادة المرتبطة (للاستمرارية),start:البداية:date,due:المستهدف:date,why:السبب (اختياري),pct:التقدم % (للنسبة اليدوية):number,log:سجل الإنجاز:area,state:الحالة:select|نشط|مؤجل|مؤرشف|مكتمل'],
habits:['عاداتي','title:العادة,days:الأيام (0 الأحد … 6 السبت),core:ضمن الحد الأدنى:select|لا|نعم,cat:التصنيف:select|صحة|عناية|تعلم|عمل']};
const mk=(a,f)=>a.map((x,i)=>({id:'d'+i,title:x,...f(x,i)}));
const DEF={blank:true,habits:[],work:[],side:[],travel:[],goals:[],rewards:[],skills:[],piggy:[]};
const list=k=>get(k,DEF[k]||[]);
const CFG={theme:'',steps:10000,goal1:'',goal2:'',quran:0,income:0,hide:false,off:[],order:[],water:8,sound:false,weekStart:0,offdays:[5,6],accent:'',name:DEF.name||'',motto:DEF.motto||''};
const cfg=()=>({...CFG,...get('cfg',{})});const setc=(k,v)=>{put('cfg',{...get('cfg',{}),[k]:v});render()};

const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),dt=s=>new Date(s+'T12:00'),clamp=s=>s<'2027-01-01'?'2027-01-01':s>'2027-12-31'?'2027-12-31':s;
const addDays=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
let date=clamp(iso(new Date()));
const fmt=(s,o,c='gregory')=>dt(s).toLocaleDateString('ar-SA-u-ca-'+c+'-nu-latn',o);
const nf=n=>(+n||0).toLocaleString('en-US',{maximumFractionDigits:1});
const day=(d=date)=>({done:{},...get('day_'+d,{})});
const setd=(k,v,d=date,quiet)=>{const x=day(d);x[k]=v;put('day_'+d,x);if(!quiet)render()};
const upsert=(k,o)=>{const a=list(k),i=a.findIndex(y=>y.id==o.id);i<0?a.push({id:uid(),...o}):a[i]={...a[i],...o};put(k,a)};
const WOR=['الفجر','الظهر','العصر','المغرب','العشاء','أذكار الصباح','أذكار المساء','الوتر','ورد القرآن','الاستغفار','الصدقة','صيام تطوع'];
const dtype=(d,x=day(d))=>x.type||(cfg().offdays.includes(dt(d).getDay())?'إجازة':'عمل');
const due=(d,x=day(d))=>list('habits').filter(h=>String(h.days||'0123456').includes(dt(d).getDay())&&((['راحة','مرض','سفر'].includes(dtype(d,x))||x.min)?h.core=='نعم':!(dtype(d,x)=='إجازة'&&h.cat=='عمل')));
function pct(d=date){const x=day(d),h=due(d,x),t=list('tasks').filter(t=>t.date==d),n=h.length+t.length;return n?Math.round(100*(h.filter(h=>x.done[h.id]).length+t.filter(t=>t.state=='مكتملة').length)/n):0}
const dayKeys=()=>Object.keys(S).filter(k=>k.startsWith('day_')).map(k=>k.slice(4)).sort();
function streak(id,d=date){let n=0,s=d;if(!day(s).done[id])s=addDays(s,-1);for(let i=0;i<370;i++){if(day(s).done[id])n++;else if(String(list('habits').find(h=>h.id==id)?.days||'0123456').includes(dt(s).getDay()))break;s=addDays(s,-1)}return n}

/* goal progress: each type has its own rule */
const gtype=g=>g.type&&g.type!='مراحل'?g.type:(stagesOf(g).length?'مراحل':(g.type||'نسبة يدوية'));
const stagesOf=g=>g.stages||(g.steps?[{n:'خطواتي',steps:String(g.steps).split('\n').map(s=>s.trim()).filter(Boolean).map(t=>({t,d:false}))}]:[]);
function gprog(g){if(g.state=='مكتمل')return 100;const t=gtype(g),T=+g.target||0,c=v=>Math.max(0,Math.min(100,Math.round(v)));
if(t=='مراحل'){const s=stagesOf(g).flatMap(x=>x.steps);return s.length?c(100*s.filter(x=>x.d).length/s.length):0}
if(t=='رقمي')return T?c(100*(+g.cur||0)/T):0;
if(t=='تراكمي')return T?c(100*((g.adds||[]).reduce((n,a)=>n+(+a.v||0),0))/T):0;
if(t=='استمرارية'){const h=list('habits').find(h=>h.title==g.habit);return T&&h?c(100*dayKeys().filter(d=>day(d).done[h.id]).length/T):0}
if(t=='تقييم شخصي')return c((+g.cur||0)*10);return c(+g.pct||0)}
const nextStep=g=>stagesOf(g).flatMap(x=>x.steps).find(x=>!x.d)?.t||({'رقمي':'حدّثي الرقم الحالي','تراكمي':'أضيفي دفعة جديدة','استمرارية':'كرري العادة المرتبطة','تقييم شخصي':'قيّمي تقدمك'}[gtype(g)]||'أضيفي أول خطوة');

/* stats + points (worship never counted) */
function stats(a,b){const inr=x=>x.date>=a&&x.date<=b,keys=dayKeys().filter(k=>k>=a&&k<=b),days=keys.map(k=>day(k)),sum=(l,f)=>l.reduce((n,x)=>n+(+x[f]||0),0),money=t=>sum(list('tx').filter(x=>inr(x)&&x.type==t),'amt'),hc={};
days.forEach(d=>Object.entries(d.done||{}).forEach(([i,v])=>v&&(hc[i]=(hc[i]||0)+1)));const top=Object.entries(hc).sort((a,b)=>b[1]-a[1])[0];
return{tasks:list('tasks').filter(x=>inr(x)&&x.state=='مكتملة').length,hours:sum(list('study').filter(inr),'h'),gym:new Set(list('workouts').filter(x=>inr(x)&&['مقاومة','كارديو'].includes(x.title)).map(x=>x.date)).size,steps:sum(days,'steps'),habits:Object.values(hc).reduce((a,b)=>a+b,0),top:list('habits').find(h=>h.id==top?.[0])?.title||'',career:list('career').filter(inr),moments:list('moments').filter(inr),watched:list('media').filter(x=>inr(x)&&x.state=='شاهدت').length,income:money('دخل'),spent:money('مصروف'),saved:money('ادخار'),extra:sum(list('tx').filter(x=>inr(x)&&x.type=='دخل'&&x.cat!='راتب'),'amt'),good:days.map(d=>d.best).filter(Boolean)}}
const projectsDone=()=>[...list('work'),...list('side')].filter(p=>p.state=='مكتمل').length;
const goalsDone=()=>list('goals').filter(g=>g.state=='مكتمل');
function points(){const s=stats('2027-01-01','2027-12-31');return s.tasks*5+s.habits*2+s.gym*10+Math.floor(s.hours*5)+projectsDone()*50+goalsDone().length*50}
const level=()=>1+Math.floor(points()/300);
function badges(){const ds=dayKeys().filter(k=>Object.values(day(k).done).some(v=>v)).map(dt);let run=1,best=ds.length?1:0,back=false;for(let i=1;i<ds.length;i++){const g=Math.round((ds[i]-ds[i-1])/864e5);run=g==1?run+1:1;back||=g>3;best=Math.max(best,run)}
const h=list('study').reduce((n,x)=>n+(+x.h||0),0),money=goalsDone().some(g=>g.cat=='مالي');
return[[best>=7,'أسبوع استمرارية','7 أيام متتالية فيها عادة'],[ds.length>=30,'شهر من الالتزام','30 يوماً فيها عادة، متفرقة أو متتالية'],[projectsDone()>0,'أول مشروع مكتمل','غيّري حالة مشروع إلى مكتمل'],[h>=100,'100 ساعة تعلم',nf(h)+' من 100 ساعة'],[money,'هدف مالي','أكملي هدفاً مالياً'],[back,'العودة بعد الانقطاع','ارجعي بعد 3 أيام أو أكثر'],[goalsDone().length>0,'أول هدف محقق','أكملي أي هدف']]}

/* feedback */
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(t._);t._=setTimeout(()=>t.hidden=true,2800)}
let lastXY=[innerWidth/2,innerHeight/2];
function party(big){if(cfg().sound)chime();if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const C=['#E83E91','#8B5CF6','#60CFF4','#6EDDB5','#FFE08A','#F15BB5'],[x,y]=big?[innerWidth/2,innerHeight/3]:lastXY,host=$('#dlg').open?$('#dlg'):document.body;
for(let i=0;i<(big?70:16);i++){const e=document.createElement('i'),a=Math.random()*6.3,r=(big?220:70)*(.3+Math.random());e.className='fx';e.style.cssText=`left:${x}px;top:${y}px;background:${C[i%6]};--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r+(big?90:10)}px`;host.append(e);setTimeout(()=>e.remove(),950)}}
let ac;function chime(){try{ac||=new AudioContext();[660,880,1175].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.frequency.value=f;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.36)})}catch(e){}}
/* ===== hand-drawn SVG ===== */
const svg=(vb,body,cls='',label)=>`<svg viewBox="${vb}" class="${cls}" ${label?`role="img" aria-label="${esc(label)}"`:'aria-hidden="true"'}>${body}</svg>`;
const circ=(x,y,r,f,x2='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`,rect=(x,y,w,h,r,f,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`,path=(d,f,x2='')=>`<path d="${d}" fill="${f}" ${x2}/>`,line=(d,c,w=3)=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
const flower=(x,y,c,r=6,mid='#FFE08A')=>[0,72,144,216,288].map(a=>circ(x+Math.cos(a/57.3)*r,y+Math.sin(a/57.3)*r,r*.8,c)).join('')+circ(x,y,r*.65,mid);
const P_='#E83E91',H_='#F15BB5',V_='#8B5CF6',S_='#60CFF4',M_='#6EDDB5',Y_='#FFE08A',D_='#29163D';
const IC={
home:path('M4 11l8-7 8 7v8a2 2 0 01-2 2h-3v-6H9v6H6a2 2 0 01-2-2z','currentColor'),
path:line('M5 20c8 0-2-8 7-9s2-6 7-7','currentColor',2.5)+circ(5,20,2.5,'currentColor')+circ(19,4,2.5,'currentColor'),
plus:line('M12 5v14M5 12h14','currentColor',3),
book:path('M4 5q4-2 8 1 4-3 8-1v14q-4-2-8 1-4-3-8-1z','currentColor'),
grid:[[4,4],[13,4],[4,13],[13,13]].map(p=>rect(...p,7,7,2.5,'currentColor')).join('')};
const icon=(k,c)=>svg('0 0 24 24',IC[k],c);
/* 48px colourful pictograms */
const ART={
water:path('M24 5C24 5 10 22 10 31a14 14 0 0028 0C38 22 24 5 24 5z',S_)+line('M17 31q1 7 7 8','#fff'),
walk:path('M8 30q10 2 14-9l8 8q12 1 12 9v3H8z',V_)+rect(8,39,34,4,2,Y_),
pill:rect(9,17,30,14,7,H_,'transform="rotate(-35 24 24)"')+rect(24,17,15,14,7,Y_,'transform="rotate(-35 24 24)"'),
food:path('M6 24h36a18 16 0 01-36 0z',M_)+circ(17,19,6,H_)+circ(29,17,8,'#ff9f5a')+line('M29 9l3-4',M_),
sun:circ(24,24,10,Y_)+line('M24 5v6M24 37v6M5 24h6M37 24h6M11 11l4 4M33 33l4 4M37 11l-4 4M11 37l4-4','#ffb13b'),
moon:path('M31 6a19 19 0 1011 27A16 16 0 0131 6z',V_)+circ(36,14,2.5,Y_)+circ(41,23,1.8,H_),
tooth:path('M13 9q5-4 11 0 6-4 11 0 6 6 1 17l-4 15q-4 3-5-9-3-5-6 0-1 12-5 9l-4-15q-5-11 1-17z','#fff',`stroke="${S_}" stroke-width="3"`),
flower:line('M24 27v17M24 38q-9 0-10-8M24 36q9 0 10-8',M_)+flower(24,17,H_,9),
kr:rect(8,7,32,34,6,V_)+`<text x="24" y="32" font-size="21" text-anchor="middle" fill="#fff" font-weight="700">한</text>`,
en:rect(8,7,32,34,6,S_)+`<text x="24" y="31" font-size="18" text-anchor="middle" fill="${D_}" font-weight="700">Aa</text>`,
work:rect(6,11,36,24,5,V_)+rect(10,15,28,16,2,'#fff')+line('M20 19l-4 4 4 4M28 19l4 4-4 4',P_)+rect(3,36,42,5,2.5,H_),
star:path('M24 5l6 12 13 2-9 9 2 14-12-7-12 7 2-14-9-9 13-2z',Y_,'stroke="#ffb13b" stroke-width="2"'),
bed:rect(5,23,38,12,5,H_)+rect(9,17,13,9,4,'#fff')+line('M6 16v24M42 30v10',V_,4),
hair:path('M9 40V21a15 15 0 0130 0v19l-7-5V22q-12 2-16-7-1 8 0 25z',V_),
heart:path('M24 42C2 27 6 8 17 8q5 0 7 6 2-6 7-6c11 0 15 19-7 34z',P_),
mosque:path('M10 42V26q0-12 14-19 14 7 14 19v16z',M_)+path('M20 42V32q4-6 8 0v10z','#fff'),
bag:rect(8,15,32,27,6,H_)+line('M18 15V9h12v6',V_,4)+line('M17 15v27M31 15v27','#fff'),
piggy:path('M9 27a16 13 0 0132-3l4 2v8h-5l-4 8h-5v-4h-8v4h-5l-3-8q-6-2-6-7z',H_)+rect(20,12,11,4,2,D_)+circ(35,24,2,D_),
books:rect(8,31,32,9,3,V_)+rect(11,21,30,9,3,H_)+rect(7,11,29,9,3,S_),
map:path('M5 10l12-4 14 5 12-4v31l-12 4-14-5-12 4z',Y_)+line('M11 32q9-12 16-6t10-10',P_)+circ(37,15,4,P_),
film:rect(6,12,36,27,5,D_)+path('M20 19l12 7-12 7z',Y_)+line('M9 8h30',H_,4),
gift:rect(8,20,32,22,4,V_)+rect(5,14,38,9,3,H_)+rect(21,14,6,28,0,Y_)+line('M24 14q-12-12-12 0M24 14q12-12 12 0',Y_),
chart:rect(8,24,8,17,3,S_)+rect(20,14,8,27,3,V_)+rect(32,7,8,34,3,H_),
gear:circ(24,24,13,V_)+line('M24 6v6M24 36v6M6 24h6M36 24h6M11 11l5 5M32 32l5 5M37 11l-5 5M11 37l5-5',V_,5)+circ(24,24,6,'#fff'),
cal:rect(7,10,34,31,7,'#fff',`stroke="${V_}" stroke-width="3"`)+rect(7,10,34,10,5,P_)+circ(18,29,3,V_)+circ(30,29,3,H_),
check:circ(24,24,18,M_)+line('M15 25l7 7 12-15','#fff',5),
scale:rect(7,9,34,32,9,S_)+circ(24,21,8,'#fff')+line('M24 21l4-4',P_),
pen:path('M9 39l3-11L32 8l9 9-20 20z',H_)+path('M9 39l3-11 9 9z',Y_),
lotion:rect(14,18,20,25,7,S_)+rect(19,11,10,8,2,V_)+line('M24 11V6h8',V_,4)};
const pic=(k,c='')=>svg('0 0 48 48',ART[k]||ART.star,c);
const habitArt=h=>{const t=h.title||'';for(const[r,k]of[[/ماء/,'water'],[/مشي|خطو/,'walk'],[/مكمل|دواء/,'pill'],[/وجب|أكل|غذ/,'food'],[/واقي|صباح/,'sun'],[/مساء/,'moon'],[/أسنان|تقويم/,'tooth'],[/ترطيب|شفا/,'lotion'],[/كوري/,'kr'],[/إنجليز|انجليز/,'en'],[/مهني|تطوير|برمج/,'work'],[/أولوي/,'star'],[/نوم/,'bed'],[/شعر/,'hair'],[/قدم|أظافر|جسم/,'flower'],[/استرخاء|راحة/,'heart'],[/صلا|أذكار|قرآن/,'mosque'],[/رياض|تمرين/,'walk'],[/قراءة|كتاب/,'books']])if(r.test(t))return k;return{صحة:'heart',عناية:'flower',تعلم:'books',عمل:'work'}[h.cat]||'star'};
const goalArt=g=>{const t=(g.title||'')+' ';for(const[r,k,c]of[[/سفر|كوريا|رحل/,'bag','t-sky'],[/دخل|راتب|ادخار|طوارئ|مصروف|مال/,'piggy','t-butter'],[/قراءة|كتاب/,'books','t-purple'],[/TOPIK|محادثة|شهاد|تعلم|إنجليز|كوري/,'books','t-purple'],[/لياقة|رياض|وزن|صحة|نوم|مشي/,'walk','t-mint'],[/مشروع|مشاريع|أعمال|مهني|ذكاء/,'map','t-sky'],[/عناية|توازن|ذكريات/,'flower','t-pink'],[/صلا|أذكار|قرآن|عباد/,'mosque','t-mint']])if(r.test(t))return[k,c];return{مهني:['map','t-sky'],تعليمي:['books','t-purple'],مالي:['piggy','t-butter'],ديني:['mosque','t-mint']}[g.cat]||['flower','t-pink']};
/* mood characters: little blossoms with their own faces */
const MOODS={happy:['سعيدة',Y_,'M17 30q7 8 14 0','dot'],calm:['هادئة',M_,'M19 31q5 4 10 0','shut'],excited:['متحمسة',H_,'M17 29q7 13 14 0z','star'],tired:['متعبة',S_,'M20 33h8','half'],stressed:['متوترة','#ffa36b','M17 33q3-5 7 0t7 0','dot'],sad:['حزينة','#9db4ff','M18 34q6-7 12 0','dot'],normal:['عادية','#C4B5FD','M19 32h10','dot']};
const oldMood={'😊':'happy','🙂':'calm','😐':'normal','😔':'sad','😣':'stressed'},moodKey=m=>MOODS[m]?m:oldMood[m];
function face(k){const[,c,mouth,eye]=MOODS[k];const e=x=>eye=='shut'?line(`M${x-3} 23q3 3 6 0`,D_,2.5):eye=='half'?line(`M${x-3} 24h6`,D_,3):eye=='star'?path(`M${x} 18l1.6 3.6 3.6 1.4-3.6 1.4-1.6 3.6-1.6-3.6-3.6-1.4 3.6-1.4z`,D_):circ(x,23,2.6,D_);
return svg('0 0 48 48',[0,60,120,180,240,300].map(a=>circ(24+Math.cos(a/57.3)*13,24+Math.sin(a/57.3)*13,10,c)).join('')+circ(24,26,16,c)+e(18)+e(30)+(eye=='star'?path(mouth,D_):line(mouth,D_,2.5))+circ(13,29,3,H_,'opacity=".45"')+circ(35,29,3,H_,'opacity=".45"'))}
function ring(p,size=84,color='var(--a)',txt){const r=42,c=2*Math.PI*r;return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(139,92,246,.2)" stroke-width="11"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-Math.min(100,p)/100)}"/></svg><span style="${size<60?'font-size:12px':''}">${txt??'<bdi>'+Math.round(p)+'%</bdi>'}</span></div>`}
function scene(night){return svg('0 0 360 120',(night?circ(300,28,18,'#fff3c4')+circ(309,22,15,'#3d1d7a')+[[40,20],[90,42],[150,14],[210,34],[255,12],[335,62],[120,58]].map(p=>circ(...p,1.8,'#fff')).join(''):circ(300,34,30,'#fff',`opacity=".35"`)+circ(300,34,19,Y_)+[[62,28],[84,26],[73,20]].map(p=>circ(...p,12,'#fff')).join(''))+
path('M0 88Q80 48 170 82T360 70V120H0z',night?'#5a2a92':'#b9f0d9')+path('M0 104Q100 76 210 102T360 94V120H0z',night?'#2d7a78':M_)+[[30,102,H_],[64,97,Y_],[282,103,V_],[322,97,P_],[190,108,'#fff']].map(([x,y,c])=>line(`M${x} ${y+4}v10`,'#2b8a68',2)+flower(x,y,c,5)).join(''),'scene').replace('<svg','<svg preserveAspectRatio="xMidYMax slice"')}
/* garden grows from real records only; counts never go down with time */
function gardenData(){const hs=list('habits'),cat={};dayKeys().forEach(d=>Object.entries(day(d).done).forEach(([i,v])=>{if(v){const c=hs.find(h=>h.id==i)?.cat||'صحة';cat[c]=(cat[c]||0)+1}}));const s=stats('2027-01-01','2027-12-31');
return[['صحة',(cat['صحة']||0)+s.gym*2,M_,'نباتات الصحة'],['تعلم',(cat['تعلم']||0)+Math.floor(s.hours),V_,'زهور التعلم'],['عمل',(cat['عمل']||0)+s.tasks+s.career.length*3,'#ffc53d','زهور العمل'],['عناية',cat['عناية']||0,H_,'زهور العناية'],['مشاريع',projectsDone()*3+goalsDone().length*3,'#2fae85','أشجار المشاريع والأهداف']].map(([k,n,c,l])=>({k,n,c,l,count:Math.min(9,Math.ceil(n/3))}))}
function garden(mini){const g=gardenData(),total=g.reduce((n,x)=>n+x.n,0),lv=level(),H=mini?140:230,base=H-18,items=[];
g.forEach((a,j)=>{for(let i=0;i<a.count;i++){const seed=(j*5+i)*97%331,x=18+seed,y=base-((i*37+j*23)%(mini?34:100)),grow=Math.min(1,.45+(a.n-i*3)/6);items.push([y,a.k=='مشاريع'?`<g class="grow-in">`+rect(x-3,y-24,6,26,3,'#a86b4c')+circ(x,y-32,15*grow,a.c)+circ(x-9,y-24,9*grow,M_)+circ(x+5,y-35,3,P_)+`</g>`:`<g class="sway">`+line(`M${x} ${y}v-${22*grow}`,'#2b8a68',2.5)+path(`M${x} ${y-6}q-11-2-11-10q10 0 11 10`,M_)+flower(x,y-24*grow,a.c,6*grow,a.k=='عمل'?'#fff':Y_)+`</g>`])}});
items.sort((a,b)=>a[0]-b[0]);const seeds=total<6?[60,130,200,270].map(x=>`<ellipse cx="${x}" cy="${base}" rx="14" ry="6" fill="#8a5a44"/>`+circ(x,base-4,3.5,Y_)+line(`M${x} ${base-5}q1-9 8-10`,M_,2.5)).join(''):'';
const fence=lv>=2?[...Array(15)].map((_,i)=>rect(6+i*24,base-(mini?52:122),7,22,3,'#fff')).join('')+rect(4,base-(mini?44:114),352,4,2,'#fff'):'';
const fly=(x,y,c)=>`<g class="sway">`+circ(x-5,y,6,c)+circ(x+5,y,6,c)+circ(x-4,y+7,4,c)+circ(x+4,y+7,4,c)+line(`M${x} ${y-4}v13`,D_,2)+`</g>`;
return svg(`0 0 360 ${H}`,rect(0,0,360,H,22,'#bfeaff')+circ(322,30,18,Y_)+path(`M0 ${H*.45}Q90 ${H*.25} 190 ${H*.43}T360 ${H*.36}V${H}H0z`,'#c9f2df')+path(`M0 ${H*.62}Q120 ${H*.5} 240 ${H*.63}T360 ${H*.58}V${H-20}Q360 ${H} 340 ${H}H20Q0 ${H} 0 ${H-20}z`,'#8fe0bb')+fence+seeds+items.map(x=>x[1]).join('')+(total>=20?fly(70,H*.25,H_):'')+(total>=60?fly(250,H*.18,V_):'')+(lv>=3?rect(304,base-22,30,6,3,'#a86b4c')+line(`M309 ${base-18}v16M329 ${base-18}v16`,'#a86b4c',4):'')+(lv>=5?`<ellipse cx="44" cy="${base+4}" rx="30" ry="9" fill="${S_}"/>`:''),'gsvg',`حديقة السنة، ${total} نقطة نمو`)}
function chart(pts){if(!pts.length)return '<p class="m">سيظهر الرسم بعد أول تسجيل.</p>';const v=pts.map(p=>+p.v),a=Math.min(...v),r=Math.max(...v)-a||1,xy=v.map((y,i)=>[v.length>1?300-i*280/(v.length-1):160,92-(y-a)*70/r]),ln=xy.map(p=>p.join(' ')).join(' L');
return svg('0 0 320 112',(v.length>1?path(`M${ln} L${xy.at(-1)[0]} 108 L${xy[0][0]} 108z`,V_,'opacity=".18"')+line('M'+ln,P_,4):'')+xy.map(p=>circ(...p,5,'#fff',`stroke="${V_}" stroke-width="3"`)).join(''),'',`من ${v[0]} إلى ${v.at(-1)}`)+`<div class="row between m"><span>${esc(pts[0].date)}: <b>${v[0]}</b></span><span>${esc(pts.at(-1).date)}: <b>${v.at(-1)}</b></span></div>`}
/* ===== views ===== */
let page='today',arg='',per='week',ref=null,heatDay=null,prompt_=0,monthOff=null,q={};
const btn=(a,p,label,cls='',extra='')=>`<button type="button" class="${cls}" data-a="${a}" data-p="${esc(p)}" ${extra}>${label}</button>`;
const tile=(title,body,cls='')=>`<section class="tile ${cls}">${title?`<h3>${title}</h3>`:''}${body}</section>`;
const bar=p=>`<div class="bar"><i style="width:${Math.max(0,Math.min(100,+p||0))}%"></i></div>`;
const chip=(on,label,a,p)=>btn(a,p,label,on?'on':'',`aria-pressed="${!!on}"`);
const addBtn=(k,label='إضافة',preset='')=>btn('edit',k+'|'+preset,'+ '+label,'go');
const empty=m=>`<p class="m">${m}</p>`;
const dots=(k,id)=>btn('menu',k+'|'+id,'⋯','dots','aria-label="خيارات"');
const money=n=>cfg().hide?'•••':'<bdi>'+nf(n)+'</bdi> ر.س';
/* record list folded away: details only when wanted */
function records(k,open){const fs=F(C[k][1]),all=list(k);return `<details data-k="${k}" ${open||q[k]?'open':''}><summary>${C[k][0]} <span class="m">(${all.length})</span></summary>${all.length>5?`<input id="s-${k}" placeholder="بحث" data-s="${k}" value="${esc(q[k]||'')}">`:''}${all.slice().reverse().map(x=>`<div class="li rec"><div><b>${esc(x.title||x.name||x.v)}</b><div class="m">${fs.slice(1).filter(f=>!['idea','stages','title','name'].includes(f.n)&&x[f.n]!==undefined&&x[f.n]!=='').map(f=>esc(x[f.n])).join(' ، ')}</div></div>${dots(k,x.id)}</div>`).join('')||empty('لا يوجد شيء بعد.')}<div class="row">${addBtn(k)}${all.length?btn('csv',k,'تصدير CSV'):''}</div></details>`}
const recTile=(k,cls,open)=>tile('',records(k,open),cls);
const taskRow=t=>`<div class="li">${btn('task',t.id,t.state=='مكتملة'?'✓':'','check '+(t.state=='مكتملة'?'on':''),`aria-label="إنجاز ${esc(t.title)}"`)}<div>${esc(t.title)}<div class="m">${esc([t.project,t.state!='مفتوحة'&&t.state,t.date].filter(Boolean).join(' ، '))}</div></div>${dots('tasks',t.id)}</div>`;

function habitCards(hs){const d=day();return hs.length?`<div class="habits">${hs.map(h=>{const on=d.done[h.id],st=streak(h.id);return `<button type="button" class="habit ${on?'done':''}" data-a="habit" data-p="${esc(h.id)}" aria-pressed="${!!on}">${pic(habitArt(h))}<b>${esc(h.title)}</b><small>${st>1?'<bdi>'+st+'</bdi> أيام متواصلة':on?'تمّت':'اضغطي للإنجاز'}</small>${on?'<span class="ok pop">✓</span>':''}</button>`}).join('')}</div>`:empty('لا عادات مطلوبة اليوم.')}
function waterCard(){const d=day(),goal=+cfg().water||8,ml=(+d.water||0)*250+(+d.ml||0),p=Math.min(1,ml/(goal*250)),y=156-p*130;
const glass=svg('0 0 120 176',`<defs><clipPath id="cup"><path d="M14 14h92l-9 144q-1 10-12 10H35q-11 0-12-10z"/></clipPath><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe3fb"/><stop offset="1" stop-color="#3b8ff0"/></linearGradient></defs><g clip-path="url(#cup)">${rect(0,0,120,176,0,'rgba(255,255,255,.35)')}<g class="liquid" style="transform:translateY(${p?y:185}px)"><path class="wave" fill="url(#wg)" d="M0 8q20-12 40 0t40 0 40 0 40 0 40 0V190H0z"/>${p?[[34,70],[64,95],[84,55],[50,120]].map((b,i)=>circ(...b,3+i%2*1.5,'#fff',`class="bubble" style="animation-delay:${i*.35}s"`)).join(''):''}</g></g>${line('M14 14h92l-9 144q-1 10-12 10H35q-11 0-12-10z','#fff',5)}${line('M27 34l6 104','rgba(255,255,255,.75)',6)}`);
return tile('الماء',`<div class="glasswrap">${btn('water','1',glass,'glass','aria-label="أضيفي كوب ماء"')}<div class="grow" style="min-width:0;flex:1"><div class="num" style="font-size:30px"><bdi>${nf(ml/250)} / ${goal}</bdi></div><div class="m">كوب، <bdi>${nf(ml)}</bdi> مل (${Math.round(ml/(goal*2.5))}%)</div>${ml>=goal*250?'<b>اكتمل ترطيب اليوم 🎉</b>':''}<div class="chips">${btn('water','1','+ كوب','go')}${btn('water','-1','تراجع')}${btn('custom','ml','كمية')}${btn('custom','water','الهدف')}</div></div></div>`,'t-sky')}
function walkCard(){const n=+day().steps||0,G=+cfg().steps||10000,p=Math.min(1,n/G),pts=[[322,96],[248,58],[176,96],[104,54],[38,82]],seg=Math.min(3,Math.floor(p*4)),t=p*4-seg,x=pts[seg][0]+(pts[seg+1][0]-pts[seg][0])*t,y=pts[seg][1]+(pts[seg+1][1]-pts[seg][1])*t,road='M'+pts.map(p=>p.join(' ')).join(' L');
const art=svg('0 0 360 132',line(road,'rgba(139,92,246,.25)',14)+path(road,'none',`stroke="${P_}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="${p*100} 100" opacity="${p?1:0}"`)+pts.map((c,i)=>(p>=i/4&&n?flower(...c,Y_,9,P_):circ(...c,10,'#fff',`stroke="${V_}" stroke-width="3"`))+`<text x="${c[0]}" y="${c[1]+27}" text-anchor="middle" font-size="11" fill="var(--ink)">${i?nf(G*i/4):'البداية'}</text>`).join('')+`<g style="transform:translate(${x}px,${y-30}px)"><g class="sway">${circ(0,-4,9,'#f3c3a2')}${path('M-10-5q0-12 12-10 10 3 8 15l-5-9q-8 4-15 4z','#4a2b5e')}${path('M-8 6h16l4 17h-24z',V_)}${line('M-4 23v6M5 23l4 5',D_,4)}</g></g>`,'',`${n} خطوة من ${G}`);
return tile('مسار المشي',`${art}<div class="row between"><span><span class="num" style="font-size:24px">${nf(n)}</span> <span class="m">خطوة</span></span>${p>=1?'<span class="pill">🏅 وصلتِ لهدفك</span>':''}</div><input type="range" id="steps" min="0" max="${Math.max(G*1.5,n)}" step="250" value="${n}" data-d="steps" aria-label="الخطوات"><div class="chips">${btn('steps','500','+500')}${btn('steps','2000','+2,000')}${btn('custom','steps','رقم دقيق')}${btn('custom','gsteps','الهدف')}</div>`,'t-mint')}
const sleepH=d=>+d.hours||0;
function sleepCard(){const d=day(),h=sleepH(d),wk=[...Array(7)].map((_,i)=>addDays(date,i-6));
return tile('نوم الليلة',`<div class="row" style="flex-wrap:nowrap">${ring(h/8*100,92,'#FFE08A',`<bdi>${nf(h)}</bdi> س`)}<div class="grow"><div class="row" style="flex-wrap:nowrap"><label class="m grow">نمت<input type="time" id="sl" value="${esc(d.sleep)}" data-d="sleep"></label><label class="m grow">صحيت<input type="time" id="wk" value="${esc(d.wake)}" data-d="wake"></label></div></div></div>
<div class="row between">${btn('sleepH','-0.5','−','','aria-label="أنقصي نصف ساعة"')}<span>${h?'🌙 <bdi>'+nf(h)+'</bdi> ساعات':'كم ساعة نمتِ؟'}</span>${btn('sleepH','0.5','+','','aria-label="زيدي نصف ساعة"')}</div>
<div class="m">جودة النوم</div><div class="chips">${[1,2,3,4,5].map(i=>chip(+d.sq>=i,'★','set','sq|'+i)).join('')}</div>
${svg('0 0 280 82',wk.map((k,i)=>{const v=sleepH(day(k)),x=250-i*40;return rect(x,62-Math.min(v,10)*6,20,Math.max(4,Math.min(v,10)*6),9,v?'#C4B5FD':'rgba(255,255,255,.18)')+`<text x="${x+10}" y="78" text-anchor="middle" font-size="10" fill="#dccdf5">${fmt(k,{weekday:'narrow'})}</text>`}).join(''),'','ساعات النوم آخر سبعة أيام')}`,'sky')}
function moodCard(){const d=day(),m=moodKey(d.mood);return tile('مزاجي وطاقتي',`<div class="moods">${Object.keys(MOODS).map(k=>btn('mood',k,face(k)+MOODS[k][0],m==k?'sel':'',`aria-pressed="${m==k}"`)).join('')}</div><div class="m">الطاقة</div><div class="chips">${[1,2,3,4,5].map(i=>chip(+d.energy>=i,'⚡','set','energy|'+i)).join('')}</div>`,m?'':'t-butter').replace('class="tile "',m?`class="tile" style="background:linear-gradient(160deg,${MOODS[m][1]}77,var(--glass) 75%)"`:'class="tile "')}
function prioCard(){const d=day();return tile('أولوياتي الثلاث',[0,1,2].map(i=>`<div class="li">${btn('prio',i,d.pd?.[i]?'✓':i+1,'check '+(d.pd?.[i]?'on':''),`aria-label="إنجاز الأولوية ${i+1}"`)}<input id="p${i}" data-pr="${i}" value="${esc(d.p?.[i])}" placeholder="${['الأهم اليوم','وبعدها','ولو بقي وقت'][i]}" aria-label="أولوية ${i+1}"></div>`).join(''),'t-pink')}
const worship=()=>{const d=day();return `<div class="chips">${WOR.map((w,i)=>d.excused&&(i<5||i==7||i==8||i==11)?'':chip(d.w?.[i],w,'wor',i)).join('')}${chip(d.excused,'عذر شرعي','set','excused|'+(d.excused?'':1))}</div>`};
function weekStrip(){const c=cfg(),d=dt(date),s=addDays(date,-((d.getDay()-c.weekStart+7)%7));return `<div class="row between weeknav" style="margin-top:12px">${btn('move','-7','السابق')}<input type="date" id="dpick" style="width:150px" min="2027-01-01" max="2027-12-31" value="${date}" aria-label="اختيار التاريخ">${btn('move','7','التالي')}</div><div class="week">${[...Array(7)].map((_,i)=>{const k=addDays(s,i),out=k!=clamp(k);return btn('date',k,`<span>${fmt(k,{weekday:'short'})}</span><b>${dt(k).getDate()}</b><i><s style="width:${S['day_'+k]?pct(k):0}%"></s></i>`,k==date?'on':'',out?'disabled style="opacity:.35"':`aria-label="${fmt(k,{day:'numeric',month:'long'})}"`)}).join('')}</div>`}
function today(){const c=cfg(),d=day(),now=new Date(),h=now.getHours(),night=h>=17||h<5,real=iso(now),el=real<'2027-01-01'?0:real>'2027-12-31'?365:Math.round((dt(real)-dt('2027-01-01'))/864e5)+1,n=Math.round((dt(date)-dt('2027-01-01'))/864e5)+1;
const td=list('tasks').filter(t=>t.date==date),soon=list('events').filter(e=>e.date>=date).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3),gs=list('goals').filter(g=>g.state=='نشط').sort((a,b)=>gprog(b)-gprog(a)).slice(0,6),pt=points(),rw=list('rewards').filter(r=>!r.opened).sort((a,b)=>a.pts-b.pts)[0];
return `<div class="hero ${night?'night':''}"><div class="in"><h1>${h<12&&h>=5?'صباح الخير':'مساء الخير'}${c.name?' يا '+esc(c.name):''}</h1>${c.motto?`<div>${esc(c.motto)}</div>`:''}<div class="stats">${ring(pct(),88,night?'#FFE08A':'#b51f6b')}<div><b>${fmt(date,{weekday:'long',day:'numeric',month:'long'})}</b><div style="font-size:12.5px">${fmt(date,{day:'numeric',month:'long',year:'numeric'},'islamic-umalqura')}</div><div class="row" style="gap:6px;margin-top:4px">${btn('go','rewards','⭐ <bdi>'+pt+'</bdi> نقطة','pill')}<span class="pill">باقي <bdi>${365-el}</bdi> يوماً</span></div></div></div></div>${scene(night)}</div>
${weekStrip()}<div class="m">اليوم <bdi>${n}</bdi> من 365، تقدم السنة <bdi>${Math.round(el/3.65)}%</bdi></div>
<div class="bento">${tile('',`<div class="chips">${['عمل','إجازة','راحة','سفر','مرض'].map(t=>chip((d.type||(c.offdays.includes(dt(date).getDay())?'إجازة':'عمل'))==t,t,'set','type|'+t)).join('')}${chip(d.min,'الحد الأدنى','set','min|'+(d.min?'':1))}</div>`,'full')}
${prioCard()}${tile('عاداتي اليوم',habitCards(due(date))+`<div class="row">${btn('go','progress','تقويم الاستمرارية')}</div>`,'t-purple')}
${waterCard()}${walkCard()}${sleepCard()}${moodCard()}
${tile('حديقتي',btn('go','garden',garden(true),'glass','style="width:100%" aria-label="افتحي الحديقة"'),'t-mint')}
${tile('مهام اليوم',(td.map(taskRow).join('')||empty('يومك فاضي من المهام.'))+addBtn('tasks','مهمة'),'')}
${tile('أهدافي',gs.length?`<div class="scroller">${gs.map(g=>btn('goal',g.id,ring(gprog(g),66)+`<div class="m" style="width:96px;line-height:1.35">${esc(g.title)}</div>`,'','style="border-radius:22px;padding:10px;display:flex;flex-direction:column;align-items:center;gap:6px"')).join('')}</div>`:empty('أضيفي هدفك الأول.'),'t-pink')}
${tile('المكافأة القريبة',`<div class="row" style="flex-wrap:nowrap">${pic('gift')}<div class="grow" style="width:100%">${rw?`<b>${esc(rw.title)}</b>${bar(100*pt/(rw.pts||1))}<div class="m">${pt>=rw.pts?'جاهزة للفتح':'باقي '+(rw.pts-pt)+' نقطة'}</div>`:'اختاري مكافأة تستاهلينها'}</div></div><div class="row">${btn('go','rewards','مكافآتي')}</div>`,'t-butter')}
${tile('عبادتي',worship(),'t-mint')}
${soon.length?tile('مواعيد قادمة',soon.map(e=>`<div class="li">${pic('cal')&&''}<div>${esc(e.title)}<div class="m">${fmt(e.date,{day:'numeric',month:'long'})}</div></div>${dots('events',e.id)}</div>`).join(''),'t-sky'):''}
${tile('',`<div style="text-align:center">${pic('moon','')
.replace('<svg','<svg width="56" height="56"')}<h2>ختام يومي</h2><p class="m">ست خطوات قصيرة، وتقدرين تتخطين أي واحدة.</p>${btn('ritual','0',d.card?'اعرضي بطاقة اليوم':d.rit?'أكملي من حيث وقفتِ':'ابدئي ختام اليوم','go')}</div>`,'full t-purple')}</div>`}
const head=(t,icon_,sub='')=>`<div class="row" style="flex-wrap:nowrap">${pic(icon_).replace('<svg','<svg width="52" height="52"')}<div><h1>${t}</h1>${sub?`<div class="m">${sub}</div>`:''}</div></div>`;
const JT=[['goals','أهدافي'],['garden','حديقة السنة'],['progress','تقدمي'],['achievements','إنجازاتي'],['rewards','مكافآتي']];
const jtabs=()=>`<div class="scroller" style="margin-top:8px">${JT.map(([k,l])=>chip(page==k,l,'go',k)).join('')}</div>`;
function goals(){const all=list('goals').filter(g=>g.state!='مؤرشف'),done=all.filter(g=>g.state=='مكتمل').length,active=all.filter(g=>g.state=='نشط'),avg=all.length?all.reduce((n,g)=>n+gprog(g),0)/all.length:0,f=arg;
const shown=(f=='archive'?list('goals').filter(g=>g.state=='مؤرشف'):all.filter(g=>!f||g.cat==f));
return head('لوحة أحلامي','map')+jtabs()+tile('',`<div class="row" style="flex-wrap:nowrap">${ring(avg,96)}<div class="row grow"><span class="pill"><bdi>${all.length}</bdi> هدف</span><span class="pill">✓ <bdi>${done}</bdi> مكتمل</span><span class="pill"><bdi>${active.length}</bdi> قيد التنفيذ</span></div></div>`,'t-pink')+
`<div class="chips" style="margin-top:12px">${[['','الكل'],...['مهني','تعليمي','مالي','ديني','صحي وشخصي'].map(x=>[x,x]),['archive','الأرشيف']].map(([v,l])=>chip(f==v,l,'filter',v)).join('')}${addBtn('goals','هدف')}</div>
<div class="vision">${shown.map(g=>{const[a,c]=goalArt(g),p=gprog(g);return `<button type="button" class="goal ${c} tile" data-a="goal" data-p="${esc(g.id)}">${svg('0 0 140 78',circ(70,39,38,'rgba(255,255,255,.55)')+`<g transform="translate(42 10) scale(1.2)">${ART[a]}</g>`+line('M8 68q26-16 40 0',V_,2)+flower(118,20,H_,5)+flower(18,24,Y_,4),'art')}<span class="m">${esc(g.cat)}${g.state!='نشط'?' ، '+g.state:''}</span><b>${esc(g.title)}</b><span class="row" style="flex-wrap:nowrap;margin-top:auto">${ring(p,50)}<span class="m">${g.state=='مكتمل'?'تحقق 🎉':esc(nextStep(g))}</span></span></button>`}).join('')||empty('لا أهداف هنا بعد.')}</div>`}
function goalPage(){const g=list('goals').find(x=>x.id==arg);if(!g)return goals();const t=gtype(g),p=gprog(g),[a,c]=goalArt(g),st=stagesOf(g);
let body='';
if(t=='مراحل'||t=='نسبة يدوية')body=(st.map((s,i)=>{const lit=s.steps.length&&s.steps.every(x=>x.d);return `<div class="station"><div class="node ${lit?'lit':''}">${lit?'★':i+1}</div><div class="grow" style="flex:1;min-width:0"><b>${esc(s.n)}</b>${s.steps.map((x,j)=>`<div class="li">${btn('step',i+'|'+j,x.d?'✓':'','check '+(x.d?'on pop':''),`aria-label="${esc(x.t)}"`)}<div>${esc(x.t)}</div>${btn('delstep',i+'|'+j,'×','dots','aria-label="حذف الخطوة"')}</div>`).join('')}${btn('custom','step|'+i,'+ خطوة')}</div></div>`}).join('')||empty('قسّمي الهدف إلى مراحل صغيرة.'))+`<div class="row">${btn('custom','stage','+ مرحلة','go')}${t=='نسبة يدوية'?btn('custom','gpct','تحديث النسبة'):''}</div>`;
else if(t=='تراكمي')body=`<div class="num" style="font-size:28px"><bdi>${nf((g.adds||[]).reduce((n,x)=>n+ +x.v,0))} / ${nf(g.target)}</bdi></div>${(g.adds||[]).slice().reverse().map(x=>`<div class="li"><div><bdi>+${nf(x.v)}</bdi> <span class="m">${esc(x.d)}</span></div></div>`).join('')}${btn('custom','gadd','+ دفعة','go')}`;
else if(t=='رقمي')body=`<div class="num" style="font-size:28px"><bdi>${nf(g.cur)} / ${nf(g.target)}</bdi></div>${btn('custom','gcur','تحديث الرقم الحالي','go')}`;
else if(t=='تقييم شخصي')body=`<p>كيف تقيّمين تقدمك من 10؟</p><div class="chips">${[1,2,3,4,5,6,7,8,9,10].map(i=>chip(+g.cur==i,i,'rate',i)).join('')}</div>`;
else body=`<p>العادة المرتبطة: <b>${esc(g.habit||'لم تُحدد')}</b>. المستهدف <bdi>${nf(g.target)}</bdi> يوماً.</p>${btn('edit','goals|'+g.id,'تعديل الربط')}`;
if((t=='تراكمي'||t=='رقمي')&&!+g.target)body+=`<p class="m">حددي المستهدف من قائمة الخيارات.</p>`;
return `<div class="row between">${btn('go','goals','رجوع للأهداف')}${dots('goals',g.id)}</div>`+tile('',`<div class="row" style="flex-wrap:nowrap">${pic(a).replace('<svg','<svg width="72" height="72"')}<div class="grow"><h2>${esc(g.title)}</h2><div class="m">${esc(g.cat)}، ${esc(g.state)}</div></div>${ring(p,70)}</div>${g.why?`<p>${esc(g.why)}</p>`:''}<div class="m">من ${esc(g.start||'—')} إلى ${esc(g.due||'—')} ، القياس: ${t}</div>`,c)+tile('رحلة التحقيق',body)+(g.log?tile('سجل الإنجاز',`<p style="white-space:pre-wrap">${esc(g.log)}</p>`):'')+`<div class="row" style="margin-top:12px">${g.state!='مكتمل'?btn('complete',g.id,'حققتُ هذا الهدف 🎉','go'):btn('reopen',g.id,'إعادة فتح')}</div>`}
function gardenPage(){const g=gardenData();return head('حديقة السنة','flower','تكبر من إنجازاتك المسجلة ولا تذبل')+jtabs()+tile('',garden(false),'full t-mint')+`<div class="bento">${g.map(a=>tile(a.l,`<div class="row" style="flex-wrap:nowrap">${svg('0 0 40 40',flower(20,20,a.c,9)).replace('<svg','<svg width="40" height="40"')}<span class="num" style="font-size:24px">${a.count}</span></div><div class="m">${a.n?a.n+' نقطة نمو':'أول إنجاز يزرعها'}</div>`,'half')).join('')}${tile('عناصر تُفتح بالمستوى',[[2,'سياج أبيض'],[3,'مقعد خشبي'],[5,'بحيرة صغيرة']].map(([l,n])=>`<div class="li"><div>${level()>=l?'🔓':'🔒'} ${n}<div class="m">المستوى ${l}</div></div></div>`).join(''),'full')}</div>`}
function heat(hid){const hs=list('habits'),cells=[];const off=dt('2027-01-01').getDay();for(let i=0;i<off;i++)cells.push('<span></span>');
for(let k='2027-01-01';k<='2027-12-31';k=addDays(k,1)){const has=S['day_'+k],v=has?(hid?+!!day(k).done[hid]:pct(k)/100):0;cells.push(btn('heat',k,'','',`aria-label="${k}" ${v?`style="background:color-mix(in srgb,var(--a) ${Math.round(35+v*65)}%,transparent)"`:''} ${k==heatDay?'style="outline:2px solid var(--ink)"':''}`))}
return `<div class="heat" dir="rtl">${cells.join('')}</div>`}
function progress(){const hs=list('habits'),sel=hs.find(h=>h.id==arg);const hd=heatDay&&day(heatDay);
return head('تقدمي','chart','كل مربع يوم من 2027')+jtabs()+tile('خريطة الاستمرارية',`<div class="chips">${chip(!sel,'كل العادات','filter','')}${hs.map(h=>chip(arg==h.id,esc(h.title),'filter',h.id)).join('')}</div>${heat(sel?.id)}${hd?`<div class="mini"><b>${fmt(heatDay,{weekday:'long',day:'numeric',month:'long'})}</b><div>الإنجاز <bdi>${pct(heatDay)}%</bdi></div><div class="m">${esc(due(heatDay,hd).filter(h=>hd.done[h.id]).map(h=>h.title).join('، ')||'لا عادات مسجلة')}</div>${btn('open',heatDay,'افتحي هذا اليوم')}</div>`:empty('اضغطي على أي يوم لتفاصيله.')}`,'full t-purple')+recTile('habits','full')}
function achievements(){const s=stats('2027-01-01','2027-12-31'),cards=Object.keys(S).filter(k=>k.startsWith('day_')&&day(k.slice(4)).card).sort().reverse();
return head('إنجازاتي','star')+jtabs()+`<div class="bento">${tile('أهداف تحققت',goalsDone().map(g=>`<div class="li">${pic(goalArt(g)[0]).replace('<svg','<svg width="34" height="34"')}<div>${esc(g.title)}<div class="m">${esc(g.doneAt||'')}</div></div></div>`).join('')||empty('أول هدف تكملينه يظهر هنا.'),'t-butter')}${tile('إنجازات مهنية',s.career.slice(-6).reverse().map(x=>`<div class="li"><div>${esc(x.title)}<div class="m">${esc(x.date)} ${esc(x.cat||'')}</div></div>${dots('career',x.id)}</div>`).join('')||empty('سجّلي إنجازك الأول.')+'',' t-sky')}
${tile('ألبوم الأيام',cards.length?`<div class="cards">${cards.map(k=>{const c=day(k.slice(4)).card;return btn('card',k.slice(4),(moodKey(c.mood)?face(moodKey(c.mood)).replace('<svg','<svg width="40" height="40"'):'')+`<div><b>${fmt(k.slice(4),{day:'numeric',month:'short'})}</b></div><div class="m"><bdi>${c.pct}%</bdi></div>`,'mini')}).join('')}</div>`:empty('بطاقات ختام اليوم تنحفظ هنا.'),'full')}</div>`}
function rewards(){const p=points(),l=level(),rs=list('rewards');return head('مكافآتي','gift','النقاط لا تُخصم ولا تنتهي، ولا تُحسب للعبادات')+jtabs()+tile('',`<div class="row" style="flex-wrap:nowrap">${ring((p%300)/3,100,'var(--a)',`<bdi>${l}</bdi>`)}<div class="grow"><h2>المستوى <bdi>${l}</bdi></h2><div><bdi>${p}</bdi> نقطة، باقي <bdi>${300-p%300}</bdi> للمستوى التالي</div><div class="m">مهمة 5، عادة 2، يوم تمرين 10، ساعة تعلم 5، مشروع أو هدف 50</div></div></div>`,'t-butter')+
`<div class="bento">${rs.map(r=>{const ok=p>=+r.pts;return tile('',`<div style="text-align:center">${pic('gift').replace('<svg','<svg width="62" height="62"')}<div><b>${esc(r.title)}</b></div>${bar(100*p/(r.pts||1))}<div class="m">عند <bdi>${nf(r.pts)}</bdi> نقطة</div>${r.opened?'<span class="pill">فُتحت 💝</span>':ok?btn('openGift',r.id,'افتحي الصندوق','go pop'):''}</div>${dots('rewards',r.id)}`,'half '+(ok&&!r.opened?'t-butter':'t-pink'))}).join('')}${tile('',addBtn('rewards','مكافأة شخصية')+`<div class="chips">${['تجربة مقهى جديد','جلسة عناية','شراء كتاب','يوم ترفيهي'].map(x=>btn('preset',x,x)).join('')}</div>`,'full')}
${tile('شاراتي',`<div class="cards">${badges().map(([o,n,h])=>`<div class="mini" style="text-align:center;${o?'':'opacity:.6'}">${svg('0 0 60 66',path('M16 38l-6 26 12-7 8 9 6-24z',H_)+path('M44 38l6 26-12-7-8 9-6-24z',V_)+circ(30,27,25,o?Y_:'#cbbfd8')+circ(30,27,18,o?P_:'#e9e2f0')+path('M30 14l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z','#fff')).replace('<svg','<svg width="56" height="62"')}<div><b>${n}</b></div><div class="m">${o?'حصلتِ عليها':h}</div></div>`).join('')}</div>`,'full')}
${tile('ملصقات اليوميات',`<div class="m">تنفتح بالمستوى وتستخدمينها في دفترك.</div><div style="font-size:28px">${STICKERS.map(([s,lv])=>`<span style="${l>=lv?'':'filter:grayscale(1);opacity:.35'}" title="المستوى ${lv}">${s}</span>`).join(' ')}</div>`,'full')}</div>`}
const STICKERS=[['🌸',1],['✨',1],['☕',1],['🎀',2],['🦋',2],['🍓',3],['🌙',4],['👑',6]];
const PROMPTS=['كيف كان يومي؟','ما شعوري؟','أجمل شيء','ما أزعجني','إنجاز أفتخر به','ما تعلمته','ما أحتاجه الآن','خطة الغد','مساحة حرة'];
const KW=[[/(10|عشرة?) ?[آا]لاف خطو|مشيت/,/مشي/],[/ماء|مويه|[أا]كواب/,/ماء/],[/كوري/,/كوري/],[/[إا]نجليزي/,/[إا]نجليز/]];
function suggest(){const d=day(),t=Object.values(d.j||{}).join(' '),out=list('habits').filter(h=>!d.done[h.id]&&KW.some(([r,n])=>r.test(t)&&n.test(h.title))).map(h=>btn('habit',h.id,'تسجيل «'+esc(h.title)+'»؟','go'));if(/قرأت.*(القرآن|وردي)/.test(t)&&!d.w?.[8])out.push(btn('wor',8,'تسجيل ورد القرآن؟','go'));if(/النادي|تمرنت/.test(t)&&!list('workouts').some(w=>w.date==date))out.push(btn('edit','workouts|','إضافة تمرين؟','go'));return out.join('')}
function monthCal(m,paint){const first=dt(`2027-${String(m+1).padStart(2,'0')}-01`),ws=cfg().weekStart,off=(first.getDay()-ws+7)%7,n=new Date(2027,m+1,0).getDate(),names=['ح','ن','ث','ر','خ','ج','س'];
return `<div class="row between">${btn('month','-1','السابق')}<b>${first.toLocaleDateString('ar-SA-u-ca-gregory',{month:'long'})}</b>${btn('month','1','التالي')}</div><div class="cal">${[...Array(7)].map((_,i)=>`<span>${names[(i+ws)%7]}</span>`).join('')}${'<span></span>'.repeat(off)}${[...Array(n)].map((_,i)=>{const k=`2027-${String(m+1).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`;return paint(k,i+1)}).join('')}</div>`}
const curMonth=()=>monthOff??dt(date).getMonth();
function journal(){const d=day(),j=d.j||{},m=moodKey(d.mood);
return head('دفتري','pen',fmt(date,{weekday:'long',day:'numeric',month:'long'}))+`<div class="row between">${btn('move','-1','اليوم السابق')}${btn('move','1','اليوم التالي')}</div>
<div class="scroller">${PROMPTS.map((p,i)=>chip(prompt_==i,(j[i]?'● ':'')+p,'prompt',i)).join('')}</div>
<div class="page flip" ${m?`style="border-right-color:${MOODS[m][1]}"`:''}><div class="row between"><h2>${PROMPTS[prompt_]}</h2><span style="font-size:28px">${esc((d.st||[]).join(''))}</span></div><textarea id="j" data-j="${prompt_}" placeholder="اكتبي هنا…" aria-label="${PROMPTS[prompt_]}">${esc(j[prompt_])}</textarea></div>
<div class="chips" style="margin-top:10px">${STICKERS.filter(s=>level()>=s[1]).map(([s])=>chip(d.st?.includes(s),s,'sticker',s)).join('')}</div>
<div class="row" id="sug" style="margin-top:8px">${suggest()}</div><div class="bento">${moodCard()}${tile('تقويم المزاج',monthCal(curMonth(),(k,n)=>{const mm=S['day_'+k]&&moodKey(day(k).mood);return btn('date',k,n,k==date?'on':'',mm&&k!=date?`style="background:${MOODS[mm][1]};color:#29163D"`:'')})+`<details data-k="yr"><summary>السنة كاملة</summary>${[...Array(12)].map((_,mo)=>`<div class="row" style="flex-wrap:nowrap;gap:6px"><span class="m" style="width:18px">${mo+1}</span><div style="display:grid;grid-template-columns:repeat(31,1fr);gap:1px;flex:1">${[...Array(31)].map((_,i)=>{const k=`2027-${String(mo+1).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`,mm=S['day_'+k]&&moodKey(day(k).mood);return `<i style="height:10px;border-radius:2px;background:${mm?MOODS[mm][1]:'var(--soft)'}"></i>`}).join('')}</div></div>`).join('')}</details>`)}</div>`}
const SECTIONS={din:['ديني','mosque','علاقتي بالله'],health:['صحتي','heart'],glow:['العناية','lotion','ركني الخاص'],work:['شغلي','work'],learn:['التعلم','books'],money:['فلوسي','piggy'],side:['مشاريعي','map'],life:['حياتي','film','للمتعة، بدون التزام'],events:['المواعيد','cal'],review:['المراجعة','chart'],wrapped:['حصادي','star']};
const order=()=>{const c=cfg(),all=Object.keys(SECTIONS);return [...c.order.filter(k=>all.includes(k)),...all.filter(k=>!c.order.includes(k))]};
const visible=()=>order().filter(k=>!cfg().off.includes(k));
function more(){return head('المزيد','flower')+`<div class="more" style="margin-top:12px">${[...visible().map(k=>[k,SECTIONS[k][0],SECTIONS[k][1]]),['progress','العادات','check'],['settings','الإعدادات','gear']].map(([k,n,i],x)=>btn('go',k,pic(i)+n,['t-pink','t-purple','t-sky','t-mint','t-butter'][x%5])).join('')}</div>`}
function din(){const c=cfg();return tile('عبادة '+fmt(date,{day:'numeric',month:'long'}),worship(),'full t-mint')+tile('ختم القرآن',`<div class="row" style="flex-wrap:nowrap">${ring(c.quran/6.04,100,'#2fae85')}<div><div class="num" style="font-size:24px"><bdi>${c.quran} / 604</bdi></div><div class="m">صفحة</div></div></div><div class="chips">${btn('quran','1','+1')}${btn('quran','5','+5')}${btn('quran','20','+ جزء')}${btn('custom','quran','تعديل')}</div>`,'t-butter')+tile('أدعيتي',list('duas').map(x=>`<div class="li"><div style="white-space:pre-wrap">${esc(x.title)}</div>${dots('duas',x.id)}</div>`).join('')+addBtn('duas','دعاء'),'t-purple')}
const byDate=a=>a.filter(x=>x.date&&x.v!=='').sort((a,b)=>a.date.localeCompare(b.date));
function health(){const c=cfg(),w=byDate(list('weight')),labs=list('labs'),wo=list('workouts'),ws=addDays(date,-((dt(date).getDay()-c.weekStart+7)%7)),wk=new Set(wo.filter(x=>x.date>=ws&&x.date<=addDays(ws,6)&&['مقاومة','كارديو'].includes(x.title)).map(x=>x.date)).size,cy=list('cycle'),m=curMonth(),meals=list('meals').filter(x=>x.date==date);
return waterCard()+walkCard()+sleepCard()+tile('الوزن',`<div class="row between"><span class="num" style="font-size:28px">${w.length?nf(w.at(-1).v)+' كجم':'—'}</span>${btn('edit','weight|','+ تسجيل','go')}</div>${chart(w)}<div class="m">${c.goal1||c.goal2?`المرحلي <bdi>${c.goal1||'—'}</bdi>، النهائي <bdi>${c.goal2||'—'}</bdi> كجم. `:''}تقدرين تحددين هدف الوزن من الإعدادات.</div>${records('weight')}`,'t-pink')+
tile('تمارين الأسبوع',`<div class="row" style="flex-wrap:nowrap">${ring(wk*25,80,'#2fae85',`<bdi>${wk}/4</bdi>`)}<div class="chips">${['مقاومة','كارديو','تعافي','راحة'].map(t=>btn('workout',t,'+ '+t)).join('')}</div></div>${monthCal(m,(k,n)=>{const x=wo.find(x=>x.date==k);return btn('date',k,x?{مقاومة:'💪',كارديو:'🏃‍♀️',تعافي:'🧘‍♀️',راحة:'😴'}[x.title]:n,k==date?'on':'')})}${records('workouts')}`,'t-mint')+
tile('الدورة والأعراض والأدوية',monthCal(m,(k,n)=>{const x=cy.filter(x=>x.date==k);return btn('date',k,n,'',x.some(y=>y.title=='دورة')?'style="background:#F15BB5;color:#29163D"':x.length?'style="background:#C4B5FD;color:#29163D"':k==date?'style="outline:2px solid var(--a)"':'')})+`<div class="chips">${['دورة','عرض','دواء','مكمل'].map(t=>btn('edit','cycle|title='+t,'+ '+t)).join('')}</div><div class="m">التسجيل يكون لليوم المختار.</div>${records('cycle')}`,'t-purple')+
tile('التحاليل والضغط',`<div class="cards">${[...new Set(labs.map(x=>x.title))].map(n=>{const a=byDate(labs.filter(x=>x.title==n)),last=a.at(-1),prev=a.at(-2);return `<div class="mini"><b>${esc(n)}</b><div class="num" style="font-size:22px"><bdi>${esc(last?.v)}</bdi></div><div class="m">${prev?'السابق <bdi>'+esc(prev.v)+'</bdi>':'أول نتيجة'}</div></div>`}).join('')}</div><div class="chips">${['مخزون الحديد','الكوليسترول','السكر التراكمي','مقاومة الإنسولين','وظائف الكبد','فيتامين د','ضغط الدم'].map(n=>btn('edit','labs|title='+n,'+ '+n)).join('')}</div>${[...new Set(labs.map(x=>x.title))].map(n=>`<details data-k="l${esc(n)}"><summary>رسم ${esc(n)}</summary>${chart(byDate(labs.filter(x=>x.title==n)))}</details>`).join('')}${records('labs')}`,'t-sky')+
tile('وجبات اليوم',meals.map(x=>`<div class="li"><div>${esc(x.title)}<div class="m">${x.protein?'بروتين '+esc(x.protein)+' غ ':''}${x.cal?esc(x.cal)+' سعرة ':''}${x.veg=='نعم'?'🥗':''}</div></div>${dots('meals',x.id)}</div>`).join('')+`<div class="row">${btn('edit','meals|','+ وجبة','go')}</div>`+records('meals'),'t-butter')+recTile('events','full')}
function routine(){const hs=due(date).filter(h=>h.cat=='عناية'),wk=h=>String(h.days||'0123456').length<=2;return[['الصباح',hs.filter(h=>!wk(h)&&!/مساء/.test(h.title))],['المساء',hs.filter(h=>!wk(h)&&/مساء/.test(h.title))],['الأسبوعي',list('habits').filter(h=>h.cat=='عناية'&&wk(h))]]}
function glow(){const d=day(),hs=list('habits').filter(h=>h.cat=='عناية');
const shape={sun:rect(14,24,22,56,9,Y_)+rect(18,12,14,14,3,'#ff9f43')+circ(25,52,7,'#fff'),moon:rect(9,38,32,42,12,V_)+rect(12,28,26,12,4,H_)+circ(25,58,7,Y_),tooth:line('M25 80V30',S_,8)+rect(15,10,20,20,5,'#fff',`stroke="${S_}" stroke-width="3"`),lotion:rect(12,30,26,50,10,H_)+line('M25 30V14h11',D_,5)+rect(17,44,16,20,4,'#fff'),hair:rect(13,18,24,62,8,V_)+rect(17,8,16,11,3,Y_),flower:rect(8,48,34,32,10,M_)+rect(8,38,34,12,4,'#fff')+flower(25,62,H_,6),heart:rect(19,44,12,36,3,'#fff')+path('M25 18q12 14 0 24-12-10 0-24z','#ffb13b')};
const items=hs.length?hs:[];
return tile('رفّي',items.length?`<div class="scroller"><div class="shelf" style="min-width:100%">${items.slice(0,9).map(h=>{const k=habitArt(h);return btn('habit',h.id,svg('0 0 50 86',shape[k]||shape.lotion)+(d.done[h.id]?'<div>✓</div>':'<div class="m">·</div>'),d.done[h.id]?'lit':'',`style="min-width:42px" aria-label="${esc(h.title)}" title="${esc(h.title)}"`)}).join('')}</div></div><div class="m">اضغطي على المنتج لإنهاء خطوته.</div>`:empty('أضيفي عادة بتصنيف «عناية».'),'full t-pink')+
routine().map(([n,a],i)=>tile(n,(a.length?bar(100*a.filter(h=>d.done[h.id]).length/a.length)+a.map(h=>`<div class="li">${btn('habit',h.id,d.done[h.id]?'✓':'','check '+(d.done[h.id]?'on':''),`aria-label="${esc(h.title)}"`)}<div>${esc(h.title)}</div>${dots('habits',h.id)}</div>`).join(''):empty('لا خطوات لهذا اليوم.')),['t-butter','t-purple','t-mint'][i])).join('')+
list('challenges').map(c=>{const n=+c.days||30,marks=c.marks||[],base=+c.done||0,cnt=Math.min(n,base+marks.length);return tile(esc(c.title),`<div class="row between"><span><bdi>${cnt} / ${n}</bdi> يوم</span>${dots('challenges',c.id)}</div><div style="display:grid;grid-template-columns:repeat(10,1fr);gap:4px;margin:8px 0">${[...Array(n)].map((_,i)=>`<i style="aspect-ratio:1;border-radius:50%;background:${i<cnt?'var(--a)':'var(--soft)'}"></i>`).join('')}</div>${chip(marks.includes(date),marks.includes(date)?'✓ تم هذا اليوم':'علّمي هذا اليوم','mark',c.id)}`,'t-sky')}).join('')+
tile('',addBtn('challenges','تحدي 30 أو 60 أو 90 يوماً')+records('care'),'full')}
const shelfBooks=n=>svg('0 0 320 74',[...Array(Math.min(20,n))].map((_,i)=>rect(300-i*15,10+i*7%22,12,54-i*7%22,3,[P_,V_,S_,M_,Y_][i%5])).join('')+rect(0,64,320,8,3,'#a86b4c'),'',`${n} كتب في المكتبة`);
function learn(){const st=list('study'),hrs=a=>a.reduce((n,x)=>n+(+x.h||0),0),total=hrs(st),ws=addDays(date,-((dt(date).getDay()-cfg().weekStart+7)%7)),certs=list('courses').filter(c=>c.state=='شهادة محققة').length;
return tile('مكتبتي تكبر',`${shelfBooks(Math.floor(total/5)+certs)}<div class="row between"><span>كتاب لكل 5 ساعات وكل شهادة</span></div><div class="row"><span class="pill">الأسبوع <bdi>${nf(hrs(st.filter(x=>x.date>=ws&&x.date<=addDays(ws,6))))}</bdi> س</span><span class="pill">الشهر <bdi>${nf(hrs(st.filter(x=>x.date?.startsWith(date.slice(0,7)))))}</bdi> س</span><span class="pill">السنة <bdi>${nf(total)}</bdi> س</span></div><div class="row">${addBtn('study','ساعة تعلم')}</div>`,'full t-purple')+
list('skills').map((k,i)=>{const a=st.filter(x=>String(x.title).startsWith(k.match||k.title)),h=hrs(a),T=+k.hours||100;return tile(esc(k.title),`<div class="row" style="flex-wrap:nowrap">${ring(100*h/T,70)}<div class="grow"><div>${esc(k.level||'حددي مستواك')}</div><div class="m">الهدف: ${esc(k.target||'—')}</div><div class="m"><bdi>${nf(h)} / ${T}</bdi> ساعة</div></div>${dots('skills',k.id)}</div><div class="row">${[.25,.5,.75,1].map(x=>`<span class="pill" style="${h>=T*x?'':'opacity:.4'}">★ ${x*100}%</span>`).join('')}</div>${a.slice(-3).reverse().map(x=>`<div class="m">${esc(x.date)}: ${esc(x.notes||x.title)}</div>`).join('')}`,['t-pink','t-sky','t-mint'][i%3])}).join('')+
tile('استمرارية التعلم',monthCal(curMonth(),(k,n)=>{const h=hrs(st.filter(x=>x.date==k));return btn('date',k,n,k==date?'on':'',h&&k!=date?'style="background:#8B5CF6;color:#fff"':'')}),'t-butter')+tile('',addBtn('skills','مهارة')+records('study')+records('courses')+records('library'),'full')}
function donut(parts){const tot=parts.reduce((n,p)=>n+p[1],0);if(!tot)return empty('سجّلي مصروفاً ليظهر الرسم.');const C_=[P_,V_,S_,M_,'#ffb13b',H_,'#C4B5FD','#2fae85','#9db4ff'];let o=0;return `<div class="row">${svg('0 0 100 100',parts.map((p,i)=>{const f=p[1]/tot*100,s=`<circle cx="50" cy="50" r="38" fill="none" stroke="${C_[i%9]}" stroke-width="18" pathLength="100" stroke-dasharray="${f} ${100-f}" stroke-dashoffset="${-o}"/>`;o+=f;return s}).join('')).replace('<svg','<svg width="120" height="120"')}<div class="grow">${parts.map((p,i)=>`<div class="m"><b style="color:${C_[i%9]}">●</b> ${esc(p[0])} ${money(p[1])}</div>`).join('')}</div></div>`}
function moneyPage(){const m=date.slice(0,7),all=list('tx'),t=all.filter(x=>x.date?.startsWith(m)),s=(a,f=()=>1)=>a.filter(f).reduce((n,x)=>n+(+x.amt||0),0),i=s(t,x=>x.type=='دخل'),o=s(t,x=>x.type=='مصروف'),v=s(t,x=>x.type=='ادخار'),g=cfg().income,bud=list('budgets');
const cats=[...new Set(t.filter(x=>x.type=='مصروف').map(x=>x.cat))].map(c=>[c,s(t,x=>x.type=='مصروف'&&x.cat==c)]).sort((a,b)=>b[1]-a[1]);
return `<div class="tile full" style="background:none;border:0;box-shadow:none;padding:0;backdrop-filter:none"><div class="row between">${btn('expense','','+ مصروف سريع','go')}${chip(cfg().hide,'إخفاء المبالغ','hide','')}</div></div>`+[['الدخل',i,'t-mint'],['المصروف',o,'t-pink'],['الادخار',v,'t-butter'],['المتبقي',i-o-v,'t-sky']].map(([n,a,c])=>tile(n,`<div class="num" style="font-size:20px">${money(a)}</div>`,'half '+c)).join('')+
tile('هدف الدخل الشهري',`${bar(100*i/g)}<div class="row between m"><span>${money(g)}</span><span>الادخار <bdi>${i?Math.round(100*v/i):0}%</bdi></span></div>`,'full')+
list('piggy').map(p=>{const sv=s(all,x=>x.type=='ادخار'&&x.pig==p.id),T=+p.target||0,f=T?Math.min(1,sv/T):0;return tile(esc(p.title),`<div style="text-align:center">${svg('0 0 140 110',`<defs><clipPath id="pg${p.id}"><ellipse cx="68" cy="58" rx="52" ry="40"/></clipPath></defs>${rect(34,88,14,18,5,H_)}${rect(90,88,14,18,5,H_)}<ellipse cx="68" cy="58" rx="52" ry="40" fill="rgba(255,255,255,.55)"/><g clip-path="url(#pg${p.id})">${rect(10,98-80*f,130,90,0,'#ffc53d')}${[...Array(Math.round(f*9))].map((_,j)=>circ(35+j*29%70,90-j*7,9,Y_,'stroke="#e89b12" stroke-width="2"')).join('')}</g><ellipse cx="68" cy="58" rx="52" ry="40" fill="none" stroke="${H_}" stroke-width="5"/>${circ(122,62,13,H_)}${circ(119,62,2,D_)}${circ(126,62,2,D_)}${path('M92 22l14-14 6 24z',H_)}${circ(98,44,3.5,D_)}${rect(52,14,28,6,3,D_)}`)}<div class="num">${money(sv)}</div><div class="m">${T?'باقي '+money(Math.max(0,T-sv))+' (<bdi>'+Math.round(f*100)+'%</bdi>)':'حددي المبلغ المستهدف'}</div></div><div class="row between">${btn('save',p.id,'+ ادخار','go')}${dots('piggy',p.id)}</div>`,'half t-butter')}).join('')+
tile('وين راحت فلوسي',donut(cats),'t-purple')+tile('الميزانية',[...new Set([...bud.map(b=>b.title),...cats.map(c=>c[0])])].map(c=>{const sp=s(t,x=>x.type=='مصروف'&&x.cat==c),b=+bud.find(x=>x.title==c)?.amt||0;return `<div class="row between m"><span>${esc(c)}</span><span>${money(sp)}${b?' من '+money(b):''}</span></div>${bar(100*sp/(b||o||1))}`}).join('')||empty('حددي ميزانية لكل تصنيف.'),'t-sky')+tile('',addBtn('piggy','حصالة')+records('tx')+records('budgets')+records('subs'),'full')}
const projects=k=>list(k).filter(p=>p.state!='مؤرشف').map((p,i)=>{const ts=list('tasks').filter(t=>t.project==p.name),stg=String(p.stages||'').split('\n').filter(Boolean),pc=p.state=='مكتمل'?100:+p.pct||(stg.length?Math.round(100*(p.sd||[]).length/stg.length):ts.length?Math.round(100*ts.filter(t=>t.state=='مكتملة').length/ts.length):0);return `<button type="button" class="mini ${['t-pink','t-purple','t-sky','t-mint','t-butter'][i%5]}" style="text-align:start;border-radius:22px" data-a="project" data-p="${k}|${esc(p.id)}">${ring(pc,56)}<div><b>${esc(p.name)}</b></div><div class="m">${esc(p.state)}، <bdi>${ts.filter(t=>t.state!='مكتملة').length}</bdi> مهام مفتوحة</div></button>`}).join('');
function kanban(){const ts=list('tasks'),cols=['مفتوحة','بانتظار رد','متعثرة','مكتملة'];return `<div class="kanban">${cols.map(c=>{const a=ts.filter(t=>(t.state||'مفتوحة')==c);return `<div><b>${c}</b> <span class="m">${a.length}</span>${a.slice(c=='مكتملة'?-5:0).map(t=>`<div class="k"><div class="row" style="flex-wrap:nowrap"><div class="grow">${esc(t.title)}</div>${dots('tasks',t.id)}</div><div class="m" style="${t.date&&t.date<iso(new Date())&&c!='مكتملة'?'font-weight:700':''}">${esc([t.pr,t.project,t.date].filter(Boolean).join('، '))}${t.date&&t.date<iso(new Date())&&c!='مكتملة'?' ، متأخرة':''}</div>${btn('next',t.id,c=='مكتملة'?'إعادة فتح':'تم ✓')}</div>`).join('')}</div>`}).join('')}</div>`}
function work(){const s=stats(addDays(date,-6),date);return tile('آخر 7 أيام',`<div class="row"><span class="pill">✓ <bdi>${s.tasks}</bdi> مهمة</span><span class="pill">🏆 <bdi>${s.career.length}</bdi> إنجاز</span></div>`,'full t-butter')+tile('مشاريعي في العمل',`<div class="cards">${projects('work')}</div><div class="row">${addBtn('work','مشروع')}</div>${records('work')}`,'full')+tile('لوحة المهام',kanban()+`<div class="row">${addBtn('tasks','مهمة')}</div>${records('tasks')}`,'full t-purple')+tile('سجل النجاحات',`<div class="cards">${list('career').slice(-6).reverse().map(x=>`<div class="mini">${pic('star').replace('<svg','<svg width="32" height="32"')}<div><b>${esc(x.title)}</b></div><div class="m">${esc(x.cat)} ${esc(x.date)}</div></div>`).join('')}</div>${addBtn('career','إنجاز')}${list('career').length?btn('report','','تقرير الإنجازات'):''}${records('career')}`,'t-pink')+tile('الفرص والمقابلات',records('jobs',true),'t-sky')}
function projectPage(){const[k,id]=arg.split('|'),p=list(k).find(x=>x.id==id);if(!p)return work();const stg=String(p.stages||'').split('\n').filter(Boolean),ts=list('tasks').filter(t=>t.project==p.name);
return tile('',`<div class="row between">${btn('go',k=='work'?'work':'side','رجوع')}${dots(k,id)}</div><h2>${esc(p.name)}</h2><div class="m">${esc(p.state)} ${p.due?'، الموعد '+esc(p.due):''}${p.cost?'، التكلفة '+money(p.cost):''}${p.rev?'، الإيراد المحتمل '+money(p.rev):''}</div><p style="white-space:pre-wrap">${esc(p.idea)}</p>${p.state!='مكتمل'?btn('finish',k+'|'+id,'اكتمل المشروع 🎉','go'):''}`,'full t-purple')+
tile('خريطة المراحل',(stg.map((s,i)=>`<div class="station">${btn('pstage',i,(p.sd||[]).includes(i)?'★':i+1,'node '+((p.sd||[]).includes(i)?'lit':''))}<div>${esc(s)}</div></div>`).join('')||empty('أضيفي المراحل من «تعديل»، مرحلة في كل سطر.'))+btn('edit',k+'|'+id,'تعديل التفاصيل'),'t-mint')+tile('المهام',ts.map(taskRow).join('')+btn('edit','tasks|project='+p.name,'+ مهمة','go'))+(p.notes?tile('ملاحظات وإنجازات',`<p style="white-space:pre-wrap">${esc(p.notes)}</p>`):'')+(p.links?tile('ملفات وروابط',String(p.links).split('\n').map(l=>/^https:\/\/\S+$/.test(l.trim())?`<div><a href="${esc(l.trim())}" target="_blank" rel="noopener" style="color:inherit;overflow-wrap:anywhere">${esc(l)}</a></div>`:`<div style="overflow-wrap:anywhere">${esc(l)}</div>`).join('')):'')}
const side=()=>tile('مشاريعي',`<div class="cards">${projects('side')}</div>${addBtn('side','مشروع')}${records('side')}`,'full')+tile('صندوق الأفكار',`<div class="m">احفظيها الآن، وابدئي وقت ما تحبين.</div>`+records('ideas',true),'full t-butter');
const stars=r=>'★'.repeat(Math.round((+r||0)/2))+'☆'.repeat(5-Math.min(5,Math.round((+r||0)/2)));
function life(){const md=list('media'),grads=['#E83E91,#8B5CF6','#8B5CF6,#2563a8','#c2416b,#e8793a','#146c63,#3b4cb8','#6d28a8,#29163D'],st=['أشاهد','أريد المشاهدة','شاهدت','لم أكمل'];
const poster=x=>btn('menu','media|'+x.id,`<span style="font-size:11px">${esc(x.kind)}</span><span>${esc(x.title)}</span>${x.rate?`<span style="color:#FFE08A">${stars(x.rate)}</span>`:''}`,'poster',`style="background:linear-gradient(160deg,${grads[x.id.charCodeAt(x.id.length-1)%5]})"`);
const best=md.filter(x=>x.state=='شاهدت'&&x.date?.startsWith(date.slice(0,7))).sort((a,b)=>b.rate-a.rate),bf=['فيلم','مسلسل'].map(k=>best.find(x=>x.kind==k)).filter(Boolean);
return tile('مكتبة أفلامي',`<div class="row"><span class="pill">شاهدت <bdi>${md.filter(x=>x.state=='شاهدت').length}</bdi></span>${addBtn('media','عمل')}</div>${st.map(s=>{const a=md.filter(x=>(x.state||'أريد المشاهدة')==s);return a.length?`<h3 style="margin-top:12px">${s}</h3><div class="shelf" style="display:block;border-width:0 0 8px"><div class="posters">${a.map(poster).join('')}</div></div>`:''}).join('')||empty('أضيفي أول فيلم.')}${records('media')}`,'full t-purple')+
tile('أفضل هذا الشهر',bf.length?`<div class="posters">${bf.map(poster).join('')}</div>`:empty('قيّمي ما شاهدتيه ليظهر هنا.'),'t-butter')+tile('رحلاتي',`<div class="cards">${list('travel').map(x=>`<div class="mini">${pic('bag').replace('<svg','<svg width="34" height="34"')}<div><b>${esc(x.title)}</b></div><div class="m">${esc(x.state)}${x.amt?'، '+money(x.amt):''}</div>${dots('travel',x.id)}</div>`).join('')}</div>${addBtn('travel','مكان')}${records('travel')}`,'t-sky')+tile('ذكريات حلوة',list('moments').slice(-8).reverse().map(x=>`<div class="li">${pic('heart').replace('<svg','<svg width="28" height="28"')}<div>${esc(x.title)}<div class="m">${esc(x.cat)} ${esc(x.date)}</div></div>${dots('moments',x.id)}</div>`).join('')+addBtn('moments','ذكرى')+records('moments'),'t-pink')}
function range(){const d=dt(ref||date),m=d.getMonth();if(per=='week'){const a=addDays(ref||date,-((d.getDay()-cfg().weekStart+7)%7));return[a,addDays(a,6)]}const s=per=='month'?m:m-m%3;return[iso(new Date(2027,s,1,12)),iso(new Date(2027,s+(per=='month'?1:3),0,12))]}
function stories(a,b){const s=stats(a,b),g=list('goals').filter(g=>g.state!='مؤرشف'),gd=gardenData().reduce((n,x)=>n+x.n,0),month=[...Array(12)].map((_,i)=>[i,stats(iso(new Date(2027,i,1,12)),iso(new Date(2027,i+1,0,12)))]).map(([i,x])=>[i,x.tasks+x.habits+x.hours]).sort((a,b)=>b[1]-a[1])[0];
const x=[['مهام أنجزتِها',s.tasks],['عادات سجلتِها',s.habits,s.top&&'الأكثر التزاماً: '+s.top],['ساعات تعلم',s.hours],['أيام رياضة',s.gym,s.steps?'ومجموع خطواتك '+nf(s.steps):''],['إنجازات مهنية',s.career.length,s.career.at(-1)?.title],['متوسط تقدم أهدافك الآن',g.length?Math.round(g.reduce((n,x)=>n+gprog(x),0)/g.length):0,goalsDone().length+' أهداف مكتملة','%'],...(cfg().hide?[]:[['ادخرتِ',s.saved,'دخل إضافي '+nf(s.extra)+' ر.س',' ر.س']]),['ذكريات وتجارب',s.moments.length,s.moments.at(-1)?.title||s.good.at(-1)],['أعمال شاهدتِها',s.watched],['نمو حديقتك حتى الآن',gd,'']];
if(a.endsWith('01-01')&&b.endsWith('12-31')){const w=byDate(list('weight'));x.push(['مشاريع مكتملة',projectsDone()]);if(month?.[1])x.push(['أكثر شهورك إنتاجية',month[0]+1,'الشهر']);if(w.length>1)x.push(['وزنك من أول تسجيل لآخره',w.at(-1).v,'بدأ من '+w[0].v,' كجم'])}
const G=['#b51f6b,#6d3fd6','#6d3fd6,#1f6fb5','#146c63,#1f6fb5','#b0442f,#b51f6b','#4b2289,#b51f6b'];
return `<div class="scroller">${x.map(([t,n,sub,u=''],i)=>`<div class="story" style="background:linear-gradient(155deg,${G[i%5]})"><h2>${t}</h2><div class="num"><bdi data-count="${+n||0}">${nf(n)}</bdi><bdi>${u}</bdi></div><div>${esc(sub||'')}</div><div style="opacity:.8;margin-top:14px">${i+1} / ${x.length}</div></div>`).join('')}</div>`}
function review(){const[a,b]=range(),k=per+a,r=get('rev',{}),days=[];for(let d=a;d<=b&&days.length<31;d=addDays(d,1))days.push(d);
return tile('',`<div class="chips">${[['week','أسبوعية'],['month','شهرية'],['q','ربع سنوية']].map(([v,l])=>chip(per==v,l,'per',v)).join('')}</div><div class="row between">${btn('period','-1','السابقة')}<b><bdi>${a.slice(5)}</bdi> إلى <bdi>${b.slice(5)}</bdi></b>${btn('period','1','التالية')}</div>`,'full')+tile('قصة الفترة',stories(a,b)+(per!='q'?svg('0 0 320 80',days.map((d,i)=>{const w=300/days.length,v=S['day_'+d]?pct(d):0;return rect(310-(i+1)*w,70-v*.65,w*.65,Math.max(3,v*.65),3,v?V_:'rgba(139,92,246,.25)')}).join(''),'','إنجاز كل يوم')+'<div class="m">إنجاز كل يوم</div>':''),'full')+tile(per=='week'?'خطتي ومراجعتي':'مراجعتي',['أهدافي وخطتي للفترة (مهام، تمارين، تعلم، راحة)','ماذا أنجزت؟','ما الذي تعثر ولماذا؟','صحتي وطاقتي ووقتي لنفسي','أفضل اللحظات والدروس','أولويات الفترة القادمة'].map((l,i)=>`<details data-k="r${i}" ${r[k]?.[i]?'open':''}><summary>${l}</summary><textarea id="rv${i}" data-rv="${k}|${i}" aria-label="${l}">${esc(r[k]?.[i])}</textarea></details>`).join(''),'full t-pink')}
const wrapped=()=>tile('My 2027 Wrapped',stories('2027-01-01','2027-12-31')+`<div class="row">${btn('img','year','حفظ كصورة','go')}</div>`,'full');
const events=()=>tile('مواعيدي',list('events').slice().sort((a,b)=>String(a.date).localeCompare(b.date)).filter(e=>e.date>=iso(new Date())).map(e=>`<div class="li">${pic('cal').replace('<svg','<svg width="34" height="34"')}<div>${esc(e.title)}<div class="m">${esc(e.date)} ${esc(e.notes||'')}</div></div>${dots('events',e.id)}</div>`).join('')||empty('لا مواعيد قادمة.'),'full t-sky')+recTile('events','full');
const SKINS=[['','Pink Dream','#E83E91,#8B5CF6'],['lavender','Lavender Glow','#8B5CF6,#C4B5FD'],['peach','Peach Sunset','#ff9a5a,#f0607a'],['matcha','Matcha Garden','#3d9a62,#c5e87a'],['ocean','Ocean Blue','#1686d9,#19b7b0'],['midnight','Midnight Galaxy','#1b0f2e,#8B5CF6']];
function settings(){const c=cfg(),num=(k,l)=>`<label class="m">${l}<input type="number" id="c-${k}" data-c="${k}" value="${esc(c[k])}"></label>`,days=['أحد','إثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'];
return tile('الثيم',`<div class="cards">${SKINS.map(([v,n,g])=>btn('skin',v,n,'mini',`style="background:linear-gradient(135deg,${g});color:#fff;font-weight:700;min-height:66px;${skin()==v?'outline:3px solid var(--ink)':''}"`)).join('')}</div><div class="row"><label class="m">لون مخصص <input type="color" id="c-accent" data-c="accent" value="${esc(c.accent||'#E83E91')}"></label>${c.accent?btn('skin',skin(),'إلغاء اللون المخصص'):''}</div>`,'full')+
tile('أقسامي',order().map(k=>`<div class="li"><div>${SECTIONS[k][0]}</div>${btn('up',k,'↑','','aria-label="للأعلى"')}${btn('down',k,'↓','','aria-label="للأسفل"')}${chip(!c.off.includes(k),c.off.includes(k)?'مخفي':'ظاهر','sec',k)}</div>`).join('')+`<div class="m">لإضافة قسم مخفي اضغطي «مخفي».</div>`)+
tile('أنا وأهدافي',`<label class="m">اسمي<input id="c-name" data-c="name" value="${esc(c.name)}"></label><label class="m">عنوان سنتي<input id="c-motto" data-c="motto" value="${esc(c.motto)}"></label>${num('steps','هدف الخطوات')}${num('water','أكواب الماء')}${num('goal1','الوزن المرحلي')}${num('goal2','الوزن النهائي')}${num('income','هدف الدخل')}`)+
tile('التقويم والخصوصية',`<div class="m">بداية الأسبوع</div><div class="chips">${[0,1,6].map(i=>chip(c.weekStart==i,days[i],'weekstart',i)).join('')}</div><div class="m">أيام الإجازة</div><div class="chips">${days.map((n,i)=>chip(c.offdays.includes(i),n,'offday',i)).join('')}</div><div class="chips" style="margin-top:10px">${chip(c.sound,'أصوات الإنجاز','sound','')}${chip(c.hide,'إخفاء المبالغ','hide','')}</div>`)+
tile('القوالب',`<div class="m">تضيف إلى ما عندك ولا تحذف شيئاً.</div><div class="chips">${Object.keys(TEMPLATES).map(t=>btn('template',t,'+ '+t)).join('')}</div><div class="row">${records('habits')}</div>`)+
tile('بياناتي',`<p>التخزين الآن: <b>${mode}</b></p><div class="chips">${btn('backup','','تصدير نسخة JSON','go')}${hasOld()?btn('oldbackup','','النسخة التلقائية القديمة'):''}</div><label class="m">استيراد نسخة<input type="file" accept=".json" data-imp="1"></label>`,'full t-mint')}
const hasOld=()=>{try{return !!localStorage.getItem(LS+'_pre_v2')}catch(e){return false}};
const TEMPLATES={'صحة':[['habits',[['شرب الماء','صحة'],['المشي','صحة'],['النوم الكافي','صحة']]]],'تعلم':[['habits',[['القراءة','تعلم'],['تعلم لغة','تعلم']]],['goals',[['إكمال دورة','تعليمي'],['قراءة 12 كتاباً','تعليمي']]]],'عناية':[['habits',[['بشرة الصباح وواقي الشمس','عناية'],['بشرة المساء','عناية']]]],'ادخار':[['goals',[['بناء صندوق طوارئ','مالي'],['ادخار للسفر','مالي']]]]};
/* ===== sheets, actions, router ===== */
const dlg=()=>$('#dlg');
function sheet(html,onclose){const d=dlg();d.onclose=()=>{d.onclose=null;onclose&&onclose()};d.innerHTML=html;if(!d.open)d.showModal()}
const closeSheet=()=>{if(dlg().open)dlg().close()};
const xbtn='<div class="row between" style="margin-bottom:8px">';
function skin(){const c=cfg();return c.skin??(c.theme=='dark'?'midnight':'')}
function edit(k,id,preset){const x=list(k).find(a=>a.id==id)||{date,...preset};const fs=F(C[k][1]);
sheet(`<form data-form="1">${xbtn}<h2>${C[k][0]}</h2>${btn('close','','إغلاق')}</div>${fs.map(f=>{const v=x[f.n];const opts=f.n=='project'?['',...[...list('work'),...list('side')].map(p=>p.name)]:f.n=='habit'?['',...list('habits').map(h=>h.title)]:f.o;return `<label>${f.l}${opts?`<select name="${f.n}">${opts.map(o=>`<option ${v==o?'selected':''}>${esc(o)}</option>`).join('')}${v&&!opts.includes(v)?`<option selected>${esc(v)}</option>`:''}</select>`:f.t=='area'?`<textarea name="${f.n}">${esc(v)}</textarea>`:`<input name="${f.n}" type="${f.t}" ${f.t=='number'?'step="any" inputmode="decimal"':''} value="${esc(v)}">`}</label>`}).join('')}<button class="go" style="width:100%">حفظ</button></form>`);
if(k=='goals'&&!id){const s=dlg().querySelector('[name=type]');s.value='مراحل'}
dlg().querySelector('form').onsubmit=e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));if(!(o.title||o.name||o.v)){toast('اكتبي الاسم أو القيمة أولاً');return}if(id)o.id=id;upsert(k,o);closeSheet();render();toast('انحفظ');if(!id)party()}}
function ask(label,value,type,save){sheet(`<form>${xbtn}<h2>${label}</h2>${btn('close','','إغلاق')}</div><input name="v" type="${type}" ${type=='number'?'step="any" inputmode="decimal"':''} value="${esc(value)}" aria-label="${label}" autofocus><button class="go" style="width:100%;margin-top:10px">حفظ</button></form>`);
dlg().querySelector('form').onsubmit=e=>{e.preventDefault();const v=e.target.v.value.trim();if(v==='')return;closeSheet();save(v);render()}}
function confirmSheet(msg,yes,go){sheet(`<h2>${msg}</h2><div class="row" style="margin-top:14px">${btn('yes','',yes,'go')}${btn('close','','إلغاء')}</div>`);pending=go}
let pending=null;
function addSheet(){sheet(`${xbtn}<h2>تسجيل سريع</h2>${btn('close','','إغلاق')}</div><div class="more">${[['tasks','مهمة','check'],['habit','عادة','flower'],['water','كوب ماء','water'],['weight','وزن','scale'],['expense','مصروف','piggy'],['career','إنجاز','star'],['goals','هدف','map'],['note','ملاحظة','pen'],['mood','مزاج','heart']].map(([k,n,i],x)=>btn('quick',k,pic(i)+n,['t-pink','t-purple','t-sky','t-mint','t-butter'][x%5])).join('')}</div><div class="m">ليوم ${fmt(date,{day:'numeric',month:'long'})}</div>`)}
const CI={أساسية:'home',تسوق:'bag',مطاعم:'food','صحة وعناية':'lotion',سفر:'map',اشتراكات:'cal',تعليم:'books',ترفيه:'film',أخرى:'star'};
function expenseSheet(){sheet(`${xbtn}<h2>مصروف سريع</h2>${btn('close','','إغلاق')}</div><input id="amt" type="number" inputmode="decimal" step="any" min="0" placeholder="المبلغ بالريال" aria-label="المبلغ" style="font-size:26px;text-align:center"><input id="note" placeholder="على إيش؟ (اختياري)" aria-label="البيان" style="margin:8px 0"><div class="m">اضغطي على التصنيف ليُحفظ</div><div class="more">${CATS_OUT.map(c=>btn('spend',c,pic(CI[c]=='home'?'mosque':CI[c])+c)).join('')}</div>`)}
function pickHabit(){sheet(`${xbtn}<h2>عاداتي</h2>${btn('close','','إغلاق')}</div>${habitCards(due(date))}`)}
function pickMood(){sheet(`${xbtn}<h2>كيف مزاجك؟</h2>${btn('close','','إغلاق')}</div>${moodCard()}`)}
function menu(k,id){const x=list(k).find(a=>a.id==id);if(!x)return;sheet(`${xbtn}<h2>${esc(x.title||x.name||x.v)}</h2>${btn('close','','إغلاق')}</div>${k=='media'&&x.notes?`<p>${esc(x.notes)}</p>`:''}<div class="row">${btn('edit',k+'|'+id,'تعديل','go')}${k=='goals'?btn('gstate',id+'|مؤجل','تأجيل')+btn('gstate',id+'|مؤرشف','أرشفة'):''}${btn('askdel',k+'|'+id,'حذف')}</div>`)}
/* daily ritual */
function ritual(i){const d=day(),dd=date,next=`<div class="row between" style="margin-top:14px">${i?btn('ritual',i-1,'رجوع'):'<span></span>'}${btn('rlater',i,'لاحقاً')}${btn('ritual',i+1,i==4?'اعرضي بطاقتي':'التالي','go')}</div>`;
const step=`<div class="row between"><span class="m">ختام ${fmt(dd,{day:'numeric',month:'long'})}</span><span class="m"><bdi>${Math.min(i+1,6)} / 6</bdi></span></div>${bar((i+1)/6*100)}`;
if(i==0)return sheet(step+`<h2>كيف كان مزاجك؟</h2>${moodCard()}`+next);
if(i==1){const h=due(dd).filter(h=>d.done[h.id]),t=list('tasks').filter(t=>t.date==dd&&t.state=='مكتملة'),p=(d.p||[]).filter((x,j)=>x&&d.pd?.[j]),a=[...p,...t.map(x=>x.title),...h.map(x=>x.title)];return sheet(step+`<h2>إنجازات اليوم</h2><div style="text-align:center">${ring(pct(dd),120)}</div>${a.map((x,j)=>`<div class="li enter" style="animation-delay:${j*.08}s">✨ <div>${esc(x)}</div></div>`).join('')||'<p>يوم هادئ، وهذا عادي.</p>'}`+next)}
if(i==2||i==3){const[k,l]=i==2?['best','أجمل لحظة في يومك']:['proud','شيء تفتخرين به'];return sheet(step+`<h2>${l}</h2><textarea data-rt="${k}" aria-label="${l}">${esc(d[k])}</textarea>`+next)}
if(i==4){const t=addDays(dd,1);return sheet(step+`<h2>أولويات الغد</h2>${dd<'2027-12-31'?[0,1,2].map(j=>`<input data-tm="${j}" value="${esc(day(t).p?.[j])}" aria-label="أولوية الغد ${j+1}" style="margin-bottom:8px">`).join(''):'<p>هذا آخر يوم في السنة.</p>'}`+next)}
const card={pct:pct(dd),habits:due(dd).filter(h=>d.done[h.id]).map(h=>h.title),pts:due(dd).filter(h=>d.done[h.id]).length*2+list('tasks').filter(t=>t.date==dd&&t.state=='مكتملة').length*5,best:d.best||'',proud:d.proud||'',mood:d.mood||'',goals:list('goals').filter(g=>g.state=='نشط'&&gprog(g)>0).slice(0,3).map(g=>[g.title,gprog(g)]),grow:due(dd).filter(h=>d.done[h.id]).length+list('tasks').filter(t=>t.date==dd&&t.state=='مكتملة').length};
const x=day(dd);x.card=card;delete x.rit;put('day_'+dd,x);showCard(dd);party(true)}
function showCard(k){const c=day(k).card;if(!c)return;sheet(`<div class="hero night"><div class="in" style="padding-bottom:30px;text-align:center"><h2>${fmt(k,{weekday:'long',day:'numeric',month:'long'})}</h2>${moodKey(c.mood)?face(moodKey(c.mood)).replace('<svg','<svg width="80" height="80"')+`<div>${MOODS[moodKey(c.mood)][0]}</div>`:''}<div class="num" style="font-size:48px"><bdi>${c.pct}%</bdi></div><div><bdi>${c.habits.length}</bdi> عادات، <bdi>+${c.pts}</bdi> نقطة</div>${c.habits.length?`<p>${esc(c.habits.join('، '))}</p>`:''}${c.best?`<p>أجمل لحظة: ${esc(c.best)}</p>`:''}${c.proud?`<p>أفتخر بـ: ${esc(c.proud)}</p>`:''}${c.goals.map(g=>`<div>${esc(g[0])} <bdi>${g[1]}%</bdi></div>`).join('')}<p>حديقتك أخذت <bdi>${c.grow}</bdi> قطرات نمو 🌱</p></div></div>${garden(true)}<div class="row" style="margin-top:10px">${btn('img','day|'+k,'حفظ كصورة','go')}${btn('ritual','0','تعديل')}${btn('close','','إغلاق')}</div>`,render)}
/* files */
async function save(name,data){if(dl){try{await dl.save({filename:name,data});return}catch(e){}}if(typeof data=='string')sheet(`<p>التنزيل غير متاح هنا. انسخي النص واحفظيه.</p><textarea rows="8">${esc(data)}</textarea>${btn('close','','إغلاق')}`);else toast('تنزيل الصور غير متاح في هذا العرض')}
function csv(k){const fs=F(C[k][1]),c=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};save(k+'.csv','\ufeff'+[fs.map(f=>c(f.l)),...list(k).map(x=>fs.map(f=>c(x[f.n])))].map(r=>r.join(',')).join('\n'))}
function saveImage(title,lines,name){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=1080;c.height=1350;const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#b51f6b');g.addColorStop(1,'#3b1f78');x.fillStyle=g;x.fillRect(0,0,1080,1350);x.fillStyle='#fff';x.textAlign='center';x.direction='rtl';x.font='bold 64px Alexandria,sans-serif';x.fillText(title,540,140,980);x.font='44px "IBM Plex Sans Arabic",sans-serif';lines.slice(0,13).forEach((l,i)=>x.fillText(l,540,250+i*80,960));c.toBlob(b=>b&&save(name,b),'image/png')}
async function restore(el){try{const j=JSON.parse(await el.files[0].text());if(j.version!==1||!j.data)throw 0;confirmSheet('ستحل بيانات الملف محل العناصر المطابقة. متابعة؟','استعادة',()=>{Object.entries(j.data).forEach(([k,x])=>put(k,JSON.parse(x.v)));toast('تمت الاستعادة')})}catch(e){toast('الملف ليس نسخة احتياطية صالحة')}}
function onboard(step=0){const c=cfg();sheet(step==0?`<h1>أهلاً بكِ</h1><p>ابني عالمك الصغير لعام 2027. كل شيء تقدرين تغيرينه لاحقاً.</p><label>وش اسمك؟<input id="ob-name" value="${esc(c.name)}"></label>${btn('ob','1','التالي','go')}`:step==1?`<h2>اختاري ألوانك</h2><div class="cards">${SKINS.map(([v,n,g])=>btn('obskin',v,n,'mini',`style="background:linear-gradient(135deg,${g});color:#fff;font-weight:700;min-height:64px"`)).join('')}</div>${btn('ob','2','التالي','go')}`:step==2?`<h2>أي أقسام تحتاجين؟</h2><div class="chips">${Object.keys(SECTIONS).map(k=>chip(!c.off.includes(k),SECTIONS[k][0],'obsec',k)).join('')}</div><div class="row" style="margin-top:10px">${btn('ob','3','التالي','go')}</div>`:`<h2>تبين بداية جاهزة؟</h2><div class="chips">${Object.keys(TEMPLATES).map(t=>btn('template',t,'+ '+t)).join('')}</div><div class="row" style="margin-top:12px">${btn('obdone','','ابدئي','go')}</div>`)}

const goalOf=()=>list('goals').find(x=>x.id==arg);
function patchGoal(fn){const g=goalOf();if(!g)return;const before=gprog(g);fn(g);upsert('goals',g);render();if(gprog(g)>before)party(gprog(g)==100);if(gprog(g)==100&&before<100&&g.state!='مكتمل')complete(g.id)}
function complete(id){const g=list('goals').find(x=>x.id==id);upsert('goals',{...g,state:'مكتمل',doneAt:iso(new Date())});render();party(true);toast('تحقق الهدف! انضاف لإنجازاتك')}
function habit(id){const d=day(),on=!d.done[id];d.done[id]=on;put('day_'+date,d);render();if(on)party(due(date).every(h=>d.done[h.id]))}
function go(p,a=''){closeSheet();const changed=page!=p||arg!=a;page=p;arg=a;heatDay=null;render(changed);scrollTo(0,0);if(changed)try{history.replaceState(null,'','#'+p)}catch(e){}}
const A={
go:p=>go(p),close:closeSheet,yes:()=>{const f=pending;pending=null;closeSheet();f&&f();render()},add:addSheet,fold:()=>{document.body.classList.toggle('fold')},
quick:k=>{if(k=='water'){A.water('1');closeSheet();toast('+ كوب ماء 💧')}else if(k=='habit')pickHabit();else if(k=='mood')pickMood();else if(k=='expense')expenseSheet();else if(k=='note'){closeSheet();prompt_=8;go('journal')}else edit(k,null,{})},
habit:id=>{const inSheet=dlg().open;habit(id);if(inSheet)pickHabit()},
water:n=>{const d=day(),G=(+cfg().water||8),before=(+d.water||0)*250+(+d.ml||0);setd('water',Math.max(0,(+d.water||0)+ +n));const now=before+n*250;if(+n>0)party(before<G*250&&now>=G*250)},
steps:n=>setSteps((+day().steps||0)+ +n),
sleepH:n=>setd('hours',Math.max(0,Math.min(16,sleepH(day())+ +n))),
set:p=>{const[k,v]=p.split('|');setd(k,v)},
mood:m=>{const inSheet=dlg().open,isRit=inSheet&&dlg().querySelector('[data-a=ritual]');setd('mood',m);if(isRit)ritual(0);else if(inSheet)pickMood()},
prio:i=>{const a=day().pd||[];a[i]=!a[i];setd('pd',a);if(a[i])party()},
wor:i=>{const w=day().w||{};w[i]=!w[i];setd('w',w)},
move:n=>{date=clamp(addDays(date,+n));monthOff=null;render()},date:k=>{date=clamp(k);monthOff=null;render()},open:k=>{date=k;go('today')},
month:n=>{monthOff=Math.max(0,Math.min(11,curMonth()+ +n));render()},
task:id=>{const t=list('tasks').find(x=>x.id==id),on=t.state!='مكتملة';upsert('tasks',{...t,state:on?'مكتملة':'مفتوحة'});render();if(on)party()},next:id=>A.task(id),
edit:p=>{const[k,x]=p.split('|');if(x&&x.includes('=')){const[f,v]=x.split('=');edit(k,null,{[f]:v})}else edit(k,x||null,{})},
menu:p=>menu(...p.split('|')),
askdel:p=>{const[k,id]=p.split('|');confirmSheet('متأكدة من الحذف؟','حذف',()=>{put(k,list(k).filter(x=>x.id!=id));if(k=='goals'&&page=='goal')page='goals'})},
gstate:p=>{const[id,s]=p.split('|');upsert('goals',{id,state:s});closeSheet();render();toast('صار الهدف '+s)},
goal:id=>go('goal',id),filter:v=>{arg=v;render()},
step:p=>{const[i,j]=p.split('|');patchGoal(g=>{g.stages=stagesOf(g);const s=g.stages[i].steps[j];s.d=!s.d})},
delstep:p=>{const[i,j]=p.split('|');confirmSheet('حذف هذه الخطوة؟','حذف',()=>{const g=goalOf();g.stages=stagesOf(g);g.stages[i].steps.splice(j,1);upsert('goals',g)})},
rate:v=>patchGoal(g=>g.cur=+v),complete,reopen:id=>{const g=goalOf();upsert('goals',{...g,state:'نشط'});render()},
custom:p=>{const[k,i]=p.split('|'),d=day(),c=cfg(),g=goalOf();const M={
ml:['كمية بالملّيلتر',' ','number',v=>{setd('ml',Math.max(0,(+d.ml||0)+ +v),date,1)}],water:['هدف الأكواب',c.water,'number',v=>setc('water',Math.max(1,+v))],
steps:['خطوات اليوم',d.steps||'','number',v=>setSteps(+v)],gsteps:['هدف الخطوات',c.steps,'number',v=>setc('steps',Math.max(100,+v))],quran:['الصفحات المقروءة',c.quran,'number',v=>setc('quran',Math.max(0,Math.min(604,+v)))],
stage:['اسم المرحلة','','text',v=>patchGoal(g=>{g.stages=stagesOf(g);g.stages.push({n:v,steps:[]});g.type='مراحل'})],
step:['خطوة صغيرة','','text',v=>patchGoal(g=>{g.stages=stagesOf(g);g.stages[i].steps.push({t:v,d:false})})],
gpct:['النسبة من 100',g?.pct,'number',v=>patchGoal(g=>g.pct=+v)],gcur:['الرقم الحالي',g?.cur,'number',v=>patchGoal(g=>g.cur=+v)],
gadd:['مقدار الدفعة','','number',v=>patchGoal(g=>(g.adds||=[]).push({v:+v,d:date}))]}[k];ask(M[0],String(M[1]??'').trim(),M[2],M[3])},
quran:n=>setc('quran',Math.min(604,cfg().quran+ +n)),
workout:t=>{upsert('workouts',{date,title:t,min:''});render();party()},
openGift:id=>{const r=list('rewards').find(x=>x.id==id);upsert('rewards',{...r,opened:iso(new Date())});render();party(true);sheet(`<div style="text-align:center">${pic('gift','pop').replace('<svg','<svg width="140" height="140"')}<h2>استمتعي: ${esc(r.title)}</h2>${btn('close','','تم','go')}</div>`)},
preset:t=>edit('rewards',null,{title:t,pts:200}),
heat:k=>{heatDay=k;render()},
mark:id=>{const c=list('challenges').find(x=>x.id==id),m=c.marks||[],on=!m.includes(date);upsert('challenges',{...c,marks:on?[...m,date]:m.filter(x=>x!=date)});render();if(on)party()},
project:p=>go('project',p),pstage:i=>{const[k,id]=arg.split('|'),p=list(k).find(x=>x.id==id),a=p.sd||[],on=!a.includes(+i);upsert(k,{...p,sd:on?[...a,+i]:a.filter(x=>x!=+i)});render();if(on){party();const n=String(p.stages).split('\n').filter(Boolean)[i];if(k=='work'&&!list('career').some(c=>c.title=='أنهيت مرحلة «'+n+'» في '+p.name))upsert('career',{date,title:'أنهيت مرحلة «'+n+'» في '+p.name,cat:'ميزة'})}},
finish:x=>{const[k,id]=x.split('|'),p=list(k).find(y=>y.id==id);upsert(k,{...p,state:'مكتمل'});upsert('career',{date,title:'اكتمل مشروع '+p.name,cat:'إطلاق'});render();party(true)},
report:()=>save('achievements.txt','\ufeffإنجازاتي المهنية 2027\n\n'+byDate(list('career').map(x=>({...x,v:1}))).map(x=>`${x.date} | ${x.cat||''} | ${x.title}${x.notes?'\n  الأثر: '+x.notes:''}`).join('\n')),
expense:expenseSheet,spend:c=>{const a=+$('#amt').value;if(!(a>0)){toast('اكتبي المبلغ أولاً');$('#amt').focus();return}upsert('tx',{date,type:'مصروف',cat:c,amt:a,title:$('#note').value});closeSheet();render();toast('انحفظ المصروف')},
save:id=>ask('كم ادخرتِ؟','','number',v=>{const p=list('piggy').find(x=>x.id==id);upsert('tx',{date,type:'ادخار',cat:'أهداف',amt:+v,title:p.title,pig:id});setTimeout(()=>{party(true);toast('🪙 دخلت '+nf(v)+' ر.س في الحصالة')},50)}),
csv,prompt:i=>{prompt_=+i;render()},sticker:s=>{const a=day().st||[];setd('st',a.includes(s)?a.filter(x=>x!=s):[...a,s])},
per:v=>{per=v;ref=null;render()},period:n=>{const[a,b]=range();ref=clamp(n>0?addDays(b,1):addDays(a,-1));render()},
ritual:i=>{const x=+i<6?ritual(+i):0},rlater:i=>{setd('rit',+i,date,1);closeSheet();render();toast('محفوظة، تكملينها وقت ما تحبين')},card:k=>{date=k;showCard(k)},
img:p=>{const[t,k]=p.split('|');if(t=='day'){const c=day(k).card;saveImage(fmt(k,{day:'numeric',month:'long',year:'numeric'}),['الإنجاز '+c.pct+'%',moodKey(c.mood)?'المزاج: '+MOODS[moodKey(c.mood)][0]:'',...c.habits.map(h=>'✓ '+h).slice(0,7),c.best&&'أجمل لحظة: '+c.best,c.proud&&'أفتخر بـ: '+c.proud].filter(Boolean),'my2027-'+k+'.png')}else{const s=stats('2027-01-01','2027-12-31');saveImage('My 2027 Wrapped',['مهام مكتملة: '+s.tasks,'ساعات التعلم: '+nf(s.hours),'أيام الرياضة: '+s.gym,'مجموع الخطوات: '+nf(s.steps),'عادات مسجلة: '+s.habits,s.top&&'أكثر عادة: '+s.top,'إنجازات مهنية: '+s.career.length,'مشاريع مكتملة: '+projectsDone(),'أهداف محققة: '+goalsDone().length,'ذكريات: '+s.moments.length,'أعمال شوهدت: '+s.watched,!cfg().hide&&'الادخار: '+nf(s.saved)+' ر.س'].filter(Boolean),'my2027-wrapped.png')}},
skin:v=>{put('cfg',{...get('cfg',{}),skin:v,accent:''});render()},
sec:k=>{const o=cfg().off;setc('off',o.includes(k)?o.filter(x=>x!=k):[...o,k])},
up:k=>moveSec(k,-1),down:k=>moveSec(k,1),
weekstart:i=>setc('weekStart',+i),offday:i=>{const a=cfg().offdays;setc('offdays',a.includes(+i)?a.filter(x=>x!=+i):[...a,+i])},
sound:()=>{setc('sound',!cfg().sound);if(cfg().sound)chime()},hide:()=>setc('hide',!cfg().hide),
template:t=>{TEMPLATES[t].forEach(([k,items])=>{const a=list(k);items.forEach(([title,cat])=>{if(!a.some(x=>x.title==title))a.push(k=='habits'?{id:uid(),title,cat,days:'0123456',core:'لا'}:{id:uid(),title,cat,state:'نشط',type:'مراحل'})});put(k,a)});toast('انضاف قالب '+t);if(!dlg().open)render()},
backup:()=>save('my2027-backup.json',JSON.stringify({version:1,data:S})),
oldbackup:()=>{try{save('my2027-before-update.json',JSON.stringify({version:1,data:JSON.parse(localStorage.getItem(LS+'_pre_v2'))}))}catch(e){toast('تعذرت قراءة النسخة')}},
ob:n=>{const i=$('#ob-name');if(i)setc('name',i.value.trim());onboard(+n)},obskin:v=>{A.skin(v)},obsec:k=>{A.sec(k);onboard(2)},obdone:()=>{setc('onboarded',true);closeSheet()}};
function moveSec(k,n){const a=order(),i=a.indexOf(k),j=i+n;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];setc('order',a)}
function setSteps(v){const G=+cfg().steps,b=+day().steps||0;setd('steps',String(Math.max(0,v)));if(Math.floor(v/(G/4))>Math.floor(b/(G/4)))party(b<G&&v>=G)}

const PAGES={today,goals,goal:goalPage,garden:gardenPage,progress,achievements,rewards,journal,more,din,health,glow,work,project:projectPage,learn,money:moneyPage,side,life,events,review,wrapped,settings};
const RAW=['today','goals','goal','garden','progress','achievements','rewards','journal','more'];
const tabOf=p=>p=='today'?'today':['goals','goal','garden','progress','achievements','rewards'].includes(p)?'goals':p=='journal'?'journal':'more';
function nav(){const t=tabOf(page),b=(k,l,i)=>btn('go',k,icon(i)+l,t==k?'cur':'');
const sideItems=[['today','اليوم','home'],...JT.map(([k,l],i)=>[k,l,['map','flower','chart','star','gift'][i]]),['journal','يومياتي','pen'],...visible().map(k=>[k,SECTIONS[k][0],SECTIONS[k][1]]),['settings','الإعدادات','gear']];
$('#nav').innerHTML=`<div class="bottom">${b('today','اليوم','home')}${b('goals','رحلتي','path')}${btn('add','',icon('plus'),'plus','aria-label="إضافة"')}${b('journal','يومياتي','book')}${b('more','المزيد','grid')}</div><div class="side">${btn('fold','',icon('grid')+'<span>طي القائمة</span>')}${btn('add','',icon('plus')+'<span>إضافة</span>','go')}${sideItems.map(([k,l,i])=>btn('go',k,(i=='home'?icon('home'):pic(i))+`<span>${l}</span>`,page==k?'cur':'',`aria-label="${l}"`)).join('')}</div>`}
const CREDIT='<footer class="credit"><b>صنعته سميرة حسن</b><span>للتواصل: <a href="mailto:smrh.code@gmail.com"><bdi>smrh.code@gmail.com</bdi></a></span><small>© 2026 جميع الحقوق محفوظة</small></footer>';
function render(enter){const c=cfg(),r=document.documentElement;r.dataset.skin=skin();['--a','--deep'].forEach(v=>c.accent&&/^#[0-9a-f]{6}$/i.test(c.accent)?r.style.setProperty(v,v=='--deep'?`color-mix(in srgb,${c.accent} 75%,#29163D)`:c.accent):r.style.removeProperty(v));
const y=scrollY,open=[...document.querySelectorAll('#app details[open]')].map(e=>e.dataset.k),scr=[...document.querySelectorAll('#app .scroller,#app .kanban,#app .heat')].map(e=>e.scrollLeft),fid=document.activeElement?.id;
let h=(PAGES[page]||today)();if(!RAW.includes(page)){const s=SECTIONS[page];h=(s?head(s[0],s[1],s[2]||''):page=='settings'?head('الإعدادات','gear'):'')+`<div class="bento">${h}</div>`}
$('#app').innerHTML=(cloudFail?'<div class="warn">ما قدرت أحمّل بيانات حسابك. أعيدي فتح التطبيق قبل ما تعدّلين.</div>':'')+`<div class="${enter?'enter':''}">${h}</div>`+(page=='today'||page=='more'?CREDIT:'');
document.querySelectorAll('#app details').forEach(e=>{if(open.includes(e.dataset.k))e.open=true});
if(!enter){document.querySelectorAll('#app .scroller,#app .kanban,#app .heat').forEach((e,i)=>e.scrollLeft=scr[i]||0);scrollTo(0,y);if(fid)document.getElementById(fid)?.focus({preventScroll:true})}
else if(!matchMedia('(prefers-reduced-motion:reduce)').matches)document.querySelectorAll('[data-count]').forEach(e=>{const to=+e.dataset.count,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/900);e.textContent=nf(k<1?Math.round(to*k):to);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
for(const k in q)filt(k);nav()}
function filt(k){const i=document.getElementById('s-'+k);if(i)i.parentNode.querySelectorAll('.rec').forEach(e=>e.hidden=!e.textContent.includes(i.value))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;lastXY=[e.clientX||innerWidth/2,e.clientY||innerHeight/2];A[b.dataset.a]?.(b.dataset.p)});
/* typing saves quietly without redrawing the page */
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
if(d.s){q[d.s]=t.value;filt(d.s)}
else if(d.j!==undefined){const j=day().j||{};j[d.j]=t.value;setd('j',j,date,1);$('#sug').innerHTML=suggest()}
else if(d.pr!==undefined){const p=day().p||[];p[d.pr]=t.value;setd('p',p,date,1)}
else if(d.rt)setd(d.rt,t.value,date,1);
else if(d.tm!==undefined){const k=addDays(date,1),p=day(k).p||[];p[d.tm]=t.value;setd('p',p,k,1)}
else if(d.rv){const[k,i]=d.rv.split('|'),r=get('rev',{});(r[k]||={})[i]=t.value;put('rev',r)}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
if(t.id=='dpick'){date=clamp(t.value||date);render()}
else if(d.d=='steps')setSteps(+t.value);
else if(d.d){const x=day();x[d.d]=t.value;if(x.sleep&&x.wake){const m=s=>{const[h,n]=s.split(':');return h*60+ +n};x.hours=Math.round(((m(x.wake)-m(x.sleep)+1440)%1440)/6)/10}put('day_'+date,x);render()}
else if(d.c)setc(d.c,t.type=='number'?+t.value:t.value);
else if(d.imp)restore(t)});
/* ===== PWA boot: local-first, optional Supabase account ===== */
const CONF=window.PLANNER_CONFIG||{},GUEST='planner2027';let sb=null,user=null,recovering=false;
const hasCloud=()=>!!(CONF.supabaseUrl&&CONF.supabaseKey&&window.supabase);
dl={save:async({filename,data})=>{const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data])),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}};
const readLS=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}};
/* same two calls the app already uses: get() and doc(key).set({v,t}) */
const table=uid_=>({
  async get(){const docs=[];for(let from=0;;from+=1000){const{data,error}=await sb.from('planner_data').select('key,v,t').eq('user_id',uid_).order('key').range(from,from+999);if(error)throw error;docs.push(...data.map(r=>({id:r.key,data:()=>({v:r.v,t:Number(r.t)})})));if(data.length<1000)return{docs}}},
  doc:key=>({async set(x){const{error}=await sb.from('planner_data').upsert({user_id:uid_,key,v:x.v,t:x.t});if(error)throw error}})});
async function syncNow(){if(!col)return false;try{await pull();cloudFail=false;mode='حسابك (ونسخة على هذا الجهاز)';return true}catch(e){mode='بدون اتصال، محفوظ على هذا الجهاز وسيتزامن لاحقاً';return false}}
async function useUser(u){
  Object.values(timers).forEach(clearTimeout);timers={};user=u;
  LS=u?GUEST+':'+u.id:GUEST;S=readLS(LS);col=u?table(u.id):null;mode=u?'بدون اتصال، محفوظ على هذا الجهاز':'هذا الجهاز فقط';
  if(u){const guest=readLS(GUEST);
    if(await syncNow()){
      /* first sign-in to an empty account: move what was written as a guest */
      if(!Object.keys(S).length&&Object.keys(guest).length){S=guest;local();Object.keys(S).forEach(push);try{localStorage.removeItem(GUEST)}catch(e){}}}
    else if(!Object.keys(S).length)cloudFail=true}
  render(true);if(!cfg().onboarded&&!cloudFail&&!recovering)onboard();}
let authUp=false;
const why=e=>{const m=(e?.code||'')+' '+(e?.message||'');
  if(/invalid_credentials|invalid login/i.test(m))return 'البريد أو كلمة المرور غير صحيحة. أول مرة؟ اختاري «حساب جديد».';
  if(/already/i.test(m))return 'هذا البريد مسجل من قبل. اختاري «دخول».';
  if(/not.confirmed|not_confirmed/i.test(m))return 'أكدي بريدك من الرسالة اللي وصلتك ثم سجلي دخول.';
  if(/rate.?limit/i.test(m))return 'محاولات كثيرة. انتظري شوي ثم جربي.';
  if(/not.authorized/i.test(m))return 'خدمة البريد ما تقدر ترسل لهذا العنوان حالياً.';
  if(/fetch|network/i.test(m))return 'ما قدرنا نتصل. تأكدي من الإنترنت.';
  return 'ما تمت العملية: '+(e?.message||'خطأ غير معروف')};
function authSheet(){
  authUp=false;
  sheet(`<div class="auth"><h2>أهلاً بك</h2><p class="m">بياناتك تنحفظ وتتزامن بين أجهزتك.</p>
  <div class="seg" role="group" aria-label="نوع العملية"><button type="button" data-mode="in">دخول</button><button type="button" data-mode="up">حساب جديد</button></div>
  <div class="warn" id="amsg" role="alert" hidden></div>
  <form id="auth" novalidate><label>البريد الإلكتروني<input name="email" type="email" autocomplete="email" dir="ltr"></label>
  <label><span id="plabel">كلمة المرور</span><input name="password" type="password" dir="ltr"></label>
  <button class="go wide-btn" id="asend">دخول</button></form>
  <div class="links"><button type="button" id="aforgot">نسيت كلمة المرور؟</button>${btn('close','','متابعة بدون حساب')}</div>
  <p class="m"><a href="privacy.html">سياسة الخصوصية</a></p></div>`,()=>{if(!user&&!cfg().onboarded)setTimeout(onboard,50)});
  const f=$('#auth'),msg=t=>{$('#amsg').textContent=t;$('#amsg').hidden=!t};
  const setMode=up=>{authUp=up;msg('');document.querySelectorAll('.seg button').forEach(x=>{const on=(x.dataset.mode=='up')==up;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
    $('#asend').textContent=up?'إنشاء الحساب':'دخول';$('#plabel').textContent=up?'كلمة المرور (8 أحرف أو أكثر)':'كلمة المرور';
    f.password.autocomplete=up?'new-password':'current-password';$('#aforgot').hidden=up};
  document.querySelectorAll('.seg button').forEach(x=>x.onclick=()=>setMode(x.dataset.mode=='up'));setMode(false);
  $('#aforgot').onclick=async()=>{const email=f.email.value.trim();if(!email){msg('اكتبي بريدك أولاً.');return}
    const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});msg(error?why(error):'إذا البريد مسجل بيوصلك رابط.')};
  f.onsubmit=async e=>{e.preventDefault();const up=authUp,email=f.email.value.trim(),password=f.password.value,b=$('#asend');
    if(!/^\S+@\S+\.\S+$/.test(email)){msg('اكتبي بريداً صحيحاً.');return}
    if(!password||(up&&password.length<8)){msg(up?'كلمة المرور لازم 8 أحرف أو أكثر.':'اكتبي كلمة المرور.');return}
    b.disabled=true;b.textContent='لحظة…';msg('');
    try{const{data,error}=up?await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}}):await sb.auth.signInWithPassword({email,password});
      if(error)throw error;if(!data.session){setMode(false);msg('أرسلنا رابط تأكيد على بريدك. أكدي ثم سجلي دخول.');return}
      dlg().onclose=null;closeSheet();await useUser(data.session.user);toast(up?'تم إنشاء حسابك':'أهلاً من جديد')}
    catch(err){msg(why(err))}
    finally{b.disabled=false;b.textContent=authUp?'إنشاء الحساب':'دخول'}}}
A.login=()=>authSheet();
function newPassword(){sheet(`<div class="auth"><h2>كلمة المرور الجديدة</h2><div class="warn" id="amsg" role="alert" hidden></div><form id="np" novalidate><label>8 أحرف أو أكثر<input name="password" type="password" autocomplete="new-password" dir="ltr"></label><button class="go wide-btn">حفظ</button></form><div class="links">${btn('close','','إلغاء')}</div></div>`,()=>{recovering=false});
  const f=$('#np'),msg=t=>{$('#amsg').textContent=t;$('#amsg').hidden=false};
  f.onsubmit=async e=>{e.preventDefault();const v=f.password.value;if(v.length<8){msg('كلمة المرور لازم 8 أحرف أو أكثر.');return}const{error}=await sb.auth.updateUser({password:v});if(error){msg(why(error));return}closeSheet();toast('تغيرت كلمة المرور')}}
async function flush(){Object.values(timers).forEach(clearTimeout);timers={};let ok=true;try{const remote=Object.fromEntries((await col.get()).docs.map(d=>[d.id,d.data().t]));for(const k in S)if(!(k in remote)||S[k].t>remote[k])await col.doc(k).set(S[k])}catch(e){ok=false}return ok}
A.logout=async()=>{const ok=await flush(),key=LS;await sb.auth.signOut({scope:'local'});if(ok)try{localStorage.removeItem(key);localStorage.removeItem(key+'_pre_v2')}catch(e){}await useUser(null);toast(ok?'تم تسجيل الخروج':'خرجتِ، وما تزامن محفوظ على الجهاز لين ترجعين')};
A.delaccount=()=>confirmSheet('يحذف حسابك وكل بياناتك نهائياً. متأكدة؟','حذف نهائي',async()=>{Object.values(timers).forEach(clearTimeout);timers={};const key=LS,{error}=await sb.rpc('delete_my_account');if(error){toast('تعذّر الحذف، حاولي وأنتِ متصلة');return}await sb.auth.signOut({scope:'local'});try{localStorage.removeItem(key);localStorage.removeItem(key+'_pre_v2')}catch(e){}await useUser(null);toast('انحذف الحساب')});
const accountTile=()=>tile('الحساب',!hasCloud()?'<p class="m">الحسابات غير مفعلة بعد. بياناتك على هذا الجهاز.</p>':user?`<p><bdi>${esc(user.email)}</bdi></p><div class="chips">${btn('logout','','تسجيل الخروج')}${btn('delaccount','','حذف حسابي')}</div>`:btn('login','','تسجيل الدخول أو حساب جديد','go'),'full t-sky');
const baseSettings=PAGES.settings;PAGES.settings=()=>accountTile()+baseSettings();
(async()=>{
  if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
  navigator.storage?.persist?.().catch(()=>{});
  S=readLS(GUEST);
  if(!hasCloud()){render(true);if(!cfg().onboarded)onboard();return}
  const hash=location.hash;recovering=/type=recovery/.test(hash);
  sb=window.supabase.createClient(CONF.supabaseUrl,CONF.supabaseKey);
  let session=null;try{session=(await sb.auth.getSession()).data.session}catch(e){}
  if(session){await useUser(session.user);if(recovering)newPassword()}
  else{recovering=false;render(true);authSheet();if(/error_/.test(hash)){$('#amsg').textContent='الرابط انتهت صلاحيته أو استُخدم. اطلبي رابط جديد من «نسيت كلمة المرور».';$('#amsg').hidden=false}}
  const again=async()=>{if(user&&!document.hidden&&!dlg().open&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)&&await syncNow())render()};
  document.addEventListener('visibilitychange',again);addEventListener('online',again)})();
