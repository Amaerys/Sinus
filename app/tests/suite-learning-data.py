"""Lane 6 data checks: every pattern has a family from the 9 allowed (the module default or the written exception table,
checked against all patterns), every typed-answer synonym and every pattern name resolves to its own pattern, and a set
of forgiving matches behaves. Usage: python3 tests/suite-learning-data.py <port>"""
import sys
from playwright.sync_api import sync_playwright
port=sys.argv[1];U='http://127.0.0.1:%s/index.html'%port
fails=[];ok=0
def check(c,m):
    global ok
    if c:ok+=1
    else:fails.append(m);print('FAIL',m)
FAMS={'narrow-regular','narrow-irregular','wide-complex','block-pause','ischaemia-infarction','electrolytes-drugs','paced','normal-variant','hypertrophy-axis'}
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(U);pg.wait_for_timeout(1200);E=pg.evaluate
    pats=E("SINUS_TEST.pats()")
    check(len(pats)>=135,'at least 135 patterns (got %d)'%len(pats))
    fc=E("SINUS_LEARN.famCheck()")
    check(fc['total']==len(pats),'family table checked against every pattern')
    check(not fc['missing'],'every pattern has a family (missing: %s)'%fc['missing'])
    check(not fc['bad'],'every family is one of the 9 (bad: %s)'%fc['bad'])
    check(not fc['unknown'],'the exception table names only real patterns and modules (%s)'%fc['unknown'])
    check(not fc['modsWithoutDefault'],'every module has a default family (%s)'%fc['modsWithoutDefault'])
    fam={i:E("id=>SINUS_LEARN.family(id)",i) for i in pats}
    check(all(fam[i] in FAMS for i in pats),'family() returns an allowed family for each pattern, read one by one')
    check(set(fam.values())==FAMS,'all 9 families are used')
    check(fc.get('rhythmLeak')==[],'hypertrophy, axis and structural patterns stay out of the rhythm families (%s)'%fc.get('rhythmLeak'))
    # spot checks that the table means what it says
    for i,f in {'af':'narrow-irregular','vt':'wide-complex','chb':'block-pause','inf':'ischaemia-infarction','hyperk':'electrolytes-drugs','paced':'paced','athlete':'normal-variant','svt':'narrow-regular','lbbb':'wide-complex','digoxin':'electrolytes-drugs','lvh':'hypertrophy-axis','rad':'hypertrophy-axis','dextro':'hypertrophy-axis','lowvolt':'hypertrophy-axis','lae':'hypertrophy-axis'}.items():
        check(fam.get(i)==f,'family of %s is %s (got %s)'%(i,f,fam.get(i)))
    sc=E("SINUS_LEARN.synCheck()")
    check(sc['withSyn']==len(pats),'every pattern has a synonym list (%d of %d)'%(sc['withSyn'],len(pats)))
    check(not sc['bad'],'every synonym and every name resolves to its own pattern (%s)'%sc['bad'][:8])
    check(not sc['amb'],'no synonym is ambiguous (%s)'%sc['amb'][:8])
    cases={'a fib':'af','AFib':'af','atrial fibrilation':'af','wenkebach':'mob1','Mobitz II':'mob2','mobitz type 2':'mob2','3rd degree heart block':'chb',
      'complete heart block':'chb','bundle branch block left':'lbbb','LBBB':'lbbb','torsades de point':'tdp','hyperkalemia':'hyperk','hyperkalaemia':'hyperk',
      'S1Q3T3':'pe','de winter':'dewinter','Wolff-Parkinson-White':'wpw','VT':'vt','VF':'vf','SVT':'svt','AVNRT':'svt','brugada':'brugada','osborn waves':'hypothermia'}
    for t,want in cases.items():
        r=E("t=>SINUS_LEARN.resolve(t)",t)
        check(r.get('id')==want,'typed “%s” → %s (got %s)'%(t,want,r))
    r=E("SINUS_LEARN.resolve('atrial fibrilation')");check(any('spelling' in f for f in r.get('forgiven',[])),'a misspelling says “spelling” was forgiven')
    r=E("SINUS_LEARN.resolve('AF')");check(any('abbreviation' in f for f in r.get('forgiven',[])),'an abbreviation says so')
    r=E("SINUS_LEARN.resolve('Atrial fibrillation')");check(r.get('forgiven')==[],'the exact name forgives nothing')
    for t in ['STEMI','MI']:
        r=E("t=>SINUS_LEARN.resolve(t)",t);check('amb' in r and len(r['amb'])>4,'“%s” is too vague and is not graded as one pattern'%t)
    for t in ['vx','zzzz qqq','']:
        r=E("t=>SINUS_LEARN.resolve(t)",t);check(r.get('none'),'“%s” resolves to nothing'%t)
    r=E("SINUS_LEARN.resolve('vf')");check(r.get('id')=='vf','short abbreviations are never fuzzy-matched (vf stays vf)')
    check(not errs,'no page errors (%s)'%errs[:2])
    b.close()
print('%d checks passed'%ok)
print('SUITE learning-data','FAILED %d'%len(fails) if fails else 'OK')
sys.exit(1 if fails else 0)
