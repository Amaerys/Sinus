/* ================= TRACE A PHOTO (15/12/2026): your own paper ECG → a measurable waveform =================
   From My ECGs (hold a photo → "Trace into a waveform"). Works on the stored photo, which is already straightened to A4
   landscape with the header blurred (WP08), so nothing leaves the device and no patient detail is read.
   1. Scale: the red grid's 5 mm lines are found by autocorrelation (px per mm); fallback A4 = 1600 px / 297 mm.
   2. Ink: dark, not-red pixels. Rows: the four darkest horizontal bands (3 lead rows + rhythm strip), or three.
   3. Each column of each band: the ink run nearest the line so far (continuity), gaps joined straight.
   4. Standard layout: I aVR V1 V4 / II aVL V2 V5 / III aVF V3 V6, 2.5 s each; the long strip is lead II for 10 s.
      25 mm/s and 10 mm/mV, as printed by nearly every ECG machine; the calibration pulse at the left is skipped.
   5. He checks the overlay, can switch layout or nudge a row, then saves: r.trace = {v,layout,pxmm,leads:{L:b64}}.
   The traced ECG opens in the normal viewer, with calipers. It is an approximation and says so.
   Public: window.SINUS_TRACE {fromCanvas(cv,layout) → {pxmm,bands,leads}, toD(trace)} for tests. */
const TR={};
const TR_ROWS=[['I','aVR','V1','V4'],['II','aVL','V2','V5'],['III','aVF','V3','V6']];
function tr_img(blob){return new Promise((res,rej)=>{const u=URL.createObjectURL(blob);const im=new Image();im.onload=()=>{const c=ph_cv(im.naturalWidth,im.naturalHeight);c.getContext('2d').drawImage(im,0,0);URL.revokeObjectURL(u);res(c);};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('image'));};im.src=u;});}
function tr_pxmm(id,W,H){const d=id.data,prof=new Float32Array(W);
  for(let y=Math.floor(H*.2);y<H*.95;y+=2)for(let x=0;x<W;x++){const i=(y*W+x)*4,r=d[i],g=d[i+1],b=d[i+2];if(r>140&&r-g>30&&r-b>30)prof[x]++;}
  let m=0;for(const v of prof)m+=v;m/=W;for(let x=0;x<W;x++)prof[x]-=m;
  let best=0,lag=0;for(let L=15;L<=60;L++){let s=0;for(let x=0;x+L<W;x++)s+=prof[x]*prof[x+L];if(s>best){best=s;lag=L;}}
  const v=lag/5;return v>=3.5&&v<=11?v:W/297;}
function tr_ink(id,W,H){const d=id.data,m=new Uint8Array(W*H);let n=0;
  for(let i=0,p=0;p<W*H;p++,i+=4){const r=d[i],g=d[i+1],b=d[i+2],l=.3*r+.59*g+.11*b;if(l<115&&!(r-g>45&&r-b>45)){m[p]=1;n++;}}return m;}
function tr_bands(m,W,H,want){const prof=new Float32Array(H);for(let y=0;y<H;y++){let s=0;for(let x=Math.floor(W*.05);x<W*.97;x++)s+=m[y*W+x];prof[y]=s;}
  const k=Math.round(H*.012),sm=new Float32Array(H);for(let y=0;y<H;y++){let s=0,c=0;for(let j=-k;j<=k;j++){const t=y+j;if(t>=0&&t<H){s+=prof[t];c++;}}sm[y]=s/c;}
  const peaks=[];const sep=H*.12;
  for(let y=Math.floor(H*.08);y<H*.98;y++)if(sm[y]>0&&sm[y]>=sm[y-1]&&sm[y]>=sm[y+1])peaks.push([y,sm[y]]);
  peaks.sort((a,b)=>b[1]-a[1]);const out=[];for(const p of peaks){if(out.every(q=>Math.abs(q-p[0])>sep))out.push(p[0]);if(out.length>=want)break;}
  out.sort((a,b)=>a-b);
  if(out.length<want){const top=H*.2,bot=H*.92;out.length=0;for(let i=0;i<want;i++)out.push(Math.round(top+(bot-top)*(i+.5)/want));}
  const gaps=out.slice(1).map((y,i)=>y-out[i]);const half=Math.round(Math.min(...(gaps.length?gaps:[H*.2]))*.85);  /* wide: deep waves reach into the next row; continuity keeps each trace on its own line */
  return out.map(y=>({y,h:half}));}
function tr_trace(m,W,H,b,x0,x1){const out=new Float32Array(x1-x0);let prev=b.y,miss=[];
  for(let x=x0;x<x1;x++){const runs=[];let s=-1;
    for(let y=Math.max(0,b.y-b.h);y<Math.min(H,b.y+b.h);y++){const on=m[y*W+x];if(on&&s<0)s=y;if((!on||y===Math.min(H,b.y+b.h)-1)&&s>=0){runs.push([s,y]);s=-1;}}
    if(!runs.length){out[x-x0]=NaN;miss.push(x-x0);continue;}
    /* the run nearest the line so far; a tall run (a QRS upstroke) is followed to the end nearest where it is heading */
    runs.sort((a,c)=>Math.abs((a[0]+a[1])/2-prev)-Math.abs((c[0]+c[1])/2-prev));const r=runs[0];
    const v=(r[1]-r[0])>4?(Math.abs(r[0]-prev)>Math.abs(r[1]-prev)?r[0]:r[1]):(r[0]+r[1])/2;out[x-x0]=v;prev=v;}
  /* join gaps straight */
  let last=-1;for(let i=0;i<out.length;i++){if(!isNaN(out[i])){if(last>=0&&i-last>1)for(let j=last+1;j<i;j++)out[j]=out[last]+(out[i]-out[last])*(j-last)/(i-last);last=i;}}
  if(last<0)return null;for(let i=0;i<out.length&&isNaN(out[i]);i++)out[i]=out.find(v=>!isNaN(v));for(let i=out.length-1;i>=0&&isNaN(out[i]);i--)out[i]=out[last];
  return {y:out,cover:1-miss.length/out.length};}
function tr_median(a){const s=Array.from(a).sort((x,y)=>x-y);return s[s.length>>1]||0;}
/* pixels → mV samples at 250 Hz over [t0, t0+dur] seconds of a 10 s, 2500-sample lead */
function tr_place(sig,y,pxmm,t0){const base=tr_median(y),n=y.length;const dur=n/pxmm/25;
  for(let k=0;k<Math.round(dur*250);k++){const t=k/250,xp=t*25*pxmm,i=Math.min(n-1,Math.floor(xp)),f=xp-i;const v=y[i]+(i+1<n?(y[i+1]-y[i])*f:0);
    const at=Math.round((t0+t)*250);if(at>=0&&at<2500)sig[at]=(base-v)/pxmm/10;}}
function tr_from(cv,layout){const W=cv.width,H=cv.height,id=cv.getContext('2d').getImageData(0,0,W,H);
  const pxmm=tr_pxmm(id,W,H),m=tr_ink(id,W,H);const want=layout==='strip'?1:layout==='12'?3:4;const bands=tr_bands(m,W,H,want);
  /* x extent of the writing: first and last columns with ink in the bands; skip the calibration pulse (6 mm) */
  let xa=W,xb=0;bands.forEach(b=>{for(let x=0;x<W;x++){let c=0;for(let y=b.y-b.h;y<b.y+b.h;y+=2)if(y>=0&&y<H&&m[y*W+x])c++;if(c){xa=Math.min(xa,x);xb=Math.max(xb,x);}}});
  if(xb<=xa)return null;
  /* the writing ends at xb and a printed 12-lead is 10 s = 250 mm long, so it starts 250 mm before; this also skips the
     calibration pulses at the left. Shorter strips: skip a 6 mm pulse after the first ink. */
  xa=xb-xa>=240*pxmm?Math.round(xb-250*pxmm):Math.min(xb-10,Math.round(xa+6*pxmm));xa=Math.max(0,xa);
  const leads={},cover=[];const span=xb-xa,secs=Math.min(10,span/pxmm/25);
  const lead=k=>leads[k]||(leads[k]=new Float32Array(2500));
  if(layout==='strip'){const t=tr_trace(m,W,H,bands[0],xa,xb);if(t){tr_place(lead('II'),t.y,pxmm,0);cover.push(t.cover);}}
  else{const colW=span/4;
    TR_ROWS.forEach((row,ri)=>{const b=bands[ri];if(!b)return;row.forEach((L,ci)=>{const x0=Math.round(xa+ci*colW)+2,x1=Math.round(xa+(ci+1)*colW)-2;
      const t=tr_trace(m,W,H,b,x0,x1);if(t){tr_place(lead(L),t.y,pxmm,ci*2.5*(10/Math.max(2.5,secs)));cover.push(t.cover);}});});
    if(layout==='12r'&&bands[3]){const t=tr_trace(m,W,H,bands[3],xa,xb);if(t){const s=new Float32Array(2500);tr_place(s,t.y,pxmm,0);leads.II=s;cover.push(t.cover);}}}
  return {pxmm:+pxmm.toFixed(3),secs:+secs.toFixed(2),bands,leads,cover:cover.length?+(cover.reduce((a,b)=>a+b,0)/cover.length).toFixed(2):0,W,H,xa,xb};}
/* storage: the same int16-delta / 5 µV / gzip / base64 form as the real-ECG library */
async function tr_pack(f32){const u=new Int16Array(f32.length);let prev=0;for(let i=0;i<f32.length;i++){const v=Math.round(f32[i]/.005);u[i]=Math.max(-32768,Math.min(32767,v-prev));prev+=u[i];}
  const gz=await new Response(new Blob([u.buffer]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();let s='';const b=new Uint8Array(gz);for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s);}
async function tr_unpack(b64){const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const buf=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const d=new Int16Array(buf),o=new Float32Array(d.length);let acc=0;for(let i=0;i<d.length;i++){acc+=d[i];o[i]=acc*.005;}return o;}
function tr_up(x){const m=x.length,a=new Float32Array(NS);for(let k=0;k<NS;k++){const i=k>>1;if(!(k&1)){a[k]=i<m?x[i]:x[m-1]||0;continue;}a[k]=i+1<m?(x[i]+x[i+1])/2:x[m-1]||0;}return a;}
async function tr_toD(tr){const sig={},rows=[];for(const L of Object.keys(tr.leads)){sig[L]=tr_up(await tr_unpack(tr.leads[L]));rows.push(L);}
  const is12=['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'].every(k=>sig[k]);
  return {sig,real:true,mode:is12?'12':'rows',rows,beats:[],srcLabel:'Traced from your photo · approximate'};}
/* ---------- the sheet ---------- */
function tr_overlay(host,cv,res){const W=cv.width,H=cv.height;const sv=[];
  if(res){res.bands.forEach(b=>sv.push('<rect x="0" y="'+(b.y-b.h)+'" width="'+W+'" height="'+(2*b.h)+'" fill="rgba(255,122,26,.07)" stroke="rgba(255,122,26,.5)" stroke-dasharray="8 6"/>'));
    sv.push('<line x1="'+res.xa+'" x2="'+res.xa+'" y1="0" y2="'+H+'" stroke="#e8462e" stroke-width="2" stroke-dasharray="6 6"/>');}
  host.innerHTML='<div class="tr-wrap" style="position:relative"><img alt="Your ECG photo with the traced rows marked" style="display:block;width:100%;height:auto;border-radius:10px"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">'+sv.join('')+'</svg></div>';
  host.querySelector('img').src=cv.toDataURL('image/jpeg',.8);}
async function tr_open(r){openSheet('<div class="sh-head"><b>Trace into a waveform</b><button class="tool" data-close>Close</button></div>'+
  '<p class="note">Sinus reads the grid and the ink of this photo and turns it into a tracing you can measure. It is an approximation: check any number that matters against the paper.</p>'+
  '<div class="set-row"><span>Layout</span><div class="seg" id="trLay"><button class="tool" data-lay="12r" aria-pressed="true">12-lead + rhythm strip</button><button class="tool" data-lay="12" aria-pressed="false">12-lead</button><button class="tool" data-lay="strip" aria-pressed="false">One strip</button></div></div>'+
  '<div id="trPrev" style="margin-top:10px"><p class="note">Reading the photo…</p></div><p class="note" id="trMsg" role="status"></p>'+
  '<div class="btnrow"><button class="btn" id="trSave" disabled>Save the trace</button><button class="tool" id="trOpen" disabled>Open it</button></div>');
  const sb=$('sheetBody');let cv=null,lay='12r',res=null;
  try{cv=await tr_img(r.img);}catch(e){$('trPrev').innerHTML='<p class="note">Could not open the photo.</p>';return;}
  const run=()=>{try{res=tr_from(cv,lay);}catch(e){res=null;}tr_overlay($('trPrev'),cv,res);
    const ok=res&&Object.keys(res.leads).length&&res.cover>.6;
    $('trMsg').textContent=!res?'No tracing found on this photo.':ok?('Found '+Object.keys(res.leads).length+' leads, '+res.secs+' s of writing, grid '+res.pxmm.toFixed(1)+' px per mm. Ink followed in '+Math.round(res.cover*100)+'% of columns.'):'The ink was hard to follow ('+Math.round((res.cover||0)*100)+'% of columns). Try another layout, or retake the photo flatter and brighter.';
    $('trSave').disabled=!ok;};
  sb.querySelector('#trLay').addEventListener('click',e=>{const b=e.target.closest('[data-lay]');if(!b)return;lay=b.dataset.lay;sb.querySelectorAll('[data-lay]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));run();});
  $('trSave').onclick=async()=>{if(!res)return;const leads={};for(const L in res.leads)leads[L]=await tr_pack(res.leads[L]);
    r.trace={v:1,layout:lay,pxmm:res.pxmm,cover:res.cover,at:Date.now(),leads};try{await ph_put(r);}catch(e){toast('Could not save the trace.');return;}
    $('trMsg').textContent='Saved. It opens like any real ECG, with calipers.';$('trOpen').disabled=false;vib(8);};
  $('trOpen').onclick=()=>tr_view(r);run();}
async function tr_view(r){if(!r.trace){toast('No trace saved yet.');return;}
  openSheet('<div class="sh-head"><b>Your traced ECG</b><button class="tool" data-close>Close</button></div><p class="note">Traced from your photo; amplitudes and intervals are approximate.</p><div id="trView"></div>');
  try{const D=await tr_toD(r.trace);const v=Viewer($('trView'),{noNew:true,noFocus:true});v.set(D,[],'Your ECG, traced');}catch(e){$('trView').innerHTML='<p class="note">Could not open the trace.</p>';}}
/* hold menu on a photo: the WP08 items plus trace it / open the trace */
ph_tileMenu=function(r){const pr=ph_primary(r.pats);kitSheet(pr?PAT[pr].name:'Untagged photo',(r.date||'No date')+(r.set?' · '+(PH_SET[r.set]||r.set):''),[
  {label:'View',icon:'search',run:()=>ph_viewSheet(r)},
  {label:r.trace?'Trace it again':'Trace into a waveform',hint:'Turn the photo into a tracing you can measure',icon:'pulse',run:()=>tr_open(r)}].concat(r.trace?[
  {label:'Open the traced ECG',icon:'play',run:()=>tr_view(r)}]:[]).concat([
  {label:'Edit the tag',icon:'pen',run:()=>ph_editExisting(r,'tag')},
  {label:'Blur more of it',hint:'Cover anything else that could identify the patient',icon:'pen',run:()=>ph_editExisting(r,'blur')},
  {label:'Delete',icon:'bin',danger:true,run:async()=>{try{await ph_del(r.id);}catch(e){toast('Could not delete it.');return;}vib(8);ph_home(PH.host);snack('Photo deleted',async()=>{try{await ph_put(r);ph_home(PH.host);}catch(e){toast('Could not restore it.');}});}}]));};
window.SINUS_TRACE={fromCanvas:(cv,layout)=>tr_from(cv,layout||'12r'),pack:tr_pack,toD:tr_toD,open:tr_open,view:tr_view};
if(navigator.webdriver)window.SINUS_TRACE.synth=(id,seed)=>synth(makeParams(PAT[id],seed));
