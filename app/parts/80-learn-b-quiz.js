/* ===== parts/80-learn-b-quiz.js — lane 6: the quiz side of the learning engine (26/11/2026) =====
   1. "Which family?" before about 1 in 3 quiz items at difficulty step 2 or more (LAD); logged as source 'n'.
   2. Format ladder per pattern (S.fmt): recognise (multiple choice) → key feature (which finding clinches it, from look[]) → type it.
      Up after 3 right in a row, down after a miss. Typed answers are matched forgivingly (ln_resolve) and say what was forgiven.
   3. Mastery re-check page (#concept-recheck), repair sheet for leeches (#concept-repair), the Round's due leg, lesson card. */
const LN_FMT=['Recognise','Key feature','Type it'];
const LN_FMT_UP=3;
const LN_Q={fam:null,cur:null,fmt:0,typed:null,gaveUp:false};
function ln_fS(){if(!S.fmt||typeof S.fmt!=='object')S.fmt={};return S.fmt;}
function ln_fmt(id){const e=ln_fS()[id];return e&&e.f>=0&&e.f<=2?e.f:0;}
/* returns -1, 0 or +1 (the step moved) */
function ln_ladder(id,ok){const F=ln_fS();const e=F[id]&&typeof F[id]==='object'?F[id]:(F[id]={f:0,run:0});if(!(e.f>=0&&e.f<=2))e.f=0;let mv=0;
  if(ok){e.run=(e.run||0)+1;if(e.run>=LN_FMT_UP&&e.f<2){e.f++;e.run=0;mv=1;}}else{e.run=0;if(e.f>0){e.f--;mv=-1;}}
  try{save();}catch(err){}return mv;}
function ln_qv(){try{return qv;}catch(e){return null;}}
function ln_qClear(){['lnFam','lnFmt'].forEach(i=>{const el=$(i);if(el)el.remove();});const o=$('qOpts');if(o)o.hidden=false;LN_Q.fam=null;LN_Q.cur=null;LN_Q.fmt=0;LN_Q.typed=null;LN_Q.gaveUp=false;}
function ln_vis(id){const v=$(id);return !!(v&&!v.hidden);}

/* ---- set up the item after the normal quiz has drawn it ---- */
function ln_qSetup(){const p=Q.cur;if(!p)return;LN_Q.cur=p.id;let f=ln_fmt(p.id);
  if(f===1&&!ln_fmtFeature(p))f=0;if(f===2)ln_fmtTyped(p);LN_Q.fmt=f;
  const tag=document.createElement('p');tag.id='lnFmt';tag.className='note ln-ftag';
  tag.innerHTML='<b>'+(f===1?'Which finding on this ECG clinches the diagnosis?':f===2?'Type the diagnosis.':'Name the diagnosis.')+'</b>';
  $('qOpts').before(tag);
  let rung=1;try{rung=LAD.get(LAD.area(p.id));}catch(e){}
  /* the family question gave way to "How urgent?" (parts/86-engine.js); the test hook can still ask it */
  if(LN_TEST.famRate!=null&&rung>=2&&ln_family(p.id)&&Math.random()<LN_TEST.famRate)ln_famAsk(p);else try{cf_arm();}catch(e){}}
/* key feature: each option is one look-for line; a wrong one belongs to the look-alike it comes from (answer = that pattern) */
function ln_fmtFeature(p){const ids=(Q.opts||[]).filter(x=>PAT[x]);if(ids.length<3)return false;let T=null;try{T=qz_truth(p.id,ln_qv().data());}catch(e){}
  const own=new Set((p.look||[]).map(s=>String(s).trim().toLowerCase()));const used=new Set();const rows=[];
  const right=(p.look||[])[Math.floor(Math.random()*(p.look||[]).length)];if(!right)return false;used.add(right.trim().toLowerCase());
  const kf=typeof rc_kfRows==='function'?rc_kfRows(p,ids):null;   /* combined patterns: curated rows (parts/97-rcfix.js) */
  if(kf)rows.push(...kf);else
  ids.forEach(x=>{if(x===p.id){rows.push([x,right]);return;}
    {const ad=typeof rc_kfAdd==='function'?rc_kfAdd(x,p.id):null;if(ad&&!used.has(ad.toLowerCase())){used.add(ad.toLowerCase());rows.push([x,ad]);return;}}
    const L=shuffle(((PAT[x].look)||[]).slice());
    const s=L.find(t=>{const k=String(t).trim().toLowerCase();if(own.has(k)||used.has(k))return false;try{if(T&&qzLookTrue(t,T))return false;}catch(e){}return true;});
    if(s){used.add(s.trim().toLowerCase());rows.push([x,s]);}});
  if(rows.length<3)return false;Q.opts=rows.map(r=>r[0]);
  $('qOpts').innerHTML=rows.map((r,i)=>'<button class="opt ln-fopt" data-ans="'+r[0]+'"><kbd>'+(i+1)+'</kbd><span>'+esc(r[1])+'</span></button>').join('');return true;}
function ln_fmtTyped(p){const o=$('qOpts');
  o.innerHTML='<form class="ln-type" autocomplete="off"><label class="a11y-vh" for="lnType">Your diagnosis</label><input id="lnType" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="e.g. atrial fibrillation, or AF"><button class="btn" type="submit">Check</button><button type="button" class="tool" data-ln-mc>Show the choices</button></form><div class="ln-tmsg" aria-live="polite"></div>';
  const f=o.querySelector('form'),inp=o.querySelector('#lnType'),msg=o.querySelector('.ln-tmsg');
  f.addEventListener('submit',e=>{e.preventDefault();if(Q.answered)return;const r=ln_resolve(inp.value);
    if(r.id){let ok=r.id===p.id;try{if(!ok&&typeof qzAmbig==='function'&&qzAmbig(r.id,p.id)&&dangerOf(r.id)===dangerOf(p.id)&&actOf(r.id)===actOf(p.id)){ok=true;r.forgiven.push('a close equivalent of '+p.name);}}catch(err){}
      LN_Q.typed={text:inp.value,id:r.id,forgiven:r.forgiven};answer(ok?p.id:r.id,null);return;}
    if(r.amb){const a=r.amb.filter(x=>PAT[x]);if(a.length<=4){msg.innerHTML='<p class="note">“'+esc(inp.value)+'” fits more than one pattern. Which did you mean?</p><div class="ln-amb">'+a.map(x=>'<button type="button" class="tool" data-ans="'+x+'">'+esc(PAT[x].name)+'</button>').join('')+'</div>';LN_Q.typed={text:inp.value,forgiven:['you picked from '+a.length+' close names']};}
      else msg.innerHTML='<p class="note">“'+esc(inp.value)+'” fits '+a.length+' patterns. Be more specific, for example the territory or the type.</p>';return;}
    msg.innerHTML='<p class="note">'+(r.empty?'Type a diagnosis first.':'Sinus does not know “'+esc(inp.value)+'”. Check the spelling, try another name or an abbreviation, or show the choices.')+'</p>';});
  o.querySelector('[data-ln-mc]').addEventListener('click',()=>{if(Q.answered)return;LN_Q.gaveUp=true;LN_Q.fmt=0;
    o.innerHTML=(Q.opts||[]).map((id,i)=>'<button class="opt" data-ans="'+id+'"><kbd>'+(i+1)+'</kbd><span>'+esc(PAT[id].name)+'</span></button>').join('');
    const t=$('lnFmt');if(t)t.querySelector('b').textContent='Name the diagnosis (choices shown: this counts as a step back).';});
  setTimeout(()=>{try{if((!LN_Q.fam||!LN_Q.fam.pending)&&!CF.on)inp.focus({preventScroll:true});}catch(e){}},30);}

/* ---- "Which family?" ---- */
function ln_famAsk(p){const fam=ln_family(p.id);LN_Q.fam={pending:true,id:p.id,fam,t0:Date.now()};
  const box=document.createElement('div');box.id='lnFam';box.className='ln-fam';box.setAttribute('role','group');box.setAttribute('aria-label','Which family?');
  box.innerHTML='<p class="ln-fq"><b>First: which family?</b> <span class="muted">Name the family, then the diagnosis. Keys 1–9.</span></p><div class="ln-fopts">'+
    LN_FAMS.map((f,i)=>'<button type="button" class="tool ln-fb" data-ln-fam="'+f[0]+'"><kbd>'+(i+1)+'</kbd><span>'+esc(f[1])+'</span></button>').join('')+'</div>';
  const tag=$('lnFmt');(tag||$('qOpts')).before(box);$('qOpts').hidden=true;if(tag)tag.hidden=true;
  setTimeout(()=>{try{const b=box.querySelector('.ln-fb');if(b)b.focus({preventScroll:true});}catch(e){}},30);}
function ln_famPick(f){const F=LN_Q.fam;if(!F||!F.pending)return;F.pending=false;const ok=f===F.fam;
  try{const m=mxS();m.log.push([Date.now(),F.id,ok?1:0,Math.max(0,Date.now()-F.t0),0,'n','']);logCap(m);save();}catch(e){}
  const box=$('lnFam');const R=ln_famRow(F.fam),C=ln_famRow(f);
  if(box){box.classList.add(ok?'ok':'no');box.innerHTML=ok?'<p class="ln-fq"><b>✓ '+esc(R[1])+'.</b> <span class="muted">Now the diagnosis.</span></p>':
    '<p class="ln-fq"><b>✕ Not '+esc(C?C[1].toLowerCase():f)+': this one is '+esc(R[1].toLowerCase())+'.</b></p><p class="note ln-fwhy">'+esc(R[2])+'</p><p class="note ln-fsrc">'+esc(LN_FAM_SRC)+'</p>';
    box.dataset.done=ok?'ok':'no';}
  $('qOpts').hidden=false;const tag=$('lnFmt');if(tag)tag.hidden=false;
  setTimeout(()=>{try{const t=$('lnType');if(t)t.focus({preventScroll:true});else{const b=$('qOpts').querySelector('button');if(b)b.focus({preventScroll:true});}}catch(e){}},30);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ln-fam]');if(b&&!b.disabled)ln_famPick(b.dataset.lnFam);});
window.addEventListener('keydown',e=>{if(!LN_Q.fam||!LN_Q.fam.pending||!ln_vis('v-quiz')||e.metaKey||e.ctrlKey||e.altKey)return;if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
  if(/^[1-9]$/.test(e.key)&&LN_FAMS[+e.key-1]){const f=LN_FAMS[+e.key-1];e.preventDefault();e.stopImmediatePropagation();ln_famPick(f[0]);}},true);

/* ---- wrap the quiz: setup after nextQ, ladder and notes after answer ---- */
{const _nq=nextQ;nextQ=function(){ln_qClear();const n0=Q.num;const r=_nq.apply(this,arguments);
  try{if(Q.num!==n0&&Q.cur&&!Q.realRec&&!Q.exam&&!Q.answered)ln_qSetup();}catch(e){console.error(e);}return r;};}
{const _a=answer;answer=function(id,btn){if(id==null||id==='')return;if(LN_Q.fam&&LN_Q.fam.pending)return;
  const was=Q.answered,p=Q.cur,mine=!!(p&&LN_Q.cur===p.id&&!Q.exam&&!Q.realRec),fmt=LN_Q.fmt;const r=_a.apply(this,arguments);
  try{if(!was&&Q.answered&&mine){const ok=id===p.id;const mv=ln_ladder(p.id,ok&&!LN_Q.gaveUp);ln_afterAnswer(p,ok,fmt,mv);}}catch(e){console.error(e);}return r;};}
function ln_afterAnswer(p,ok,fmt,mv){const box=$('qFb')&&$('qFb').querySelector('.fb');if(!box)return;
  if(fmt===1){const c=box.querySelector('.clinch');if(c)c.remove();}
  const bits=[];
  if(LN_Q.typed){const T=LN_Q.typed;bits.push('<p class="ln-forg">You typed “'+esc(T.text)+'”'+(T.id&&PAT[T.id]?', read as <b>'+esc(PAT[T.id].name)+'</b>':'')+'. '+(T.forgiven&&T.forgiven.length?'Forgiven: '+esc(T.forgiven.join('; '))+'.':'Nothing needed forgiving.')+'</p>');}
  const f=ln_fmt(p.id);if(mv)bits.push('<p class="note ln-fmv">'+(mv>0?'Next time for '+esc(p.name)+': '+LN_FMT[f].toLowerCase()+' (step '+(f+1)+' of 3).':'Back to '+LN_FMT[f].toLowerCase()+' for '+esc(p.name)+' (step '+(f+1)+' of 3).')+'</p>');
  if(ln_isMast(p.id)){const m=ln_mS()[p.id];if(m&&m.h&&m.h.length&&m.h[m.h.length-1][2]==='earned'&&Date.now()-m.h[m.h.length-1][0]<5000)bits.push('<p class="ln-mnew"><b>Mastered.</b> A short no-hint re-check falls due on '+ln_dmy(ln_due(m))+'.</p>');}
  if(!ok&&ln_isLeech(p.id))bits.push('<div class="ln-leech"><p><b>'+esc(p.name)+' keeps slipping:</b> missed '+ln_misses(p.id)+' times in 14 days. The repair sheet goes through its nine angles, puts it beside its nearest look-alike, then 3 drill items.</p><button class="btn" data-ln-repair="'+p.id+'">Open the repair sheet</button></div>');
  if(bits.length){const d=document.createElement('div');d.className='ln-after';d.innerHTML=bits.join('');const v=box.querySelector('.verdict');if(v)v.after(d);else box.prepend(d);}}
/* mastery is checked after every recorded answer */
{const _rec=record;record=function(p,ok){const r=_rec.apply(this,arguments);try{if(p&&p.id&&ln_eval(p.id)){save();ln_needs();}}catch(e){}return r;};}

/* ---- mastery re-check page ---- */
const LN_RC={host:null,run:null,v:null,round:false,seen:''};
function ln_rcItems(id){const p=PAT[id];const rf=x=>{try{return LAD.realFor(x);}catch(e){return null;}};const la=[];const near=ln_nearest(id);if(near&&qok(near))la.push(near);
  (p.cx||[]).forEach(x=>{if(la.length<2&&qok(x)&&!la.includes(x)&&x!==id)la.push(x);});
  const it=shuffle([id,id].concat(la)).map(x=>({id:x,s:Math.floor(Math.random()*1e6)}));/* look-alikes too, so a real tracing does not mark the pattern itself */
  const dn=new Set();it.forEach(x=>{if(!dn.has(x.id)){dn.add(x.id);x.o=rf(x.id);}});return it;}
function ln_rcOpts(it,target,D){let o=[];try{o=qzOpts(it.id,{D,exclude:it.o?it.o.pats:[]});}catch(e){o=[it.id];}if(!o.includes(it.id))o[0]=it.id;if(!target)return shuffle(o);
  if(!o.includes(target)){const i=o.findIndex(x=>x!==it.id);if(i>=0)o[i]=target;else o.push(target);}
  [...(PAT[target].cx||[])].forEach(x=>{if(o.length<4&&qok(x)&&!o.includes(x))o.push(x);});return shuffle(o.slice(0,4));}
function ln_openCheck(id){if(id&&PAT[id]&&ln_dueChecks().includes(id)){LN_RC.run={id,items:ln_rcItems(id),i:0,res:[]};}go('concept','recheck');}
function ln_rcRender(){const host=LN_RC.host;if(!host||!host.isConnected)return;host.innerHTML='';ln_evalAll();
  if(LN_RC.run){ln_rcShow();return;}
  const due=ln_dueChecks();const M=ln_mS();
  const mast=Object.keys(M).filter(id=>PAT[id]&&M[id].st==='m'&&!due.includes(id)).sort((a,b)=>ln_due(M[a])-ln_due(M[b]));
  const c=card(host,'<div class="eyebrow">Mastery re-checks</div>'+(due.length?'<h2 class="ch">'+due.length+' due</h2><p class="note">The names stay hidden so the check is fair. Each one is '+'3 or 4 ECGs of the pattern and its look-alikes, with no hints and no feedback until the end. Pass: every ECG of the pattern named, at most one look-alike missed. A miss, or a re-check left more than '+LN_GRACE+' days, takes it back to solid.</p>'+
    '<ul class="ln-rclist">'+due.map((id,i)=>{const m=M[id];const last=ln_due(m)+LN_GRACE*DAY;return '<li><span><b>Pattern '+(i+1)+'</b><small>day '+LN_OFF[m.step||0]+' check · due '+ln_dmy(ln_due(m))+' · keep it by '+ln_dmy(last)+'</small></span><button class="btn" data-ln-rc="'+id+'">Start</button></li>';}).join('')+'</ul>':
    '<h2 class="ch">Nothing due</h2><p class="note">A pattern is mastered after 85% or more over at least '+LN_RULE.n+' answers on 3 or more days, the last three right. It then comes back here for a short re-check at 7, 14, 30, 60 and 120 days.</p>')+
    (mast.length?'<h3 class="d17-h">Mastered, next re-check</h3><ul class="ln-rclist sm">'+mast.slice(0,40).map(id=>'<li><span>'+esc(PAT[id].name)+'</span><small class="mono">'+ln_dmy(ln_due(M[id]))+'</small></li>').join('')+'</ul>':'')+
    (LN_RC.round?ln_rcRoundBtns():''));
  c.addEventListener('click',e=>{const b=e.target.closest('[data-ln-rc]');if(b){LN_RC.run={id:b.dataset.lnRc,items:ln_rcItems(b.dataset.lnRc),i:0,res:[]};ln_rcShow();}});}
function ln_rcRoundBtns(){let nd=0;try{ln_noRc=true;nd=dueIds().filter(qok).length;}catch(e){}finally{ln_noRc=false;}
  return '<div class="btnrow ln-rcround">'+(nd?'<button class="btn" data-ln-rcq>Continue with '+nd+' due review'+(nd===1?'':'s')+'</button>':'<button class="btn" data-ln-rcnext>Next leg of the Round</button>')+'</div>';}
document.addEventListener('click',e=>{if(e.target.closest('[data-ln-rcq]')){Q.scope='due';Q.only=null;Q.exam=null;Q.cur=null;go('quiz');}
  else if(e.target.closest('[data-ln-rcnext]')){try{ROUND.next();}catch(err){go('concept','round');}}});
function ln_rcShow(){const host=LN_RC.host,R=LN_RC.run;if(!host||!R)return;if(R.i>=R.items.length){ln_rcEnd();return;}
  const it=R.items[R.i];if(it.o&&!it.D){host.innerHTML='<p class="note">Loading…</p>';decodeReal(it.o).then(D=>{it.D=D;}).catch(()=>{it.o=null;}).then(()=>{if(LN_RC.run===R&&R.items[R.i]===it&&host.isConnected)ln_rcShow();});return;}
  const D=it.D||synth(makeParams(PAT[it.id],it.s));if(!it.opts)it.opts=ln_rcOpts(it,null,D);
  host.innerHTML='';const c=card(host,'<div class="ln-rchead"><span class="eyebrow">Mastery re-check</span><span class="mono muted">ECG '+(R.i+1)+' of '+R.items.length+'</span><button class="tool sm" data-ln-rcstop>Stop</button></div>'+
    '<div class="ln-rcv"></div><p class="note">What is the diagnosis? <span class="muted">(keys 1–4 · no hints)</span></p><div class="opts ln-rcopts">'+it.opts.map((x,i)=>'<button class="opt" data-ln-rca="'+x+'"><kbd>'+(i+1)+'</kbd><span>'+esc(qname(x))+'</span></button>').join('')+'</div>','ln-rc');
  LN_RC.v=Viewer(c.querySelector('.ln-rcv'),{noNew:true,noFocus:true});LN_RC.v.set(D,[],'Re-check ECG');it.t0=Date.now();
  c.addEventListener('click',e=>{const a=e.target.closest('[data-ln-rca]');if(a&&!a.disabled){ln_rcAnswer(a.dataset.lnRca);return;}
    const s=e.target.closest('[data-ln-rcstop]');if(s){if(!s.dataset.sure){s.dataset.sure=1;s.textContent='Tap again: stop (it stays due)';return;}LN_RC.run=null;ln_rcRender();}});}
function ln_rcAnswer(a){const R=LN_RC.run;if(!R)return;const it=R.items[R.i];if(!it||it.done||!it.t0||Date.now()-it.t0<300)return;it.done=1;LN_RC.host.querySelectorAll('[data-ln-rca]').forEach(b=>b.disabled=true);const ok=a===it.id||!!(it.o&&it.o.pats.includes(a));R.res.push({id:it.id,a,ok});
  try{record(PAT[it.id],ok,'k',Date.now()-(it.t0||Date.now()),a,!!it.o);if(!ok){S.conf=Array.isArray(S.conf)?S.conf:[];S.conf.push([Date.now(),it.id,a]);}}catch(e){}
  R.i++;try{save();}catch(e){}setTimeout(ln_rcShow,160);}
function ln_rcPass(R){const tgt=R.res.filter(x=>x.id===R.id),oth=R.res.filter(x=>x.id!==R.id);return tgt.length>0&&tgt.every(x=>x.ok)&&oth.filter(x=>!x.ok).length<=1;}
function ln_rcEnd(){const R=LN_RC.run;LN_RC.run=null;const host=LN_RC.host;const pass=ln_rcPass(R);ln_checkDone(R.id,pass);
  try{if(LN_RC.round&&window.ROUND&&ROUND.bump)ROUND.bump('due',1);}catch(e){}
  const m=ln_mS()[R.id];const next=ln_dueChecks().filter(x=>x!==R.id);
  host.innerHTML='';const c=card(host,'<div class="ln-rcres '+(pass?'ok':'no')+'"><div class="eyebrow">Re-check · '+esc(PAT[R.id].name)+' · '+ln_dmy(Date.now())+'</div><h2 class="ch">'+(pass?'Kept: still mastered':'Back to solid')+'</h2>'+
    '<p>'+R.res.filter(x=>x.ok).length+' of '+R.res.length+' right. '+(pass?'Next re-check '+ln_dmy(ln_due(m))+'.':'It becomes mastered again after 85% over '+LN_RULE.n+' answers on 3 days from today.')+'</p>'+
    '<ol class="exres">'+R.res.map(x=>'<li class="'+(x.ok?'ok':'no')+'"><span>'+esc(PAT[x.id].name)+(x.ok?'':' <small>(you said '+esc(PAT[x.a]?PAT[x.a].name:x.a)+')</small>')+'</span></li>').join('')+'</ol>'+
    '<div class="btnrow">'+(next.length?'<button class="btn" data-ln-rc2="'+next[0]+'">Next re-check</button>':'')+'<button class="btn ghost" data-ln-rcl>All re-checks</button><button class="tool" data-ln-les="'+R.id+'">Lesson</button></div>'+(LN_RC.round&&!next.length?ln_rcRoundBtns():'')+'</div>');
  c.addEventListener('click',e=>{const b=e.target.closest('[data-ln-rc2]');if(b){LN_RC.run={id:b.dataset.lnRc2,items:ln_rcItems(b.dataset.lnRc2),i:0,res:[]};ln_rcShow();return;}
    if(e.target.closest('[data-ln-rcl]'))ln_rcRender();const l=e.target.closest('[data-ln-les]');if(l)go('lesson',l.dataset.lnLes);});}
document.addEventListener('keydown',e=>{const h=LN_RC.host;if(!LN_RC.run||!h||!h.isConnected||h.offsetParent===null||e.metaKey||e.ctrlKey||e.altKey)return;if(e.target.matches&&e.target.matches('input,select,textarea'))return;
  if(/^[1-4]$/.test(e.key)){const b=h.querySelectorAll('[data-ln-rca]')[+e.key-1];if(b&&!b.disabled){e.preventDefault();b.click();}}});
{const t={id:'recheck',name:'Mastery re-checks',intro:'Mastered patterns come back for a short no-hint check at 7, 14, 30, 60 and 120 days. Pass to keep them; a miss takes them back to solid.',eyebrow:'Review',mode:true,sec:'practice',
  build(host){LN_RC.host=host;ln_rcRender();}};MODES.push(t);CON[t.id]=t;}

/* ---- the Round: re-checks join the due-reviews leg ---- */
let ln_noRc=false;
function ln_roundLeg(){try{const s=window.ROUND&&ROUND.state();if(!s||!s.active)return null;const P=s.plan[s.leg];return P?P.k:null;}catch(e){return null;}}
function ln_roundKey(){try{const s=ROUND.state();return dkey()+':'+s.leg;}catch(e){return '';}}
{const _d=dueIds;dueIds=function(){const a=_d.apply(this,arguments);
  try{if(!ln_noRc){const inRound=ln_roundLeg()==='due'||(!ln_roundLeg()&&location.hash==='#concept-round');if(inRound&&LN_RC.seen!==ln_roundKey())ln_dueChecks().forEach(id=>{if(!a.includes(id))a.push(id);});}}catch(e){}
  return a;};}
{const _qp=quizPool;quizPool=function(){if(LN_TEST.only&&PAT[LN_TEST.only])return [PAT[LN_TEST.only]];ln_noRc=true;try{return _qp.apply(this,arguments);}finally{ln_noRc=false;}};}
{const _go=go;go=function(v){try{if(v==='quiz'&&ln_roundLeg()==='due'&&LN_RC.seen!==ln_roundKey()&&ln_dueChecks().length){LN_RC.seen=ln_roundKey();LN_RC.round=true;LN_RC.run=null;return _go.call(this,'concept','recheck');}
    if(v!=='concept')LN_RC.round=false;}catch(e){}return _go.apply(this,arguments);};}

/* ---- repair sheet for leeches ---- */
const LN_REP={host:null,id:null,run:null};
function ln_openRepair(id){if(PAT[id])LN_REP.id=id;LN_REP.run=null;go('concept','repair');}
function ln_repRender(){const host=LN_REP.host;if(!host||!host.isConnected)return;host.innerHTML='';const id=LN_REP.id;
  if(!id||!PAT[id]){const L=ln_leeches();card(host,'<div class="eyebrow">Repair sheets</div>'+(L.length?'<h2 class="ch">Patterns that keep slipping</h2><p class="note">Missed '+LN_LEECH.miss+' or more times in the last '+LN_LEECH.days+' days.</p><ul class="ln-rclist">'+L.map(x=>'<li><span><b>'+esc(PAT[x].name)+'</b><small>missed '+ln_misses(x)+' times in 14 days</small></span><button class="btn" data-ln-repair="'+x+'">Repair</button></li>').join('')+'</ul>':
      '<h2 class="ch">No leeches</h2><p class="note">A pattern missed '+LN_LEECH.miss+' or more times in '+LN_LEECH.days+' days gets a repair sheet: its nine angles, a side-by-side with its nearest look-alike, then 3 drill items.</p>'));return;}
  const p=PAT[id],nb=ln_nearest(id),q=nb&&PAT[nb];
  card(host,'<div class="eyebrow">Repair sheet · '+ln_dmy(Date.now())+'</div><h2 class="ch">'+esc(p.name)+'</h2><p class="note">Missed '+ln_misses(id)+' time'+(ln_misses(id)===1?'':'s')+' in the last 14 days. Three steps: the nine angles, the nearest look-alike side by side, then 3 drill items.</p>','ln-rephead');
  const ang=card(host,'<div class="eyebrow">Step 1 · the nine angles</div>','ln-repang');const gh=document.createElement('div');ang.appendChild(gh);
  let okG=false;try{okG=gl_panel(gh,id);}catch(e){}if(!okG){gh.hidden=false;gh.innerHTML='<p>'+esc(p.sum)+'</p><ol class="look">'+p.look.map(l=>'<li><span>'+esc(l)+'</span></li>').join('')+'</ol><p class="note">'+esc(p.pearl)+'</p>';}
  if(q){const du=duelFor(id,nb);const cmp=card(host,'<div class="eyebrow">Step 2 · beside its nearest look-alike: '+esc(q.name)+'</div><div class="ln-cmp"><div><b>'+esc(p.name)+'</b><div class="ln-cv1"></div></div><div><b>'+esc(q.name)+'</b><div class="ln-cv2"></div></div></div>'+
      (du?'<b>How to tell them apart</b><ul class="bul">'+du.t.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<div class="cmp2"><div><b>'+esc(p.name)+'</b><ul class="bul">'+p.look.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div><div><b>'+esc(q.name)+'</b><ul class="bul">'+q.look.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div></div>'),'ln-repcmp');
    try{const v1=Viewer(cmp.querySelector('.ln-cv1'),{noNew:true});v1.set(synth(makeParams(p,Math.floor(Math.random()*1e6))),p.focus,p.name);const v2=Viewer(cmp.querySelector('.ln-cv2'),{noNew:true});v2.set(synth(makeParams(q,Math.floor(Math.random()*1e6))),q.focus,q.name);}catch(e){}}
  const dr=card(host,'<div class="eyebrow">Step 3 · 3 drill items</div><div class="ln-drill"><button class="btn" data-ln-drill>Start the drill</button></div>','ln-repdrill');
  dr.addEventListener('click',e=>{if(e.target.closest('[data-ln-drill]')){const ids=q?[id,nb,id]:[id,id,id];LN_REP.run={items:shuffle(ids).map(x=>({id:x,s:Math.floor(Math.random()*1e6)})),i:0,res:[]};ln_repItem(dr.querySelector('.ln-drill'));}});}
function ln_repItem(box){const R=LN_REP.run;if(!R)return;if(R.i>=R.items.length){const n=R.res.filter(x=>x).length;
    box.innerHTML='<div class="ln-rcres '+(n===R.items.length?'ok':'no')+'"><p><b>'+n+' of '+R.items.length+' right.</b> '+(n===R.items.length?'Well repaired: keep it coming back in your mix.':'It will come back in your next mix; open the lesson before then.')+'</p><div class="btnrow"><button class="btn" data-ln-les="'+LN_REP.id+'">Open the lesson</button><button class="btn ghost" data-ln-drill>Drill again</button></div></div>';
    box.querySelector('[data-ln-les]').onclick=()=>go('lesson',LN_REP.id);return;}
  const it=R.items[R.i];const D=synth(makeParams(PAT[it.id],it.s));const opts=ln_rcOpts(it,LN_REP.id,D);
  box.innerHTML='<p class="mono muted">Item '+(R.i+1)+' of '+R.items.length+'</p><div class="ln-dv"></div><div class="opts">'+opts.map((x,i)=>'<button class="opt" data-ln-da="'+x+'"><kbd>'+(i+1)+'</kbd><span>'+esc(qname(x))+'</span></button>').join('')+'</div><div class="ln-dfb"></div>';
  const v=Viewer(box.querySelector('.ln-dv'),{noNew:true});v.set(D,PAT[it.id].focus,'Drill ECG');const t0=Date.now();
  box.querySelectorAll('[data-ln-da]').forEach(b=>b.onclick=()=>{if(it.done)return;it.done=1;const ok=b.dataset.lnDa===it.id;R.res.push(ok);try{record(PAT[it.id],ok,'h',Date.now()-t0,b.dataset.lnDa);if(!ok){S.conf=Array.isArray(S.conf)?S.conf:[];S.conf.push([Date.now(),it.id,b.dataset.lnDa]);}save();}catch(e){}
    box.querySelectorAll('[data-ln-da]').forEach(x=>{x.disabled=true;if(x.dataset.lnDa===it.id)x.classList.add('right');else if(x===b)x.classList.add('wrong');});
    box.querySelector('.ln-dfb').innerHTML='<div class="fb '+(ok?'ok':'no')+'"><div class="verdict"><i>'+(ok?'✓':'✕')+'</i>'+(ok?'Correct: ':'This is ')+esc(PAT[it.id].name)+'</div><p>'+esc(PAT[it.id].look[0])+'</p><div class="btnrow"><button class="btn" data-ln-dnext>'+(R.i+1<R.items.length?'Next item →':'See the result')+'</button></div></div>';
    box.querySelector('[data-ln-dnext]').onclick=()=>{R.i++;ln_repItem(box);};});}
{const t={id:'repair',name:'Repair sheet',intro:'For a pattern you keep missing: its nine angles, a side-by-side with its nearest look-alike, then 3 drill items.',eyebrow:'Review',mode:true,sec:'practice',
  build(host){LN_REP.host=host;ln_repRender();}};MODES.push(t);CON[t.id]=t;}

/* ---- lesson card: mastery state, format step, re-check and repair buttons ---- */
{const _ol=openLesson;openLesson=function(id){const r=_ol.apply(this,arguments);try{ln_lessonCard(curLesson||id);}catch(e){}return r;};}
function ln_lessonCard(id){const p=PAT[id];if(!p)return;const head=document.querySelector('#v-lesson .lhead');if(!head)return;let el=$('lnLesson');
  if(!el){el=document.createElement('div');el.id='lnLesson';el.className='card ln-lcard';head.after(el);}
  if(p.nq){el.hidden=true;return;}el.hidden=false;if(ln_eval(id)){try{save();}catch(e){}}const L=ln_stateLine(id);const f=ln_fmt(id);const due=ln_dueChecks().includes(id),lee=ln_isLeech(id);
  el.innerHTML='<div class="ln-lrow"><span class="cu-pill s'+({m:3,s:2,l:1,n:0}[L.cls])+'"><i class="cu-d s'+({m:3,s:2,l:1,n:0}[L.cls])+'"></i>'+esc(L.label)+'</span><span class="note">'+esc(L.txt)+'</span></div>'+
    '<div class="ln-lrow"><span class="eyebrow">Quiz format</span><span class="ln-steps">'+LN_FMT.map((x,i)=>'<span class="ln-st'+(i===f?' on':i<f?' done':'')+'">'+(i+1)+' · '+esc(x)+'</span>').join('')+'</span></div>'+
    (due||lee?'<div class="btnrow">'+(due?'<button class="btn" data-ln-check="'+id+'">Re-check now</button>':'')+(lee?'<button class="btn ghost" data-ln-repair="'+id+'">Repair sheet</button>':'')+'</div>':'');}
window.SINUS_LEARN.fmt=id=>ln_fmt(id);
window.SINUS_LEARN.quiz=()=>({cur:Q.cur?Q.cur.id:null,answered:Q.answered,fam:LN_Q.fam?{pending:LN_Q.fam.pending,fam:LN_Q.fam.fam}:null,fmt:LN_Q.fmt,opts:(Q.opts||[]).slice(),exam:!!Q.exam,real:!!Q.realRec});
window.SINUS_LEARN.rc=()=>LN_RC.run?{id:LN_RC.run.id,i:LN_RC.run.i,items:LN_RC.run.items.map(x=>x.id)}:null;
window.SINUS_LEARN.rep=()=>LN_REP.run?{id:LN_REP.id,i:LN_REP.run.i,items:LN_REP.run.items.map(x=>x.id)}:{id:LN_REP.id};
Object.assign(LN_TEST,{setRung:(a,r)=>{lad_S()[a]={r,h:[]};save();},dueIds:()=>dueIds(),measureAns:()=>M.ans,measureTask:()=>M.task,mcal:()=>mv&&mv.cal(),
  mstart:()=>{try{const D=mv.data();return ln_fdStart(D,M.task);}catch(e){return null;}},nextQ:()=>{Q.cur=null;Q.exam=null;nextQ();},seedFade:(k,lv)=>{ln_fdS()[k]={lv,run:0};save();},
  log:n=>mxS().log.slice(-(n||1)),mx:()=>mxS(),save:()=>save()});
