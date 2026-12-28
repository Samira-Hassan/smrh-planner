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
