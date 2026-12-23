/* ================= TRAINING, PART C: Look-alikes, and Then and now (23/12/2026) =================
   Look-alikes: 18 families of ECGs that are truly confused at the bedside (GY_FAM), endless, three kinds of question in turn:
   "which one is this?" (the choices are the family), "which of these four?" (the leads that matter, side by side) and "which of these
   two?" (the reviewed pairs, his own mix-ups first). A family he gets wrong more often comes up more often.
   Then and now: two real ECGs of the same patient (PTB-XL and PTB, index.json ser). Scored only where one answer is safe. */
(function(){
  const ROWS=['widereg','wideirreg','chaos','narrowreg','narrowirreg','slow','pauses','pacing'];/* families read on the rhythm strip */
  const NOPAIR=new Set(['pe|rvh','cnst|takotsubo','saexit|sapause','oldmi|wpw']);/* the history or an old ECG decides these, not the tracing */
  const k2=(a,b)=>[a,b].sort().join('|');
  const famOk=f=>f.members.filter(m=>PAT[m.p]&&qok(m.p)).length>=3;
  function alikeBuild(host){const w=md_wrap(host,'gy gy-alike'),u=GY.ui();if(u.fam==null||!GY_FAM.some(f=>f.id===u.fam))u.fam='all';
    const run={n:0,c:0,q:[],i:0,used:new Set(),last:''};let phase='',cur=null,tok=0;
    w.innerHTML='<div class="gy-bar"><button type="button" class="tool" data-fam aria-haspopup="dialog"></button></div><p class="gy-count mono"></p><div class="gy-body"></div>';
    const body=w.querySelector('.gy-body');
    const bar=()=>{const f=GY_FAM.find(f=>f.id===u.fam);w.querySelector('[data-fam]').textContent=(f?f.name:'All families, mixed')+' · change';w.querySelector('.gy-count').textContent=run.n?run.n+' done · '+Math.round(run.c/run.n*100)+'% right':'';};
    const acc=id=>{const e=GY.st().fam[id];return e&&e.n?(e.c+.5)/(e.n+1):.4;};
    function pickFam(){if(u.fam!=='all')return GY_FAM.find(f=>f.id===u.fam);const L=GY_FAM.filter(f=>famOk(f)&&f.id!==run.last),W=L.map(f=>.4+2*(1-acc(f.id)));let r=Math.random()*W.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++){r-=W[i];if(r<=0)return L[i];}return L[0];}
    async function next(){const my=++tok;phase='load';run.i++;let kind,fam,arg=null;const k=run.q.findIndex(x=>x.at<=run.i);
      if(k>=0){const x=run.q.splice(k,1)[0];kind=x.kind;fam=x.fam;arg=x.arg;}else{fam=pickFam();const z=Math.random();kind=z<.5?'sort':z<.72&&fam.ans?'ask':'pair';}
      run.last=fam.id;body.innerHTML='<div class="card"><p class="note">Loading</p></div>';
      if(kind==='pair'){const P=arg||pairFor(fam);if(P){await pair(fam,P,my);return;}kind='sort';}
      if(kind==='ask')ask(fam);else await sort(fam,arg,my);}
    const done=(fam,ok,re)=>{run.n++;if(ok)run.c++;else run.q.push(Object.assign({at:run.i+3+Math.floor(Math.random()*3),fam},re));GY.bump(GY.st().fam,fam.id,ok?1:0);vib(ok?12:[30,40,30]);chime(ok);save();bar();};
    const foot=(fam,el)=>{const d=document.createElement('div');d.innerHTML='<details class="gy-split"><summary>How to split this family</summary><p><b>'+esc(fam.split)+'</b></p><ol>'+fam.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></details><div class="btnrow"><button type="button" class="btn gy-next">Next</button></div>';el.appendChild(d);d.querySelector('.gy-next').onclick=next;GY.look(el);};
    /* 1. which one is this? */
    async function sort(fam,id,my){const M=fam.members.filter(m=>PAT[m.p]&&qok(m.p));if(!id){const P=READY.stats();const W=M.map(m=>{const e=P[m.p];return e?.4+2*(1-e.acc):1.4;});let r=Math.random()*W.reduce((a,b)=>a+b,0);id=M[M.length-1].p;for(let i=0;i<M.length;i++){r-=W[i];if(r<=0){id=M[i].p;break;}}}
      const many=M.filter(m=>GY.reals(m.p).length).length>=3;const t0=performance.now();const it=await GY.make(id,many&&Math.random()<.6,run.used,4);if(my!==tok||!w.isConnected)return;
      const al=new Set(it.al);let opts=[id].concat(md_shuf(M.map(m=>m.p).filter(p=>p!==id&&!al.has(p)&&!qzAmbig(p,id))).slice(0,5));opts=md_shuf(opts);
      body.innerHTML='<div class="md-2col"><div class="card md-ecg"></div><div class="card md-side gy-side"><p class="eyebrow">'+esc(fam.name)+'</p><h3 class="md-h">Which one is this?</h3>'+GY.optHtml(opts)+'</div></div>';
      const E=GY.ecg(body.querySelector('.md-ecg'),'Look-alikes'),side=body.querySelector('.gy-side');E.set(it.D);phase='ask';const s0=performance.now();
      side.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(phase!=='ask')return;phase='fb';const x=b.dataset.o,ok=x===id,m=M.find(m=>m.p===id),q=M.find(m=>m.p===x);GY.paint(side,id,x);GY.log(it,ok,'u',performance.now()-s0,x,true);E.open();E.mark(m.leads);done(fam,ok,{kind:'sort',arg:id});
        const f=document.createElement('div');f.className='md-fb gy-fb '+(ok?'ok':'no');f.innerHTML='<p><b>'+(ok?'Right: ':'This is ')+esc(md_qn(id))+'</b></p><p>'+esc(m.tell)+'.</p>'+(it.o&&it.o.say?'<p class="note">'+esc(it.o.say)+'</p>':'')+(ok?'<p class="note">'+esc(m.trap)+'</p>':'<p><b>'+esc(md_qn(x))+' would show:</b> '+esc(q.tell)+'.</p><p class="note">'+esc(q.trap)+'</p>')+'<p class="note gy-src">'+esc(GY.source(it.o))+'</p>';side.appendChild(f);foot(fam,f);});}
    /* 2. which of these four? the same leads for each */
    function ask(fam){const M=fam.members.filter(m=>PAT[m.p]&&qok(m.p)),A=M.find(m=>m.p===fam.ans);if(!A){next();return;}
      const L=md_shuf([A].concat(md_shuf(M.filter(m=>m!==A&&!qzAmbig(m.p,A.p))).slice(0,3)));const row=ROWS.includes(fam.id);
      let leads=row?['II']:A.leads.filter(l=>l!=='R').slice(0,2);if(!leads.length)leads=['II'];if(!row&&leads.length<2)leads.push(leads[0]==='II'?'V1':'II');
      body.innerHTML='<div class="card"><p class="eyebrow">'+esc(fam.name)+'</p><h3 class="md-h">'+esc(fam.ask)+'</h3><p class="note">'+(row?'Lead II for each. ':'Leads '+leads.join(' and ')+' for each. ')+'Tap the one you choose.</p><div class="gy-tiles'+(row?' row':'')+'"></div><div class="gy-after"></div></div>';
      const T=body.querySelector('.gy-tiles');const Ds=L.map(m=>synth(makeParams(PAT[m.p],1+Math.floor(Math.random()*2e9))));
      T.innerHTML=L.map((m,i)=>'<button type="button" class="gy-tile" data-t="'+i+'"><span class="gy-cvs">'+leads.map(()=>'<canvas role="img" aria-label="ECG '+'ABCD'[i]+'"></canvas>').join('')+'</span><b>'+'ABCD'[i]+'</b><span class="gy-cap" hidden></span></button>').join('');
      L.forEach((m,i)=>{const b=T.children[i],W=Math.max(120,b.clientWidth-16);b.querySelectorAll('canvas').forEach((c,k)=>row?GY.strip(c,Ds[i],leads[0],300,W<520?5000:8000,W/((W<520?5000:8000)*.025),W<520?30:28):GY.strip(c,Ds[i],leads[k],300+k*0,1800,W/45,30));});
      phase='ask';T.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{if(phase!=='ask')return;phase='fb';const m=L[+b.dataset.t],ok=m===A;done(fam,ok,{kind:'ask'});if(!ok){try{srsUpdate(A.p,false);srsUpdate(m.p,false);cuConfPush(A.p,m.p);}catch(e){}save();}
        [...T.children].forEach((t,i)=>{t.disabled=true;const x=L[i];t.classList.add(x===A?'right':x===m?'wrong':'rest');const c=t.querySelector('.gy-cap');c.hidden=false;c.innerHTML='<b>'+esc(md_qn(x.p))+'</b> '+esc(x.tell)+'.';});
        const f=body.querySelector('.gy-after');f.className='gy-after md-fb gy-fb '+(ok?'ok':'no');f.innerHTML='<p><b>'+(ok?'Right.':'It was '+'ABCD'[L.indexOf(A)]+', '+esc(md_qn(A.p))+'.')+'</b></p>'+(ok?'':'<ul class="bul">'+GY.apart(A.p,m.p).slice(0,2).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>')+'<p class="note">Drawn by Sinus.</p>';foot(fam,f);});}
    /* 3. which of these two? */
    function pairFor(fam){const own=(Array.isArray(S.conf)?S.conf:[]).slice(-200).filter(r=>Array.isArray(r)&&r[1]!==r[2]).map(r=>[r[1],r[2]]);const all=GY_PAIR.map(p=>[p.a,p.b]).concat(DUELS.map(d=>[d.d,d.m]));
      const ok=p=>PAT[p[0]]&&PAT[p[1]]&&qok(p[0])&&qok(p[1])&&!qzAmbig(p[0],p[1])&&!NOPAIR.has(k2(p[0],p[1]))&&(u.fam==='all'||fam.members.some(m=>m.p===p[0])&&fam.members.some(m=>m.p===p[1]));
      const O=own.filter(ok),A=all.filter(ok);if(O.length&&Math.random()<.45)return O[Math.floor(Math.random()*O.length)];return A.length?A[Math.floor(Math.random()*A.length)]:null;}
    async function pair(fam,P,my){const p=GY.pairOf(P[0],P[1]),kill=p&&p.k&&Math.random()<.5;const want=kill?p.k:P[Math.random()<.5?0:1],other=want===P[0]?P[1]:P[0];let a=null,b=null;
      const both=GY.reals(want).some(o=>!(o.al||[]).concat(o.pats).includes(other))&&GY.reals(other).some(o=>!(o.al||[]).concat(o.pats).includes(want));
      if(both&&Math.random()<.75){a=await GY.make(want,true,run.used,4);b=await GY.make(other,true,run.used,4);if(!a.o||!b.o||a.al.includes(other)||b.al.includes(want))a=b=null;}
      if(!a){a=await GY.make(want,false,null,4);b=await GY.make(other,false,null,4);}if(my!==tok||!w.isConnected)return;const left=Math.random()<.5;
      body.innerHTML='<div class="card"><p class="eyebrow">Two that look alike</p><h3 class="md-h">'+(kill?'Which one is the dangerous one?':'Which one is '+esc(md_qn(want))+'?')+'</h3></div><div class="cs-pair"><div class="cs-side" data-s="a"></div><div class="cs-side" data-s="b"></div></div><div class="card gy-after" hidden></div>';
      const X=['a','b'].map((s,i)=>{const h=body.querySelector('[data-s="'+s+'"]'),E=GY.ecg(h,'ECG '+'AB'[i]);E.set((i===0)===left?a.D:b.D);const bt=document.createElement('button');bt.type='button';bt.className='btn ghost gy-pickb';bt.textContent='This one, '+'AB'[i];bt.dataset.p=i;h.appendChild(bt);return E;});
      phase='ask';body.querySelectorAll('[data-p]').forEach(bt=>bt.onclick=()=>{if(phase!=='ask')return;phase='fb';const ok=(+bt.dataset.p===0)===left;body.querySelectorAll('[data-p]').forEach(x=>x.disabled=true);
        try{mxS().log.push([Date.now(),want,ok?1:0,0,a.o?1:0,'u',''].concat(ok?[]:[other]));logCap(mxS());if(!ok){srsUpdate(want,false);srsUpdate(other,false);cuConfPush(want,other);}}catch(e){}
        done(fam,ok,{kind:'pair',arg:P});const Ea=X[left?0:1],Eb=X[left?1:0];Ea.open();Eb.open();const LL=p&&p.leads.length?p.leads:null;Ea.mark(LL||GY.leadsOf(want,a.o));Eb.mark(LL||GY.leadsOf(other,b.o));
        body.querySelectorAll('[data-p]').forEach(x=>{const isA=(+x.dataset.p===0)===left;x.textContent=md_qn(isA?want:other);x.classList.add(isA?'gy-yes':'gy-other');});
        const f=body.querySelector('.gy-after');f.hidden=false;f.innerHTML='<div class="md-fb gy-fb '+(ok?'ok':'no')+'"><p><b>'+(ok?'Right.':'It was '+(left?'A':'B')+'.')+'</b> '+esc(md_qn(want))+' against '+esc(md_qn(other))+':</p><ul class="bul">'+GY.apart(want,other).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul><p class="note gy-src">'+esc(a.o?'A and B: '+GY.source(left?a.o:b.o)+' '+GY.source(left?b.o:a.o):'Both drawn by Sinus.')+'</p><div class="btnrow"><button type="button" class="btn gy-next">Next</button></div></div>';f.querySelector('.gy-next').onclick=next;GY.look(f);});}
    w.querySelector('[data-fam]').onclick=()=>kitSheet('Look-alikes','Choose a family, or mix them all',[{icon:'',label:'All families, mixed',hint:'The ones you get wrong come up more often',run:()=>{u.fam='all';save();run.q=[];bar();next();}}].concat(GY_FAM.filter(famOk).map(f=>{const e=GY.st().fam[f.id];return {icon:'',label:f.name,hint:(e&&e.n?Math.round(e.c/e.n*100)+'% right of '+e.n+' · ':'')+f.members.map(m=>md_qn(m.p)).slice(0,4).join(', '),run:()=>{u.fam=f.id;save();run.q=[];bar();next();}};})));
    md_keys(w,e=>{if(phase==='ask'&&/^[1-6]$/.test(e.key)){const b=body.querySelectorAll('[data-o],[data-t],[data-p]')[+e.key-1];if(b){e.preventDefault();b.click();}}else if(phase==='fb'&&(e.key==='Enter'||e.key===' ')){const b=body.querySelector('.gy-next');if(b){e.preventDefault();b.click();}}});
    w.__gy={run,next,sort,ask,pair,get phase(){return phase;}};
    bar();body.innerHTML='<div class="card"><p class="note">Loading</p></div>';loadReal().catch(()=>null).then(()=>{if(w.isConnected)next();});}
  GY.page({id:'alike',name:'Look-alikes',intro:'ECGs that are mistaken for each other, side by side: ST elevation and its copies, wide and fast, dropped beats and more.',eyebrow:'Train',mode:true,sec:'practice',set:'read',build:alikeBuild});

  /* ---- Then and now ---- */
  function thenBuild(host){const w=md_wrap(host,'gy gy-then');w.innerHTML='<p class="gy-count mono"></p><div class="gy-body"><div class="card"><p class="note">Loading real ECGs</p></div></div>';const body=w.querySelector('.gy-body');let bag=[],phase='',tok=0;const run={n:0,c:0};
    const rec=id=>REAL.byId?REAL.byId[id]:null;
    async function next(){const my=++tok;phase='load';if(!bag.length)bag=md_shuf(REAL.ser.filter(s=>s.answer)).concat(md_shuf(REAL.ser.filter(s=>!s.answer)).slice(0,0));/* scored ones first; the rest come as "what do you see?" */
      let s=Math.random()<.3?md_shuf(REAL.ser.filter(x=>!x.answer))[0]:bag.pop();if(!s)s=bag.pop();let Ds;try{Ds=await Promise.all(s.ids.map(i=>decodeReal(rec(i))));}catch(e){if(my===tok)body.innerHTML='<div class="card"><p>These ECGs are not on this device and you are offline.</p><div class="btnrow"><button type="button" class="btn gy-next">Try another</button></div></div>',body.querySelector('.gy-next').onclick=next;return;}
      if(my!==tok||!w.isConnected)return;const label=(g,i)=>i===0?'First ECG':g==='0'?'Same day':g+' later';
      body.innerHTML='<div class="cs-pair gy-serpair">'+s.ids.map((id,i)=>'<div class="cs-side" data-s="'+i+'"><p class="eyebrow">'+esc(label(s.gap[i],i))+'</p></div>').join('')+'</div><div class="card gy-side"></div>';
      const X=Ds.map((D,i)=>{const E=GY.ecg(body.querySelector('[data-s="'+i+'"]'),label(s.gap[i],i));E.set(D);return E;});const side=body.querySelector('.gy-side');const t0=performance.now();
      const fin=(ok,x)=>{phase='fb';X.forEach(E=>{E.open();});X[X.length-1].mark(s.leads);if(ok!=null){run.n++;if(ok)run.c++;w.querySelector('.gy-count').textContent=run.n+' read · '+Math.round(run.c/run.n*100)+'% right';vib(ok?12:[30,40,30]);chime(ok);}
        const f=document.createElement('div');f.className='md-fb gy-fb '+(ok==null?'':ok?'ok':'no');f.innerHTML=(ok==null?'':'<p><b>'+(ok?'Right: ':'It was ')+esc(md_qn(s.answer))+'</b></p>')+'<p>'+esc(s.change)+'</p>'+(ok===false?'<ul class="bul">'+GY.apart(s.answer,x).slice(0,2).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'')+'<p class="note gy-src">Same patient. '+esc(s.ids.map(i=>GY.source(rec(i))).join(' '))+'</p><div class="btnrow"><button type="button" class="btn gy-next">Next pair</button></div>';side.appendChild(f);f.querySelector('.gy-next').onclick=next;GY.look(f);};
      if(s.answer){const al=(s.avoid||[]).concat(...s.ids.map(i=>rec(i).pats||[]),...s.ids.map(i=>rec(i).al||[])).concat(/rhythm/.test(s.ask)?PATS.filter(p=>!['basics','atrial','blocks','vent'].includes(p.mod)).map(p=>p.id):[]).filter(x=>x!==s.answer);const opts=qzOpts(s.answer,{n:4,exclude:al});side.innerHTML='<h3 class="md-h">'+esc(s.ask)+'</h3>'+GY.optHtml(opts);phase='ask';
        side.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(phase!=='ask')return;const x=b.dataset.o,ok=x===s.answer;GY.paint(side,s.answer,x);en_log(s.answer,ok,'v',performance.now()-t0,1,x);fin(ok,x);});}
      else{side.innerHTML='<h3 class="md-h">What has changed?</h3><p class="note">Say it to yourself first. This one is not scored.</p><div class="btnrow"><button type="button" class="btn" data-rev>Show the answer</button></div>';phase='rev';side.querySelector('[data-rev]').onclick=()=>{side.querySelector('.btnrow').remove();fin(null);};}}
    md_keys(w,e=>{if(phase==='ask'&&/^[1-4]$/.test(e.key)){const b=body.querySelectorAll('[data-o]')[+e.key-1];if(b){e.preventDefault();b.click();}}else if((phase==='fb'||phase==='rev')&&(e.key==='Enter'||e.key===' ')){const b=body.querySelector('.gy-next,[data-rev]');if(b){e.preventDefault();b.click();}}});
    w.__gy={run,next,get phase(){return phase;}};
    loadReal().then(()=>{if(!w.isConnected)return;if(!REAL.byId){REAL.byId={};REAL.recs.forEach(o=>REAL.byId[o.id]=o);}if(!REAL.ser||!REAL.ser.length){body.innerHTML='<div class="card"><p>The ECG library on this device is an older one. Open Sinus with a connection once.</p></div>';return;}next();}).catch(()=>{body.innerHTML='<div class="card"><p>The real ECGs could not be loaded. Check your connection.</p></div>';});}
  GY.page({id:'thennow',name:'Then and now',intro:'Two real ECGs of the same patient, hours to years apart. What is new, and what has gone?',eyebrow:'Train',mode:true,sec:'practice',set:'read',build:thenBuild});
})();
