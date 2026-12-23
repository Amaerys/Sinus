/* ================= LEARNING ENGINE 23/12/2026 (after a full review of how Sinus teaches) =================
   1. "How urgent is it?" before every quiz ECG: the ER decision comes first, the name second. The options stay hidden until he
      commits, and the verdict on the urgency comes only with the feedback, so it gives nothing away. Replaces the one-in-three
      "Which family?" question. Not in exams or in a drill on one named pattern. Settings has the switch (on).
      Logged as source 'n' (not a read) with the urgency he chose in the 8th place.
   2. One lesson order for the whole app (cuSeq): the everyday normal, then the ECGs that kill, each after what it builds on.
      Home, the + sheet, the module page and the coach all point at the same next lesson.
   3. en_log: practice modes that never counted (ER cases c, Normal or not a, 3-second read t, Spot the difference i) now feed
      accuracy, reviews and mix-ups like any other answer. */

/* ---- 1. urgency first ---- */
const CF={on:false,said:null,ok:null,t0:0,id:null};
function cf_set(){return uiS().urgFirst!==false;}
function cf_truth(p,RR){const t=RR?[worstOf(RR.pats.filter(qok))]:[dangerOf(p.id)];return t.concat(MD_URG_ALT[p.id]||[]);}
function cf_clear(){CF.on=false;CF.said=null;CF.ok=null;const el=$('cfBox');if(el)el.remove();}
function cf_arm(){cf_clear();const o=$('qOpts');if(!o)return;if(!Q.cur||Q.answered||Q.exam||Q.only||!cf_set()){o.hidden=false;return;}
  CF.on=true;CF.id=Q.cur.id;CF.t0=Date.now();const box=document.createElement('div');box.id='cfBox';box.className='ln-fam cf-box';box.setAttribute('role','group');box.setAttribute('aria-label','How urgent is it?');
  box.innerHTML='<p class="ln-fq"><b>First: how urgent is this ECG?</b> <span class="muted">Then name it.</span></p><div class="ln-fopts cf-opts">'+MD_URG.map((u,i)=>'<button type="button" class="tool ln-fb cf-'+u[0]+'" data-cf="'+u[0]+'"><kbd>'+(i+1)+'</kbd><span>'+esc(u[1])+'</span></button>').join('')+'</div>';
  const tag=$('lnFmt');(tag||o).before(box);o.hidden=true;if(tag)tag.hidden=true;}
function cf_pick(u){if(!CF.on||!Q.cur)return;CF.on=false;CF.said=u;CF.ok=cf_truth(Q.cur,Q.realRec).includes(u);
  const box=$('cfBox');if(box){box.classList.add('said');box.innerHTML='<p class="ln-fq">You said <b>'+esc((MD_URG.find(x=>x[0]===u)||[0,u])[1].toLowerCase())+'</b>. <span class="muted">Now name it.</span></p>';}
  const o=$('qOpts'),tag=$('lnFmt');o.hidden=false;if(tag)tag.hidden=false;
  try{const m=mxS();m.log.push([Date.now(),Q.cur.id,CF.ok?1:0,Math.max(0,Date.now()-CF.t0),Q.realRec?1:0,'n','',u]);logCap(m);}catch(e){}
  setTimeout(()=>{try{const t=$('lnType');if(t)t.focus({preventScroll:true});}catch(e){}},30);}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cf]');if(b&&!b.disabled)cf_pick(b.dataset.cf);});
window.addEventListener('keydown',e=>{if(!CF.on||!ln_vis('v-quiz')||($('sheet')&&!$('sheet').hidden)||document.querySelector('.kit-sheet')||e.metaKey||e.ctrlKey||e.altKey)return;if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
  if(/^[1-3]$/.test(e.key)){e.preventDefault();e.stopImmediatePropagation();cf_pick(MD_URG[+e.key-1][0]);}else if(e.key==='4')e.stopImmediatePropagation();},true);
{const _nq=nextQ;nextQ=function(){cf_clear();const o=$('qOpts');if(o)o.hidden=false;return _nq.apply(this,arguments);};}
{const _a=answer;answer=function(id){if(CF.on)return;const was=Q.answered,p=Q.cur,RR=Q.realRec;const r=_a.apply(this,arguments);
  try{if(!was&&Q.answered&&!Q.exam&&CF.said&&p){const box=$('cfBox');if(box)box.remove();const fb=$('qFb')&&$('qFb').querySelector('.fb');const best=cf_truth(p,RR)[0];const nm=u=>(MD_URG.find(x=>x[0]===u)||[0,u])[1].toLowerCase();
    if(fb){const d=document.createElement('p');const low=best==='red'&&!CF.ok;d.className='cf-res'+(CF.ok?' ok':' no')+(low?' flag-hi':'');
      d.textContent=CF.ok?'✓ Urgency: '+nm(CF.said)+'.':'✕ Urgency: you said '+nm(CF.said)+'. This one is '+(best==='red'?'act now: waiting costs the patient.':best==='amber'?'same day'+(CF.said==='red'?': worrying, but there is time to think.':': it needs a plan before the patient leaves.'):'routine: a false alarm.');
      const v=fb.querySelector('.verdict');if(v)v.after(d);else fb.prepend(d);}
    CF.said=null;}}catch(e){console.error(e);}return r;};}
{const _ks=kitSettings;kitSettings=function(){const had=!!$('kitSet');const r=_ks.apply(this,arguments);try{const sec=$('kitSet');if(sec&&!had&&!sec.querySelector('[data-cfset]')){const d=document.createElement('div');d.className='set-sec';
    d.innerHTML='<div class="eyebrow">Quiz</div><label class="set-tog"><span>Urgency first<small>Say how urgent each quiz ECG is before you see the choices</small></span><input type="checkbox" data-cfset'+(cf_set()?' checked':'')+'></label>';
    sec.prepend(d);d.querySelector('input').onchange=e=>{uiS().urgFirst=e.target.checked;save();if(!e.target.checked&&CF.on){cf_clear();const o=$('qOpts'),t=$('lnFmt');if(o)o.hidden=false;if(t)t.hidden=false;}};}}catch(e){}return r;};}

/* ---- 2. one lesson order ---- */
const CU_FIRST=['nsr','sbrady','stachy','lad','rad','inf','ant','lat','hyperk','rbbb','lbbb','avb1','pvc','af','svt','vt','vf','chb','post','ber','peri','lvh'];
let cu_seq=null;
function cuSeq(){if(cu_seq&&cu_seq.length===PATS.length)return cu_seq;const out=[],on=new Set();
  const put=(id,dep)=>{if(!PAT[id]||on.has(id)||dep>6)return;on.add(id);(CU_PRE[id]||[]).forEach(q=>{if(PAT[q])put(q,dep+1);});out.push(id);};
  CU_FIRST.forEach(id=>put(id,0));CU_LV.forEach(L=>cuLevelIds(L.n).forEach(id=>put(id,0)));PATS.forEach(p=>put(p.id,0));return cu_seq=out;}
function cuNextLesson(){const id=cuSeq().find(x=>!S.studied[x]);return id?PAT[id]:null;}
cuNext=function(X){const s=cuSeq();const id=s.find(x=>cuState(x,X)<2);return id?{id,lv:cuLevel(id)}:null;};

/* ---- 3. every practice mode counts ---- */
function en_log(id,ok,src,ms,real,chosen){try{if(!PAT[id]||PAT[id].nq)return;record(PAT[id],!!ok,src,ms||0,chosen,!!real);if(!ok&&chosen&&chosen!==id)cuConfPush(id,chosen);save();}catch(e){console.error(e);}}
