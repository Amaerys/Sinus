"""Lane 6 learning engine: a learner simulated over 130 days with a pinned clock.
Checks mastery (earned, kept by passing re-checks at 7/14/30/60/120 days, lost by failing or missing one), the Home re-check
need, the Round's due leg, the family question, the format ladder with typed answers, the repair sheet for a leech,
evidence bands on Home and fading hints in Measure and the Caliper challenge. Usage: python3 tests/suite-learning-sim.py <port>"""
import sys,datetime,re
from playwright.sync_api import sync_playwright
port=sys.argv[1];U='http://127.0.0.1:%s/index.html'%port
fails=[];notes=[]
def check(cond,msg):
    (notes if cond else fails).append(msg)
    if not cond:print('FAIL',msg)
T0=datetime.datetime(2026,1,5,10,0,0)
def day(n):return T0+datetime.timedelta(days=n)
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':1280,'height':800})
    ctx.add_init_script("try{if(!localStorage.getItem('sinus-ecg-v1'))localStorage.setItem('sinus-ecg-v1',JSON.stringify({ui:{look:'pixel',lookV:3,tour:1,urgFirst:false}}))}catch(e){}")
    pg=ctx.new_page();errs=[]
    try:
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        pg.clock.install(time=day(0))
        pg.goto(U);pg.wait_for_timeout(1500)
        E=pg.evaluate
        def at(n):
            pg.clock.set_system_time(day(n));pg.wait_for_timeout(50)
        def hash(h,w=450):
            if E("location.hash")==h:E("location.hash='#plan'");pg.wait_for_timeout(200)
            E("h=>{location.hash=h}",h);pg.wait_for_timeout(w)
        def quiz_for(pid):
            E("id=>{SINUS_LEARN.test.only=id}",pid);hash('#quiz');E("SINUS_LEARN.test.nextQ()");pg.wait_for_timeout(450)
        def answer(right=True,typed=None,fam=None):
            """answer the current quiz item through the UI; returns the quiz state before answering"""
            q=E("SINUS_LEARN.quiz()");cur=q['cur']
            if q['fam'] and q['fam']['pending']:
                f=fam or E("id=>SINUS_LEARN.family(id)",cur);pg.click('[data-ln-fam="%s"]'%f);pg.wait_for_timeout(80)
            if q['fmt']==2:
                txt=typed if typed is not None else (NAMES[cur] if right else NAMES[WRONG[cur]])
                pg.fill('#lnType',txt);pg.press('#lnType','Enter')
            else:
                target=cur if right else [o for o in q['opts'] if o!=cur][0]
                pg.click('#qOpts [data-ans="%s"]'%target)
            pg.wait_for_timeout(120);return q
        def nxt():
            pg.click('#qNext');pg.wait_for_timeout(420)
        NAMES={}
        WRONG={'af':'flutter','lbbb':'rbbb','vt':'svt','mob2':'mob1'}
        # real names via the lesson title
        def pname(pid):
            hash('#lesson-'+pid,350);return pg.inner_text('#lTitle')
        for k in ['af','flutter','lbbb','rbbb','vt','svt','mob2','mob1']:NAMES[k]=pname(k)

        # ---------- day 0: bands start low, family question, format ladder, typed answers ----------
        at(0)
        E("SINUS_LEARN.test.famRate=0")
        quiz_for('af')
        st=[]
        for i in range(6):
            q=answer(True);st.append(q['fmt']);nxt()
        check(st==[0,0,0,1,1,1],'ladder: af served as recognise ×3 then key feature ×3 (got %s)'%st)
        check(E("SINUS_LEARN.fmt('af')")==2,'ladder: af reaches step 3 (type it) after 6 right in a row')
        q=E("SINUS_LEARN.quiz()");check(q['fmt']==2 and pg.locator('#lnType').count()==1,'ladder: the typed format shows a text box')
        pg.fill('#lnType','atrial fibrilation');pg.press('#lnType','Enter');pg.wait_for_timeout(150)
        fb=pg.inner_text('#qFb')
        check('Forgiven' in fb and 'spelling' in fb and 'Correct' in fb,'typed: a misspelling is accepted and the feedback says what was forgiven')
        nxt()
        pg.fill('#lnType','a flutter');pg.press('#lnType','Enter');pg.wait_for_timeout(150)
        check('This is' in pg.inner_text('#qFb'),'typed: a wrong typed diagnosis is marked wrong')
        check(E("SINUS_LEARN.fmt('af')")==1,'ladder: a miss moves af down one step (to key feature)')
        nxt()
        # family question: rung 2 in the area, rate forced to 1
        E("SINUS_LEARN.test.setRung('atrial',2)");E("SINUS_LEARN.test.famRate=1");E("SINUS_LEARN.test.nextQ()");pg.wait_for_timeout(450)
        q=E("SINUS_LEARN.quiz()")
        check(bool(q['fam'] and q['fam']['pending']) and pg.locator('#lnFam').is_visible() and not pg.locator('#qOpts').is_visible(),'family: asked first, answers hidden until it is named')
        n0=E("SINUS_LEARN.test.log(1)[0]")
        pg.keyboard.press('3')   # wide complex: wrong for AF (narrow irregular)
        pg.wait_for_timeout(150)
        last=E("SINUS_LEARN.test.log(1)[0]")
        check(last[1]=='af' and last[5]=='n' and last[2]==0,'family: a wrong family is logged as source n, not ok (got %s)'%last)
        check(pg.locator('#lnFam.no').is_visible() and 'irregular' in pg.inner_text('#lnFam').lower() and pg.locator('#qOpts').is_visible(),'family: a wrong family shows a short why, then the normal question')
        answer(True);nxt()
        E("SINUS_LEARN.test.famRate=0")
        for i in range(1):answer(True);nxt()    # af: 9 answers today, 8 right... (one wrong typed)
        for pid in ['lbbb','vt']:
            quiz_for(pid)
            for i in range(5):answer(True);nxt()
        check(not E("SINUS_LEARN.info('af').state=='mastered'"),'mastery: not mastered after one day of practice')
        hash('#learn',700)
        ring=pg.locator('.h2-ring[data-ln-band]').filter(has_text='Readiness')
        check(ring.count()>=1 and ring.first.get_attribute('data-ln-band')=='low' and 'not enough evidence yet' in ring.first.inner_text().lower(),'bands: the Readiness ring on Home says not enough evidence yet on day 0')
        pg.locator('.h2-ring').filter(has_text='Readiness').first.click();pg.wait_for_timeout(400)
        ra=pg.locator('#sheetBody .d3-ra[data-d3area="rhythm"]')
        check(ra.count()==1 and ra.get_attribute('data-ln-band')=='low' and 'Not enough evidence yet' in ra.inner_text(),'bands: the readiness sheet shows not enough evidence yet for rhythm')
        pg.keyboard.press("Escape");pg.wait_for_timeout(200)
        rd=E("SINUS_LEARN.ready()");check(rd['areas'][0]['band']=='low' and rd['areas'][0]['score'] is not None,'bands: READY.areas() carries band low with a score')

        # ---------- days 1–2: earn mastery for af, lbbb, vt ----------
        for d in (1,2):
            at(d)
            for pid in ['af','lbbb','vt']:
                quiz_for(pid)
                for i in range(7 if d==1 else 3):
                    answer(True);nxt()
                if d==1:check(E("id=>SINUS_LEARN.info(id).state",pid)!='mastered','mastery: %s not mastered on day 1 (2 days only)'%pid)
        for pid in ['af','lbbb','vt']:
            check(E("id=>SINUS_LEARN.info(id).state",pid)=='mastered','mastery: %s mastered on day 2 (≥15 answers ≥85%% on 3 days)'%pid)
        hash('#lesson-af',500)
        check('Mastered' in pg.inner_text('#lnLesson') and 'Next re-check' in pg.inner_text('#lnLesson'),'lesson: the card shows mastered and the next re-check date')
        hash('#concept-path',800)
        check(pg.locator('.cu-n[data-cu="af"].s3').count()>=1,'map: af shows as mastered on the competency map')

        # ---------- day 8: nothing due; day 9: re-checks due ----------
        at(8);hash('#learn',600)
        check(E("SINUS_LEARN.due()")==[],'re-check: nothing due on day 8')
        at(9);hash('#learn',700)
        due=E("SINUS_LEARN.due()")
        check(sorted(due)==['af','lbbb','vt'],'re-check: af, lbbb and vt due on day 9 (got %s)'%due)
        check('re-check' in pg.inner_text('.h2-needs'),'Home: due re-checks appear in Needs you')
        hash('#concept-round',600)
        di=E("SINUS_LEARN.test.dueIds()")
        check(all(x in di for x in due),'Round: due re-checks join the due-reviews list on the Round page')
        hash('#concept-path',700)
        check(pg.locator('.cu-n[data-cu="af"] .ln-rc').count()>=1,'map: a re-check mark on af')
        def recheck(pid,pass_=True):
            hash('#concept-recheck',500);pg.click('[data-ln-rc="%s"]'%pid);pg.wait_for_timeout(300)
            n=0
            while E("SINUS_LEARN.rc()") and n<8:
                r=E("SINUS_LEARN.rc()");it=r['items'][r['i']]
                if pass_ or it!=pid:pg.click('[data-ln-rca="%s"]'%it)
                else:
                    o=pg.locator('[data-ln-rca]:not([data-ln-rca="%s"])'%pid).first;o.click()
                pg.wait_for_timeout(260);n+=1
            return pg.inner_text('#cBody')
        t=recheck('af',True)
        check('still mastered' in t,'re-check: passing af keeps it mastered')
        check(E("SINUS_LEARN.mast().af.step")==1,'re-check: af moves to the day-14 check')
        rcn=E("SINUS_LEARN.test.log(1)[0]");check(rcn[5]=='k','re-check: answers are logged as source k')
        t=recheck('lbbb',False)
        check('Back to solid' in t and E("SINUS_LEARN.info('lbbb').state")=='solid','re-check: failing lbbb drops it to solid')
        hash('#concept-path',700)
        check(pg.locator('.cu-n[data-cu="lbbb"].s3').count()==0,'map: lbbb no longer mastered after a failed re-check')

        # ---------- days 10–12: lbbb earns mastery again from answers after the drop ----------
        for d in (10,11,12):
            at(d);quiz_for('lbbb')
            for i in range(5):answer(True);nxt()
            if d<12:check(E("SINUS_LEARN.info('lbbb').state")!='mastered','mastery: lbbb not back before 3 days since the drop (day %d)'%d)
        check(E("SINUS_LEARN.info('lbbb').state")=='mastered','mastery: lbbb mastered again on day 12')

        # ---------- af passes day 16, 32, 62, 122; vt never re-checked → missed ----------
        at(15);check('af' not in E("SINUS_LEARN.due()"),'re-check: af not due on day 15')
        at(16);hash('#learn',500);recheck('af');check(E("SINUS_LEARN.mast().af.step")==2,'re-check: af day-14 check passed')
        at(17);hash('#learn',600)
        check(E("SINUS_LEARN.info('vt').state")=='solid' and E("SINUS_LEARN.mast().vt.why")=='missed','re-check: vt drops to solid when the day-7 re-check is missed (over 7 days late)')
        rd=E("SINUS_LEARN.ready()")
        check(rd['areas'][0]['band']=='high','bands: rhythm area evidence is high by day 17 (got %s)'%rd['areas'][0])
        rb=E("(()=>{const A=SINUS_LEARN.ready().areas.filter(a=>a.score!=null);const o={low:0,medium:1,high:2};return ['low','medium','high'][Math.min(...A.map(a=>o[a.band]))]})()")
        ring=pg.locator('.h2-ring').filter(has_text='Readiness').first;check(ring.get_attribute('data-ln-band')==rb and rb!='low' and ('not enough evidence' in ring.inner_text().lower())==(rb=='low'),'bands: the Readiness ring follows the weakest scored area once evidence grows (%s)'%rb)
        for d,step in ((32,3),(62,4),(122,4)):
            at(d-1);check('af' not in E("SINUS_LEARN.due()"),'re-check: af not due the day before day %d'%d)
            at(d);hash('#learn',400);recheck('af')
            check(E("SINUS_LEARN.mast().af.step")==step and E("SINUS_LEARN.info('af').state")=='mastered','re-check: af passes the day-%d check (step %d)'%(d,step))
        at(130);hash('#learn',500)
        i=E("SINUS_LEARN.info('af')");due_d=datetime.datetime.fromtimestamp(i['due']/1000)
        check(i['state']=='mastered' and abs((due_d-day(122)).days-120)<=1,'re-check: after the day-120 check the next one is 120 days on (%s)'%due_d.date())

        # ---------- leech → repair sheet ----------
        quiz_for('mob2')
        for i in range(4):
            answer(False);
            if i<3:nxt()
        check(pg.locator('#qFb [data-ln-repair="mob2"]').count()==1,'repair: a 4th miss in 14 days offers the repair sheet')
        pg.click('#qFb [data-ln-repair="mob2"]');pg.wait_for_timeout(600)
        body=pg.inner_text('#cBody')
        check('repair sheet' in body.lower() and NAMES['mob2'].lower() in body.lower(),'repair: the sheet opens for the leech')
        check(pg.locator('#cBody .ln-repang .gl-pip').count()==9,'repair: the nine angles are shown')
        check(pg.locator('#cBody .ln-cmp .ln-cv2').count()==1 and 'nearest look-alike' in body.lower(),'repair: the nearest look-alike is shown side by side')
        pg.click('[data-ln-drill]');pg.wait_for_timeout(300)
        for i in range(3):
            r=E("SINUS_LEARN.rep()");pg.click('[data-ln-da="%s"]'%r['items'][r['i']]);pg.wait_for_timeout(120);pg.click('[data-ln-dnext]');pg.wait_for_timeout(200)
        check('3 of 3 right' in pg.inner_text('#cBody'),'repair: three drill items, then a result')
        check(E("SINUS_LEARN.test.log(1)[0][5]")=='h','repair: drill answers are logged as source h')

        # ---------- fading hints: Measure ----------
        hash('#measure',600);pg.click('#mScope [data-ms="rate"]');pg.wait_for_timeout(300)
        lv=lambda:pg.get_attribute('#lnMHint','data-lv')
        check(lv()=='0' and 'worked example' in pg.inner_text('#lnMHint').lower(),'fade: Measure starts with a worked example')
        def mans(ok=True):
            a=E("SINUS_LEARN.test.measureAns()");pg.fill('#mInput',str(a if ok else a*3));pg.click('#mForm button[type=submit]');pg.wait_for_timeout(120);pg.click('#mNext');pg.wait_for_timeout(250)
        mans();check(lv()=='0','fade: one right is not enough to lighten the hint')
        mans();check(lv()=='1' and 'half-done' in pg.inner_text('#lnMHint').lower(),'fade: two right in a row → half-done')
        st=E("SINUS_LEARN.test.mstart()");cal=E("SINUS_LEARN.test.mcal()")
        check(st is not None and cal and abs(cal['ca']-(10+st/40))<0.6,'fade: half-done places handle A on the start point (%s vs %s)'%(cal,st))
        mans();mans();check(lv()=='2' and 'formula only' in pg.inner_text('#lnMHint').lower(),'fade: two more right → formula only')
        mans(False);check(lv()=='1','fade: a miss restores the fuller hint')
        # Caliper challenge: the hint is there and a lock-in moves the fade state
        E("['pr','qrs','qt','rr'].forEach(t=>SINUS_LEARN.test.seedFade('c-'+t,2))")
        hash('#concept-calipers',600);pg.click('.md-go');pg.wait_for_timeout(500)
        hint=pg.locator('.md-ecg .ln-hint')
        check(hint.count()==1 and hint.get_attribute('data-lv')=='2','fade: the caliper problem shows the hint at its level')
        t=hint.get_attribute('data-task');pg.click('.md-lock');pg.wait_for_timeout(300)
        f=E("t=>SINUS_LEARN.fade('c-'+t)",t)
        check(f!={'lv':2,'run':0},'fade: a caliper lock-in updates the fade state (%s)'%f)


    except Exception as ex:
        import traceback;check(False,'suite crashed: %s %s'%(str(ex)[:300],traceback.format_exc()[-600:]))
    check(not errs,'no page errors (%s)'%errs[:3])
    b.close()
print('%d checks passed'%len(notes))
for f in fails:print('FAIL',f)
print('SUITE learning-sim','FAILED %d'%len(fails) if fails else 'OK')
sys.exit(1 if fails else 0)
