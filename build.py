import pathlib,re,shutil,hashlib
import os
os.chdir(pathlib.Path(__file__).parent)
S=pathlib.Path('src');O=pathlib.Path('app')
r=lambda f:(S/f).read_text()
def sub(s,a,b,n=1):
    assert a in s,a; return s.replace(a,b) if n==0 else s.replace(a,b,n)
core=r('core.js')
core=sub(core,"const LS='my2027';","let LS='planner2027';")
core=sub(core,'/*DEFAULTS*/null',"{blank:true,habits:[],work:[],side:[],travel:[],goals:[],rewards:[],skills:[],piggy:[]}")
core=core.replace("'حسابكِ في Claude (ونسخة في المتصفح)'","'حسابك (ونسخة على هذا الجهاز)'").replace('تعذّر آخر حفظ في الحساب، محفوظ في المتصفح','محفوظ على هذا الجهاز وسيتزامن لاحقاً')
app=r('app.js'); app=app[:app.index("(async()=>{$('#app')")]
views=''.join(r(f) for f in ['art.js','views.js','views2.js'])
views=sub(views,'<div class="m">المرحلي <bdi>${c.goal1}</bdi>، النهائي <bdi>${c.goal2}</bdi> كجم، وتقدرين تعدلينهم من الإعدادات.</div>','<div class="m">${c.goal1||c.goal2?`المرحلي <bdi>${c.goal1||\'—\'}</bdi>، النهائي <bdi>${c.goal2||\'—\'}</bdi> كجم. `:\'\'}تقدرين تحددين هدف الوزن من الإعدادات.</div>')
js=core+views+app+pathlib.Path('src/boot.js').read_text()
(O/'app.js').write_text(js)
(O/'style.css').write_text(":root{padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px)}\n"+r('style.css')+pathlib.Path('src/auth.css').read_text())
(O/'index.html').write_text('''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>بلانر 2027</title>
<meta name="theme-color" content="#E83E91">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/192.png">
<link rel="apple-touch-icon" href="icons/180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@500;700;800&family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
</head>
<body>
<nav id="nav" aria-label="التنقل"></nav><main id="app"></main><dialog id="dlg"></dialog><div id="toast" role="status" hidden></div>
<script src="vendor/supabase.js"></script>
<script src="config.js"></script>
<script src="app.js"></script>
</body>
</html>
''')
# app/vendor/supabase.js is the committed UMD build of @supabase/supabase-js 2
ver=hashlib.sha1(b''.join((O/f).read_bytes() for f in ['app.js','style.css','index.html'])).hexdigest()[:8]
(O/'sw.js').write_text('''const V='planner-%s';
const SHELL=['./','index.html','style.css','app.js','config.js','vendor/supabase.js','manifest.webmanifest','privacy.html','icons/192.png','icons/512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* network first so updates arrive; cache when offline. Only this site and the fonts: account data is never cached here. */
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!(u.origin===location.origin||/^fonts\\.(googleapis|gstatic)\\.com$/.test(u.hostname)))return;
e.respondWith(fetch(e.request).then(res=>{if(res.ok){const copy=res.clone();caches.open(V).then(c=>c.put(e.request,copy))}return res}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))))});
'''%ver)
