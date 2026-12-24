/* ================= ONE PERSON, ONE PHONE (23/12/2026): Sinus for a colleague =================
   solo() is true for someone who started Sinus from nothing on or after this version and has not connected sync. The owner's devices
   already hold progress, so nothing changes there. A solo user sees no Citrus, Claude, reasoning-app or Drive wording, gets a
   backup FILE (an iPhone's share sheet, Save to Files) with a reminder on Home, and a "Cards for Yuzu" file in place of the Drive inbox.
   The mark is a device key, 'sinus_solo': it is never part of the progress, so it never travels by sync or backup.
   An iPhone's Home Screen app has its own storage: what is done in Safari does not move into it, so in an iPhone's browser the
   welcome tour waits behind "put Sinus on your Home Screen". Test: tests/solo.mjs. */
const SOLO_K='sinus_solo';
const soloIos=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const soloGet=()=>{try{return JSON.parse(localStorage.getItem(SOLO_K)||'null');}catch(e){return null;}};
const soloSet=o=>{try{localStorage.setItem(SOLO_K,JSON.stringify(Object.assign(soloGet()||{},o)));}catch(e){}};
const soloSynced=()=>{try{const c=JSON.parse(localStorage.getItem('sinus_sync')||'null');return !!(c&&(c.client||c.token));}catch(e){return false;}};
function solo(){return !!soloGet()&&!soloSynced();}
function soloClass(){document.documentElement.classList.toggle('solo',solo());try{gTopPaint();}catch(e){}}   /* the Sign in button at the top was painted before this person was known to be new */
/* nothing saved here before (neither store holds anything): a new user */
(function mark(n){
  if(S_LOAD!=='none'||soloGet()||soloSynced()){soloClass();return;}
  const st=DEVSTORE.state();if(!st.ready&&n<40){setTimeout(()=>mark(n+1),100);return;}
  if(!st.restored)soloSet({at:Date.now()});soloClass();
})(0);

/* Every file leaves through here: an iPhone gets the share sheet, since a download inside a Home Screen app opens a page that cannot be closed. */
async function soloFile(blob,name){
  if(soloIos()&&navigator.canShare){
    for(const [n,type] of [[name,blob.type],...(/json/.test(blob.type)?[[name+'.txt','text/plain']]:[])]){
      const f=new File([blob],n,{type});if(!navigator.canShare({files:[f]}))continue;
      try{await navigator.share({files:[f]});return 'shared';}catch(e){if(e&&e.name==='AbortError')return '';break;}}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},4000);return 'saved';}
async function soloBackup(){const how=await soloFile(new Blob([JSON.stringify(S)],{type:'application/json'}),'sinus-backup-'+dkey()+'.json');
  if(!how)return;soloSet({bk:Date.now(),bkN:soloN()});toast('Backup saved. Keep it somewhere safe.');try{DATACARD.refresh();}catch(e){}try{renderLearn();}catch(e){}}
const soloN=()=>Object.values(S.stats||{}).reduce((a,x)=>a+(+x.n||0),0);

/* Home: a quiet reminder once there is something to lose */
HOME2.addNeed(()=>{if(!solo()||(soloIos()&&!APP.standalone()))return null;const g=soloGet()||{},n=soloN();
  if((g.later||0)>Date.now()||n-(g.bkN||0)<30||(g.bk&&Date.now()-g.bk<14*864e5))return null;
  return [{score:3.2,title:'Keep a copy of your progress',sub:'It lives on this phone only. A small file brings it back on a new phone.',action:{label:'Save',run:soloBackup}}];});
DATACARD.addRow(()=>{if(!solo())return null;const g=soloGet()||{};return {k:'Backup file',v:g.bk?'last saved '+DEVSTORE.fmt(g.bk):'none saved yet. Save one now and then: your progress is on this device only.',s:g.bk?'ok':'warn'};});

/* iPhone in Safari: install first, then start */
const soloSteps='<ol><li>Tap <b>Share</b> (the square with an arrow). No Share button? Tap <b>•••</b> first.</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open Sinus from its new icon and start there.</li></ol>';
const soloMustInstall=()=>solo()&&soloIos()&&!APP.standalone()&&!(soloGet()||{}).web;
{const _t=d17Tour;let tries=0;d17Tour=function(force){
  if(!force&&S_LOAD==='none'&&!soloGet()&&!DEVSTORE.state().ready&&tries++<20){setTimeout(()=>d17Tour(false),150);return;}   /* still finding out whether this person is new */
  if(!force&&!uiS().tour&&soloMustInstall()){if(document.getElementById('soloIn'))return;
    const ov=document.createElement('div');ov.id='soloIn';ov.className='solo-tour';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','soloInH');
    ov.innerHTML='<div class="card solo-in"><div class="eyebrow">First</div><h2 class="ch" id="soloInH">Put Sinus on your Home Screen</h2>'+soloSteps+'<p class="note">Do this before you start: what you do in the browser does not move into the app. The app also works without internet.</p><div class="btnrow"><button class="tool" data-soloweb>Use Sinus in the browser instead</button></div></div>';
    document.body.appendChild(ov);ov.querySelector('[data-soloweb]').onclick=()=>{soloSet({web:1});ov.remove();_t(false);};return;}
  return _t.apply(this,arguments);};}

/* Toolkit: cards for Yuzu as a file */
function soloYuzuHtml(){let n=0;try{n=yzCards(false).length;}catch(e){}
  return '<div class="eyebrow">Cards for Yuzu</div><p class="note">If you also use the flashcard app Yuzu: each pattern you missed becomes two cards. Save the file, then in Yuzu open Settings, Import, and pick it.</p><div class="btnrow"><button class="btn" data-soloyz'+(n?'':' disabled')+'>'+(n?'Save '+n+' cards':'Nothing missed yet')+'</button></div>';}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-soloyz]');if(!b||b.disabled)return;
  soloFile(new Blob([JSON.stringify(yzPack(yzCards(false)))],{type:'application/json'}),'sinus-missed-ecgs-'+dkey()+'.yuzu.json').then(how=>{if(how)toast('Saved. In Yuzu: Settings, Import.');});});
{const _y=yzBoxHtml;yzBoxHtml=function(){return solo()?soloYuzuHtml():_y.apply(this,arguments);};}
{const box=document.getElementById('yuzuBox');const cardEl=box&&box.closest('.card');if(cardEl){cardEl.id='soloYzOld';
  const c=document.createElement('div');c.className='card';c.id='soloYz';c.hidden=true;cardEl.after(c);
  const _r=renderYuzu;renderYuzu=function(){const r=_r.apply(this,arguments);c.hidden=!solo();if(solo())c.innerHTML=soloYuzuHtml();return r;};
  const _g=go;go=function(v){const r=_g.apply(this,arguments);if(v==='tools'&&solo()){c.hidden=false;c.innerHTML=soloYuzuHtml();}return r;};}}

/* the report builder names no other app */
if(CON.report){const T=CON.report,_b=T.build,was={name:T.name,intro:T.intro};
  Object.defineProperties(T,{name:{get:()=>solo()?'ECG report builder':was.name,set:v=>{was.name=v;},enumerable:true,configurable:true},
    intro:{get:()=>solo()?'Turn your systematic read into one clean line for your notes.':was.intro,set:v=>{was.intro=v;},enumerable:true,configurable:true}});
  T.build=function(host){const r=_b.apply(this,arguments);if(solo()){const b=host.querySelector('#rp-copy');if(b){b.textContent='Copy for my notes';const p=b.parentNode.nextElementSibling;if(p&&p.classList.contains('note'))p.textContent='Paste it into the ECG result in your hospital system. QTc uses Bazett.';}}return r;};}
/* the weekly Claude review travels through the owner's Drive: no pill for a solo user */
{const _p=n2_pills;n2_pills=function(tab){const L=_p.apply(this,arguments);return tab==='me'&&solo()?L.filter(p=>p[0]!=='concept-weekreport'):L;};}

/* Settings: backup as a file first, sync folded away */
function soloSettings(){const sb=$('sheetBody');if(!sb||!sb.querySelector('#rstBtn')||!solo())return;
  const secs=[...sb.querySelectorAll('.set-sec')],by=rx=>secs.find(x=>{const e=x.querySelector('.eyebrow');return e&&rx.test(e.textContent);});
  const pr=by(/^Your progress/);
  if(pr&&!sb.querySelector('#soloBk')){const n=pr.querySelector('.note');n.textContent='Your progress is on this '+(soloIos()?'phone':'device')+' only. Save a backup file now and then, and load it on a new phone.';
    const d=document.createElement('div');d.className='btnrow';d.id='soloBk';d.innerHTML='<button class="btn" id="soloSave">Save a backup file</button><button class="btn ghost" id="soloLoad">Load a backup file</button><input type="file" id="soloPick" accept=".json,.txt,application/json,text/plain" hidden>';
    n.after(d);const row=pr.querySelector('#bkCopy').closest('.btnrow');row.hidden=true;
    d.querySelector('#soloSave').onclick=soloBackup;const pick=d.querySelector('#soloPick');d.querySelector('#soloLoad').onclick=()=>pick.click();
    pick.onchange=async()=>{const f=pick.files[0];pick.value='';if(!f)return;const t=await f.text().catch(()=>'');const area=$('bkArea'),tx=$('bkTxt');area.hidden=false;tx.value=t;
      if(soloN()&&!confirm('Replace the progress on this device with the backup?')){tx.value='';area.hidden=true;return;}$('bkGo').click();};}
  const cn=by(/^Connect to your apps/);if(cn)cn.hidden=true;
  const sy=by(/^Sync across devices/);if(sy&&!sb.querySelector('#soloSy')){const w=document.createElement('div');w.className='set-sec';w.id='soloSy';
    w.innerHTML='<button class="solo-t" type="button" aria-expanded="false"><span>Use Sinus on a second device</span><span aria-hidden="true">›</span></button>';sy.classList.add('solo-fold');sy.before(w);
    w.firstChild.onclick=()=>{const shut=sy.classList.toggle('solo-fold');w.firstChild.setAttribute('aria-expanded',String(!shut));};}
  const an=$('kitAppNote');if(an&&soloIos()&&!APP.standalone())an.innerHTML='Put Sinus on your Home Screen: it opens full screen and works without internet. It starts empty there, so save a backup here first if you want to bring your progress.'+soloSteps;}
{const _os=openSheet;openSheet=function(){_os.apply(this,arguments);setTimeout(()=>{try{soloSettings();}catch(e){console.error(e);}},0);};}
