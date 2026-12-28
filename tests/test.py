import subprocess,time,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8765','-d',str(__import__('pathlib').Path(__file__).resolve().parent.parent/'app')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
# in-memory stand-in for the Supabase client, persisted in localStorage
MOCK="""(()=>{const g=k=>JSON.parse(localStorage.getItem(k)||'null'),s=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
window.supabase={createClient:()=>({auth:{onAuthStateChange(){},resetPasswordForEmail:async()=>({}),updateUser:async()=>{localStorage.setItem('m_pw','1');return{}},getSession:async()=>({data:{session:g('m_s')}}),
signInWithPassword:async({email})=>{const x={user:{id:email,email}};s('m_s',x);return{data:{session:x}}},signUp:async function(a){return this.signInWithPassword(a)},signOut:async()=>{localStorage.removeItem('m_s');return{}}},
from:()=>({select:()=>({eq:(c,u)=>({order:()=>({range:async()=>({data:Object.values(g('m_db')||{}).filter(r=>r.user_id==u)})})})}),upsert:async r=>{const d=g('m_db')||{};d[r.user_id+r.key]=r;s('m_db',d);return{}}}),rpc:async()=>({})})}})()"""
errs=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def page(cloud,w=360):
        c=b.new_context(service_workers='allow' if not cloud else 'block',viewport={'width':w,'height':740});pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        if not cloud: c.route('**/config.js',lambda r:r.fulfill(body='window.PLANNER_CONFIG={}',content_type='text/javascript'))
        if cloud:
            c.route('**/vendor/supabase.js',lambda r:r.fulfill(body=MOCK,content_type='text/javascript'))
            c.route('**/config.js',lambda r:r.fulfill(body='window.PLANNER_CONFIG={supabaseUrl:"x",supabaseKey:"y"}',content_type='text/javascript'))
        pg.goto('http://localhost:8765/');return c,pg
    c,pg=page(False);pg.wait_for_selector('dialog[open] #ob-name')
    pg.evaluate("closeSheet();setc('onboarded',true);setd('water',2)");pg.reload();pg.wait_for_selector('.hero');assert pg.evaluate("day().water")==2
    pg.evaluate("navigator.serviceWorker.ready");pg.reload();pg.wait_for_selector('.hero');c.set_offline(True);pg.reload();pg.wait_for_selector('.hero');assert pg.evaluate("day().water")==2;print('local + offline ok')
    pg.screenshot(path='/tmp/pwa.png');c.close()
    c,pg=page(True);pg.wait_for_selector('#auth')
    pg.evaluate("setd('water',3)")
    def login(e): pg.fill('#auth [name=email]',e);pg.fill('#auth [name=password]','12345678');pg.click('#asend');pg.wait_for_timeout(900)
    pg.screenshot(path='/tmp/auth.png');pg.click('#asend');assert pg.is_visible('#amsg')
    pg.fill('#auth [name=email]','a@x.com');pg.click('[data-mode=up]');pg.fill('#auth [name=password]','123');pg.click('#asend');assert '8' in pg.inner_text('#amsg') and pg.input_value('#auth [name=email]')=='a@x.com'
    login('a@x.com');assert pg.evaluate("day().water")==3,'guest data moved'
    pg.evaluate("closeSheet();setc('onboarded',true)");pg.wait_for_timeout(900)
    pg.evaluate("go('settings')");pg.click('[data-a=logout]');pg.wait_for_timeout(600);assert not pg.evaluate("day().water"),'cleared after logout'
    pg.evaluate("closeSheet();go('settings')");pg.click('[data-a=login]');login('b@x.com');assert not pg.evaluate("day().water"),'isolation'
    pg.evaluate("closeSheet();go('settings')");pg.click('[data-a=logout]');pg.wait_for_timeout(600)
    pg.evaluate("closeSheet();go('settings')");pg.click('[data-a=login]');login('a@x.com');assert pg.evaluate("day().water")==3,'restored';
    pg.goto('about:blank');pg.goto('http://localhost:8765/#access_token=x&type=recovery');pg.wait_for_selector('#np');pg.fill('#np [name=password]','abcdefgh');pg.click('#np button');pg.wait_for_timeout(300);assert pg.evaluate("localStorage.m_pw")=='1'
    print('accounts + recovery ok');c.close();b.close()
finally: srv.terminate()
print(errs)
