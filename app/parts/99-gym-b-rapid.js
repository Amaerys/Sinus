/* ================= TRAINING, PART B: Rapid fire (23/12/2026) =================
   One ECG after another, no end and no limit: name it, see why and where to look at once, go on. Real recordings first.
   Six choices instead of four once a pattern is known. "Blind" keeps the choices hidden until he has his answer.
   A right answer goes on by itself after a moment (switch); any touch on the page holds it. */
(function(){
  const F=[['all','Everything'],['red','Act now'],['miss','What I miss'],['normal','Normal or not']];
  function build(host){const w=md_wrap(host,'gy gy-rapid'),u=GY.ui();if(u.rf==null)u.rf='all';
    const run={n:0,c:0,t:[],red:0,redC:0,q:[],recent:[],used:new Set(),miss:[],i:0};let cur=null,next=null,phase='',t0=0,auto=0,tok=0;
    w.innerHTML='<div class="gy-bar" role="group" aria-label="What to train">'+F.map(f=>'<button type="button" class="tool" data-f="'+f[0]+'">'+f[1]+'</button>').join('')+'<button type="button" class="tool" data-more aria-haspopup="dialog">More</button></div><p class="gy-count mono" aria-live="off"></p><div class="md-2col"><div class="card md-ecg"></div><div class="card md-side gy-side"></div></div>';
    const E=GY.ecg(w.querySelector('.md-ecg'),'Rapid fire'),side=w.querySelector('.gy-side'),cnt=w.querySelector('.gy-count');
    const bar=()=>{w.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===u.rf)));const m=w.querySelector('[data-more]');const mod=String(u.rf).startsWith('m:')&&MODS.find(x=>x.id===u.rf.slice(2));m.textContent=mod?mod.name:'More';m.setAttribute('aria-pressed',String(!!mod));
      cnt.textContent=run.n?run.n+' read · '+Math.round(run.c/run.n*100)+'% right'+(run.t.length?' · '+GY.secs(md_med(run.t))+' each':'')+(run.red?' · act now '+run.redC+' of '+run.red:''):'As many as you like. Nothing is counted against you.';};
    const known=id=>{const e=READY.stats()[id];return !!(e&&e.n>=3&&e.acc>=.8);};
    async function plan(){let it=null;const k=run.q.findIndex(x=>x.at<=run.i);
      if(k>=0){const x=run.q.splice(k,1)[0];it=await GY.make(x.id,x.real!==false,run.used,4);it.again=x.again;}
      else{const c=GY.choose(u.rf,run.recent);it=await GY.make(c.id,c.real,run.used,known(c.id)?6:4);}
      run.recent.push(it.id);if(run.recent.length>6)run.recent.shift();return it;}
    async function show(){stop();const my=++tok;phase='load';run.i++;side.innerHTML='<p class="note">Loading the next ECG</p>';
      let it;try{it=await (next||plan());}catch(e){it=null;}next=null;if(my!==tok||!w.isConnected)return;if(!it){try{it=await GY.make('nsr',false,run.used,4);}catch(e){return;}}
      cur=it;E.set(it.D,'Rapid fire ECG');phase='ask';t0=performance.now();ask(!!u.blind);if(run.i>1)GY.top(w.querySelector('.md-2col'));
      setTimeout(()=>{if(my===tok&&w.isConnected&&!next)next=plan().catch(()=>null);},it.o?500:60);}
    function ask(blind){side.innerHTML=blind?'<h3 class="md-h">What is it?</h3><div class="btnrow"><button type="button" class="btn" data-have>I have it, show the choices</button></div>':'<h3 class="md-h">What is it?</h3>'+GY.optHtml(cur.opts);
      const h=side.querySelector('[data-have]');if(h)h.onclick=()=>{cur.said=performance.now()-t0;ask(false);};
      side.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>pick(b.dataset.o));}
    function pick(x){if(phase!=='ask'||!cur)return;phase='fb';const it=cur,ok=x===it.id,ms=it.said||performance.now()-t0;GY.log(it,ok,'j',ms,x,it.again);
      if(!it.again){run.n++;if(ok){run.c++;run.t.push(ms);}if(dangerOf(it.id)==='red'){run.red++;if(ok)run.redC++;}}
      if(!ok){run.miss.push({id:it.id,x,D:it.D});run.q.push({id:it.id,at:run.i+3+Math.floor(Math.random()*3),again:1});if(PAT[x]&&qok(x)&&!GY.HELD.includes(x))run.q.push({id:x,at:run.i+2,again:1});}
      vib(ok?12:[30,40,30]);chime(ok);GY.paint(side,it.id,x);E.open();E.mark(GY.leadsOf(it.id,it.o));
      const L=GY.leadsOf(it.id,it.o).map(l=>l==='R'?'the rhythm strip':l).join(', ');const f=document.createElement('div');f.className='md-fb gy-fb '+(ok?'ok':'no');
      f.innerHTML='<p><b>'+(ok?'Right: ':'This is ')+esc(md_qn(it.id))+'</b> '+md_dchip(it.id)+' <span class="mono gy-t">'+GY.secs(ms)+'</span></p><p>'+esc(GY.why(it.id,it.o))+'</p>'+(L?'<p class="note">Look at '+esc(L)+'.</p>':'')+
        (ok?'':'<div class="gy-apart"><b>Not '+esc(md_qn(x))+'</b><ul class="bul">'+GY.apart(it.id,x).filter(s=>!s.includes(GY.why(it.id,it.o))).slice(0,3).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></div>')+
        '<p class="note gy-src">'+esc((GY.measured(it.o)+' '+GY.source(it.o)).trim())+'</p><div class="btnrow"><button type="button" class="btn gy-next">Next</button><button type="button" class="btn ghost" data-cmp>'+(ok?'Compare with a look-alike':'See the two side by side')+'</button><button type="button" class="btn ghost" data-les>Lesson</button></div><i class="gy-auto" hidden></i>';
      side.appendChild(f);f.querySelector('.gy-next').onclick=e=>{e.stopPropagation();show();};f.querySelector('[data-cmp]').onclick=()=>{stop();const b=ok?GY.tell(it.id).n:x;try{openCompare(it.D,'This ECG',PAT[b]?b:'nsr');}catch(e){}};f.querySelector('[data-les]').onclick=()=>go('lesson',it.id);
      bar();GY.look(f);
      if(ok&&u.auto!==false&&!REDUCE){const a=f.querySelector('.gy-auto');a.hidden=false;auto=setTimeout(()=>{if(w.isConnected&&phase==='fb'&&cur===it&&!hid()&&!document.querySelector('.kit-sheet,.fullv'))show();},2600);}}
    const hid=()=>{const s=w.closest('section.view');return !w.isConnected||(s&&s.hidden)||document.hidden;};
    function stop(){if(auto){clearTimeout(auto);auto=0;}const a=w.querySelector('.gy-auto');if(a)a.hidden=true;}
    w.addEventListener('pointerdown',()=>{if(phase==='fb')stop();},true);
    function sum(){stop();tok++;phase='sum';const M=[];run.miss.forEach(m=>{if(!M.some(x=>x.id===m.id&&x.x===m.x))M.push(m);});
      side.innerHTML='<h3 class="md-h">'+run.c+' of '+run.n+' right</h3>'+(run.red?'<p>Act-now ECGs caught: '+run.redC+' of '+run.red+'.</p>':'')+(M.length?'<h4 class="md-h4">Mixed up</h4><div class="md-miss"></div>':'<p>Nothing missed.</p>')+'<div class="btnrow"><button type="button" class="btn" data-on>Keep going</button><button type="button" class="btn ghost" data-better>Am I getting better?</button></div>';
      const ml=side.querySelector('.md-miss');M.slice(-12).reverse().forEach(m=>{const r=document.createElement('div');r.className='md-mrow';r.innerHTML='<div><b>'+esc(md_qn(m.id))+'</b><p>'+esc('You said '+md_qn(m.x)+'.')+'</p></div><div class="btnrow"><button type="button" class="btn ghost">Compare</button></div>';r.querySelector('button').onclick=()=>{try{openCompare(m.D,md_qn(m.id),m.x);}catch(e){}};ml.appendChild(r);});
      side.querySelector('[data-on]').onclick=()=>show();side.querySelector('[data-better]').onclick=()=>go('concept','better');}
    const setF=f=>{u.rf=f;save();next=null;run.recent=[];bar();if(f==='miss'&&GY.missed().length<3)toast('Too few misses yet for a set of their own, so everything is mixed in.');show();};
    w.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>setF(b.dataset.f));
    w.querySelector('[data-more]').onclick=()=>{stop();kitSheet('Rapid fire','Train one area, or change how it runs',[
      {icon:'',label:u.blind?'Show the choices at once':'Blind: keep the choices hidden',hint:u.blind?'':'Decide first, then see the choices. Harder, and it sticks better.',run:()=>{u.blind=!u.blind;save();if(phase==='ask')ask(u.blind);}},
      {icon:'',label:u.auto===false?'Go on by itself after a right answer':'Always wait for Next',hint:'',run:()=>{u.auto=u.auto===false;save();}},
      {icon:'',label:'Stop here and see the mix-ups',hint:'Everything is already saved',run:sum}].concat(MODS.filter(m=>PATS.some(p=>p.mod===m.id&&qok(p.id))).map(m=>({icon:'',label:'Only '+m.name,hint:'',run:()=>setF('m:'+m.id)}))));};
    md_keys(w,e=>{if(phase==='ask'){const h=side.querySelector('[data-have]');if(h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();h.click();return;}if(/^[1-6]$/.test(e.key)){const b=side.querySelectorAll('[data-o]')[+e.key-1];if(b){e.preventDefault();b.click();}}}
      else if(phase==='fb'&&(e.key==='Enter'||e.key===' '||e.key==='ArrowRight')){e.preventDefault();show();}});
    w.__gy={run,get cur(){return cur;},pick,show,sum,get phase(){return phase;}};
    bar();side.innerHTML='<p class="note">Loading real ECGs</p>';loadReal().catch(()=>null).then(()=>{if(w.isConnected)show();});}
  GY.page({id:'rapid',name:'Rapid fire',intro:'One ECG after another, as many as you like: real ones first, drawn ones where no safe real one exists. What you miss comes back a few ECGs later on another tracing.',eyebrow:'Train',mode:true,sec:'practice',set:'read',build});
})();
