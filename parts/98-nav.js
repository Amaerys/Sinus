/* ================= NAV 15/12 (owner's interview, 15/12/2026): Today · Learn · Real ECGs · Practise · Me =================
   Home and navigation are built around what he uses most: lessons and the Round, reading real ECGs, quiz and cases.
   - Home is called Today (its id stays 'home', so old links and tests keep working).
   - A new Real ECGs tab ('real') holds the reading room, the library, the casebook, serial ECGs and his own ECG photos.
   - Practise keeps the quiz, ER cases, the mock exam, drills and games; its "Read" set is renamed "Quiz & cases".
   - Tools are rarely used, so the Tools tab goes: its pages live in Me, after the progress pages and before Settings.
   Runs before BOOT, so shellInit builds the new bars. Changes only the N2_* tables and wraps n2_pageOf / n2_root. */
(function(){
  const T=N2_TABS;T.length=0;[['home','Today'],['learn','Learn'],['real','Real ECGs'],['practise','Practise'],['me','Me']].forEach(x=>T.push(x));
  Object.keys(N2_TABL).forEach(k=>delete N2_TABL[k]);T.forEach(([k,v])=>N2_TABL[k]=v);
  const rs=N2_SETS.find(s=>s[0]==='read');if(rs)rs[1]='Quiz & cases';
  const REAL=['room','resources','casebook','concept-serial','concept-photos'];
  const pr=N2_PILLS.practise;
  N2_PILLS.real=REAL.map(t=>{const p=pr.find(x=>x[0]===t);return p?[p[0],t==='resources'?'Library':t==='room'?'Reading room':p[1]]:null;}).filter(Boolean);
  N2_PILLS.practise=pr.filter(p=>!REAL.includes(p[0]));
  const tools=(N2_PILLS.tools||[]);const me=N2_PILLS.me;const k=me.findIndex(p=>p[0]==='@settings');
  me.splice(k<0?me.length:k,0,...tools);delete N2_PILLS.tools;
  /* special topics the owner asked for (paediatric, devices, tox and drugs, athletes and OH screening) live in Learn */
  const TOPICS=['peds','devices','tox','toxplus','toolscreen','ohscreen','ers'];
  N2_PILLS.me=N2_PILLS.me.filter(p=>!['concept-toolscreen','concept-devices'].includes(p[0]));
  N2_PILLS.learn.splice(2,0,['concept-topics','Special topics']);
  /* views and pages */
  Object.assign(N2_VIEWS,{room:['real','room'],resources:['real','resources'],casebook:['real','casebook'],tools:['me','tools'],lab:['me','lab']});
  ['serial','photos'].forEach(id=>{N2_PMAP[id]=['real'];});
  Object.keys(N2_PMAP).forEach(id=>{const v=N2_PMAP[id];if(v[0]==='tools')N2_PMAP[id]=['me',v[1]];});
  TOPICS.forEach(id=>{N2_PMAP[id]=['learn','concept-topics'];});N2_PMAP.topics=['learn','concept-topics'];
  const _po=n2_pageOf;n2_pageOf=function(id){const r=_po.apply(this,arguments);return r&&r[0]==='tools'?['me',r[1]]:r;};
  const _rt=n2_root;n2_root=function(tab){if(tab==='real')return 'room';if(tab==='tools')return 'tools';return _rt.apply(this,arguments);};
  /* pills in Me that point at a tools page should light up when that page is open */
  const _pl=n2_place;n2_place=function(v,arg){const r=_pl.apply(this,arguments);
    if(r&&r.tab==='me'&&v==='concept'&&!r.pill){const pl=n2_pageOf(arg||curConcept);if(pl[1])r.pill=pl[1];}
    if(r&&r.tab==='real'&&!r.pill&&v==='concept')r.pill=r.self;return r;};
  /* the bars */
  try{GROUPS.length=0;T.forEach(([id,label])=>GROUPS.push({id,label,views:Object.keys(N2_VIEWS).filter(v=>N2_VIEWS[v][0]===id),sub:[]}));
    Object.assign(GICON,{home:'<path d="M3 13h4l2 3 3-10 3 12 2-5h4"/>',real:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M5 14h4l1-3 2 5 1-2h6"/>',
      practise:'<path d="M9 4h6v4H9zM6 6H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1h-1M8 13h8M8 17h5"/>'});}catch(e){}
  try{Object.assign(NAVH,{home:['Today','What is next, today’s rings and what needs you.'],
    real:['Real ECGs','The reading room, the library of real recordings, your casebook, serial ECGs and your own ECG photos.'],
    practise:['Practise','Quiz and ER cases, the mock exam, drills and games.'],
    me:['Me','Readiness, your competency map, weekly review, portfolio, the tools and settings.']});delete NAVH.tools;}catch(e){}
  try{if(lastInGroup)Object.keys(lastInGroup).forEach(k=>{if(!N2_TABL[k])delete lastInGroup[k];});}catch(e){}
  /* Special topics: one page that opens each topic */
  try{if(!CON.topics){const t={id:'topics',name:'Special topics',intro:'Children, pacemakers and devices, drugs and poisons, athletes and occupational screening: the ECGs that follow different rules.',eyebrow:'Learn',mode:true,sec:'learn',
    build(host){const L=TOPICS.filter(id=>CON[id]).map(id=>'<button class="card tcard" data-go="concept-'+id+'"><b>'+esc(CON[id].name)+'</b><span>'+esc(CON[id].intro||'')+'</span></button>').join('');
      host.innerHTML='<div class="tgrid2">'+L+'</div>';host.onclick=e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go);};}};MODES.push(t);CON[t.id]=t;}}catch(e){}
})();
