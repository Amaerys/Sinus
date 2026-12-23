/* ================= OFFLINE LIBRARY (15/12/2026): the whole real-ECG library on every device =================
   The owner wants every real ECG offline on his phone, tablet and Steam Deck. LIBDL downloads the chunk files through the
   service worker (which keeps them in the 'sinus-real-v1' cache), two at a time, without parsing them, so memory stays low.
   - It starts only from a tap (Real ECGs card, Today's "needs you", or Settings), then carries on by itself on later
     launches until everything is saved; Pause stops it, Resume goes on from where it stopped.
   - Before starting it asks the browser to keep the data (navigator.storage.persist) and checks there is room.
   - index.json lists each chunk's size (chunks: {name: bytes}), so the card can say how much is left in MB.
   State: localStorage 'sinus_libdl' = {on:bool, done:bool}. Public: window.SINUS_LIBDL {status(), start(), pause()}. */
const LIBDL=(function(){
  const KEY='sinus_libdl',CN='sinus-real-v1';
  const st=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){return {};}};
  const put=o=>{try{localStorage.setItem(KEY,JSON.stringify(Object.assign(st(),o)));}catch(e){}};
  const L={run:false,have:null,total:0,bytes:0,left:0,leftB:0,err:'',chs:[],sizes:{}};
  const can=()=>'serviceWorker' in navigator&&!!navigator.serviceWorker.controller&&typeof caches!=='undefined';
  async function scan(){if(!can())return null;
    if(!REAL){try{await loadReal();}catch(e){return null;}}
    L.sizes=(REAL&&REAL.chunks)||{};L.chs=[...new Set(REAL.recs.map(o=>o.ch).filter(Boolean))];L.total=L.chs.length;
    let keys=[];try{keys=(await (await caches.open(CN)).keys()).map(r=>{const m=r.url.match(/real\/(c\d+-[0-9a-f]+)\.json/);return m&&m[1];}).filter(Boolean);}catch(e){}
    const got=new Set(keys);L.have=L.chs.filter(c=>got.has(c)).length;
    const miss=L.chs.filter(c=>!got.has(c));L.left=miss.length;L.leftB=miss.reduce((a,c)=>a+(L.sizes[c]||1.1e6),0);
    L.bytes=L.chs.reduce((a,c)=>a+(L.sizes[c]||1.1e6),0);if(!miss.length)put({done:true});return miss;}
  const mb=b=>b<1e6?'under 1 MB':Math.round(b/1e6)+' MB';
  function paint(){document.querySelectorAll('[data-libdl]').forEach(card);try{DATACARD.refresh();}catch(e){}}
  function status(){const s=st();if(L.have==null)return {state:'unknown'};
    if(!L.left)return {state:'done',text:'All '+L.total+' parts of the real-ECG library ('+(REAL?REAL.recs.length.toLocaleString('en-GB'):'')+' recordings, '+mb(L.bytes)+') are on this device.'};
    if(L.run)return {state:'running',text:'Saving the real-ECG library: '+L.have+' of '+L.total+' parts, '+mb(L.leftB)+' to go.'};
    if(L.err)return {state:'error',text:'Stopped: '+L.err+'. Sinus tries again next time it opens, or tap Resume.'};
    return {state:s.on?'paused':'idle',text:(L.have?L.have+' of '+L.total+' parts saved; ':'')+mb(L.leftB)+' of real ECGs still to download for offline use.'};}
  async function run(){if(L.run)return;const miss=await scan();if(!miss||!miss.length){paint();return;}
    L.run=true;L.err='';put({on:true});paint();
    try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist();}catch(e){}
    try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();if(e.quota&&e.quota-e.usage<L.leftB*1.1){L.err='this device is short of space ('+mb(e.quota-e.usage)+' free, '+mb(L.leftB)+' needed)';L.run=false;paint();return;}}}catch(e){}
    const q=miss.slice();
    const one=async()=>{while(L.run&&q.length){const c=q.shift();
      try{const r=await fetch('real/'+c+'.json');if(!r.ok)throw new Error('HTTP '+r.status);await r.arrayBuffer();L.have++;L.left--;L.leftB-=L.sizes[c]||1.1e6;}
      catch(e){L.err=navigator.onLine===false?'you are offline':(e.message||'a download failed');L.run=false;}
      paint();}};
    await Promise.all([one(),one()]);
    if(L.run){L.run=false;await scan();}paint();}
  function pause(){L.run=false;put({on:false});paint();}
  function start(){put({on:true});run();}
  function card(host){const s=status();if(s.state==='unknown'){host.hidden=true;return;}host.hidden=false;
    const pct=L.total?Math.round(100*L.have/L.total):0;
    host.innerHTML='<div class="eyebrow">Offline library</div><p style="margin:4px 0 8px">'+esc(s.text)+'</p>'+
      (s.state==='done'?'':'<div class="bar" style="height:6px;margin-bottom:10px" aria-hidden="true"><i style="width:'+pct+'%"></i></div><div class="btnrow">'+
        (s.state==='running'?'<button class="btn ghost" data-libdl-pause>Pause</button>':'<button class="btn" data-libdl-go>'+(L.have?'Resume':'Download the library')+'</button>')+'</div>')+
      '<p class="note" style="margin:8px 0 0">Best on Wi-Fi. It keeps going in the background while Sinus is open, and carries on next time.</p>';}
  document.addEventListener('click',e=>{if(e.target.closest('[data-libdl-go]'))start();else if(e.target.closest('[data-libdl-pause]'))pause();});
  /* the Real ECGs tab shows the card above the reading room and the library */
  function mountCard(){['v-room','v-resources'].forEach(id=>{const v=$(id);if(!v||v.querySelector('[data-libdl]'))return;
    const c=document.createElement('div');c.className='card';c.dataset.libdl='1';c.hidden=true;const h=v.querySelector('h1,.qtop');(h&&h.parentNode===v?h:v.firstChild)?v.insertBefore(c,(h&&h.parentNode===v?h.nextSibling:v.firstChild)):v.appendChild(c);});}
  try{HOME2.addNeed(()=>{const s=status();if(s.state==='done'||s.state==='unknown'||s.state==='running')return null;
    return {score:1,title:'Save the real-ECG library for offline',sub:mb(L.leftB)+' to download, best on Wi-Fi.',action:{label:s.state==='paused'||L.have?'Resume':'Download',run:start}};});}catch(e){}
  try{DATACARD.addRow(()=>{const s=status();if(s.state==='unknown')return null;return {k:'Real-ECG library',v:s.state==='done'?'all on this device ('+mb(L.bytes)+')':L.have+' of '+L.total+' parts on this device, '+mb(L.leftB)+' to go',s:s.state==='done'?'ok':'warn'};});}catch(e){}
  /* boot: count what is saved; carry on by itself if he started it earlier */
  const boot=async()=>{mountCard();await scan();paint();if(st().on&&!st().done&&navigator.onLine!==false)run();};
  if(navigator.serviceWorker)navigator.serviceWorker.ready.then(()=>setTimeout(boot,navigator.webdriver?300:4000)).catch(()=>{});
  addEventListener('online',()=>{if(st().on&&!L.run)run();});
  {const _g=go;go=function(){const r=_g.apply(this,arguments);setTimeout(()=>{try{mountCard();paint();}catch(e){}},30);return r;};}
  /* Settings → App: the old "Save all real ECGs for offline" button now starts this manager (no parsing, resumable) */
  try{APP.saveOffline=function(msg){start();if(msg)msg.textContent='Downloading the library: progress shows in Real ECGs and in Your data.';};}catch(e){}
  return {status,start,pause,scan,_L:L};
})();
window.SINUS_LIBDL={status:()=>LIBDL.status(),start:()=>LIBDL.start(),pause:()=>LIBDL.pause(),scan:()=>LIBDL.scan(),L:LIBDL._L};
