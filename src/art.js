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
