/* ===== parts/80-learn-a-core.js — lane 6 learning engine (26/11/2026) =====
   Family sources: Kumquat 8.0.0 / 9.0.0 (fading hints, "name the method"), Mephisto 13.4.0 (level from logged evidence,
   format ladder), Galen 7.1.0 (no band until settled).
   This file: mastery that fades (S.mast), evidence bands on READY, the family table and the typed-answer synonyms.
   Globals: LEARN (var; safe with typeof), window.SINUS_LEARN (read-only test hooks).
   State:   S.mast = {id:{st:'m'|'s', at, base, step:0..4, drop, why:'failed'|'missed', h:[[t,pass,why]]}}  (keyed by pattern id)
            S.fmt  = {id:{f:0|1|2, run}}   (format ladder, see 80-learn-b-quiz.js)
            S.fade = {key:{lv:0|1|2, run}} (fading hints, see 80-learn-d-fade.js)
   Log:     family answers go to mxS().log with source 'n'; mastery re-checks 'k'; repair drills 'h'. Prefix ln_ / LN_. */
var LEARN;
const LN_OFF=[7,14,30,60,120];          /* re-checks fall due this many days after the mastery date (after 120: every 120 days) */
const LN_GRACE=7;                        /* a due re-check can wait this many days; after that it counts as missed */
/* mastered: ≥85% over ≥6 answers on ≥3 days (the latest 20 since any drop), the last 3 right. Was 15 answers: with honest spacing,
   right answers on separate days say more than many on one day, and 160 patterns × 15 was out of reach. */
const LN_RULE={acc:.85,n:6,days:3,win:20,last:3};
const LN_LEECH={miss:4,days:14};         /* a leech: missed 4 or more times in the last 14 days */
const LN_BAND={med:[12,2],high:[30,4]};  /* evidence band from answers and days: medium ≥12 answers on ≥2 days, high ≥30 on ≥4 */
const LN_BAND_ALL={med:[40,3],high:[100,5]}; /* whole-record evidence (mock exam tier): medium ≥40 on ≥3 days, high ≥100 on ≥5 */
const LN_TEST={famRate:null,noRand:false};   /* test hooks only: force the family question rate */

function ln_mS(){if(!S.mast||typeof S.mast!=='object')S.mast={};return S.mast;}
function ln_dmy(t){const d=new Date(t);return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear();}
function ln_days(n){return n+' day'+(n===1?'':'s');}
/* logged answers grouped by pattern (family answers excluded), cached on the log's length and last time */
let ln_ix=null;
function ln_index(){let L=[];try{L=mxS().log||[];}catch(e){}
  const sig=L.length+':'+(L.length?L[L.length-1][0]:0);if(ln_ix&&ln_ix.sig===sig)return ln_ix.by;
  const by={};for(const r of L){if(!Array.isArray(r)||!r[1]||r[5]==='n')continue;(by[r[1]]||(by[r[1]]=[])).push(r);}
  ln_ix={sig,by};return by;}
function ln_rows(id,since){const R=ln_index()[id]||[];return since?R.filter(r=>(+r[0]||0)>since):R;}
function ln_earnInfo(id,since){const R=ln_rows(id,since).slice(-LN_RULE.win);const n=R.length,c=R.filter(r=>r[2]).length;
  const days=new Set(R.map(r=>dkey(new Date(+r[0]||0)))).size;const acc=n?c/n:0;
  const tail=R.slice(-LN_RULE.last).every(r=>r[2]);
  return {n,c,acc,days,tail,ok:n>=LN_RULE.n&&acc>=LN_RULE.acc-1e-9&&days>=LN_RULE.days&&tail,last:R.length?+R[R.length-1][0]:0};}
/* due from the start of the local day, so a re-check is open the whole day */
function ln_due(m){const d=new Date(m.base||m.at||0);d.setHours(0,0,0,0);d.setDate(d.getDate()+LN_OFF[Math.max(0,Math.min(LN_OFF.length-1,m.step||0))]);return d.getTime();}
/* bring one pattern up to date: a missed re-check drops it to solid; enough evidence makes it mastered */
function ln_eval(id,now){now=now||Date.now();const p=PAT[id];if(!p||p.nq)return false;const M=ln_mS();let m=M[id],ch=false;
  if(m&&m.st==='m'){const lim=ln_due(m)+(LN_GRACE+1)*DAY;if(now>=lim){m.st='s';m.drop=lim;m.why='missed';(m.h=m.h||[]).push([lim,0,'missed']);ch=true;}}
  if(!m||m.st!=='m'){const e=ln_earnInfo(id,m&&m.drop);
    if(e.ok){const t=Math.min(now,e.last||now);m=M[id]=Object.assign(m||{},{st:'m',at:t,base:t,step:0,why:''});(m.h=m.h||[]).push([t,1,'earned']);ch=true;}}
  return ch;}
function ln_evalAll(now){let ch=false;const by=ln_index();const ids=new Set(Object.keys(by).concat(Object.keys(ln_mS())));ids.forEach(id=>{if(ln_eval(id,now))ch=true;});
  if(ch){try{save();}catch(e){}}return ch;}
function ln_isMast(id){const m=ln_mS()[id];return !!(m&&m.st==='m');}
function ln_dueChecks(now){now=now||Date.now();const M=ln_mS();return Object.keys(M).filter(id=>PAT[id]&&M[id].st==='m'&&now>=ln_due(M[id])).sort((a,b)=>ln_due(M[a])-ln_due(M[b]));}
/* a re-check result: pass moves to the next date, fail drops to solid */
function ln_checkDone(id,pass,now){now=now||Date.now();const m=ln_mS()[id];if(!m||m.st!=='m')return;(m.h=m.h||[]).push([now,pass?1:0,'check']);if(m.h.length>40)m.h=m.h.slice(-40);
  if(pass){if((m.step||0)<LN_OFF.length-1)m.step=(m.step||0)+1;else m.base=now;}else{m.st='s';m.drop=now;m.why='failed';}
  try{save();}catch(e){}ln_needs();}
/* what the UI shows for one pattern */
function ln_info(id,now){now=now||Date.now();const m=ln_mS()[id];let base=0;try{base=cuState(id);}catch(e){}
  const e=ln_earnInfo(id,m&&m.st!=='m'?m.drop:0);
  if(m&&m.st==='m'){const due=ln_due(m);return {state:'mastered',due,step:m.step||0,dueNow:now>=due,overdue:now>=due?Math.floor((now-due)/DAY):0,lastDay:due+LN_GRACE*DAY,at:m.at,e};}
  return {state:base>=2?'solid':base===1?'learning':'new',dropped:m&&m.drop?{t:m.drop,why:m.why}:null,e};}
function ln_goal(e){const bits=[];if(e.n<LN_RULE.n)bits.push((LN_RULE.n-e.n)+' more answer'+(LN_RULE.n-e.n===1?'':'s'));
  if(e.n&&e.acc<LN_RULE.acc)bits.push('accuracy of 85% (now '+Math.round(e.acc*100)+'%)');
  if(e.days<LN_RULE.days)bits.push('practice on '+(LN_RULE.days-e.days)+' more day'+(LN_RULE.days-e.days===1?'':'s'));
  if(!bits.length&&!e.tail)bits.push('three right answers in a row');
  return bits.length?'Mastered after '+bits.join(', ')+'.':'Mastered on your next answer.';}
function ln_stateLine(id){const I=ln_info(id);
  if(I.state==='mastered'){const k=I.step;const txt=I.dueNow?'Re-check due now'+(I.overdue?' ('+ln_days(I.overdue)+' over)':'')+'; take it by '+ln_dmy(I.lastDay)+' to keep it mastered':'Next re-check '+ln_dmy(I.due)+' (day '+LN_OFF[k]+' of 7, 14, 30, 60, 120)';return {cls:'m',label:'Mastered',txt};}
  const dr=I.dropped?' Back to solid on '+ln_dmy(I.dropped.t)+' ('+(I.dropped.why==='missed'?'re-check missed':'re-check not passed')+'); the count restarts from then.':'';
  return {cls:I.state==='solid'?'s':I.state==='learning'?'l':'n',label:I.state==='solid'?'Solid':I.state==='learning'?'Learning':'Not started',txt:(I.e.n?Math.round(I.e.acc*100)+'% over your last '+I.e.n+' answer'+(I.e.n===1?'':'s')+' on '+ln_days(I.e.days)+'. ':'')+ln_goal(I.e)+dr};}
/* leeches: missed ≥4 times in 14 days */
function ln_misses(id,now){now=now||Date.now();const t0=now-LN_LEECH.days*DAY;return ln_rows(id).filter(r=>!r[2]&&(+r[0]||0)>=t0).length;}
function ln_isLeech(id,now){return !!PAT[id]&&ln_misses(id,now)>=LN_LEECH.miss;}
function ln_leeches(now){const by=ln_index();return Object.keys(by).filter(id=>ln_isLeech(id,now)).sort((a,b)=>ln_misses(b,now)-ln_misses(a,now));}
/* nearest look-alike: the pattern most often chosen instead of it, else the first listed look-alike */
function ln_nearest(id){const p=PAT[id];if(!p)return null;const cnt={};try{(Array.isArray(S.conf)?S.conf:[]).forEach(r=>{if(Array.isArray(r)&&r[1]===id&&PAT[r[2]]&&r[2]!==id)cnt[r[2]]=(cnt[r[2]]||0)+1;});}catch(e){}
  const top=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];if(top)return top;return (p.cx||[]).find(x=>PAT[x]&&!PAT[x].nq)||null;}

/* ---- the competency map and lessons use the new mastery: tier 3 only when mastered and kept ---- */
{const _cs=cuState;cuState=function(id,X){const k=_cs.apply(this,arguments);if(ln_isMast(id))return 3;return Math.min(k,2);};}
cuGoal=function(k,st){const id=ln_goalId;if(id&&PAT[id]){const I=ln_info(id);if(k>=2)return ln_goal(I.e);}
  const n=st.n||0,c=st.c||0;const need=Math.max(5-n,0),acc=n?c/n:0;return n<5?'Solid after '+need+' more answer'+(need===1?'':'s')+' at 80% or better.':'Solid when accuracy reaches 80% (now '+Math.round(acc*100)+'%).';};
let ln_goalId=null;
{const _cn=cuNode;cuNode=function(id){ln_goalId=id;let r;try{r=_cn.apply(this,arguments);}finally{ln_goalId=null;}
  try{const sx=document.querySelector('.cu-sx');if(sx&&PAT[id]){const L=ln_stateLine(id);const d=document.createElement('div');d.className='ln-mline ln-'+L.cls;d.innerHTML='<b>'+esc(L.label)+'</b> '+esc(L.txt)+(ln_dueChecks().includes(id)?' <button class="tool sm" data-ln-check="'+id+'">Re-check now</button>':'')+(ln_isLeech(id)?' <button class="tool sm" data-ln-repair="'+id+'">Repair sheet</button>':'');sx.appendChild(d);}}catch(e){}
  return r;};}
{const _bp=cuBuildPath;cuBuildPath=function(host){try{ln_evalAll();}catch(e){}const r=_bp.apply(this,arguments);try{ln_pathMarks(host);}catch(e){}return r;};}
function ln_pathMarks(host){const due=new Set(ln_dueChecks());
  host.querySelectorAll('.cu-legend').forEach(l=>{const p=l.parentNode&&l.parentNode.querySelector('p.note');if(p&&/Mastered: 90%/.test(p.textContent))p.textContent='Solid: 80% or more over at least 5 answers. Mastered: 85% or more over at least '+LN_RULE.n+' answers on 3 or more days, the last three right; it then needs a short no-hint re-check at 7, 14, 30, 60 and 120 days, and a missed or failed re-check takes it back to solid. Each tier ends with a 15-ECG exam; 80% certifies it.';});
  host.querySelectorAll('.cu-n[data-cu]').forEach(b=>{const id=b.dataset.cu;if(due.has(id)&&!b.querySelector('.ln-rc')){const i=document.createElement('i');i.className='ln-rc';i.title='Mastery re-check due';i.textContent='↻';b.appendChild(i);b.setAttribute('aria-label',(b.getAttribute('aria-label')||'')+', re-check due');}});
  const side=host.querySelector('.cu-sum');if(side&&due.size&&!host.querySelector('.ln-pathdue')){const d=document.createElement('div');d.className='ln-pathdue';d.innerHTML='<p class="note"><b>'+due.size+' mastery re-check'+(due.size===1?'':'s')+' due</b> · ↻ on the map. A short no-hint check keeps each one mastered.</p><button class="btn ghost" data-ln-go="recheck">Start re-checks</button>';side.appendChild(d);}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ln-check],[data-ln-repair],[data-ln-go]');if(!b)return;try{kitClose();}catch(e2){}
  if(b.dataset.lnCheck)ln_openCheck(b.dataset.lnCheck);else if(b.dataset.lnRepair)ln_openRepair(b.dataset.lnRepair);else if(b.dataset.lnGo)go('concept',b.dataset.lnGo);});

/* ---- evidence bands on READY (wrapped, not rewritten) ---- */
function ln_band(n,days,T){T=T||LN_BAND;return n>=T.high[0]&&days>=T.high[1]?'high':n>=T.med[0]&&days>=T.med[1]?'medium':'low';}
function ln_need(n,days,band,T){T=T||LN_BAND;const tgt=band==='low'?T.med:band==='medium'?T.high:null;if(!tgt)return null;return {n:Math.max(0,tgt[0]-n),days:Math.max(0,tgt[1]-days)};}
function ln_ev(rows,T){const n=rows.length;const days=new Set(rows.filter(r=>r.src!=='stats').map(r=>dkey(new Date(r.t)))).size+(rows.some(r=>r.src==='stats')?1:0);const band=ln_band(n,days,T);return {n,days,band,need:ln_need(n,days,band,T)};}
function ln_needTxt(ev){if(!ev||!ev.need)return '';const b=[];if(ev.need.n)b.push(ev.need.n+' more answer'+(ev.need.n===1?'':'s'));if(ev.need.days)b.push(ev.need.days+' more day'+(ev.need.days===1?'':'s'));return b.length?b.join(' on ')+' to firm it up':'';}
if(typeof READY!=='undefined'&&READY){
  const _ar=READY.areas,_sf=READY.safety;
  READY.areas=function(){const A=_ar.apply(this,arguments);let ans=[];try{ans=READY.answers();}catch(e){}
    return A.map(a=>{const ids=new Set(a.ids||[]);const ev=ln_ev(ans.filter(r=>ids.has(r.id)));return Object.assign(a,{band:ev.band,evidence:ev});});};
  READY.safety=function(){const s=_sf.apply(this,arguments);const ev=ln_ev(s.win||[]);return Object.assign(s,{band:ev.band,evidence:ev});};
  READY.evidence=function(){let ans=[];try{ans=READY.answers();}catch(e){}return ln_ev(ans,LN_BAND_ALL);};
  READY.band=(n,days)=>ln_band(n,days);
}
/* Home dashboard (part-d03): low evidence shows "not enough evidence yet", medium marks the number as approximate */
function ln_homeBands(){try{ln_ringBands();}catch(e){}const v=$('d3Home');if(!v||v.hidden||typeof READY==='undefined')return;ln_bandsIn(v);ln_homeNeed(v);}
/* the calm Home's rings (lane 2): low evidence shows a dash and "not enough evidence yet"; medium marks the number approximate */
function ln_readyBand(A){const lit=(A||READY.areas()).filter(a=>a.score!=null);if(!lit.length)return null;const o={low:0,medium:1,high:2};return ['low','medium','high'][Math.min(...lit.map(a=>o[a.band]))];}
function ln_ringBands(){if(typeof READY==='undefined')return;let sb=null,rb=null;
  document.querySelectorAll('.h2-ring').forEach(el=>{if(el.dataset.lnBand)return;const l=(el.querySelector('.h2-rl')||{}).textContent||'';let band=null,ev=null;
    if(/^Can.t-miss$/.test(l)){if(!sb){const s=READY.safety();sb=s.score!=null?{band:s.band,ev:s.evidence}:{band:'none'};}band=sb.band;ev=sb.ev;}
    else if(l==='Readiness'){if(!rb){const A=READY.areas();rb={band:ln_readyBand(A)||'none'};}band=rb.band;}
    else return;el.dataset.lnBand=band;const b=el.querySelector('.h2-rsvg b'),sub=el.querySelector('.h2-rs');
    if(band==='low'){if(b)b.textContent='–';if(sub)sub.textContent='not enough evidence yet';else el.insertAdjacentHTML('beforeend','<span class="h2-rs">not enough evidence yet</span>');const fg=el.querySelector('circle.fg');if(fg)fg.classList.add('none');}
    else if(band==='medium'&&b&&!/^≈/.test(b.textContent))b.textContent='≈'+b.textContent;});}
function ln_bandsIn(v){
  try{const A=READY.areas();A.forEach(a=>{const b=v.querySelector('.d3-ra[data-d3area="'+a.id+'"]');if(!b||a.score==null)return;const num=b.querySelector('b.mono');
    if(a.band==='low'){const bar=b.querySelector('.d3-rb');if(bar)bar.outerHTML='<span class="d3-rq ln-noev">Not enough evidence yet</span>';if(num)num.textContent='·';b.dataset.lnBand='low';const sm=b.querySelector('small');if(sm)sm.textContent+=' · '+ln_needTxt(a.evidence);}
    else if(a.band==='medium'){if(num&&!/^≈/.test(num.textContent))num.textContent='≈'+num.textContent;b.dataset.lnBand='medium';b.title='Medium evidence: '+a.evidence.n+' answers on '+ln_days(a.evidence.days)+'. '+ln_needTxt(a.evidence)+'.';}
    else b.dataset.lnBand='high';});}catch(e){}
  try{const s=READY.safety();const big=v.querySelector('.d3-safe .d3-big')||(v.id==='sheetBody'&&v.querySelector('.d3-big'));if(big&&s.score!=null){
    if(s.band==='low'){big.innerHTML='<b class="ln-noev">Not enough evidence yet</b>';big.dataset.lnBand='low';const n=big.nextElementSibling;if(n&&n.classList.contains('note'))n.textContent='Read '+ln_needTxt(s.evidence).replace(' to firm it up','')+' of act-now ECGs for a score · '+s.patterns+' of '+s.total+' patterns seen';}
    else if(s.band==='medium'){const b=big.querySelector('b.mono');if(b&&!/^≈/.test(b.textContent))b.insertAdjacentText('afterbegin','≈');big.dataset.lnBand='medium';}
    else big.dataset.lnBand='high';}}catch(e){}}
function ln_homeNeed(v){const due=ln_dueChecks();let el=$('lnHomeNeed');
  if(!due.length){if(el)el.remove();return;}
  const mix=v.querySelector('.d3-mix');if(!mix)return;if(!el){el=document.createElement('div');el.id='lnHomeNeed';el.className='ln-hneed';mix.appendChild(el);}
  el.innerHTML='<p class="note"><b>'+due.length+' mastery re-check'+(due.length===1?'':'s')+' due:</b> a short check with no hints keeps '+(due.length===1?'it':'each one')+' mastered.</p><button class="btn ghost" data-ln-go="recheck">Re-check now</button>';}
try{let ln_moq=0;const vl=$('v-learn');if(vl)new MutationObserver(()=>{if(ln_moq)return;ln_moq=1;requestAnimationFrame(()=>{ln_moq=0;try{ln_ringBands();const h=$('d3Home');if(h&&!h.hidden&&!h.querySelector('[data-ln-band]'))ln_homeBands();else if(h&&!h.hidden&&ln_dueChecks().length&&!$('lnHomeNeed'))ln_homeNeed(h);}catch(e){}});}).observe(vl,{childList:true,subtree:true});}catch(e){}
try{const sbd=$('sheetBody');if(sbd)new MutationObserver(()=>{try{if(sbd.querySelector('.d3-ra:not([data-ln-band]),.d3-big:not([data-ln-band])'))ln_bandsIn(sbd);}catch(e){}}).observe(sbd,{childList:true});}catch(e){}
{const _rl=renderLearn;renderLearn=function(){const r=_rl.apply(this,arguments);try{ln_evalAll();ln_homeBands();ln_needs();}catch(e){}return r;};}

/* ---- the mock exam gives a tier only with high evidence ---- */
{const _mf=mkFinish;mkFinish=function(){const R=MK.run;let ev=null;try{ev=READY.evidence();}catch(e){}const r=_mf.apply(this,arguments);
  try{const h=mkS().hist;const last=h[h.length-1];if(R&&last&&ev){last.ev=ev.band;last.evn=[ev.n,ev.days];save();ln_mockMark(last);}}catch(e){}return r;};}
function ln_mockTxt(h){return 'Not enough evidence yet'+(h&&h.evn?' ('+h.evn[0]+' answers on '+ln_days(h.evn[1])+'; a tier needs '+LN_BAND_ALL.high[0]+' on '+LN_BAND_ALL.high[1]+')':'');}
function ln_mockMark(last){const host=MK.host;if(!host||!host.isConnected)return;
  if(last&&last.ev&&last.ev!=='high'){const big=host.querySelector('.d17-big');const cell=big&&big.children[2];if(cell){cell.innerHTML='<b class="ln-noev">No tier yet</b><span>'+esc(ln_mockTxt(last))+'</span>';cell.dataset.lnBand=last.ev;}}
  const H=mkS().hist.slice(-10).reverse();host.querySelectorAll('.d17-hist tbody tr').forEach((tr,i)=>{const h=H[i];if(h&&h.ev&&h.ev!=='high'){const td=tr.lastElementChild;if(td)td.textContent='Not enough evidence yet';}});}
{const _mr=mkRender;mkRender=function(out){const r=_mr.apply(this,arguments);try{ln_mockMark(out||null);}catch(e){}return r;};}
{const _ma=mkAreas;mkAreas=function(){const r=_ma.apply(this,arguments);try{if(r&&r.src==='READY'){const A=READY.areas();r.L.forEach(x=>{const a=A.find(y=>y.name===x.name);if(a&&a.band==='low'){x.score=null;x.name=x.name+' · not enough evidence yet';}});}}catch(e){}return r;};}
{const _ms=mkSafety;mkSafety=function(){const r=_ms.apply(this,arguments);try{const s=READY.safety();if(s&&s.band==='low'&&r)r.score=null;}catch(e){}return r;};}

/* ---- families (Kumquat "name the method"): rhythm families hold rhythms only; every other pattern goes to its cause or chamber family ---- */
const LN_FAMS=[
 ['narrow-regular','Narrow regular','QRS under 120 ms and evenly spaced R waves. The answer is in the P waves, the rate and the shape of the complexes: axis, voltage, ST and T.'],
 ['narrow-irregular','Narrow irregular','QRS under 120 ms but the R–R intervals vary. Ask whether there are P waves and whether they all look the same.'],
 ['wide-complex','Wide complex','QRS 120 ms or more (three small squares). Look at V1 and V6 for the shape: bundle branch block, pre-excitation or a ventricular origin.'],
 ['block-pause','Block or pause','P waves that fail to conduct, a long or changing PR, a fascicular block that swings the axis, or gaps with no QRS at all. March out the P waves.'],
 ['ischaemia-infarction','Ischaemia or infarction','The story is in the ST segments, T waves and Q waves of one territory, with reciprocal change. Its ST- and T-wave mimics (pericarditis, Brugada, cerebral T waves) are taught alongside.'],
 ['electrolytes-drugs','Electrolytes or drugs','Diffuse change rather than one territory: T and U waves, QT, PR or QRS width. Think potassium, calcium, digoxin, sodium-channel or AV-nodal blocking drugs, and cold.'],
 ['hypertrophy-axis','Hypertrophy, axis and chamber','Not a rhythm problem: the shape of the QRS and P waves tells you about the chambers. Look at voltage, the axis in I and aVF, P-wave size and width, and lead placement.'],
 ['paced','Paced','Sharp pacing spikes before the P waves or the QRS complexes. Check capture and sensing.'],
 ['normal-variant','Normal or a normal variant','Nothing here needs treatment on its own. Match it to the person: age, build, pregnancy, training.']];
const LN_FAM_SRC='QRS width cut-off of 120 ms: AHA/ACCF/HRS recommendations for the standardisation and interpretation of the ECG, part III (Surawicz et al., Circulation 2009).';
const LN_FAM_MOD={basics:'narrow-regular',axis:'hypertrophy-axis',atrial:'narrow-regular',blocks:'block-pause',vent:'wide-complex',isch:'ischaemia-infarction',
  meta:'electrolytes-drugs',mimic:'narrow-regular',pace:'paced',normal:'normal-variant'};
/* exceptions to the module default, written and checked against all 135 patterns (tests/suite-learning-data.py) */
const LN_FAM_ID={
 nsr:'normal-variant',sarr:'normal-variant',sapause:'block-pause',saexit:'block-pause',sss:'block-pause',wap:'narrow-irregular',pjc:'narrow-irregular',
 lpfb:'hypertrophy-axis',
 af:'narrow-irregular',afslow:'narrow-irregular',mat:'narrow-irregular',pac:'narrow-irregular',abig:'narrow-irregular',ashman:'narrow-irregular',
 afbbb:'wide-complex',preaf:'wide-complex',flut11:'wide-complex',atblock:'electrolytes-drugs',bpac:'block-pause',
 rbbb:'wide-complex',lbbb:'wide-complex',ivcd:'wide-complex',bifasc:'wide-complex',rbbblpfb:'wide-complex',trifasc:'wide-complex',ratebbb:'wide-complex',wpw:'wide-complex',
 lgl:'narrow-regular',bbtox:'electrolytes-drugs',ccbtox:'electrolytes-drugs',
 asys:'block-pause',pasys:'block-pause',pea:'narrow-regular',
 lvh:'hypertrophy-axis',rvh:'hypertrophy-axis',lae:'hypertrophy-axis',rae:'hypertrophy-axis',arvc:'hypertrophy-axis',pe:'hypertrophy-axis',copd:'hypertrophy-axis',
 alternans:'hypertrophy-axis',lowvolt:'hypertrophy-axis',brugada:'ischaemia-infarction',brugada2:'ischaemia-infarction',cnst:'ischaemia-infarction',hypothermia:'electrolytes-drugs',
 ber:'normal-variant',hyperkstemi:'electrolytes-drugs',digoxin:'electrolytes-drugs',lvaneurysm:'ischaemia-infarction',prwp:'ischaemia-infarction',
 hcm:'hypertrophy-axis',lrev:'hypertrophy-axis',lalr:'hypertrophy-axis',dextro:'hypertrophy-axis',pseudovt:'normal-variant'};
/* rhythm families are for rhythms only: these patterns must never land in one (checked by ln_famCheck) */
const LN_NOT_RHYTHM=['lvh','rvh','lae','rae','lad','rad','lpfb','dextro','lowvolt','hcm','arvc','copd','pe','alternans','lrev','lalr','brugada','brugada2','cnst','prwp','hypothermia','pseudovt'];
function ln_family(id){const p=PAT[id];if(!p)return null;return LN_FAM_ID[id]||LN_FAM_MOD[p.mod]||null;}
function ln_famRow(f){return LN_FAMS.find(x=>x[0]===f)||null;}
function ln_famCheck(){const ids=LN_FAMS.map(f=>f[0]);const missing=[],bad=[],unknown=[];
  PATS.forEach(p=>{const f=ln_family(p.id);if(!f)missing.push(p.id);else if(!ids.includes(f))bad.push(p.id+':'+f);});
  Object.keys(LN_FAM_ID).forEach(id=>{if(!PAT[id])unknown.push(id);});Object.keys(LN_FAM_MOD).forEach(m=>{if(!MODS.some(x=>x.id===m))unknown.push('mod:'+m);});
  const mods=MODS.filter(m=>!LN_FAM_MOD[m.id]).map(m=>m.id);
  const count={};PATS.forEach(p=>{const f=ln_family(p.id);count[f]=(count[f]||0)+1;});
  const RH=['narrow-regular','narrow-irregular','wide-complex','block-pause'];const rhythmLeak=LN_NOT_RHYTHM.filter(id=>PAT[id]&&RH.includes(ln_family(id)));
  return {total:PATS.length,missing,bad,unknown,modsWithoutDefault:mods,count,rhythmLeak};}

/* ---- typed answers: names, look-up names and synonyms, matched with forgiveness ---- */
const LN_SYN={
 nsr:['NSR','normal sinus','sinus rhythm','normal ECG','normal'],sbrady:['sinus brady','bradycardia'],stachy:['sinus tachy','tachycardia'],sarr:['respiratory sinus arrhythmia'],
 sapause:['sinus arrest','sinus pause'],saexit:['SA block','SA exit block','sinoatrial block'],sss:['SSS','tachy brady syndrome','tachy-brady'],wap:['WAP','wandering pacemaker'],
 junc:['junctional','junctional escape','nodal rhythm'],accjunc:['accelerated junctional','AJR'],pjc:['PJC','PJCs','junctional ectopics'],ectopic:['ectopic atrial','low atrial rhythm'],
 lad:['LAFB','LAHB','left anterior hemiblock','left axis deviation','LAD'],rad:['RAD','right axis'],
 af:['AF','afib','a fib','AFib','atrial fib'],afslow:['slow AF','AF with slow ventricular rate','AF slow'],afbbb:['AF with BBB','AF with LBBB','AF with RBBB'],
 flutter:['AFL','flutter','a flutter','atrial flutter 2:1','2:1 flutter'],flut11:['1:1 flutter','flutter 1:1'],svt:['SVT','AVNRT','AV nodal reentry','AV nodal re-entrant tachycardia'],
 pedsvt:['infant SVT','paediatric SVT','pediatric SVT'],avrt:['AVRT','orthodromic','orthodromic AVRT'],eat:['atrial tachycardia','focal AT','EAT'],
 atblock:['PAT with block','atrial tachycardia with AV block','digoxin toxicity'],mat:['MAT','multifocal atrial'],pac:['PAC','PACs','APB','atrial ectopics','premature atrial contractions'],
 bpac:['blocked PAC','non-conducted PAC','nonconducted PAC'],abig:['atrial bigeminy'],ashman:['Ashman','Ashman beats'],preaf:['pre-excited AF','AF with WPW','FBI'],
 avb1:['first degree heart block','1st degree AV block','1st degree heart block','first degree block','1st degree block'],
 mob1:['Wenckebach','Mobitz 1','Mobitz type 1','second degree type 1','2nd degree type 1'],mob2:['Mobitz 2','Mobitz type 2','second degree type 2','2nd degree type 2'],
 avb21:['2:1 block','2:1 heart block','two to one block'],hgavb:['high grade AV block','advanced AV block','high grade block'],
 chb:['CHB','third degree heart block','3rd degree heart block','3rd degree AV block','complete AV block','third degree block'],
 rbbb:['RBBB','right bundle branch block','right bundle'],lbbb:['LBBB','left bundle branch block','left bundle'],lpfb:['LPFB','LPHB','left posterior hemiblock'],
 bifasc:['RBBB and LAFB','RBBB with LAFB','RBBB LAFB'],rbbblpfb:['RBBB and LPFB','RBBB with LPFB','RBBB LPFB'],trifasc:['trifascicular block','bifascicular block and long PR'],
 ratebbb:['rate dependent BBB','rate related BBB','rate related bundle branch block'],ivcd:['IVCD','non specific intraventricular conduction delay','NSIVCD'],
 wpw:['WPW','Wolff Parkinson White','pre-excitation','preexcitation','delta wave'],lgl:['LGL','Lown Ganong Levine','short PR'],
 bbtox:['beta blocker overdose','beta blocker toxicity'],ccbtox:['CCB toxicity','calcium channel blocker overdose','CCB overdose'],
 pvc:['PVC','PVCs','VEs','ventricular ectopics','ventricular bigeminy','ventricular trigeminy','bigeminy','trigeminy'],pvcmulti:['multifocal PVCs','couplets','multiform PVCs'],
 aivr:['AIVR','accelerated idioventricular'],ivr:['idioventricular rhythm','ventricular escape','ventricular escape rhythm'],vt:['VT','v tach','vtach','monomorphic VT'],
 fasvt:['fascicular VT','idiopathic left VT','ILVT','verapamil sensitive VT'],rvotvt:['RVOT VT','RVOT tachycardia','outflow tract VT'],vtcf:['VT with fusion beats','VT with capture beats','capture beats'],
 svtab:['SVT with aberrancy','SVT with aberration','SVT with BBB'],antidromic:['antidromic','antidromic tachycardia'],pvt:['polymorphic VT','PMVT'],bidir:['bidirectional VT','BVT'],
 tdp:['TdP','torsades','torsade de pointes','torsades de pointe'],vf:['VF','v fib','vfib','coarse VF'],finevf:['fine VF'],asys:['asystole','flat line'],pea:['PEA','pulseless electrical activity'],
 pasys:['P wave asystole','ventricular standstill','P-wave asystole'],
 inf:['inferior MI','inferior STEMI','IMI'],subtleinf:['subtle inferior MI','subtle inferior OMI'],aslanger:['Aslanger'],saflag:['South African flag','high lateral OMI','South African flag sign'],
 infpost:['inferoposterior MI','inferior and posterior MI','infero-posterior STEMI'],infchb:['inferior MI with CHB','inferior STEMI with heart block'],rvmi:['RV infarction','right ventricular MI','RVMI'],
 ant:['anterior MI','anterior STEMI','AMI','LAD occlusion'],antlat:['anterolateral MI','proximal LAD occlusion','proximal LAD'],hyperacute:['hyperacute T','hyperacute T waves'],
 tombstone:['tombstoning','tombstone'],evolvingmi:['evolving MI','evolving anterior STEMI'],lat:['lateral MI','lateral STEMI','high lateral MI'],post:['posterior MI','posterior STEMI','PMI'],
 nstemi:['NSTEMI','NSTE-ACS','NSTE ACS'],oldmi:['old MI','old inferior MI','prior MI','previous MI'],wellens:['Wellens','Wellen','Wellens sign'],dewinter:['de Winter','De Winter T','de Winter pattern'],
 subendo:['diffuse ST depression','left main','subendocardial ischaemia','STE aVR'],sgarbossa:['Sgarbossa','Sgarbossa positive','MI in LBBB','STEMI with LBBB'],lvhstemi:['LVH with STEMI','STEMI in LVH'],
 peri:['pericarditis'],myocarditis:['myocarditis'],takotsubo:['Takotsubo','tako tsubo','stress cardiomyopathy','broken heart syndrome'],
 hyperk:['hyperkalemia','high potassium','high K','hyper K'],sinewave:['sine wave','sinewave','sine wave hyperkalaemia'],hypok:['hypokalemia','low potassium','low K','hypo K'],
 hypercalc:['hypercalcemia','high calcium'],hypocalc:['hypocalcemia','low calcium'],lqt:['long QT','LQTS','long QTc','prolonged QT'],sqt:['short QT','SQTS','short QTc'],
 tca:['TCA','TCA overdose','tricyclic overdose','sodium channel blockade'],lvh:['LVH'],rvh:['RVH'],lae:['LAE','P mitrale','left atrial abnormality'],rae:['RAE','P pulmonale','right atrial abnormality'],
 brugada:['Brugada','Brugada type 1','type 1 Brugada','coved Brugada'],brugada2:['Brugada type 2','type 2 Brugada','saddleback Brugada','saddle back'],arvc:['ARVC','ARVD','epsilon wave'],
 pe:['PE','pulmonary embolus','S1Q3T3','RV strain'],copd:['COPD','pulmonary hypertension','emphysema'],cnst:['cerebral T','cerebral T waves','CNS T waves'],alternans:['alternans','electrical alternans'],
 lowvolt:['low voltage','small complexes'],hypothermia:['Osborn waves','J waves','Osborn','hypothermia'],ber:['BER','early repolarisation','early repolarization','benign early repol'],
 hyperkstemi:['pseudo STEMI hyperkalaemia','hyperkalaemic pseudoinfarction'],lvaneurysm:['LV aneurysm','ventricular aneurysm'],hcm:['HCM','HOCM','hypertrophic cardiomyopathy'],
 digoxin:['digoxin effect','dig effect','reverse tick','Salvador Dali'],prwp:['PRWP','poor R wave progression'],pseudovt:['artefact','artifact','pseudo VT','tremor artefact'],
 lrev:['limb lead reversal','arm lead reversal','LA RA reversal','lead reversal'],lalr:['LA RL reversal','LA RL swap','left arm right leg reversal'],dextro:['dextrocardia'],
 paced:['VVI','ventricular pacing','V paced','paced rhythm'],dual:['DDD','dual chamber','AV paced','dual chamber pacing'],aai:['AAI','atrial pacing','atrially paced'],pacedmi:['MI in paced rhythm','Sgarbossa paced','STEMI in paced rhythm'],
 pmt:['PMT','endless loop tachycardia','pacemaker tachycardia'],loc:['loss of capture','failure to capture','non capture'],undersense:['undersensing','failure to sense'],ftp:['failure to pace','oversensing','pacing failure'],
 infant:['baby ECG','normal infant','neonatal ECG','paediatric ECG'],juvT:['juvenile T','persistent juvenile T','juvenile T waves'],athlete:['athlete heart','athletes heart','athletic ECG'],
 irbbb:['incomplete RBBB','IRBBB','partial RBBB','rSr'],pregnancy:['pregnancy','pregnant ECG'],elderly:['elderly ECG','older adult ECG','normal elderly']};
const LN_VAGUE=new Set(['stemi','mi','omi','acs','acute mi','infarct','infarction','ischemia','ischaemia']);
const LN_STOP=new Set(['the','a','an','ecg','pattern','rhythm','syndrome','and','with','of','in','on','sign','type']);
function ln_norm(s){s=String(s||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'');
  s=s.replace(/[’'`´]/g,'').replace(/ae/g,'e').replace(/oe/g,'e').replace(/isation/g,'ization').replace(/[–—\-_/+,.;:()&]/g,' ').replace(/[^a-z0-9: ]/g,' ');
  s=s.replace(/\b1st\b/g,'first').replace(/\b2nd\b/g,'second').replace(/\b3rd\b/g,'third').replace(/\btype i\b/g,'type 1').replace(/\btype ii\b/g,'type 2').replace(/\bmobitz i\b/g,'mobitz 1').replace(/\bmobitz ii\b/g,'mobitz 2');
  s=s.replace(/\bdegree\b/g,'degree').replace(/\s+/g,' ').trim();
  return s.split(' ').filter(w=>w&&!LN_STOP.has(w)).join(' ');}
function ln_sortKey(s){return s.split(' ').sort().join(' ');}
let LN_IX=null;
function ln_keys(){if(LN_IX&&LN_IX.n===PATS.length)return LN_IX;const K={},SK={};
  const add=(key,id,kind,raw)=>{if(!key)return;const e=K[key]||(K[key]={});if(!e[id]||kind==='name')e[id]={kind,raw};const sk=ln_sortKey(key);(SK[sk]||(SK[sk]={}))[id]=1;};
  PATS.forEach(p=>{const id=p.id;const nm=p.name;add(ln_norm(nm),id,'name',nm);
    let qn='';try{qn=qname(id);}catch(e){}if(qn)add(ln_norm(qn),id,'name',qn);
    const base=nm.replace(/\s*\([^)]*\)\s*/g,' ').trim();if(base!==nm)add(ln_norm(base),id,'short',base);
    const par=(nm.match(/\(([^)]*)\)/)||[])[1];if(par)add(ln_norm(par),id,'short',par);
    if(p.q)add(ln_norm(p.q),id,'short',p.q);
    (LN_SYN[id]||[]).forEach(s=>add(ln_norm(s),id,'syn',s));});
  LN_IX={n:PATS.length,K,SK,list:Object.keys(K)};return LN_IX;}
function ln_ed(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;const m=a.length,n=b.length;let pp=null,p=[],c;for(let j=0;j<=n;j++)p[j]=j;
  for(let i=1;i<=m;i++){c=[i];let lo=i;for(let j=1;j<=n;j++){const cost=a[i-1]===b[j-1]?0:1;c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+cost);
      if(pp&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],pp[j-2]+1);if(c[j]<lo)lo=c[j];}
    if(lo>max)return max+1;pp=p;p=c;}return p[n];}
function ln_tol(len){return len<6?0:len<9?1:len<16?2:3;}
/* resolve(text) → {id, forgiven:[...], how} | {amb:[ids]} | {none:true} */
function ln_resolve(text){const raw=String(text||'').trim();const q=ln_norm(raw);if(!q)return {none:true,empty:true};const X=ln_keys();
  const pick=(hit,how,extra)=>{const ids=Object.keys(hit);if(ids.length===1){const id=ids[0];const h=hit[id]||{};const f=(extra||[]).slice();
      const same=String(h.raw||'').toLowerCase().replace(/\s+/g,' ')===raw.toLowerCase().replace(/\s+/g,' ');
      if(same&&h.kind==='name'){}else if(h.kind==='syn'){const ab=/^[A-Z0-9:]{2,6}s?$/.test(h.raw||'');f.unshift((ab?'abbreviation':'other name')+' “'+h.raw+'”');}else if(h.kind==='short')f.unshift('short form “'+h.raw+'”');
      const lit=raw.toLowerCase().replace(/\s+/g,' ');if(h.raw&&lit!==String(h.raw).toLowerCase()&&!f.length)f.push('punctuation, case or filler words');
      return {id,forgiven:f,how};}
    return {amb:ids};};
  if(LN_VAGUE.has(q))return {amb:PATS.filter(p=>p.mod==='isch'&&!p.nq).map(p=>p.id)};
  if(X.K[q])return pick(X.K[q],'exact');
  const sk=ln_sortKey(q);if(X.SK[sk]){const ids=Object.keys(X.SK[sk]);const hit={};ids.forEach(id=>hit[id]={kind:'name'});return pick(hit,'order',['word order']);}
  const tol=ln_tol(q.length);if(!tol)return {none:true};
  let best=tol+1,hits={};X.list.forEach(k=>{if(ln_tol(k.length)===0)return;const d=ln_ed(q,k,tol);if(d<best){best=d;hits={};}if(d===best&&d<=tol)Object.keys(X.K[k]).forEach(id=>{hits[id]=hits[id]||X.K[k][id];});});
  if(best<=tol&&Object.keys(hits).length){const r=pick(hits,'spelling',['spelling ('+best+' letter'+(best===1?'':'s')+')']);return r;}
  return {none:true};}
function ln_synCheck(){const bad=[],amb=[];ln_keys();
  Object.keys(LN_SYN).forEach(id=>{if(!PAT[id]){bad.push(id+': unknown pattern');return;}LN_SYN[id].forEach(s=>{const r=ln_resolve(s);if(r.id!==id)(r.amb?amb:bad).push(id+' ← “'+s+'” → '+(r.id||(r.amb?'ambiguous '+r.amb.join('/'):'nothing')));});});
  PATS.forEach(p=>{const r=ln_resolve(p.name);if(r.id!==p.id)bad.push(p.id+' ← its own name → '+(r.id||(r.amb?'ambiguous '+r.amb.join('/'):'nothing')));});
  return {bad,amb,patterns:PATS.length,withSyn:Object.keys(LN_SYN).length};}

/* ---- Home "needs you" (HOME2 from the Home lane, when present) and the Round's due leg ---- */
/* HOME2.addNeed(fn): fn() returns null or {score:1-4, title, sub?, action:{label, run}}; registered once, read whenever Home renders */
let ln_needOn=false;
function ln_needFn(){const due=ln_dueChecks();if(!due.length)return null;const M=ln_mS();const late=due.some(id=>Date.now()-ln_due(M[id])>3*DAY);
  return {score:late?3:2,title:due.length+' mastery re-check'+(due.length===1?'':'s')+' due',
    sub:due.slice(0,3).map(id=>PAT[id].name).join(', ')+(due.length>3?' and '+(due.length-3)+' more':'')+': a short no-hint check keeps '+(due.length===1?'it':'them')+' mastered.',
    action:{label:'Re-check now',run:()=>go('concept','recheck')}};}
function ln_needs(){try{if(!ln_needOn&&typeof HOME2!=='undefined'&&HOME2&&typeof HOME2.addNeed==='function'){HOME2.addNeed(ln_needFn);ln_needOn=true;}}catch(e){}
  return ln_dueChecks();}

LEARN={isMastered:ln_isMast,info:ln_info,stateLine:ln_stateLine,dueChecks:ln_dueChecks,evalAll:ln_evalAll,checkDone:ln_checkDone,
  family:ln_family,families:LN_FAMS.map(f=>({id:f[0],name:f[1],why:f[2]})),famCheck:ln_famCheck,resolve:ln_resolve,synCheck:ln_synCheck,
  isLeech:ln_isLeech,leeches:ln_leeches,nearest:ln_nearest,band:ln_band,needs:ln_needs,needFn:ln_needFn,RULE:LN_RULE,OFF:LN_OFF,GRACE:LN_GRACE};
window.SINUS_LEARN={mast:()=>JSON.parse(JSON.stringify(ln_mS())),info:id=>ln_info(id),due:()=>ln_dueChecks(),famCheck:ln_famCheck,synCheck:ln_synCheck,
  family:ln_family,resolve:ln_resolve,leech:ln_isLeech,ready:()=>({areas:READY.areas().map(a=>({id:a.id,score:a.score,band:a.band,n:a.evidence.n,days:a.evidence.days})),safety:(s=>({score:s.score,band:s.band,n:s.evidence.n,days:s.evidence.days}))(READY.safety()),all:READY.evidence()}),
  test:LN_TEST};
try{ln_evalAll();}catch(e){}
ln_needs();   /* register the Home "needs you" item now, so the very first Home render lists a due re-check */
