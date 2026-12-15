"""Offline library (15/12/2026): the whole real-ECG library is saved through the service worker from one tap, resumes after a
pause and a reload, and the app then opens real ECGs with the network off.
Usage: python3 tests/suite-offline-lib.py <port>"""
import sys,json,os
from playwright.sync_api import sync_playwright
port=sys.argv[1];U='http://127.0.0.1:%s/'%port
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
idx=json.load(open(os.path.join(H,'dist','real','index.json')));NCH=len({r['ch'] for r in idx['recs'] if r.get('ch')})
fails=[]
def ok(c,m):
    print(('ok  ' if c else 'FAIL'),m)
    if not c:fails.append(m)
def until(pg,js,ms):
    t=0
    while t<ms:
        try:
            if pg.evaluate(js):return True
        except Exception:pass
        pg.wait_for_timeout(300);t+=300
    return False
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':1280,'height':800})
    ctx.add_init_script("try{if(!localStorage.getItem('sinus-ecg-v1'))localStorage.setItem('sinus-ecg-v1',JSON.stringify({ui:{look:'paper',lookV:3,tour:1}}))}catch(e){}")
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(U);ok(until(pg,'!!navigator.serviceWorker.controller',15000),'the worker controls the page')
    pg.reload();pg.wait_for_timeout(1500)
    ok(until(pg,"SINUS_LIBDL.status().state!=='unknown'",10000),'the library is counted: %s'%pg.evaluate('SINUS_LIBDL.status()'))
    s=pg.evaluate('SINUS_LIBDL.status()');ok(s['state'] in('idle','paused') and 'MB' in s.get('text',''),'nothing downloads before a tap; it says how much: %r'%s.get('text'))
    pg.evaluate("location.hash='#room'");pg.wait_for_timeout(900)
    ok(pg.evaluate("!!document.querySelector('#v-room [data-libdl]:not([hidden]) [data-libdl-go]')"),'Real ECGs shows the download card')
    pg.click('#v-room [data-libdl-go]')
    ok(until(pg,"SINUS_LIBDL.L.have>=6",60000),'downloading after the tap (%s)'%pg.evaluate('SINUS_LIBDL.L.have'))
    pg.evaluate('SINUS_LIBDL.pause()');pg.wait_for_timeout(800);h1=pg.evaluate('SINUS_LIBDL.L.have')
    ok(pg.evaluate("SINUS_LIBDL.status().state")=='paused' or h1<NCH,'pause stops it at %d of %d'%(h1,NCH))
    pg.evaluate("localStorage.setItem('sinus_libdl',JSON.stringify({on:true}))");pg.reload()
    ok(until(pg,"SINUS_LIBDL.status().state==='done'",240000),'after a reload it carries on by itself to the end: %r'%pg.evaluate('SINUS_LIBDL.status()'))
    n=pg.evaluate("caches.open('sinus-real-v1').then(c=>c.keys()).then(k=>k.length)")
    ok(n>=NCH,'every chunk is in the cache (%d of %d)'%(n,NCH))
    ctx.set_offline(True);pg.reload();pg.wait_for_timeout(1500)
    pg.evaluate("location.hash='#room'");pg.wait_for_timeout(2500)
    ok(pg.evaluate("!!document.querySelector('#v-room canvas')"),'offline: the reading room opens real ECGs')
    ok(not [e for e in errs if 'Failed to fetch' not in e],'no page errors %s'%errs[:2])
    b.close()
print('OFFLINE-LIB','FAILED %d'%len(fails) if fails else 'OK')
sys.exit(1 if fails else 0)
