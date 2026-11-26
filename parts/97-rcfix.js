/* ================= RELEASE-CHECK FIXES (lane 9, parts/97-rcfix.js, 26/11/2026) ================= */
/* test hook (automation only): evaluate inside the app scope */
try{if(navigator.webdriver)window.SINUS_RC={ev:s=>eval(s)};}catch(e){}

/* ---- 4. key-feature items for combined patterns ----
   A combined pattern (e.g. inferior STEMI + complete heart block) shows every finding of its parts, so a look-for line taken
   from a part, or from a look-alike sharing a part, is TRUE on its ECG and cannot be a distractor; and a random line of its own
   may prove only one part. For each combined pattern: ok = the finding that clinches it (taken from its own look-for list and
   the cited bk notes), no[option] = a finding clearly false on this ECG (attributed to that option for the mix-up map),
   _ = more clearly false findings, add[part] = what it shows beyond that part (false on the part's own ECG, so it is the
   distractor when the part is the ECG on screen). Used by ln_fmtFeature (parts/80-learn-b-quiz.js). */
const RC_KF={
 infchb:{ok:'P waves at a regular rate unrelated to the QRS, with a regular slower escape (AV dissociation)',
   no:{inf:'Every P wave followed by a QRS at a constant PR interval',chb:'Isoelectric ST segments in II, III and aVF',rvmi:'ST elevation in V1'},
   _:['Broad escape QRS over 120 ms (ventricular escape)','PR lengthening before each dropped beat (Wenckebach)','Ventricular rate over 100/min'],
   add:{inf:'P waves at a regular rate unrelated to the QRS, with a regular slower escape (AV dissociation)',chb:'ST elevation in II, III and aVF with reciprocal depression in aVL'}},
 infpost:{ok:'Horizontal ST depression in V1–V3 alongside the inferior ST elevation',
   no:{inf:'Isoelectric ST segments in V1–V3',post:'Isoelectric ST segments in II, III and aVF',rvmi:'ST elevation in V1'},
   _:['ST elevation in V2–V4','Broad QRS over 120 ms','Diffuse concave ST elevation with PR depression'],
   add:{inf:'Horizontal ST depression in V1–V3 with tall R waves',post:'ST elevation in II, III and aVF'}},
 antlat:{ok:'ST elevation in V2–V6 and in I and aVL together',
   no:{ant:'Isoelectric ST segments in I and aVL',lat:'Isoelectric ST segments in V2–V4',ber:'No reciprocal ST depression in any lead'},
   _:['ST elevation in II, III and aVF','Broad QRS over 120 ms','PR depression in most leads'],
   add:{ant:'ST elevation in I and aVL',lat:'ST elevation in V2–V4'}},
 rvmi:{ok:'ST elevation in V1 with inferior ST elevation, III greater than II',
   no:{inf:'Isoelectric ST segment in V1',post:'Horizontal ST depression in V1–V3',peri:'Diffuse ST elevation with PR depression and no reciprocal change'},
   _:['ST elevation in II greater than III','Broad QRS over 120 ms','ST elevation in I and aVL'],
   add:{inf:'ST elevation in V1'}},
 bifasc:{ok:'RBBB with left axis deviation beyond −45°',
   no:{rbbb:'Normal axis (between −30° and +90°)',lad:'QRS under 120 ms',lbbb:'Deep QS in V1 with a broad notched R in V6 and no RSR′',rbbblpfb:'Right axis deviation (rS in I and aVL)',trifasc:'PR over 200 ms'},
   _:['Right axis deviation (rS in I and aVL)','PR over 200 ms','QRS under 120 ms'],
   add:{rbbb:'Left axis deviation beyond −45° (LAFB)',lad:'RBBB: QRS ≥ 120 ms with RSR′ in V1'}},
 rbbblpfb:{ok:'RBBB with right axis deviation (rS in I and aVL, qR in III and aVF)',
   no:{rbbb:'Normal axis (between −30° and +90°)',lpfb:'QRS under 120 ms',bifasc:'Left axis deviation beyond −45°',rvh:'QRS under 120 ms with a tall R in V1 from RV hypertrophy'},
   _:['Left axis deviation beyond −45°','QRS under 120 ms','PR over 200 ms'],
   add:{rbbb:'Right axis deviation (rS in I and aVL)',lpfb:'RBBB: QRS ≥ 120 ms with RSR′ in V1'}},
 trifasc:{ok:'PR over 200 ms on top of RBBB with left axis deviation',
   no:{bifasc:'PR under 200 ms',avb1:'QRS under 120 ms',chb:'P waves unrelated to the QRS (AV dissociation)',mob2:'Non-conducted P waves without PR lengthening'},
   _:['Right axis deviation (rS in I and aVL)','PR under 120 ms','P waves unrelated to the QRS (AV dissociation)'],
   add:{bifasc:'PR over 200 ms',avb1:'RBBB with left axis deviation beyond −45°'}},
 pacedmi:{ok:'Concordant ST elevation ≥ 1 mm in leads where the paced QRS is positive',
   no:{paced:'ST-T discordant to the QRS in every lead',sgarbossa:'No pacing spikes before the QRS',lbbb:'A sinus P wave before every QRS at a constant PR'},
   _:['QRS under 120 ms','ST-T discordant to the QRS in every lead','No pacing spikes before the QRS'],
   add:{paced:'Concordant ST elevation ≥ 1 mm in leads where the QRS is positive',sgarbossa:'A pacing spike before every QRS'}},
 sgarbossa:{ok:'Concordant ST elevation ≥ 1 mm where the QRS is positive (I, aVL, V5–V6)',
   no:{lbbb:'ST-T discordant to the QRS in every lead',lat:'QRS under 120 ms',lvh:'QRS under 120 ms with lateral ST depression (strain)'},
   _:['QRS under 120 ms','RSR′ in V1 (RBBB shape)','ST depression in I and aVL'],
   add:{lbbb:'Concordant ST elevation ≥ 1 mm where the QRS is positive'}},
 lvhstemi:{ok:'ST elevation in V2–V3 that is ≥ about 25% of the preceding S-wave depth',
   no:{lvh:'ST elevation in V2–V3 well under 25% of the preceding S-wave depth',ant:'Normal QRS voltage (no LVH)',hyperacute:'Isoelectric ST segments in V2–V4'},
   _:['Normal QRS voltage (no LVH)','ST elevation in II, III and aVF','Broad QRS over 120 ms with RSR′ in V1'],
   add:{lvh:'ST elevation in V2–V3 ≥ about 25% of the preceding S-wave depth',ant:'High voltage: deep S in V1–V2, tall R in V5–V6 (LVH)'}},
 afslow:{ok:'Irregularly irregular ventricular rate under 60/min, with no P waves',
   no:{af:'Ventricular rate over 100/min',chb:'Regular escape rhythm with P waves marching through',sbrady:'A normal P wave before every QRS'},
   _:['Regular RR intervals','A normal P wave before every QRS','Ventricular rate over 100/min'],
   add:{af:'Ventricular rate under 60/min with long pauses'}},
 afbbb:{ok:'Irregularly irregular broad-complex rhythm with a constant LBBB-shaped QRS',
   no:{af:'Narrow QRS under 120 ms',lbbb:'Regular rhythm with a P wave before every QRS',preaf:'QRS width and shape vary from beat to beat',vt:'Regular broad-complex rhythm',pvt:'QRS axis twisting around the baseline'},
   _:['Narrow QRS under 120 ms','Regular RR intervals','A P wave before every QRS'],
   add:{af:'A constant broad LBBB-shaped QRS',lbbb:'Irregularly irregular rhythm with no P waves'}},
 svtab:{ok:'Regular broad-complex tachycardia with a typical RBBB shape (rsR′ in V1)',
   no:{svt:'Narrow QRS under 120 ms',vt:'AV dissociation with capture or fusion beats',rbbb:'Rate under 100/min',preaf:'Irregularly irregular, QRS width varying beat to beat'},
   _:['Narrow QRS under 120 ms','Irregularly irregular rhythm','AV dissociation with capture or fusion beats'],
   add:{svt:'Broad QRS with a typical RBBB shape',rbbb:'Regular tachycardia over 150/min'}},
 vtcf:{ok:'An early narrow beat (capture) and a hybrid beat (fusion) amid the broad tachycardia',
   no:{vt:'Every beat identical, with no narrow or hybrid beats',svtab:'A typical RBBB shape with no AV dissociation',aivr:'Ventricular rate under 120/min'},
   _:['Narrow QRS in every beat','Irregularly irregular rhythm','Ventricular rate under 120/min'],
   add:{vt:'An early narrow capture beat and a hybrid fusion beat'}}};
/* rows for a key-feature item, or null to use the plain look-for logic. ids = the options; right = chosen own line */
function rc_kfRows(p,ids){const K=RC_KF[p.id];if(!K)return null;const used=new Set([K.ok.toLowerCase()]);const pool=K._.slice();const rows=[];
  ids.forEach(x=>{if(x===p.id){rows.push([x,K.ok]);return;}let s=K.no[x];if(s&&used.has(s.toLowerCase()))s=null;
    while(!s&&pool.length){const c=pool.shift();if(!used.has(c.toLowerCase()))s=c;}
    if(s){used.add(s.toLowerCase());rows.push([x,s]);}});
  return rows;}
/* the distractor for option x when the ECG on screen is p: a combined option that contains p shows what it adds beyond p */
function rc_kfAdd(x,p){const K=RC_KF[x];return K&&K.add&&K.add[p]||null;}
/* parts of a combined pattern: their own findings are present on its ECG */
function rc_kfParts(id){const K=RC_KF[id];return K&&K.add?Object.keys(K.add):[];}

/* ---- 7. a name set in the tour (or Settings) shows on Home at once: redraw Home when the name changes ---- */
{const _ps=profSetName;profSetName=function(){const before=profName();const r=_ps.apply(this,arguments);
  try{if(profName()!==before&&$('v-learn')&&!$('v-learn').hidden)renderLearn();}catch(e){}return r;};}

/* ---- 8. a reload in the middle of the quiz keeps the case counter (and the scope): sessionStorage, this tab only.
   The case itself is a fresh one (generated ECGs are not stored); an unanswered case keeps its number. ---- */
const RC_QK='sinus-qnum:'+KEY;
function rc_qSave(){try{if(Q.exam)return;sessionStorage.setItem(RC_QK,JSON.stringify({num:Q.num,ans:!!Q.answered,scope:Q.scope}));}catch(e){}}
try{const j=JSON.parse(sessionStorage.getItem(RC_QK)||'null');if(j&&j.num>0){Q.num=Math.max(0,(+j.num||0)-(j.ans?0:1));
  if(typeof j.scope==='string'&&(j.scope==='all'||j.scope==='real'||j.scope==='due'||j.scope==='danger'||MODS.some(m=>m.id===j.scope)))Q.scope=j.scope;}}catch(e){}
{const _nq=nextQ;nextQ=function(){const r=_nq.apply(this,arguments);rc_qSave();return r;};}
{const _an=answer;answer=function(){const r=_an.apply(this,arguments);rc_qSave();return r;};}
addEventListener('pagehide',rc_qSave);
