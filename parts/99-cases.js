/* ================= CASES & QUIZ 15/12 (owner's interview): real ECGs in cases, the answer drawn on the tracing,
   a harder look-alike duel =================
   1. Explain on the tracing: after a quiz answer, the giveaway leads are outlined on the ECG itself, real ECGs too, and the
      feedback says which leads to look at.
   2. ER cases on real ECGs: when the case's pattern has a good real 12-lead recording (q ≥ 0.9), the case shows it instead of the
      drawn one, labelled "real recording of this pattern" (the vignette and vitals stay the case's own). Settings-free:
      Practise → ER cases has a switch "Use real ECGs" (on).
   3. Look-alike duel (Practise → Drill): two ECGs side by side, one pattern and its classic look-alike (DUELS, ENRICH);
      tap the one asked for. Real recordings when both exist. 10 rounds; misses log like any drill answer (source 'u').
   Wraps answer, md_case, md_viewer. */
(function(){
  /* 1 */
  const _ans=answer;answer=function(id,btn){const pre=Q.answered;const r=_ans.apply(this,arguments);if(pre||Q.exam)return r;
    try{const p=Q.cur,RR=Q.realRec;const f=(p.focus||[]).filter(l=>l!=='R');
      if(f.length){if(RR){qv.set(qv.data(),f,qv.label?qv.label():p.name);}qv.showFocusBtn(true);qv.setFocus(true);
        const fb=$('qFb');if(fb&&!fb.querySelector('.cs-onecg')){const d=document.createElement('p');d.className='cs-onecg hand';d.textContent='Look at '+f.join(', ')+': outlined on the ECG.';const v=fb.querySelector('.verdict');(v||fb.firstChild).after(d);}}}catch(e){}
    return r;};
  /* 2 */
  const CSK='sinus_cases_real';const realOn=()=>{try{return localStorage.getItem(CSK)!=='0';}catch(e){return true;}};
  const _mc=md_case;md_case=function(i){const cs=_mc.apply(this,arguments);if(cs&&cs.D){cs.D._caseId=cs.id;cs.D._caseI=i;}return cs;};
  const _mv=md_viewer;md_viewer=function(host,mode,o){const v=_mv.apply(this,arguments);const _set=v.set;
    v.set=function(D,f,label){_set.apply(this,arguments);if(!D||!D._caseId||!realOn())return;const id=D._caseId,i=D._caseI||0;
      const pick=()=>{const L=((REAL&&REAL.byPat[id])||[]).filter(o=>(o.q||0)>=.9&&(o.leads||[]).length>=12);return L.length?L[i%L.length]:null;};
      (REAL?Promise.resolve():loadReal()).then(()=>{const o=pick();if(!o)return;return decodeReal(o).then(R=>{if(!host.isConnected)return;
        _set.call(v,R,(PAT[id].focus||[]).filter(l=>l!=='R'),(label||'')+' · real recording');
        if(!host.querySelector('.cs-real')){const n=document.createElement('p');n.className='note cs-real';const S=RSRC[o.ds]||{};
          n.textContent='Real recording of this pattern ('+(S.short||o.ds)+' '+o.rec+(o.info?', '+o.info:'')+'), not this patient’s own ECG: its rate can differ from the vitals.';host.appendChild(n);}});}).catch(()=>{});};
    return v;};
  {const _b=md_casesBuild;md_casesBuild=function(host){_b.apply(this,arguments);try{
    const sw=document.createElement('label');sw.className='set-tog cs-sw';sw.innerHTML='<span>Use real ECGs<small>When a good real recording of the case’s pattern exists, the case shows it.</small></span><input type="checkbox"'+(realOn()?' checked':'')+'>';
    host.prepend(sw);sw.querySelector('input').onchange=e=>{try{localStorage.setItem(CSK,e.target.checked?'1':'0');}catch(x){}};}catch(e){}};
    try{CON.cases.build=md_casesBuild;}catch(e){}}
  /* 3 */
  function pairs(){const out=[];const seen=new Set();
    (typeof DUELS!=='undefined'?DUELS:[]).forEach(d=>{if(PAT[d.d]&&PAT[d.m]&&!PAT[d.d].nq&&!PAT[d.m].nq&&!qzAmbig(d.d,d.m)){const k=[d.d,d.m].sort().join('|');if(!seen.has(k)){seen.add(k);out.push([d.d,d.m,d.t||[]]);}}});
    Object.keys(ENRICH).forEach(a=>((ENRICH[a]||[])[1]||[]).forEach(b=>{if(PAT[a]&&PAT[b]&&!PAT[a].nq&&!PAT[b].nq&&!qzAmbig(a,b)){const k=[a,b].sort().join('|');if(!seen.has(k)){seen.add(k);out.push([a,b,[]]);}}}));
    return out;}
  /* both real or both drawn: a real one beside a drawn one would give the answer away. A real ECG that also carries the other pattern is left out. */
  async function pairOf(a,b,seed){const pool=(id,no)=>((REAL&&REAL.byPat[id])||[]).filter(o=>realPrimary(o)===id&&!o.pats.includes(no)&&(o.q||0)>=.9&&(o.leads||[]).length>=12);
    try{if(!REAL)await loadReal();const A=pool(a,b),B=pool(b,a);if(A.length&&B.length){const [x,y]=await Promise.all([decodeReal(A[seed%A.length]),decodeReal(B[(seed+1)%B.length])]);return [{D:x,real:true},{D:y,real:true}];}}catch(e){}
    return [{D:synth(makeParams(PAT[a],seed)),real:false},{D:synth(makeParams(PAT[b],seed+1)),real:false}];}
  /* his own mix-ups first: up to half the rounds are pairs he has confused, the most often and latest first */
  function own(n){const m={};(Array.isArray(S.conf)?S.conf:[]).slice(-600).forEach(r=>{if(!Array.isArray(r)||r[1]===r[2]||!qok(r[1])||!qok(r[2])||qzAmbig(r[1],r[2]))return;const k=[r[1],r[2]].sort().join('|');const e=m[k]||(m[k]={k,n:0,t:0});e.n++;e.t=Math.max(e.t,r[0]);});
    return Object.values(m).sort((a,b)=>b.n-a.n||b.t-a.t).slice(0,n).map(e=>{const [a,b]=e.k.split('|');const d=duelFor(a,b);return [a,b,(d&&d.t)||[],1];});}
  function deck(n){const O=own(Math.floor(n/2)),has=new Set(O.map(x=>[x[0],x[1]].sort().join('|')));return shuffle(O.concat(shuffle(pairs().filter(p=>!has.has([p[0],p[1]].sort().join('|')))).slice(0,n-O.length)));}
  function duelBuild(host){host.innerHTML='';let P=deck(10);const st={i:0,n:P.length,c:0,seed:Math.floor(Math.random()*1e6)};
    const w=document.createElement('div');w.className='cs-duel';host.appendChild(w);
    async function round(){if(st.i>=st.n){w.innerHTML='<div class="card"><div class="eyebrow">Look-alike duel</div><h2 class="ch">'+st.c+' of '+st.n+'</h2><p>'+(st.c>=8?'You can tell them apart. Most people cannot.':st.c>=5?'Half the impostors got past you. Run it again.':'The look-alikes won this round. That is what they do.')+'</p><div class="btnrow"><button class="btn" data-du-again>Another 10</button></div></div>';
        w.querySelector('[data-du-again]').onclick=()=>{st.i=0;st.c=0;st.seed+=97;P=deck(10);round();};return;}
      const pr=P[st.i];const want=Math.random()<.5?pr[0]:pr[1],other=want===pr[0]?pr[1]:pr[0];const left=Math.random()<.5;
      w.innerHTML='<div class="card"><div class="eyebrow">Look-alike duel · '+(st.i+1)+' of '+st.n+'</div><h2 class="ch">Which one is '+esc(PAT[want].name)+'?</h2><p class="note">The other is '+esc(PAT[other].name)+'.'+(pr[3]?' You have mixed these two up before.':'')+' Tap the ECG.</p></div><div class="cs-pair"><div class="cs-side" data-du="a"></div><div class="cs-side" data-du="b"></div></div><div class="card cs-fb" hidden></div>';
      const [A,B]=await pairOf(left?want:other,left?other:want,st.seed+st.i);if(!w.isConnected)return;
      const va=md_viewer(w.querySelector('[data-du="a"]'),'12'),vb=md_viewer(w.querySelector('[data-du="b"]'),'12');va.set(A.D,[],'ECG A');vb.set(B.D,[],'ECG B');
      ['a','b'].forEach((s,k)=>{const b=document.createElement('button');b.className='btn ghost';b.textContent='This one ('+'AB'[k]+')';b.dataset.duPick=s;w.querySelector('[data-du="'+s+'"]').appendChild(b);});
      w.querySelectorAll('[data-du-pick]').forEach(b=>b.onclick=()=>{const ok=(b.dataset.duPick==='a')===left;st.c+=ok?1:0;
        try{mxS().log.push([Date.now(),want,ok?1:0,0,A.real?1:0,'u','']);if(!ok){srsUpdate(want,false);srsUpdate(other,false);cuConfPush(want,other);}save();}catch(e){}
        w.querySelectorAll('[data-du-pick]').forEach(x=>x.disabled=true);
        (left?va:vb).set((left?A:B).D,(PAT[want].focus||[]).filter(l=>l!=='R'),PAT[want].name);(left?va:vb).setFocus(true);
        (left?vb:va).set((left?B:A).D,(PAT[other].focus||[]).filter(l=>l!=='R'),PAT[other].name);(left?vb:va).setFocus(true);
        const fb=w.querySelector('.cs-fb');fb.hidden=false;const tips=(pr[2]&&pr[2].length?pr[2]:[(PAT[want].look||[])[0],(PAT[other].look||[])[0]]).filter(Boolean);
        fb.innerHTML='<p><b>'+(ok?'Right.':'No: it was '+(left?'A':'B')+'.')+'</b> How to tell them apart:</p><ul class="bul">'+tips.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul><div class="btnrow"><button class="btn" data-du-next>Next</button></div>';
        fb.querySelector('[data-du-next]').onclick=()=>{st.i++;round();};});}
    round();}
  try{if(!CON.duel){const t={id:'duel',name:'Look-alike duel',intro:'Two ECGs side by side: a pattern and the one it is mistaken for. Pick the one asked for. Real recordings where they exist.',eyebrow:'Drill',mode:true,sec:'practice',set:'drill',build:duelBuild};MODES.push(t);CON[t.id]=t;
    if(N2_PMAP)N2_PMAP.duel=['practise','drill'];if(N2_PILLS&&N2_PILLS.practise){const k=N2_PILLS.practise.findIndex(p=>p[2]==='drill');N2_PILLS.practise.splice(k<0?N2_PILLS.practise.length:k,0,['concept-duel','Look-alike duel','drill']);}}}catch(e){}
})();
