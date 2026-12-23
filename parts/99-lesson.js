/* ================= LESSON STUDIO (15/12/2026): interactive lessons, presented by the pixel heart =================
   Owner's brief: more interactive lessons, with clicks, colours, pictures, arrows, presses, red herrings, editing, quizzes,
   jokes, anecdotes, drama and hints, presented by the pixel heart; dry, clever, dark humour allowed.
   Under every lesson's ECG, four short steps (one screen each, so lessons get shorter, not longer):
   1. The heart presents: its line for this pattern (HP_LINES), acted out (race, drag, skip, faint, clutch…).
   2. Tap the giveaway: tap the lead where the key finding is (WHY); right lights the finding up on the tracing itself
      (the viewer's Findings layer) and says why; two misses bring a hint, a third shows it.
   3. Spot the red herring: three statements, one belongs to a look-alike (ENRICH); pick the impostor.
   4. Play with it: sliders change the rate and the defining interval on this very ECG, so cause and effect are visible.
   Plus the memory hook as a hand-written aside (GLUE_DATA hook). Answers here are practice only: nothing is logged.
   State: none synced. Public: window.SINUS_STUDIO {render(id)}. */
const LS={id:null,step:0,miss:0,done:{}};
const LS_STEPS=['The heart presents','Tap the giveaway','Spot the red herring','Play with it'];
function ls_heart(act){return '<svg class="hp-heart hp-'+(act||'shrug')+'" viewBox="0 0 9 8" shape-rendering="crispEdges" aria-hidden="true"><path class="hp-body" d="M1 0h2v1h-2zM6 0h2v1h-2zM0 1h4v1h-4zM5 1h4v1h-4zM0 2h9v2h-9zM1 4h7v1h-7zM2 5h5v1h-5zM3 6h3v1h-3zM4 7h1v1h-1z"/><path class="hp-eye" d="M2 2h1v1h-1zM6 2h1v1h-1z"/><path class="hp-shine" d="M1 1h1v1h-1z"/></svg>';}
function ls_glue(id){try{return (GLUE_DATA[id]||{}).hook||'';}catch(e){return '';}}
function ls_why(id){try{const w=WHY[id];if(w&&w.length)return w[0];}catch(e){}const p=PAT[id];return p&&p.focus&&p.focus.length?{finding:(p.look||[''])[0],leads:p.focus.filter(l=>l!=='R'),why:p.pearl||''}:null;}
const LS_LEADS=['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];
function ls_say(text,act){const b=document.querySelector('#lStudio .hp-say');if(b){b.textContent=text;}const h=document.querySelector('#lStudio .hp-heart');
  if(h&&act){h.setAttribute('class','hp-heart hp-'+act);void h.getBoundingClientRect();h.classList.add('hp-go');}}
function ls_herring(id){const p=PAT[id];if(!p||!p.look||p.look.length<2||['rad','infant','bifasc','sgarbossa','pacedmi','sbrady','sapause','saexit','sss','svt','hgavb','pasys','subtleinf','rvmi','inf','dual','loc','finevf','hypok','hypocalc','hcm','lvh','athlete','tca','vt','svtab','pe','rvh','cnst','alternans','lrev','dextro','avb21','abig','subendo'].includes(id))return null;
  const alikes=((ENRICH[id]||[])[1]||[]).filter(a=>PAT[a]&&PAT[a].look&&PAT[a].look.length);
  for(const a of alikes){const own=new Set(p.look.map(x=>x.toLowerCase()));const cand=PAT[a].look.find(x=>!own.has(x.toLowerCase()));
    if(cand){const two=p.look.slice(0,2);
      const opts=[{t:two[0],ok:true},{t:two[1],ok:true},{t:cand,ok:false,from:a}];const k=(id.charCodeAt(0)+id.length)%3;const fake=opts.pop();opts.splice(k,0,fake);return opts;}}
  return null;}
const LS_PARAM={avb1:['pr','PR interval','ms',120,400],mob1:['pr','Starting PR','ms',120,320],lqt:['qtc','QTc','ms',360,620],sqt:['qtc','QTc','ms',280,440],hypocalc:['qtc','QTc','ms',360,560],
  hypercalc:['qtc','QTc','ms',300,460],lbbb:['qrs','QRS width','ms',80,180],rbbb:['qrs','QRS width','ms',80,170],ivcd:['qrs','QRS width','ms',80,180],wpw:['pr','PR interval','ms',60,200],lgl:['pr','PR interval','ms',60,200]};
function ls_play(host,id){const p=PAT[id];let prm;try{prm=makeParams(p,lSeed);}catch(e){host.innerHTML='<p class="note">This one cannot be edited.</p>';return;}
  const base=Object.assign({},prm);const f=LS_PARAM[id];
  const row=(k,label,unit,lo,hi,val)=>'<label class="ls-sl"><span>'+esc(label)+' <b data-v="'+k+'">'+Math.round(val)+' '+unit+'</b></span><input type="range" min="'+lo+'" max="'+hi+'" step="1" value="'+Math.round(val)+'" data-k="'+k+'"></label>';
  host.innerHTML='<p class="note">Move the sliders: the ECG above changes as you go. What happens to the giveaway?</p>'+
    row('rate','Heart rate','/min',30,190,prm.rate||75)+(f&&prm[f[0]]!=null?row(f[0],f[1],f[2],f[3],f[4],prm[f[0]]):'')+
    '<div class="btnrow"><button class="tool" data-ls-reset>Back to the lesson ECG</button></div>';
  let t=0;const redraw=()=>{try{lv.set(synth(prm),p.focus,p.name+' · edited');}catch(e){}};
  host.querySelectorAll('input[type=range]').forEach(r=>r.addEventListener('input',()=>{prm[r.dataset.k]=+r.value;const b=host.querySelector('[data-v="'+r.dataset.k+'"]');if(b)b.textContent=r.value+' '+(r.dataset.k==='rate'?'/min':'ms');clearTimeout(t);t=setTimeout(redraw,60);}));
  host.querySelector('[data-ls-reset]').onclick=()=>{Object.assign(prm,base);ls_play(host,id);redraw();};}
function ls_body(id,step){const p=PAT[id],box=document.querySelector('#lStudio .ls-body');if(!box)return;const w=ls_why(id);LS.miss=0;
  if(step===0){const hook=ls_glue(id);box.innerHTML=(hook?'<p class="hand ls-hook">'+esc(hook)+'</p>':'')+'<p class="note">Next: find the giveaway on the ECG yourself.</p>';
    ls_say(hpLine(id)[0],hpLine(id)[1]);}
  else if(step===1){if(!w){box.innerHTML='<p class="note">No single lead gives this one away: it is the whole tracing. Read it end to end.</p>';return;}
    box.innerHTML='<p><b>Where is it?</b> '+esc(w.finding)+'. Tap a lead.</p><div class="ls-leads">'+LS_LEADS.map(L=>'<button type="button" class="tool" data-ls-lead="'+L+'">'+L+'</button>').join('')+'</div><p class="note ls-fb" role="status"></p>';
    ls_say('Find it. I will wait. I am a heart; waiting is literally my job.','shrug');}
  else if(step===2){const o=ls_herring(id);if(!o){box.innerHTML='<p class="note">No good impostor for this one. Lucky you.</p>';return;}
    box.innerHTML='<p><b>One of these is a red herring:</b> it belongs to a look-alike, not to '+esc(p.name)+'. Which?</p><div class="ls-opts">'+o.map((x,i)=>'<button type="button" class="opt sm" data-ls-h="'+i+'">'+esc(x.t)+'</button>').join('')+'</div><p class="note ls-fb" role="status"></p>';
    box.__h=o;ls_say('Two of these are true. One is lying. I would know; I contract for a living.','wobble');}
  else{box.innerHTML='<div class="ls-play"></div>';ls_play(box.querySelector('.ls-play'),id);ls_say('Go on, change me. Everyone else does.','race');}}
function ls_render(id){const host=$('lStudio');if(!host||!PAT[id])return;LS.id=id;LS.step=0;
  host.innerHTML='<div class="ls-head"><div class="hp-wrap">'+ls_heart(hpLine(id)[1])+'</div><p class="hp-say"></p></div>'+
    '<div class="ls-tabs" role="tablist">'+LS_STEPS.map((s,i)=>'<button type="button" role="tab" class="ls-tab" data-ls-step="'+i+'" aria-selected="'+(i===0)+'"><i>'+(i+1)+'</i>'+esc(s)+'</button>').join('')+'</div><div class="ls-body"></div>';
  ls_body(id,0);}
document.addEventListener('click',e=>{const host=$('lStudio');if(!host||!host.contains(e.target))return;const id=LS.id;
  const t=e.target.closest('[data-ls-step]');if(t){LS.step=+t.dataset.lsStep;host.querySelectorAll('[data-ls-step]').forEach(b=>b.setAttribute('aria-selected',String(b===t)));ls_body(id,LS.step);return;}
  const L=e.target.closest('[data-ls-lead]');if(L){const w=ls_why(id);const fb=host.querySelector('.ls-fb');if(!w)return;
    if(w.leads.includes(L.dataset.lsLead)){L.classList.add('right');try{lv.setFocus(true);}catch(x){}fb.innerHTML='<b>Yes: '+esc(w.leads.join(', '))+'.</b> '+esc(w.why)+' <span class="hand">It is lit up on the ECG now.</span>';ls_say('Correct. I would applaud, but I only have the one muscle.','shrug');try{SIG.beat();}catch(x){}}
    else{L.classList.add('wrong');LS.miss++;if(LS.miss===2){fb.textContent='Hint: it is in '+(w.leads.length>1?'one of '+w.leads.length+' leads':'a single lead')+', group '+(['I','aVL','V5','V6'].some(x=>w.leads.includes(x))?'lateral':['II','III','aVF'].some(x=>w.leads.includes(x))?'inferior':'septal/anterior')+'.';ls_say('Warmer. Not warm. Look again.','wobble');}
      else if(LS.miss>=3){fb.innerHTML='It is <b>'+esc(w.leads.join(', '))+'</b>. '+esc(w.why);try{lv.setFocus(true);}catch(x){}ls_say('There. Lit up for you. We will not mention this again.','drag');}
      else{fb.textContent='Not there.';ls_say('Not there. Even I can see that, and I have no eyes worth mentioning.','wobble');}}
    return;}
  const H=e.target.closest('[data-ls-h]');if(H){const box=host.querySelector('.ls-body');const o=box.__h||[];const pick=o[+H.dataset.lsH];const fb=host.querySelector('.ls-fb');if(!pick)return;
    box.querySelectorAll('[data-ls-h]').forEach((b,i)=>{b.disabled=true;if(!o[i].ok)b.classList.add('wrong');else b.classList.add(i===+H.dataset.lsH?'right':'');});
    const fake=o.find(x=>!x.ok);fb.innerHTML=(pick.ok?'That one is true here. ':'<b>Caught it.</b> ')+'The impostor belongs to <b>'+esc(PAT[fake.from].name)+'</b>.';
    ls_say(pick.ok?'Fooled you. Look-alikes fool everyone; that is why they are on the exam.':'Correct. You can tell us apart. My family will be relieved.',pick.ok?'faint':'shrug');}});
/* mount under every lesson's ECG */
{const _ol=openLesson;openLesson=function(id){const r=_ol.apply(this,arguments);try{let h=$('lStudio');
  if(!h){h=document.createElement('div');h.className='card ls-card';h.id='lStudio';const after=document.querySelector('#v-lesson #lViewer + .btnrow')||$('lViewer');after.after(h);}
  ls_render(id||curLesson);}catch(e){}return r;};}
window.SINUS_STUDIO={render:id=>ls_render(id),line:id=>hpLine(id),herring:id=>ls_herring(id)};
