"""Lane 6: scores show no band until settled (Tools), and the mock exam gives a tier only with high evidence.
Usage: python3 tests/suite-learning-settle.py <port>"""
import sys
from playwright.sync_api import sync_playwright
port=sys.argv[1];U='http://127.0.0.1:%s/index.html'%port
fails=[];ok=0
def check(c,m):
    global ok
    if c:ok+=1
    else:fails.append(m);print('FAIL',m)
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    ctx.add_init_script("try{if(!localStorage.getItem('sinus-ecg-v1'))localStorage.setItem('sinus-ecg-v1',JSON.stringify({ui:{look:'pixel',lookV:2,tour:1}}))}catch(e){}")
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.goto(U);pg.wait_for_timeout(1500);E=pg.evaluate
    def open_(h):
        E("location.hash='#plan'");pg.wait_for_timeout(150);E("h=>{location.hash=h}",h);pg.wait_for_timeout(500)
    def setrange(k,v):
        E("([k,v])=>{const r=document.querySelector('.tk-sl[data-k=\"'+k+'\"] input[type=range]');r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}));}",[k,v])
    try:
        # ---- Sgarbossa / Smith ----
        open_('#concept-sgarb')
        check(pg.locator('#sgr [data-ln-settle]').count()==1,'Sgarbossa: no verdict before anything is answered')
        pg.click('[data-ln-sg="0"][data-v="1"]');pg.wait_for_timeout(100)
        check(pg.locator('#sgr [data-ln-settle]').count()==0 and 'Criteria met' in pg.inner_text('#sgr'),'Sgarbossa: one concordant STE settles it positive before the rest is answered')
        open_('#concept-sgarb')
        for i in range(3):pg.click('[data-ln-sg="%d"][data-v="0"]'%i);pg.wait_for_timeout(60)
        check(pg.locator('#sgr [data-ln-settle]').count()==1,'Sgarbossa: three Nos with Smith unmeasured is still open')
        pg.fill('#sgs','20');pg.fill('#sge','3');pg.wait_for_timeout(100)
        check(pg.locator('#sgr [data-ln-settle]').count()==0 and 'not met' in pg.inner_text('#sgr'),'Sgarbossa: all answered (ratio 15%) shows not met')
        pg.fill('#sge','6');pg.wait_for_timeout(100)
        check('Criteria met' in pg.inner_text('#sgr'),'Sgarbossa: Smith ratio 30% turns it positive')
        open_('#concept-sgarb')
        for i in range(3):pg.click('[data-ln-sg="%d"][data-v="0"]'%i)
        pg.click('[data-ln-sgskip]');pg.wait_for_timeout(100)
        check(pg.locator('#sgr [data-ln-settle]').count()==0 and 'not met' in pg.inner_text('#sgr'),'Sgarbossa: “no discordant STE to measure” answers the Smith item')
        # ---- LVH & RVH ----
        open_('#concept-toollvh')
        out=pg.locator('#tk_lvhOut')
        check(out.get_attribute('data-ln-settled')=='000' and out.locator('[data-ln-settle]').count()==2,'LVH: no verdicts while every item is open')
        check('not set' in pg.locator('.tk-sl[data-k="sv1"] output').inner_text(),'LVH: sliders start as not set')
        pg.click('.tk-segrow[data-k="strain"] .tool[data-v="1"]');setrange('sv1',25);setrange('rv56',25);pg.wait_for_timeout(150)
        s=out.get_attribute('data-ln-settled');n=int(out.get_attribute('data-ln-open'))
        check(s[0]=='1' and n>0 and 'suggests left ventricular hypertrophy' in out.inner_text().lower(),'LVH: Sokolow-Lyon met plus strain settles the LV verdict early (%s, %d open)'%(s,n))
        rer=out.locator('.tk-cr[data-ln-settled="0"]')
        check(rer.count()==1 and 'possible' in rer.inner_text(),'LVH: Romhilt-Estes shows a points range while unsettled')
        open_('#concept-toollvh')
        for sg in pg.locator('.tk-segrow').all():sg.locator('.tool').first.click()
        for sl in pg.locator('.tk-sl').all():
            k=sl.get_attribute('data-k');sl.locator('.tk-pm[data-d="1"]').click();sl.locator('.tk-pm[data-d="-1"]').click()
        pg.wait_for_timeout(150)
        check(out.get_attribute('data-ln-settled')=='111' and out.get_attribute('data-ln-open')=='0' and out.locator('.tk-verdict').count()==2,'LVH: every item answered shows both verdicts')
        v=E("(()=>{const o={};document.querySelectorAll('.tk-sl').forEach(s=>o[s.dataset.k]=+s.querySelector('input').value);document.querySelectorAll('.tk-segrow').forEach(s=>{const b=s.querySelector('.tool[aria-pressed=\"true\"]');o[s.dataset.k]=b?b.dataset.v:null});return SINUS_LEARN.settle.lvh(o)})()")
        txt=out.locator('.tk-verdict').first.inner_text().lower()
        want={'bad':'suggests left','one':'one criterion','good':'no lvh'}[v['lv']]
        check(want in txt,'LVH: the settle rules agree with the tool’s own verdict (%s vs %r)'%(v['lv'],txt[:60]))
        # ---- pre-test ----
        open_('#concept-toolpretest')
        po=pg.locator('#tk_ptOut')
        check(po.get_attribute('data-ln-settled')=='0' and po.locator('[data-ln-settle]').count()==1,'pre-test: no band before the finding and pre-test are set')
        setrange('pre',1);pg.wait_for_timeout(120)
        check(po.get_attribute('data-ln-settled')=='1','pre-test: at 1% every possible finding still lands “very unlikely”, so it settles')
        setrange('pre',50);pg.wait_for_timeout(120)
        check(po.get_attribute('data-ln-settled')=='0','pre-test: at 50% the unknown finding keeps it open')
        pg.locator('.tk-finds .tool').first.click();pg.wait_for_timeout(120)
        check(po.get_attribute('data-ln-settled')=='1' and 'after' in po.inner_text().lower(),'pre-test: finding and pre-test answered shows the result')
        # ---- athlete & OH screen ----
        open_('#concept-toolscreen')
        res=pg.locator('.d16-res')
        check(res.get_attribute('data-ln-settled')=='0' and res.locator('.d16-verdict').count()==0,'screen: no outcome before the findings are reviewed')
        pg.click('[data-it="a_lbbb"]');pg.wait_for_timeout(120)
        check(res.get_attribute('data-ln-settled')=='1' and 'Abnormal' in res.inner_text(),'screen: one abnormal finding settles it abnormal at once')
        pg.click('[data-it="a_lbbb"]');pg.wait_for_timeout(120)
        check(res.get_attribute('data-ln-settled')=='0','screen: untick it and it is open again')
        for k in ['b','a','rf']:pg.click('[data-ln-none="%s"]'%k);pg.wait_for_timeout(80)
        check(res.get_attribute('data-ln-settled')=='0','screen: the QTc is still open')
        pg.fill('#d16Qtc','420');pg.wait_for_timeout(150)
        check(res.get_attribute('data-ln-settled')=='1' and 'Normal' in res.inner_text() and res.locator('#d16Line').count()==1,'screen: everything reviewed shows a normal result and the report line')
        # ---- mock exam: no tier without high evidence ----
        open_('#concept-mock');pg.click('[data-mkgo="base"]');pg.wait_for_timeout(700)
        for i in range(10):
            pg.wait_for_selector('[data-mka]:not([disabled])',timeout=8000);pg.locator('[data-mka]').first.click();pg.wait_for_timeout(450)
        pg.wait_for_timeout(500)
        big=pg.locator('.d17-big')
        check(big.count()==1 and 'No tier yet' in big.inner_text() and 'Not enough evidence yet' in big.inner_text(),'mock: a tier is withheld with low evidence')
        check(E("SINUS_LEARN.ready().all.band")!='high','mock: overall evidence is not high after 10 answers on one day')
        check('Not enough evidence yet' in (pg.locator('.d17-hist').text_content() or ''),'mock: the history row says not enough evidence')
    except Exception as ex:
        check(False,'suite crashed: %s'%str(ex)[:400])
    check(not errs,'no page errors (%s)'%errs[:2])
    b.close()
print('%d checks passed'%ok)
print('SUITE learning-settle','FAILED %d'%len(fails) if fails else 'OK')
sys.exit(1 if fails else 0)
