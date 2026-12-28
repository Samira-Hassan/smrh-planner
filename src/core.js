/* ===== data layer: same keys and format as v1 (localStorage "my2027", db data/users/<id>/<key> = {v,t}) ===== */
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const LS='my2027';let S={},col=null,dl=null,mode='هذا المتصفح فقط',cloudFail=false,timers={};
try{S=JSON.parse(localStorage.getItem(LS))||{}}catch(e){}
/* keep an untouched copy of the v1 data before this version writes anything */
const snapshotV1=()=>{try{if(Object.keys(S).length&&!localStorage.getItem(LS+'_pre_v2'))localStorage.setItem(LS+'_pre_v2',JSON.stringify(S))}catch(e){}};
const get=(k,d)=>{try{return S[k]?JSON.parse(S[k].v):structuredClone(d)}catch(e){return structuredClone(d)}};
function put(k,v){S[k]={v:JSON.stringify(v),t:Date.now()};local();push(k)}
function local(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
function push(k){if(!col)return;clearTimeout(timers[k]);timers[k]=setTimeout(async()=>{try{await col.doc(k).set(S[k]);mode='حسابكِ في Claude (ونسخة في المتصفح)'}catch(e){mode='تعذّر آخر حفظ في الحساب، محفوظ في المتصفح';toast(mode)}},600)}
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
const DEF=/*DEFAULTS*/null;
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
