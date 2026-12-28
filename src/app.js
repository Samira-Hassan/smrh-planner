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
(async()=>{$('#app').innerHTML='<p style="text-align:center;margin-top:30vh">🌱 جارٍ فتح حديقتك…</p>';snapshotV1();
const wait=p=>Promise.race([p,new Promise((_,r)=>setTimeout(r,10000))]);
try{const cl=window.claude;if(cl){const[db,user,d]=await wait(Promise.all([cl.use('db'),cl.use('user'),cl.use('downloads')]));dl=d;if(db&&user){col=db.collection('data/users/'+await wait(user.id()));await wait(pull());mode='حسابكِ في Claude (ونسخة في المتصفح)'}}}catch(e){col=null;cloudFail=true}
const h=location.hash.slice(1);if(PAGES[h]&&!['goal','project','settings'].includes(h))page=h;render(true);
if(DEF.blank&&!cfg().onboarded)onboard();
document.addEventListener('visibilitychange',async()=>{if(!document.hidden&&col&&!dlg().open&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)){try{await pull();render()}catch(e){}}})})();
