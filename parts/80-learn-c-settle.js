/* ===== parts/80-learn-c-settle.js — lane 6: scores show no band until settled (Galen 7.1.0), 26/11/2026 =====
   Sgarbossa/Smith (sgarb), LVH & RVH with Romhilt-Estes (toollvh), pre-test helper (toolpretest), athlete & OH screen (toolscreen).
   Every item starts unanswered on each visit. A verdict shows only when every item is answered, or when the lowest and the highest
   totals still possible fall in the same band. Until then a dashed box says what is still open. The tools' own sums are unchanged:
   the settle check evaluates the same rules at both extremes. Prefix ln_st / LN_ST. */
const LN_ST={};
function ln_stBox(title,sub){return '<div class="ln-settle" data-ln-settle="open"><b>'+esc(title)+'</b><span class="note">'+esc(sub)+'</span></div>';}
function ln_stWrap(id,fn){const t=CON[id];if(!t||typeof t.build!=='function')return;const _b=t.build;t.build=function(host){const r=_b.apply(this,arguments);try{fn(host);}catch(e){console.error(e);}return r;};}

/* ---- 1. Sgarbossa / Smith ---- */
function ln_sgEval(A,ratio,skip){const v=[0,1,2].map(i=>A[i]);const pts=x=>(x[0]?5:0)+(x[1]?3:0)+(x[2]?2:0);
  const lo=v.map(x=>x===true),hi=v.map(x=>x!==false);
  const posLo=pts(lo)>=3||lo[0]||lo[1]||(ratio!=null&&ratio>=.25);
  const posHi=pts(hi)>=3||hi[0]||hi[1]||(ratio!=null?ratio>=.25:!skip);
  return {lo:pts(lo),hi:pts(hi),settled:posLo===posHi,pos:posLo,open:v.filter(x=>x==null).length+(ratio==null&&!skip?1:0)};}
function ln_sgSetup(host){const st={a:[null,null,null],skip:false};LN_ST.sg=st;
  ['sg1','sg2','sg3'].forEach((k,i)=>{const cb=$(k);if(!cb)return;cb.checked=false;cb.hidden=true;const lab=cb.closest('label');if(!lab)return;
    const yn=document.createElement('span');yn.className='ln-yn';yn.setAttribute('role','group');yn.innerHTML='<button type="button" class="tool" data-ln-sg="'+i+'" data-v="1" aria-pressed="false">Yes</button><button type="button" class="tool" data-ln-sg="'+i+'" data-v="0" aria-pressed="false">No</button>';
    lab.appendChild(yn);lab.addEventListener('click',e=>{if(!e.target.closest('[data-ln-sg]'))e.preventDefault();});});
  const sgr=$('sgr');if(!sgr)return;const c=sgr.closest('.card');
  const skip=document.createElement('div');skip.className='btnrow';skip.innerHTML='<button type="button" class="tool" data-ln-sgskip aria-pressed="false">No discordant ST elevation to measure</button>';sgr.before(skip);
  c.addEventListener('click',e=>{const b=e.target.closest('[data-ln-sg]');if(b){const i=+b.dataset.lnSg;st.a[i]=b.dataset.v==='1';b.parentNode.querySelectorAll('.tool').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      const cb=$('sg'+(i+1));cb.checked=st.a[i];cb.dispatchEvent(new Event('input',{bubbles:true}));return;}
    const s=e.target.closest('[data-ln-sgskip]');if(s){st.skip=!st.skip;s.setAttribute('aria-pressed',String(st.skip));if(st.skip){$('sgs').value='';$('sge').value='';}$('sgs').dispatchEvent(new Event('input',{bubbles:true}));}});
  c.addEventListener('input',e=>{if(e.target&&(e.target.id==='sgs'||e.target.id==='sge')&&e.target.value!==''&&st.skip){st.skip=false;const s=c.querySelector('[data-ln-sgskip]');if(s)s.setAttribute('aria-pressed','false');}ln_sgPost();});
  $('sg1').dispatchEvent(new Event('input',{bubbles:true}));}
function ln_sgPost(){const st=LN_ST.sg,sgr=$('sgr');if(!st||!sgr)return;const S1=+$('sgs').value,E=+$('sge').value;const ratio=$('sgs').value!==''&&$('sge').value!==''&&S1>0?E/S1:null;
  const R=ln_sgEval(st.a,ratio,st.skip);sgr.dataset.lnSettled=R.settled?'1':'0';
  if(!R.settled)sgr.innerHTML=ln_stBox('No verdict yet','Answer Yes or No for each criterion, and measure the deepest S and its ST elevation (or tap “No discordant ST elevation to measure”). '+R.open+' item'+(R.open===1?'':'s')+' open · original score could still be '+R.lo+' to '+R.hi+' points.');}
ln_stWrap('sgarb',ln_sgSetup);

/* ---- 2. LVH & RVH criteria (the same rules as tk_lvhBuild, evaluated at both extremes) ---- */
function ln_lvhEval(v){const f=v.sex==='f';let n=0;
  n+=(v.sv1+v.rv56)>=35;n+=v.ravl>=11;n+=(v.ravl+v.sv3)>(f?20:28);n+=((v.ravl+v.sv3+(f?6:0))*v.qrs)>2440;
  const deep=Math.max(v.sdeep,v.sv1,v.sv3,v.sv4,v.siii);n+=(deep+v.sv4)>=(f?23:28);
  let pts=0;const limb=Math.max(v.ri,v.siii,v.ravl);if(limb>=20||v.sv1>=30||v.rv56>=30)pts+=3;if(v.strain==='1')pts+=v.dig==='1'?1:3;if(v.lae==='1')pts+=3;if(v.axis<=-30)pts+=2;if(v.qrs>=90)pts+=1;if(v.idt==='1')pts+=1;
  const lvh=n+(pts>=5?1:0);const lv=(lvh>=2||(n>=1&&v.strain==='1'))?'bad':lvh===1?'one':'good';
  let rn=0;rn+=v.rv1>=7;const rs=v.sv1>0?v.rv1/v.sv1:(v.rv1>0?99:0);rn+=rs>1;rn+=v.sv6>=7;rn+=(v.rv1+v.sv6)>10.5;rn+=v.axis>=90;rn+=v.rae==='1';
  const rv=(rn>=2&&(v.axis>=90||v.rv1>=7))?'bad':rn>=1?'some':'good';
  return {n,pts,re:pts>=5?'definite':pts===4?'probable':'not',lv,rv,rn};}
const LN_LVH_HI={sex:'f',strain:'1',dig:'0',lae:'1',idt:'1',rae:'1'},LN_LVH_LO={sex:'m',strain:'0',dig:'1',lae:'0',idt:'0',rae:'0'};
function ln_lvhRanges(w){const R={};w.querySelectorAll('.tk-sl').forEach(sl=>{const r=sl.querySelector('input[type=range]');R[sl.dataset.k]=[+r.min,+r.max];});return R;}
function ln_lvhExt(v,ans,R,hi,side){const o=Object.assign({},v);Object.keys(R).forEach(k=>{if(ans.has(k))return;const [mn,mx]=R[k];
    if(k==='axis')o[k]=side==='rv'?(hi?mx:mn):(hi?mn:mx);else if(k==='sv1'&&side==='rv')o[k]=hi?0:mx;else o[k]=hi?mx:mn;});
  Object.keys(LN_LVH_HI).forEach(k=>{if(!ans.has(k))o[k]=hi?LN_LVH_HI[k]:LN_LVH_LO[k];});return o;}
function ln_lvhSetup(host){const w=host.querySelector('#tk_lvhOut')&&host.querySelector('#tk_lvhOut').closest('.card');if(!w)return;const out=w.querySelector('#tk_lvhOut');
  const ans=new Set();LN_ST.lvh={w,ans};
  w.querySelectorAll('.tk-sl output').forEach(o=>{o.innerHTML='<span class="muted">not set</span>';});
  w.querySelectorAll('.tk-segrow .tool').forEach(b=>b.setAttribute('aria-pressed','false'));
  /* answered flags are set in the capture phase, before the tool recalculates; the verdict is re-checked when its output changes */
  w.addEventListener('input',e=>{const sl=e.target.closest&&e.target.closest('.tk-sl');if(sl)ans.add(sl.dataset.k);},true);
  w.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.tk-sl .tk-pm,.tk-segrow .tool');if(t){const r=t.closest('.tk-sl,.tk-segrow');if(r)ans.add(r.dataset.k);}},true);
  new MutationObserver(()=>{if(!LN_ST.lvhBusy)ln_lvhPost();}).observe(out,{childList:true});ln_lvhPost();}
function ln_lvhPost(){const L=LN_ST.lvh;if(!L||!L.w.isConnected)return;const w=L.w,out=w.querySelector('#tk_lvhOut');if(out.querySelector('[data-ln-settle],[data-ln-settled="0"]'))return;const v=tk_read(w);const R=ln_lvhRanges(w);
  const keys=[...w.querySelectorAll('.tk-sl,.tk-segrow')].map(x=>x.dataset.k);const open=keys.filter(k=>!L.ans.has(k));
  const lo=ln_lvhEval(ln_lvhExt(v,L.ans,R,false,'lv')),hi=ln_lvhEval(ln_lvhExt(v,L.ans,R,true,'lv'));
  const rlo=ln_lvhEval(ln_lvhExt(v,L.ans,R,false,'rv')),rhi=ln_lvhEval(ln_lvhExt(v,L.ans,R,true,'rv'));
  const lvOk=lo.lv===hi.lv,reOk=lo.re===hi.re,rvOk=rlo.rv===rhi.rv;LN_ST.lvhBusy=true;
  try{out.dataset.lnSettled=[lvOk,reOk,rvOk].map(x=>x?1:0).join('');out.dataset.lnOpen=open.length;
    const vs=out.querySelectorAll('.tk-verdict');const tail=' '+open.length+' item'+(open.length===1?'':'s')+' still open.';
    if(vs[0]&&!lvOk)vs[0].outerHTML=ln_stBox('Left ventricle: no verdict yet','The verdict could still range from '+({good:'no criteria met',one:'one criterion met',bad:'suggests LVH'})[lo.lv]+' to '+({good:'no criteria met',one:'one criterion met',bad:'suggests LVH'})[hi.lv]+'. Set each voltage and answer each context item.'+tail);
    if(vs[1]&&!rvOk)vs[1].outerHTML=ln_stBox('Right ventricle: no verdict yet','It could still range from '+({good:'no criteria met',some:'some features',bad:'suggests RVH'})[rlo.rv]+' to '+({good:'no criteria met',some:'some features',bad:'suggests RVH'})[rhi.rv]+'.'+tail);
    if(!reOk){const row=[...out.querySelectorAll('.tk-cr')].find(r=>/Romhilt-Estes/.test((r.querySelector('b')||{}).textContent||''));
      if(row){row.classList.remove('met','near');const b=row.querySelector('.tk-badge');if(b)b.textContent='Not settled';const val=row.querySelector('.tk-val');if(val)val.textContent=lo.pts+'–'+hi.pts+' points possible';row.dataset.lnSettled='0';}}
}
  finally{setTimeout(()=>{LN_ST.lvhBusy=false;},0);}}
LN_ST.lvhEval=ln_lvhEval;
ln_stWrap('toollvh',ln_lvhSetup);

/* ---- 3. Pre-test helper ---- */
const LN_LR={weak:2,moderate:4,strong:10};
function ln_ptLab(q){return q<.1?'very unlikely':q<.3?'unlikely':q<.7?'possible':q<.9?'likely':'very likely';}
function ln_ptPost(p,lr){const o=p/(1-p);return o*lr/(1+o*lr);}
function ln_ptSetup(host){const out=host.querySelector('#tk_ptOut');if(!out)return;const w=out.closest('.card');const st={find:false,pre:false,band:false};LN_ST.pt={w,out,st};
  w.querySelectorAll('.tk-finds .tool').forEach(b=>b.setAttribute('aria-pressed','false'));
  const sl=w.querySelector('.tk-sl[data-k="pre"]');if(sl)sl.querySelector('output').innerHTML='<span class="muted">not set</span>';
  w.addEventListener('click',e=>{if(!e.target.closest)return;if(e.target.closest('.tk-finds .tool')){st.find=true;st.band=false;}else if(e.target.closest('#tk_band .tool'))st.band=true;else if(e.target.closest('.tk-sl[data-k="pre"] .tk-pm'))st.pre=true;},true);
  w.addEventListener('input',e=>{if(e.target.closest&&e.target.closest('.tk-sl[data-k="pre"]'))st.pre=true;},true);
  new MutationObserver(()=>{if(!LN_ST.ptBusy)ln_ptPost2();}).observe(out,{childList:true});ln_ptPost2();}
function ln_ptPost2(){const P=LN_ST.pt;if(!P||!P.w.isConnected)return;const {w,out,st}=P;
  const pre=+w.querySelector('.tk-sl[data-k="pre"] input[type=range]').value/100;
  const bandBtn=w.querySelector('#tk_band .tool[aria-pressed="true"]');const band=(st.find||st.band)&&bandBtn?bandBtn.dataset.v:null;
  const lrs=band?[LN_LR[band]]:[2,10];const ps=st.pre?[pre]:[.01,.99];
  const lo=ln_ptPost(Math.min(...ps),Math.min(...lrs)),hi=ln_ptPost(Math.max(...ps),Math.max(...lrs));
  const settled=ln_ptLab(lo)===ln_ptLab(hi);out.dataset.lnSettled=settled?'1':'0';
  if(!settled){LN_ST.ptBusy=true;const open=[!st.find&&!st.band?'the ECG finding':null,!st.pre?'your pre-test probability':null].filter(Boolean);
    out.innerHTML=ln_stBox('No verdict yet','Still open: '+(open.join(' and ')||'one item')+'. After the ECG it could still land anywhere from '+ln_ptLab(lo)+' (≈'+Math.round(lo*100)+'%) to '+ln_ptLab(hi)+' (≈'+Math.round(hi*100)+'%).');
    if(!st.find&&!st.band)w.querySelectorAll('#tk_band .tool').forEach(b=>b.setAttribute('aria-pressed','false'));
    setTimeout(()=>{LN_ST.ptBusy=false;},0);}}
ln_stWrap('toolpretest',ln_ptSetup);

/* ---- 4. Athlete & OH screening outcome ---- */
function ln_scAns(){D16.lnAns=D16.lnAns||{it:{},rf:{},qtc:false};return D16.lnAns;}
function ln_scHead(R){return R.level+(R.level!=='abnormal'&&R.rf.length?'+history':'');}
function ln_scEval(st){const A=ln_scAns();const items=D16_BORD.concat(D16_ABN).map(x=>x[0]).filter(k=>k!=='a_qt');
  const openIt=items.filter(k=>!A.it[k]&&!st.sel.includes(k)),openRf=D16_RF.map(r=>r[0]).filter(k=>!A.rf[k]&&!st.rf.includes(k));
  const qOpen=!A.qtc&&!st.sel.includes('a_qt')&&!(parseInt(st.qtc,10)>0);
  const lo=d16ScreenEval(Object.assign({},st,{sel:st.sel.slice(),rf:st.rf.slice()}));
  const hiSt=Object.assign({},st,{sel:st.sel.concat(openIt,qOpen?['a_qt']:[]),rf:st.rf.concat(openRf)});const hi=d16ScreenEval(hiSt);
  return {settled:ln_scHead(lo)===ln_scHead(hi),open:openIt.length+openRf.length+(qOpen?1:0),lo,hi};}
function ln_scPost(host){const st=D16.scr;const res=host.querySelector('.d16-res');if(!st||!res)return;const E=ln_scEval(st);res.dataset.lnSettled=E.settled?'1':'0';
  if(!E.settled&&!res.querySelector('[data-ln-settle]')){const nm=t=>t.lo.level==='abnormal'?'abnormal':t.level;
    res.innerHTML='<div class="eyebrow">Result · '+esc(d16today())+'</div>'+ln_stBox('No result yet',E.open+' finding'+(E.open===1?'':'s')+' not reviewed. Tap each finding that is present, or “None of the rest” under each list, and enter the QTc. The outcome could still range from '+(E.lo.level==='normal'?'normal':E.lo.level==='border'?'one borderline finding':'abnormal')+' to abnormal.')+
      '<div class="btnrow"><button type="button" class="btn ghost" data-ln-scclr>Clear</button></div>';}}
function ln_scSetup(host){const A=ln_scAns();const wrap=host.querySelector('.d16-scr');if(!wrap)return;
  const lists={b:D16_BORD,a:D16_ABN};
  wrap.querySelectorAll('.d16-list[data-list="b"],.d16-list[data-list="a"]').forEach(l=>{const k=l.dataset.list;const b=document.createElement('button');b.type='button';b.className='tool ln-none';b.dataset.lnNone=k;b.textContent='None of the rest';l.after(b);});
  const rfl=wrap.querySelector('[data-rf]');if(rfl){const l=rfl.closest('.d16-list');const b=document.createElement('button');b.type='button';b.className='tool ln-none';b.dataset.lnNone='rf';b.textContent='None of these';l.after(b);}
  wrap.addEventListener('click',e=>{const t=e.target.closest('.d16-tg');if(t){if(t.dataset.rf)A.rf[t.dataset.rf]=1;else if(t.dataset.it){A.it[t.dataset.it]=1;if(t.dataset.it==='a_qt')A.qtc=true;}}
    const n=e.target.closest('[data-ln-none]');if(n){const k=n.dataset.lnNone;if(k==='rf')D16_RF.forEach(r=>A.rf[r[0]]=1);else lists[k].forEach(x=>{if(x[0]!=='a_qt')A.it[x[0]]=1;});}
    setTimeout(()=>ln_scPost(host),0);},true);
  const q=wrap.querySelector('#d16Qtc');if(q)q.addEventListener('input',()=>{A.qtc=q.value.trim()!=='';setTimeout(()=>ln_scPost(host),0);});
  const res=host.querySelector('.d16-res');if(res){res.addEventListener('click',e=>{if(e.target.closest('[data-ln-scclr]')){D16.lnAns=null;D16.scr.sel=[];D16.scr.rf=[];D16.scr.qtc='';host.innerHTML='';d16ScreenBuild(host);}else if(e.target.closest('#d16Clr'))D16.lnAns=null;},true);
    new MutationObserver(()=>ln_scPost(host)).observe(res,{childList:true});}
  ln_scPost(host);}
{const _sb=d16ScreenBuild;d16ScreenBuild=function(host){const r=_sb.apply(this,arguments);try{ln_scSetup(host);}catch(e){console.error(e);}return r;};
  if(CON.toolscreen&&CON.toolscreen.build){const _cb=CON.toolscreen.build;CON.toolscreen.build=function(host){D16.lnAns=null;const r=_cb.apply(this,arguments);try{if(!host.querySelector('.ln-none'))ln_scSetup(host);}catch(e){console.error(e);}return r;};}}
window.SINUS_LEARN.settle={sg:ln_sgEval,lvh:ln_lvhEval,pt:(p,lr)=>ln_ptLab(ln_ptPost(p,lr))};
