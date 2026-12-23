/* ================= TRAINING, PART A: the shared engine (23/12/2026; "make Sinus learning on steroids") =================
   Five pages use it: Rapid fire (rapid), Look-alikes (alike), Mark it (mark), Shift (shift), Then and now (thennow), and the numbers
   page Am I getting better? (better). No limits, no streaks, nothing to unlock.
   - What comes next (GY.choose): what he misses, mixes up or has due comes first; a missed pattern comes back after 3 to 6 others,
     on another tracing, with the one he took it for close behind. The last six patterns are held back.
   - Which real ECGs may be scored: only records with mn in real/index.json (the label the tracing itself proves; see CLAUDE.md, Real ECGs).
     al = names that are also true or arguable on that tracing: never offered as a wrong answer.
   - Answers go through record() like any other: accuracy, reviews and mastery follow the same rules as before. New log letters:
     j rapid fire (counts as a cold read), y shift (the first read), look-alikes keep u, then and now keeps v.
   State: S.gym = {d:{day:{a,r,b,s:{n,c}}}, mk:{task:{n,c,e:{n,c}}}, sh:{case:{n,c,g,t}}, fam:{family:{n,c}}}. All counters are n and c, so two
     devices add up. d: a all first reads, r act-now ones, b harmless ones, s tenths of a second of the right first reads.
     On this device only (S.ui.gy): the chosen filter and switches. */
const GY=(function(){
  const st=()=>{const g=(S.gym&&typeof S.gym==='object'&&!Array.isArray(S.gym))?S.gym:(S.gym={});['d','mk','sh','fam'].forEach(k=>{if(!g[k]||typeof g[k]!=='object'||Array.isArray(g[k]))g[k]={};});return g;};
  const ui=()=>{const u=uiS();if(!u.gy||typeof u.gy!=='object')u.gy={};return u.gy;};
  const bump=(o,k,c)=>{const e=o[k]&&typeof o[k]==='object'?o[k]:(o[k]={n:0,c:0});e.n=(+e.n||0)+1;e.c=(+e.c||0)+(+c||0);return e;};
  const is12=o=>(o.leads||[]).length>=12;
  let ix=null;
  /* scored real ECGs by the pattern they prove */
  function index(){if(!REAL)return {};if(ix&&ix.R===REAL)return ix.m;const m={};REAL.recs.forEach(o=>{if(o.mn&&PAT[o.mn]&&qok(o.mn)&&is12(o))(m[o.mn]=m[o.mn]||[]).push(o);});ix={R:REAL,m};return m;}
  const have=o=>!!(o._D||o.b64||RCH[o.ch]||(typeof rl7Have==='function'&&rl7Have(o)));
  function reals(id){let L=index()[id]||[];if(navigator.onLine===false)L=L.filter(have);return L;}
  /* a real ECG for a pattern: never one shown this session, unseen ones first, then those already on the device (a new file is 1.2 MB) */
  function pickReal(id,used){let L=reals(id).filter(o=>!used||!used.has(o.id)&&!(o.sm&&used.has('p'+o.sm)));if(!L.length)return null;const seen=rmS().seen;
    const fresh=L.filter(o=>!seen[o.id]);if(fresh.length)L=fresh;else{const old=Math.min(...L.map(o=>seen[o.id].t||0));L=L.filter(o=>(seen[o.id].t||0)<=old+DAY);}
    const near=L.filter(have);if(near.length&&Math.random()<.75)L=near;return L[Math.floor(Math.random()*L.length)];}
  /* ---- what next ---- */
  const HELD=['pea','ftp','asys','pasys'];/* nothing to read on a 12-lead */
  function needs(){const P=READY.stats(),due=new Set(dueIds()),mix={},now=Date.now();(Array.isArray(S.conf)?S.conf:[]).slice(-300).forEach(r=>{if(Array.isArray(r)&&r[1]!==r[2]&&now-r[0]<21*DAY){mix[r[1]]=(mix[r[1]]||0)+1;mix[r[2]]=(mix[r[2]]||0)+1;}});
    return id=>{const e=P[id];let w=e?.5+3*(1-e.acc):2;if(e&&!e.lastOk)w+=1.5;if(due.has(id))w+=1.5;if(mix[id])w+=Math.min(2,mix[id]*.5);return w;};}
  function missed(){const P=READY.stats(),now=Date.now(),s=new Set(Object.keys(P).filter(id=>PAT[id]&&qok(id)&&(!P[id].lastOk||(P[id].n>=2&&P[id].acc<.8))));
    (Array.isArray(S.conf)?S.conf:[]).slice(-300).forEach(r=>{if(Array.isArray(r)&&r[1]!==r[2]&&now-r[0]<30*DAY)[r[1],r[2]].forEach(x=>{if(PAT[x]&&qok(x))s.add(x);});});return [...s].filter(x=>!HELD.includes(x));}
  function roll(ids,w){let t=0;const W=ids.map(id=>{const x=Math.max(.01,w(id));t+=x;return x;});let r=Math.random()*t;for(let i=0;i<ids.length;i++){r-=W[i];if(r<=0)return ids[i];}return ids[ids.length-1];}
  /* filter: all | red | miss | normal | m:<module>. Returns {id, real} where real says whether a real ECG is wanted */
  function choose(f,recent){const w0=needs(),hold=new Set(recent||[]);const w=id=>w0(id)*(hold.has(id)?.03:1);
    const all=PATS.filter(p=>qok(p.id)&&!HELD.includes(p.id)).map(p=>p.id),R=id=>reals(id).length>0;
    let pool=all;if(f==='red')pool=all.filter(id=>dangerOf(id)==='red');else if(f==='miss'){const m=missed();if(m.length>=3)pool=m;}else if(f==='normal')pool=all;else if(String(f).startsWith('m:'))pool=all.filter(id=>PAT[id].mod===f.slice(2));
    const by=(c,L)=>L.filter(id=>c==='x'?dangerOf(id)!=='red':dangerOf(id)===c);
    /* seven in ten are real. The drawn ones hold harmless and act-now ones alike, so being drawn gives nothing away */
    const wantReal=Math.random()<.72;let L=pool;
    if(f==='all'||f==='normal'){const z=Math.random();const c=f==='normal'?(z<.5?'n':z<.75?'red':'amber'):wantReal?(z<.34?'red':z<.62?'green':'amber'):(z<.52?'red':'x');
      L=c==='n'?['nsr','sbrady','stachy','sarr','ber'].filter(id=>pool.includes(id)):by(c,pool);}
    if(wantReal){const q=L.filter(R);if(q.length)return {id:roll(q,w),real:true};}
    else{/* drawn: first the patterns that have no real recording */const q=L.filter(id=>!R(id));if(q.length&&Math.random()<.7)return {id:roll(q,w),real:false};}
    if(!L.length)L=pool.length?pool:all;const id=roll(L,w);return {id,real:wantReal&&R(id)};}
  /* one question: {id,o,D,opts,al} */
  async function make(id,wantReal,used,n){let o=null,D=null;
    if(wantReal){for(let k=0;k<2&&!D;k++){o=pickReal(id,used);if(!o)break;try{D=await decodeReal(o);}catch(e){used&&used.add(o.id);o=null;}}}
    if(!D){o=null;const e=READY.stats()[id];D=LAD.make(PAT[id],1+Math.floor(Math.random()*2e9),e&&e.n>=4&&e.acc>=.85?3:2);}
    if(o&&used){used.add(o.id);if(o.sm)used.add('p'+o.sm);}
    const al=o?(o.al||[]).concat(o.pats||[]).filter(x=>x!==id):[];
    return {id,o,D,al,opts:qzOpts(id,{n:n||4,exclude:al,D:o?null:D})};}
  /* ---- after an answer ---- */
  const tell=id=>GY_TELL[id]||{t:md_first((PAT[id].look||[])[0]||PAT[id].sum),l:(PAT[id].focus||[]),n:null};
  const leadsOf=(id,o)=>(o&&o.lo&&o.lo.length?o.lo:tell(id).l||PAT[id].focus||[]).filter(Boolean);
  const why=(id,o)=>(o&&o.say)||tell(id).t;
  function pairOf(a,b){return GY_PAIR.find(p=>(p.a===a&&p.b===b)||(p.a===b&&p.b===a))||null;}
  /* what separates the right answer from the one he took */
  function apart(a,b){const p=pairOf(a,b);if(p)return [p.key].concat(p.tips);const d=duelFor(a,b);if(d)return d.t;const f=GY_FAM.find(f=>f.members.some(m=>m.p===a)&&f.members.some(m=>m.p===b));
    if(f)return [f.split,md_qn(a)+': '+f.members.find(m=>m.p===a).tell,md_qn(b)+': '+f.members.find(m=>m.p===b).tell];return [md_qn(a)+': '+tell(a).t,md_qn(b)+': '+tell(b).t];}
  function measured(o){if(!o)return '';const x=[];if(o.hr)x.push('rate '+o.hr);if(o.pr)x.push('PR '+o.pr+' ms');if(o.qrs)x.push('QRS '+o.qrs+' ms');if(o.qtc)x.push('QTc '+o.qtc+' ms');return x.length?'Measured by Sinus: '+x.join(', ')+'.':'';}
  function source(o){if(!o)return 'Drawn by Sinus.';const s=RSRC[o.ds]||{};return 'Real ECG'+(o.info?', '+o.info:'')+'. '+(s.short||o.ds)+' '+o.rec+', '+(s.lic||'')+'.';}
  /* count and log a first read; again = it came back after a miss, so it trains but proves nothing */
  function log(it,ok,src,ms,chosen,again){try{const m=mxS();record(PAT[it.id],ok,src,ms,ok?null:chosen,!!it.o);const r=m.log[m.log.length-1];if(again&&r&&r[1]===it.id&&r[5]===src){while(r.length<8)r.push('');r[8]=1;}
      if(!ok&&chosen&&PAT[chosen])cuConfPush(it.id,chosen);
      if(it.o){const s=rmS(),e=s.seen[it.o.id]||(s.seen[it.o.id]={n:0,m:0,t:0});e.n++;e.t=Date.now();e.m=ok?Math.max(0,e.m-1):e.m+1;s.n++;if(ok)s.c++;const d=dkey();s.days[d]=(s.days[d]||0)+1;}
      if(!again){const k=dkey(),g=st(),d=g.d[k]&&typeof g.d[k]==='object'?g.d[k]:(g.d[k]={});bump(d,'a',ok?1:0);const c=dangerOf(it.id);if(c==='red')bump(d,'r',ok?1:0);else if(c==='green')bump(d,'b',ok?1:0);if(ok&&ms>0&&ms<180000)bump(d,'s',Math.round(ms/100));}
      save();}catch(e){console.error(e);}}
  /* ---- drawing helpers ---- */
  /* a 12-lead with leads outlined on the tracing; works on real ECGs too and scales with the zoom */
  function ecg(host,label){const v=md_viewer(host,'12');try{if(innerWidth<760)v.zoomAuto();}catch(e){}const inner=host.querySelector('.inner');const ov=document.createElement('div');ov.className='gy-ov';ov.hidden=true;inner.appendChild(ov);
    const cell=L=>{if(L==='R')return [10,2+3*37.5,250];for(let r=0;r<3;r++){const c=GRID[r].indexOf(L);if(c>=0)return [10+62.5*c,2+37.5*r,62.5];}return null;};
    const api={v,ov,cell,
      set(D,lab){api.D=D;if(!('srcHid' in D)){D.srcHid=D.srcLabel==null?null:D.srcLabel;}D.srcLabel='Source shown after you answer';api.clear();v.set(D,[],lab||label||'ECG');v.setFocus(false);v.showFocusBtn&&v.showFocusBtn(false);const sc=host.querySelector('.scroll');if(sc)sc.scrollLeft=0;},
      open(){const D=api.D;if(!D||!('srcHid' in D))return;if(D.srcHid==null)delete D.srcLabel;else D.srcLabel=D.srcHid;delete D.srcHid;const f=host.querySelector('.vf-l');if(f)f.textContent=D.srcLabel||'Teaching tracing · synthetic';},
      clear(){ov.innerHTML='';ov.hidden=true;},
      mark(leads,cls){const L=(leads||[]).filter(cell);if(!L.length)return;ov.hidden=false;ov.insertAdjacentHTML('beforeend',L.map(l=>{const c=cell(l);return '<i class="'+(cls||'')+'" style="left:'+c[0]/MMW*100+'%;top:'+c[1]/152*100+'%;width:'+c[2]/MMW*100+'%;height:'+37.5/152*100+'%"></i>';}).join(''));
        const sc=host.querySelector('.scroll');if(sc&&sc.scrollWidth>sc.clientWidth+4){const x=Math.min(...L.map(l=>cell(l)[0]))/MMW*inner.offsetWidth;const o={left:Math.max(0,x-12),behavior:REDUCE?'auto':'smooth'};try{sc.scrollTo(o);}catch(e){sc.scrollLeft=o.left;}}}};
    return api;}
  /* one lead on pink paper: t0 and dur in ms, H in mm */
  function strip(cv,D,L,t0,dur,ppm,H,o){o=o||{};const W=dur*.025,dpr=Math.min(window.devicePixelRatio||1,2);cv.style.width=W*ppm+'px';cv.style.height=H*ppm+'px';cv.width=Math.round(W*ppm*dpr);cv.height=Math.round(H*ppm*dpr);
    const x=cv.getContext('2d');x.setTransform(ppm*dpr,0,0,ppm*dpr,0,0);x.fillStyle=cssVar('--paper','#fff3ee');x.fillRect(0,0,W,H);
    const line=(step,c,w)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(let i=0;i<=W+.01;i+=step){x.moveTo(i,0);x.lineTo(i,H);}for(let j=0;j<=H+.01;j+=step){x.moveTo(0,j);x.lineTo(W,j);}x.stroke();};
    if(ppm>=1.9)line(1,cssVar('--grid-minor','rgba(222,86,66,.17)'),.6/ppm);line(5,cssVar('--grid-major','rgba(214,72,56,.45)'),1/ppm);
    const s=D.sig[L];if(!s)return;const a=Math.max(0,Math.round(t0/DT)),b=Math.min(NS-1,Math.round((t0+dur)/DT));let lo=1e9,hi=-1e9;for(let k=a;k<=b;k++){if(s[k]<lo)lo=s[k];if(s[k]>hi)hi=s[k];}
    const g=o.gain||Math.min(10,(H-5)/Math.max(.5,hi-lo)),y0=H/2+(hi+lo)/2*g;x.strokeStyle=cssVar('--ink','#17181c');x.lineWidth=Math.max(.2,1.35/ppm);x.lineJoin='round';x.beginPath();
    for(let k=a;k<=b;k++){const X=(k*DT-t0)*.025,Y=y0-s[k]*g;k===a?x.moveTo(X,Y):x.lineTo(X,Y);}x.stroke();x.fillStyle=cssVar('--ink','#17181c');x.font='600 3.2px "IBM Plex Mono", monospace';x.fillText(L==='MLII'?'II':L,1.2,4);return {y0,g};}
  /* a drawn ECG at a given rate, for the patients */
  function drawnAt(id,hr){const p=PAT[id],seed=1+Math.floor(Math.random()*2e9);const fixed=['mob1','mob2','flutter','vf','tdp','asys','pasys','sss','undersense'];
    let P=makeParams(p,seed);if(!hr)return synth(P);
    if(P.rhythm==='chb'){P.vrate=hr;return synth(P);}
    if(!fixed.includes(P.rhythm)&&!P.flags.ratebbb&&!P.flags.bpac&&!P.flags.hg){let own=false;try{own=!!(typeof p.p==='function'?p.p(mkRng(seed)):p.p||{}).qt;}catch(e){}const a=P.ampJ;P.rate=hr;if(!own)P.qt=null;finish(P);P.ampJ=a;return synth(P);}
    let best=null,bd=1e9;for(let i=0;i<10;i++){const Q=makeParams(p,seed+i*991),D=synth(Q),d=Math.abs((effRate(Q,D)||hr)-hr);if(d<bd){bd=d;best=D;}if(d<=5)break;}return best;}
  const optHtml=(opts,attr)=>'<div class="md-opts gy-opts">'+opts.map((x,i)=>'<button type="button" class="opt" data-'+(attr||'o')+'="'+esc(x)+'"><span class="md-k">'+(i+1)+'</span><span>'+esc(md_qn(x))+'</span></button>').join('')+'</div>';
  const paint=(box,right,chosen,attr)=>{const O=box.querySelector('.gy-opts');if(O)O.classList.add('done');box.querySelectorAll('[data-'+(attr||'o')+']').forEach(b=>{b.disabled=true;const x=b.dataset[attr||'o'];if(x===right)b.classList.add('right');else if(x===chosen)b.classList.add('wrong');});};
  const secs=ms=>(ms/1000).toFixed(ms<9950?1:0)+' s';
  /* bring the verdict into view on a phone without hiding the tracing */
  /* the next ECG starts right under the header, so a phone never has to scroll back up */
  function top(el){try{const h=document.querySelector('header.top');const t=el.getBoundingClientRect().top-(h?h.getBoundingClientRect().bottom:0)-8;if(t<-4||t>120)window.scrollBy({top:t,behavior:'auto'});}catch(e){}}
  function look(el){try{const r=el.getBoundingClientRect(),bn=$('botnav'),h=innerHeight-((bn&&bn.offsetParent)?bn.offsetHeight:0);if(r.bottom>h-8)window.scrollBy({top:Math.min(r.bottom-h+14,r.top-80),behavior:REDUCE?'auto':'smooth'});}catch(e){}}
  function page(t){t.gy=true;const b0=t.build;t.build=host=>{const r=b0(host);const w=host.querySelector('.gy');if(w)w.addEventListener('click',e=>{if(!['rapid','shift'].includes(t.id)&&e.target.closest('.gy-next'))setTimeout(()=>top(w.querySelector('.gy-body')||w),40);});return r;};MODES.push(t);CON[t.id]=t;N2_PMAP[t.id]=t.at||['practise','read'];}
  return {st,ui,bump,index,reals,pickReal,choose,make,tell,leadsOf,why,apart,pairOf,measured,source,log,ecg,strip,drawnAt,optHtml,paint,secs,look,top,page,missed,HELD};
})();
