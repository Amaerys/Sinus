/* ===== parts/80-learn-d-fade.js — lane 6: fading hints in Measure and the Caliper challenge (Kumquat 8.0.0), 26/11/2026 =====
   Three levels per task (rate, PR, QRS, QT/QTc, RR): 0 worked example → 1 half-done (handle A is placed on this strip for you)
   → 2 formula only. Two right in a row lightens the hint one level; a miss brings the fuller hint back one level.
   State: S.fade = {'m-rate'|'m-pr'|'m-qrs'|'m-qt'|'c-pr'|'c-qrs'|'c-qt'|'c-rr': {lv, run}}. */
const LN_FADE_LV=['Worked example','Half-done','Formula only'];
const LN_FADE_TXT={
 rate:{w:['Put the calipers on two R peaks next to each other.','Here the R–R spans 20 small squares: 20 × 40 ms = 800 ms.','Rate = 60 000 ÷ 800 = 75/min.'],h:'Handle A is on an R peak. Move handle B to the next R peak, then rate = 60 000 ÷ R–R in ms.',f:'Rate = 60 000 ÷ R–R (ms), or 1500 ÷ small squares.'},
 pr:{w:['Find the start of the P wave and the start of the QRS (Q or R) in one beat.','Here they are 4 small squares apart: 4 × 40 ms = 160 ms.','Normal is 120–200 ms; over 200 ms is first-degree AV block.'],h:'Handle A is at the start of a P wave. Move handle B to the start of that beat’s QRS.',f:'PR = QRS onset − P onset (normal 120–200 ms).'},
 qrs:{w:['Find the first deflection of the QRS and the J point, where the ST segment starts.','Here they are 2.5 small squares apart: 2.5 × 40 ms = 100 ms.','120 ms or more is a broad QRS.'],h:'Handle A is at the QRS onset. Move handle B to the J point.',f:'QRS = J point − QRS onset (broad at 120 ms or more).'},
 qt:{w:['Measure from the QRS onset to where the T wave returns to the baseline.','Here that is 10 small squares: 10 × 40 ms = 400 ms; the R–R is 1000 ms (1.0 s).','QTc (Bazett) = 400 ÷ √1.0 = 400 ms.'],h:'Handle A is at the QRS onset. Move handle B to the end of the T wave (tangent method if it is unclear).',f:'QT = T end − QRS onset; QTc (Bazett) = QT ÷ √R–R (s).'},
 rr:{w:['Put the calipers on two neighbouring R peaks.','Here they are 20 small squares apart: 20 × 40 ms = 800 ms.','That R–R gives a rate of 60 000 ÷ 800 = 75/min.'],h:'Handle A is on an R peak. Move handle B to the next R peak.',f:'R–R = time between two neighbouring R peaks.'}};
const LN_FADE_SRC='Normal ranges: AHA/ACCF/HRS recommendations for the standardisation and interpretation of the ECG (Mason et al., Circulation 2007; Rautaharju et al., 2009).';
function ln_fdS(){if(!S.fade||typeof S.fade!=='object')S.fade={};return S.fade;}
function ln_fdLv(k){const e=ln_fdS()[k];return e&&e.lv>=0&&e.lv<=2?e.lv:0;}
function ln_fdHit(k,ok){const F=ln_fdS();const e=F[k]&&typeof F[k]==='object'?F[k]:(F[k]={lv:0,run:0});
  if(ok){e.run=(e.run||0)+1;if(e.run>=2&&e.lv<2){e.lv++;e.run=0;}}else{e.run=0;if(e.lv>0)e.lv--;}try{save();}catch(err){}return e.lv;}
function ln_fdHtml(task,lv){const T=LN_FADE_TXT[task];if(!T)return '';
  return '<div class="eyebrow">Hint · '+LN_FADE_LV[lv]+' <span class="muted">(two right in a row makes it lighter)</span></div>'+
    (lv===0?'<ol>'+T.w.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':lv===1?'<p style="margin:2px 0">'+esc(T.h)+'</p><p style="margin:2px 0" class="muted">'+esc(T.f)+'</p>':'<p style="margin:2px 0" class="mono">'+esc(T.f)+'</p>')+
    (lv===0?'<p class="note" style="margin:4px 0 0">'+esc(LN_FADE_SRC)+'</p>':'');}
/* start point of the interval on this strip (ms from the strip start), for the half-done hint */
function ln_fdStart(D,task){try{const P=D.P;const k=md_marks(P);const V=(D.ev.V||[]).filter(v=>(v.kind||'N')==='N');const mid=V.find(v=>v.t>1600&&v.t<6200)||V[1]||V[0];if(!mid)return null;
  return task==='pr'?mid.t-P.pr+k.pOn:task==='rate'||task==='rr'?mid.t+k.rPk:mid.t+k.qOn;}catch(e){return null;}}
function ln_fdPlace(api,D,task){const a=ln_fdStart(D,task);if(a==null||!api||!api.cal)return;if(!api.cal())try{api.setCal(true);}catch(e){}const c=api.cal();if(!c)return;
  const mm=10+a/40;api.moveCal('ca',mm-c.ca);const c2=api.cal();if(c2)api.moveCal('cb',(mm+3)-c2.cb);}

/* ---- Measure ---- */
function ln_mHint(){const t=M.task;if(!t||!LN_FADE_TXT[t])return;const k='m-'+t,lv=ln_fdLv(k);let h=$('lnMHint');
  if(!h){h=document.createElement('div');h.id='lnMHint';h.className='ln-hint';const a=$('mHow');if(!a)return;a.after(h);}
  h.dataset.lv=lv;h.dataset.task=t;h.innerHTML=ln_fdHtml(t,lv);if(lv===1){try{ln_fdPlace(mv,mv.data(),t);}catch(e){}}}
{const _ns=newStrip;newStrip=function(){const r=_ns.apply(this,arguments);try{ln_mHint();}catch(e){}return r;};}
try{$('mNew').addEventListener('click',()=>{try{ln_mHint();}catch(e){}});}catch(e){}
{const _im=initMeasure;initMeasure=function(){const r=_im.apply(this,arguments);try{if(!$('lnMHint'))ln_mHint();}catch(e){}return r;};}
let ln_mWas=null;
document.addEventListener('submit',e=>{if(e.target&&e.target.id==='mForm')ln_mWas=M.done;},true);
document.addEventListener('submit',e=>{if(!e.target||e.target.id!=='mForm')return;if(ln_mWas===false&&M.done){const ok=!!document.querySelector('#mFb .fb.ok');ln_fdHit('m-'+M.task,ok);}ln_mWas=null;});

/* ---- Caliper challenge ---- */
function ln_calTask(box){const h=box.querySelector('.md-h');if(!h)return null;const t=h.textContent.toLowerCase();return /pr interval/.test(t)?'pr':/qrs/.test(t)?'qrs':/qt interval/.test(t)?'qt':/rr interval/.test(t)?'rr':null;}
function ln_calScan(host){const box=host.querySelector('.md-ecg');
  if(box&&box.querySelector('.md-h')&&!box.querySelector('.ln-hint')){const t=ln_calTask(box);if(t){const lv=ln_fdLv('c-'+t);const h=document.createElement('div');h.className='ln-hint';h.dataset.lv=lv;h.dataset.task=t;h.innerHTML=ln_fdHtml(t,lv);
    const note=box.querySelector('p.note');(note||box.querySelector('.md-h')).after(h);
    if(lv===1)setTimeout(()=>{try{const el=[...box.querySelectorAll('*')].find(x=>x.__api);if(el)ln_fdPlace(el.__api,el.__api.data(),t);}catch(e){}},0);}}
  const fb=host.querySelector('.md-res .md-fb');if(fb&&!fb.dataset.lnSeen){fb.dataset.lnSeen=1;const b2=host.querySelector('.md-ecg');const t=b2&&ln_calTask(b2);if(t)ln_fdHit('c-'+t,fb.classList.contains('ok'));}}
if(CON.calipers&&typeof CON.calipers.build==='function'){const _cb=CON.calipers.build;CON.calipers.build=function(host){const r=_cb.apply(this,arguments);
  try{let q=0;new MutationObserver(()=>{if(q)return;q=1;Promise.resolve().then(()=>{q=0;if(host.isConnected)ln_calScan(host);});}).observe(host,{childList:true,subtree:true});}catch(e){}return r;};}
window.SINUS_LEARN.fade=k=>{const e=ln_fdS()[k];return e?{lv:e.lv,run:e.run}:{lv:0,run:0};};
