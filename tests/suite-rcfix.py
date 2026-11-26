"""Release-check fixes (lane 9): one check per defect the independent release check found.
1 hollow saved state, 2 + sheet fits the screen, 3 due re-check on first Home render, 4 key-feature items of combined
patterns, 5 portfolio = competency map, 6 severity chip never clipped, 7 tour name + baseline minutes, 8 small items.
Usage: python3 tests/suite-rcfix.py <port>"""
import sys,os,json,time,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from dshelp import INIT,ready,settle,Check
from playwright.sync_api import sync_playwright
port=sys.argv[1];U='http://127.0.0.1:%s/index.html'%port;K='sinus-ecg-v1'
C=Check('RCFIX')
DAY=864e5
def seed(n=45,look='pixel',days=1,pat='af',extra=None):
    now=time.time()*1000;log=[]
    for i in range(n):
        d=(i%days) if days>1 else 0
        log.append([now-d*DAY-(i+1)*60000,pat,1 if i%4 else 0,3000,0,'q','t'])
    log.sort(key=lambda r:r[0])
    s={'ui':{'look':look,'lookV':2,'tour':1},'v':2,'xp':0,'mx':{'log':log},'stats':{pat:{'n':n,'c':sum(r[2] for r in log)}},'studied':{pat:1}}
    if extra:s.update(extra)
    return s
def ctx_with(b,state,w=390,h=844,init=None):
    mob=w<500
    ctx=b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob)
    if init:ctx.add_init_script(init)
    if state is not None:
        ctx.add_init_script("try{if(!sessionStorage.getItem('__seeded')){sessionStorage.setItem('__seeded','1');localStorage.setItem('%s',%s);}}catch(e){}"%(K,json.dumps(json.dumps(state))))
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    return ctx,pg,errs
def ev(pg,js):return pg.evaluate("s=>SINUS_RC.ev(s)",js)
def idb_core(pg):
    return pg.evaluate("""k=>new Promise((res,rej)=>{const r=indexedDB.open('sinus-devstore',1);r.onupgradeneeded=()=>{r.result.createObjectStore('slots',{keyPath:'id'});};
      r.onsuccess=()=>{const db=r.result;const t=db.transaction('slots','readonly'),st=t.objectStore('slots'),o={};
        ['A','B'].forEach(s=>{const q=st.get(k+'|'+s);q.onsuccess=()=>{const x=q.result;o[s]=x?(()=>{try{const j=JSON.parse(x.raw);return j.mx&&j.mx.log?j.mx.log.length:0;}catch(e){return -1;}})():null;};});
        t.oncomplete=()=>{db.close();res(o);};};r.onerror=()=>rej(r.error);})""",K)
def answers(pg):return ev(pg,"(mxS().log||[]).length")

with sync_playwright() as p:
    b=p.chromium.launch()

    # ---- 1. a well-formed but emptied saved state never wipes progress ----
    ctx,pg,errs=ctx_with(b,seed(45),init=INIT);pg.goto(U);ready(pg)
    ev(pg,"(save(),1)");settle(pg);ev(pg,"(S.dsTest='x',save(),1)");settle(pg)
    o=idb_core(pg);C.ok(o['A']==45 and o['B']==45,'1: both device-store slots hold the 45 answers (%r)'%o)
    for bad in ('{}','{"xp":0}'):
        pg.evaluate("([k,v])=>{sessionStorage.setItem('__loads','0');localStorage.setItem(k,v)}",[K,bad])
        pg.reload();ready(pg);pg.wait_for_timeout(700);ready(pg)
        C.ok(answers(pg)==45,'1: localStorage set to %s → the 45 answers come back (got %r)'%(bad,answers(pg)))
        ev(pg,"(save(),1)");settle(pg);o=idb_core(pg)
        C.ok(o['A']==45 and o['B']==45,'1: after %s and the next save, neither slot is emptied (%r)'%(bad,o))
        C.ok(pg.evaluate("()=>+sessionStorage.getItem('__loads')")<=2,'1: restored with at most one extra reload')
    # a write of an emptied state (no reset) is refused by the device store
    ev(pg,"(Object.keys(S).forEach(k=>delete S[k]),S.xp=0,save(),1)");settle(pg);ev(pg,"(S.xp=0,save(),1)");settle(pg)
    o=idb_core(pg);C.ok(o['A']==45 and o['B']==45,'1: an emptied state is never written over the slots without Reset (%r)'%o)
    # Reset all progress still erases (tombstone)
    pg.evaluate("()=>sessionStorage.setItem('__loads','0')");ev(pg,"(openSettings(),1)");pg.wait_for_selector('#rstBtn')
    pg.click('#rstBtn');
    with pg.expect_navigation():pg.click('#rstBtn')
    ready(pg);pg.wait_for_timeout(800);ready(pg)
    C.ok(answers(pg)==0,'1: Reset all progress still erases everything (answers %r)'%answers(pg))
    ev(pg,"(save(),1)");settle(pg);o=idb_core(pg);C.ok(not o['A'] and not o['B'],'1: after Reset the slots hold no answers (%r)'%o)
    C.ok(not errs,'1: no page errors %r'%errs[:2]);ctx.close()

    # ---- 2. the + sheet fits the viewport and scrolls (wheel, keyboard) in every look ----
    for (w,h) in ((390,844),(1280,800)):
        for look in ('pixel','classic','night'):
            ctx,pg,errs=ctx_with(b,seed(45,look=look),w,h);pg.goto(U);pg.wait_for_selector('.h2-plus',timeout=8000);pg.wait_for_timeout(400)
            pg.click('.h2-plus');pg.wait_for_selector('.kit-sheet');pg.wait_for_timeout(350)
            r=pg.evaluate("()=>{const s=document.querySelector('.kit-sheet');const b=s.getBoundingClientRect();const it=[...s.querySelectorAll('.it')].find(x=>/Today.s mix/.test(x.textContent));const ib=it?it.getBoundingClientRect():null;return {top:b.top,bot:b.bottom,ih:innerHeight,sh:s.scrollHeight,ch:s.clientHeight,ov:getComputedStyle(s).overflowY,mix:ib?ib.top:null}}")
            tag='2: %dx%d %s'%(w,h,look)
            C.ok(r['top']>=0 and r['bot']<=r['ih']+1,'%s sheet inside the screen (top %.0f, bottom %.0f of %d)'%(tag,r['top'],r['bot'],r['ih']))
            C.ok(r['mix'] is not None and r['mix']>=0,'%s "Today’s mix" on screen (top %r)'%(tag,r['mix']))
            if r['sh']>r['ch']+1:
                box=pg.evaluate("()=>{const b=document.querySelector('.kit-sheet').getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]}")
                pg.mouse.move(box[0],box[1]);pg.mouse.wheel(0,600);pg.wait_for_timeout(300)
                C.ok(pg.evaluate("document.querySelector('.kit-sheet').scrollTop")>0,'%s wheel scrolls the sheet'%tag)
                pg.evaluate("document.querySelector('.kit-sheet').scrollTop=0")
            pg.evaluate("()=>{const c=document.querySelector('.kit-sheet .cancel');c.focus();}");pg.wait_for_timeout(250)
            cb=pg.evaluate("()=>{const b=document.querySelector('.kit-sheet .cancel').getBoundingClientRect();return [b.top,b.bottom,innerHeight]}")
            C.ok(cb[0]>=0 and cb[1]<=cb[2]+1,'%s keyboard focus on the last control brings it on screen (%r)'%(tag,cb))
            C.ok(not errs,'%s no page errors %r'%(tag,errs[:2]));ctx.close()

    # ---- 3. a due mastery re-check shows in "Needs you" on the first render ----
    now=time.time()*1000;log=[]
    for d in range(3):
        for k in range(6):log.append([now-(12-d)*DAY+k*60000,'af',1,3000,0,'q','t'])
    st={'ui':{'look':'pixel','lookV':2,'tour':1},'v':2,'mx':{'log':log},'stats':{'af':{'n':18,'c':18}},'studied':{'af':1}}
    ctx,pg,errs=ctx_with(b,st);pg.goto(U);pg.wait_for_selector('.h2-needs',timeout=8000)
    due=ev(pg,"SINUS_LEARN.due()")
    C.ok('af' in due,'3: seed makes AF mastered with a due re-check (%r)'%due)
    if pg.query_selector('[data-h2more]'):pg.click('[data-h2more]');pg.wait_for_timeout(200)
    t=pg.inner_text('.h2-needs')
    C.ok('re-check' in t,'3: first Home render lists the re-check: %r'%t[:200])
    C.ok(not errs,'3: no page errors %r'%errs[:2]);ctx.close()

    # ---- 4. key-feature items of combined patterns: the right line clinches it, no distractor is true ----
    ctx,pg,errs=ctx_with(b,seed(3));pg.goto(U+'#quiz');pg.wait_for_selector('#qOpts .opt',timeout=8000)
    res=ev(pg,"""(()=>{const out=[];const ids=['infchb','infpost','antlat','rvmi','bifasc','rbbblpfb','trifasc','pacedmi','sgarbossa','lvhstemi','afslow','afbbb','svtab','vtcf'];for(const id of ids){const p=PAT[id];const o=[id].concat((p.cx||[]).filter(x=>PAT[x]&&x!==id)).slice(0,4);
       Q.cur=p;Q.opts=o.slice();const ok=ln_fmtFeature(p);const rows=[...document.querySelectorAll('#qOpts .ln-fopt')].map(b=>[b.dataset.ans,b.textContent.replace(/^\\d/,'')]);out.push({id,ok,rows});}return out;})()""")
    m={x['id']:x for x in res}
    ic=m.get('infchb',{})
    right=[r[1] for r in ic.get('rows',[]) if r[0]=='infchb']
    C.ok(right and 'unrelated to the QRS' in right[0] and 'escape' in right[0],'4: infchb key feature is AV dissociation (%r)'%right)
    C.ok(not any('III greater than II' in r[1] for r in ic.get('rows',[])),'4: "STE in III greater than II" is not a distractor for infchb (%r)'%ic.get('rows'))
    C.ok(not any(r[1].startswith('ST elevation in II, III and aVF') for r in ic.get('rows',[]) if r[0]!='infchb'),'4: no inferior-STE line offered as a wrong answer for infchb')
    for x in res:
        C.ok(x['ok'] and len(x['rows'])>=3 and len(set(r[1] for r in x['rows']))==len(x['rows']),'4: %s builds a key-feature item with distinct lines'%x['id'])
    # a part on screen: the combined option shows what it adds (false on the part's ECG)
    ev(pg,"(Q.cur=PAT.inf,Q.opts=['inf','infchb','rvmi','ber'],ln_fmtFeature(PAT.inf),1)")
    rows=pg.evaluate("[...document.querySelectorAll('#qOpts .ln-fopt')].map(b=>[b.dataset.ans,b.textContent])")
    C.ok(any(r[0]=='infchb' and 'unrelated to the QRS' in r[1] for r in rows),'4: on an inferior STEMI, the infchb option shows AV dissociation (%r)'%rows)
    C.ok(not errs,'4: no page errors %r'%errs[:2]);ctx.close()

    # ---- 5. portfolio numbers = competency map; plurals ----
    ctx,pg,errs=ctx_with(b,seed(45),1280,800);pg.goto(U+'#concept-path');pg.wait_for_selector('.cu-big',timeout=8000)
    mt=pg.inner_text('.cu-big');mtot=int(re.search(r'of (\d+) patterns',mt).group(1))
    tiers=ev(pg,"CU_LV.map(L=>cuLvStats(L.n).n)")
    pg.goto(U+'#concept-portfolio');pg.wait_for_selector('#d17Pf',timeout=8000);pt=pg.inner_text('#d17Pf')
    mm=re.search(r'of (\d+) patterns met',pt);C.ok(mm and int(mm.group(1))==mtot,'5: portfolio total %s = competency map total %d'%(mm and mm.group(1),mtot))
    pts=[int(x) for x in re.findall(r'\d+ of (\d+)',pg.inner_text('#d17Pf .d17-tiers'))]
    C.ok(pts==tiers,'5: portfolio tiers %r = map tiers %r'%(pts,tiers))
    C.ok('1 day of practice' in pt and 'days of practice' not in pt.replace('1 day of practice',''),'5: "1 day of practice" (not "1 days")')
    pg.goto(U+'#concept-weekly');pg.wait_for_timeout(1200);wt=pg.inner_text('main')
    C.ok('From 45 quiz answers.' in wt,'5: weekly review says "From 45 quiz answers." (%r)'%re.findall(r'From [^\n]*',wt)[:1])
    C.ok(not errs,'5: no page errors %r'%errs[:2]);ctx.close()

    # ---- 6. the severity chip in quiz feedback is never clipped ----
    for (w,h,look) in ((390,844,'pixel'),(390,844,'night'),(2560,1440,'classic'),(1280,800,'classic')):
        for pid in ('nsr','preaf'):
            ctx,pg,errs=ctx_with(b,seed(3,look=look),w,h);pg.goto(U+'#quiz');pg.wait_for_selector('#qOpts',timeout=8000);pg.wait_for_timeout(300)
            for tr in range(4):
                ev(pg,"(LN_TEST.famRate=0,Q.only='%s',Q.cur=null,Q.exam=null,nextQ(),1)"%pid);pg.wait_for_timeout(400)
                pg.evaluate("()=>{const b=document.querySelector('#qOpts [data-ans]');if(b)b.click();}")
                try:pg.wait_for_selector('#qFb .dchip',timeout=2500);break
                except Exception:print('   (retry: %r)'%pg.evaluate("document.querySelector('#qOpts').innerHTML.slice(0,200)"))
            r=pg.evaluate("()=>{const c=document.querySelector('#qFb .dchip');const b=c.getBoundingClientRect();return {sw:c.scrollWidth,cw:c.clientWidth,r:b.right,iw:innerWidth,t:c.textContent,fb:c.closest('.fb').getBoundingClientRect().right}}")
            C.ok(r['sw']<=r['cw']+1 and r['r']<=r['fb']+1,'6: %dpx %s %s chip "%s" fully shown (%d/%d)'%(w,look,pid,r['t'],r['sw'],r['cw']))
            C.ok(not errs,'6: no page errors %r'%errs[:2]);ctx.close()

    # ---- 7. tour: the name shows on Home at once; baseline minutes agree ----
    ctx,pg,errs=ctx_with(b,{'ui':{'look':'pixel','lookV':2}});pg.goto(U);pg.wait_for_selector('.h2-hi',timeout=8000)
    home_fresh=pg.inner_text('#v-learn');hm=re.search(r'about (\d+) minutes',home_fresh,re.I)
    ev(pg,"(d17Tour(true),1)");pg.wait_for_selector('#d17TName');pg.fill('#d17TName','Amira');pg.click('[data-d17next]');pg.wait_for_timeout(200)
    for i in range(2):pg.click('[data-d17next]');pg.wait_for_timeout(150)
    tt=pg.inner_text('#d17Tour');tm=re.search(r'about (\d+) minutes',tt,re.I)
    C.ok(hm and tm and hm.group(1)==tm.group(1)==str(ev(pg,'MK_BASE')),'7: tour (%s) and Home (%s) agree on the baseline minutes'%(tm and tm.group(1),hm and hm.group(1)))
    pg.click('[data-d17end]');pg.wait_for_timeout(300)
    C.ok('Amira' in pg.inner_text('.h2-hi'),'7: the name typed in the tour is on Home without a reload (%r)'%pg.inner_text('.h2-hi'))
    C.ok(not errs,'7: no page errors %r'%errs[:2]);ctx.close()

    # ---- 8. small items ----
    ctx,pg,errs=ctx_with(b,seed(3));pg.goto(U+'#quiz');pg.wait_for_selector('#qOpts [data-ans]',timeout=8000)
    pg.evaluate("()=>document.querySelector('#qOpts [data-ans]').click()");pg.wait_for_timeout(200)
    ev(pg,"(nextQ(),1)");pg.wait_for_timeout(200);t0=pg.inner_text('#qTitle')
    pg.reload();pg.wait_for_selector('#qOpts [data-ans]',timeout=8000);pg.wait_for_timeout(300);t1=pg.inner_text('#qTitle')
    C.ok(t0==t1 and t0!='Case 1','8: reload mid-quiz keeps the counter (%r → %r)'%(t0,t1))
    ev(pg,"(openSettings(),1)");pg.wait_for_selector('#clNow',timeout=5000)
    if pg.is_disabled('#clNow'):pg.click('#clOn');pg.wait_for_timeout(200)
    pg.click('#clNow');pg.wait_for_timeout(300)
    tv=pg.evaluate("()=>{const t=document.getElementById('toast');return t&&!t.hidden?t.textContent:''}")
    C.ok('Connect Google Drive first' in tv,'8: Send now signed out shows a toast (%r)'%tv)
    pg.goto(U+'#lesson-af');pg.wait_for_selector('.rlc',timeout=10000)
    labs=pg.evaluate("[...document.querySelectorAll('.rlc .mono')].map(e=>e.textContent)")
    C.ok(len(labs)==len(set(labs)),'8: AF lesson lists each real recording once (%r)'%labs)
    C.ok(not errs,'8: no page errors %r'%errs[:2]);ctx.close()
    b.close()
sys.exit(C.done())
