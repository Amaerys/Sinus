"""Photo tracer (15/12/2026): a known 12-lead is printed onto an A4 grid image (pink grid, black ink, calibration pulses,
standard 3x4 layout + lead II rhythm strip), then traced back by SINUS_TRACE.fromCanvas. Checks: the grid scale is found,
every lead is traced, each traced lead correlates with the truth (r > 0.9) and its peak-to-peak amplitude is within 25%,
the trace packs and unpacks, and the traced ECG opens in the viewer. A blank page must give no tracing.
Usage: python3 tests/suite-trace.py <port>"""
import sys
from playwright.sync_api import sync_playwright
port=sys.argv[1];U='http://127.0.0.1:%s/'%port
fails=[]
def ok(c,m):
    print(('ok  ' if c else 'FAIL'),m)
    if not c:fails.append(m)
JS=r"""(async()=>{
 const W=1600,H=1131,pxmm=W/297,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 x.fillStyle='#fff6f2';x.fillRect(0,0,W,H);
 for(let mm=0;mm*pxmm<W;mm++){x.strokeStyle=mm%5?'rgba(240,130,120,.55)':'rgba(225,70,60,.9)';x.lineWidth=mm%5?1:1.6;x.beginPath();x.moveTo(mm*pxmm,0);x.lineTo(mm*pxmm,H);x.stroke();}
 for(let mm=0;mm*pxmm<H;mm++){x.strokeStyle=mm%5?'rgba(240,130,120,.55)':'rgba(225,70,60,.9)';x.lineWidth=mm%5?1:1.6;x.beginPath();x.moveTo(0,mm*pxmm);x.lineTo(W,mm*pxmm);x.stroke();}
 const D=SINUS_TRACE.synth('lbbb',4242);
 const rows=[['I','aVR','V1','V4'],['II','aVL','V2','V5'],['III','aVF','V3','V6']];
 const left=12*pxmm,colW=62.5*pxmm,ys=[H*.27,H*.46,H*.65,H*.85];
 x.strokeStyle='#111';x.lineWidth=2.2;x.lineJoin='round';
 const cal=(y0)=>{x.beginPath();x.moveTo(left-9*pxmm,y0);x.lineTo(left-8*pxmm,y0);x.lineTo(left-8*pxmm,y0-10*pxmm);x.lineTo(left-3*pxmm,y0-10*pxmm);x.lineTo(left-3*pxmm,y0);x.lineTo(left-1*pxmm,y0);x.stroke();};
 const draw=(sig,y0,t0,t1,xs)=>{x.beginPath();for(let k=Math.round(t0*500);k<Math.round(t1*500);k++){const X=xs+(k/500-t0)*25*pxmm,Y=y0-sig[k]*10*pxmm;k===Math.round(t0*500)?x.moveTo(X,Y):x.lineTo(X,Y);}x.stroke();};
 rows.forEach((r,ri)=>{cal(ys[ri]);r.forEach((L,ci)=>draw(D.sig[L],ys[ri],ci*2.5,(ci+1)*2.5,left+ci*colW));});
 cal(ys[3]);draw(D.sig.II,ys[3],0,10,left);
 const R=SINUS_TRACE.fromCanvas(cv,'12r');
 const out={pxmm:R&&R.pxmm,leads:R?Object.keys(R.leads):[],cover:R&&R.cover,stats:{}};
 const corr=(a,b)=>{let ma=0,mb=0;for(let i=0;i<a.length;i++){ma+=a[i];mb+=b[i];}ma/=a.length;mb/=b.length;let s=0,sa=0,sb=0;for(let i=0;i<a.length;i++){const da=a[i]-ma,db=b[i]-mb;s+=da*db;sa+=da*da;sb+=db*db;}return s/Math.sqrt(sa*sb||1);};
 if(R)rows.forEach((r,ri)=>r.forEach((L,ci)=>{const tr=R.leads[L];if(!tr)return;const a=[],b=[];
   for(let k=Math.round(ci*2.5*250)+10;k<Math.round((ci+1)*2.5*250)-10;k++){a.push(tr[k]);b.push(D.sig[L][k*2]);}
   const pp=v=>Math.max(...v)-Math.min(...v);/* allow up to 3 samples (12 ms) of print/trace misalignment, a third of a small square */
   let best=-1;for(let lag=-3;lag<=3;lag++){const a2=[],b2=[];for(let i=5;i<a.length-5;i++){a2.push(a[i+lag]);b2.push(b[i]);}best=Math.max(best,corr(a2,b2));}
   out.stats[L]={r:+best.toFixed(3),amp:+(pp(a)/pp(b)).toFixed(2)};}));
 if(R&&R.leads.II){const a=[],b=[];for(let k=20;k<2480;k++){a.push(R.leads.II[k]);b.push(D.sig.II[k*2]);}out.stats.rhythm={r:+corr(a,b).toFixed(3)};}
 /* pack + unpack + viewer */
 if(R){const p=await SINUS_TRACE.pack(R.leads.V1);const Dt=await SINUS_TRACE.toD({leads:{V1:p}});out.roundtrip=Dt.sig.V1.length;}
 const bl=document.createElement('canvas');bl.width=W;bl.height=H;const bx=bl.getContext('2d');bx.fillStyle='#fff';bx.fillRect(0,0,W,H);
 const B=SINUS_TRACE.fromCanvas(bl,'12r');out.blank=B?Object.keys(B.leads).length:0;
 return out;})()"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.add_init_script("try{localStorage.setItem('sinus-ecg-v1',JSON.stringify({ui:{look:'paper',lookV:3,tour:1}}))}catch(e){}")
    pg.goto(U);pg.wait_for_timeout(1500)
    r=pg.evaluate(JS)
    ok(r['pxmm'] and abs(r['pxmm']-1600/297)<.35,'grid scale found: %s px/mm (truth %.2f)'%(r['pxmm'],1600/297))
    ok(len(r['leads'])==12,'all 12 leads traced: %s'%r['leads'])
    ok((r['cover'] or 0)>.9,'ink followed in %s of columns'%r['cover'])
    bad=[(L,s) for L,s in r['stats'].items() if L!='rhythm' and (s['r']<.9 or not .75<=s['amp']<=1.25)]
    ok(not bad,'every lead matches the truth (r>0.9 within 12 ms, amplitude within 25%%): %s'%(bad or r['stats']))
    ok(r['stats'].get('rhythm',{}).get('r',0)>.9,'the rhythm strip matches lead II over 10 s: %s'%r['stats'].get('rhythm'))
    ok(r.get('roundtrip')==5000,'packs and opens at the viewer rate (%s samples)'%r.get('roundtrip'))
    ok(r['blank']==0,'a blank page gives no tracing (%s leads)'%r['blank'])
    ok(not errs,'no page errors %s'%errs[:2])
    b.close()
print('TRACE','FAILED %d'%len(fails) if fails else 'OK')
sys.exit(1 if fails else 0)
