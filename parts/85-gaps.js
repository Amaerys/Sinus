/* ================= ER GAPS (23/12/2026): occlusion MI, metabolic traps, fast-rhythm doses =================
   Three pages in Special topics: 'omi', 'traps', 'fastrx', plus one added line in some lessons and a link from the
   lessons to the page that belongs to them. Every number was opened at its source on 23/12/2026; the list, with links
   and what was left out, is gaps-sources.md. Where AHA and the European guidelines differ, AHA stands first and the
   safer default is marked. Loads before 98-nav.js, which creates the Special topics page: the setter below adds these
   pages to it. No stored state. Prefix gx_. */
const GX_CHECK='Check your hospital protocol; written 23/12/2026.';
const gx_s=t=>'<small class="gx-s">'+t+'</small>';
const gx_li=a=>'<ul class="bul">'+a.map(x=>'<li>'+x[0]+(x[1]?gx_s(x[1]):'')+'</li>').join('')+'</ul>';
const gx_sec=(title,html,id)=>'<details class="gx-dt"'+(id?' id="'+id+'"':'')+'><summary>'+title+'</summary><div class="gx-in">'+html+'</div></details>';
const gx_links=a=>'<div class="btnrow">'+a.map(x=>d16lx(x[0],x[1])).join('')+'</div>';
const gx_pats=a=>'<div class="gx-pats">'+a.filter(x=>PAT[x[0]]).map(x=>'<button type="button" class="gx-pat" data-lesson-x="'+x[0]+'"><b>'+esc(x[1]||PAT[x[0]].name)+'</b><span><b>See:</b> '+x[2]+'</span><span><b>Do:</b> '+x[3]+'</span></button>').join('')+'</div>';
const gx_tbl=(h,r)=>'<div class="gx-tw"><table><thead><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+r.map(c=>'<tr>'+c.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function gx_page(host,lead,secs){const c=card(host,'<p class="note gx-top"><b>'+GX_CHECK+'</b></p><p>'+lead+'</p>');c.insertAdjacentHTML('afterend',secs.join(''));}

/* ---------------- 4-variable formula (Driver 2017): subtle LAD occlusion or normal-variant ST elevation ----------------
   0.052 x QTc(Bazett, ms) - 0.151 x QRS V2 (mm) - 0.268 x R V4 (mm) + 1.062 x ST elevation 60 ms after J in V3 (mm).
   v: {qtc,qrsv2,rv4,ste}, ex: number of exclusions ticked. Returns {state,score}. No score is given when one is ticked. */
function gx_lad4(v,ex){
  if(ex)return {state:'excluded'};
  const L={qtc:[300,700],qrsv2:[0.5,80],rv4:[0,60],ste:[0,20]};
  for(const k in L){const x=v[k];if(x==null||x===''||!isFinite(+x))return {state:'missing'};}
  for(const k in L){const x=+v[k];if(x<L[k][0]||x>L[k][1])return {state:'range',key:k};}
  if(+v.ste>5)return {state:'excluded'};
  if(+v.ste<1)return {state:'low'};
  const score=0.052*v.qtc-0.151*v.qrsv2-0.268*v.rv4+1.062*v.ste;
  const r=Math.round(score*100)/100;
  return {state:r>=18.2?'omi':r>=17.75?'near':'ber',score:r};}
const GX_EX=['Any convex or straight ST segment in V2 to V6','ST depression of 1 mm or more in total in II, III and aVF','Any anterior ST depression','Pathological Q waves','Terminal QRS distortion: no S wave and no J wave in V2, or in V3','Any ST elevation over 5 mm','Any T wave inversion in V2 to V6'];
const GX_F=[['qtc','QTc, Bazett, from the machine (ms)','e.g. 410'],['qrsv2','Whole QRS in V2, R plus S (mm)','e.g. 15'],['rv4','R wave in V4 (mm)','e.g. 12'],['ste','ST elevation in V3, 60 ms after the J point (mm)','e.g. 2']];
const gx_calcHtml=()=>'<div class="gx-calc"><p><b>1. Tick anything that is present.</b> One tick means: no formula, treat as an occlusion.</p><div class="sg">'+GX_EX.map((t,i)=>'<label><input type="checkbox" data-gx-ex="'+i+'"> '+t+'</label>').join('')+'</div><p style="margin-top:12px"><b>Do not use it with LVH, bundle branch block or pacing:</b> LVH makes the score falsely low.</p><p style="margin-top:12px"><b>2. Measure</b> (1 small square = 1 mm). Heart rate under 60: enter the plain QT, not the corrected QTc.</p><div class="qform">'+GX_F.map(f=>'<div class="ctrl"><label for="gx_'+f[0]+'">'+f[1]+'</label><input id="gx_'+f[0]+'" data-gx-f="'+f[0]+'" type="number" step="any" min="0" inputmode="decimal" placeholder="'+f[2]+'"></div>').join('')+'</div><div class="gx-out" role="status" style="margin-top:12px"></div></div>';
function gx_calcWire(root){const w=root.querySelector('.gx-calc');if(!w)return;const out=w.querySelector('.gx-out');
  const calc=()=>{const v={};w.querySelectorAll('[data-gx-f]').forEach(i=>{v[i.dataset.gxF]=i.value;});const r=gx_lad4(v,w.querySelectorAll('[data-gx-ex]:checked').length);
    const ro=(cls,b)=>'<div class="readout"><div class="ro'+cls+'"><small>4-variable score</small><b>'+b+'</b></div></div>';
    out.innerHTML=r.state==='excluded'?ro(' bad','Not used')+'<p class="note"><b class="flag-hi">Do not calculate: treat as LAD occlusion and call the cath lab now.</b> ECGs with these signs were left out of the formula as already obvious. Only old Q waves with no new change on an old ECG? Think of an LV aneurysm.</p>':
      r.state==='missing'?'<p class="note">Fill in all four numbers.</p>':
      r.state==='range'?'<p class="note"><b class="flag-hi">Check this number: '+esc(GX_F.find(f=>f[0]===r.key)[1])+'.</b> It is outside the range a real ECG gives.</p>':
      r.state==='low'?'<p class="note"><b class="flag-hi">Needs at least 1 mm of ST elevation in V2, V3 or V4.</b> This calculator is not used when V3 is under 1 mm. Repeat the ECG and judge the T waves.</p>':
      r.state==='omi'?ro(' bad',r.score.toFixed(2))+'<p class="note"><b class="flag-hi">18.2 or more: favours LAD occlusion.</b> Treat as an occlusion and call the cath lab.</p>':
      r.state==='near'?ro(' warn',r.score.toFixed(2))+'<p class="note"><b class="flag-hi">17.75 to 18.19: borderline.</b> Do not call this benign. Repeat the ECG in 5 to 10 minutes and speak to cardiology now.</p>':
      ro('',r.score.toFixed(2))+'<p class="note"><b>Under 18.2: leans towards early repolarisation. It does not rule out occlusion</b> (16 of 143 occlusions scored below 18.2). Ongoing pain: repeat ECGs, old ECG, echo, troponin, cardiology.</p>';};
  w.addEventListener('input',calc);w.addEventListener('change',calc);calc();}

/* ---------------- page 1: occlusion MI ---------------- */
function gx_omiBuild(host){
  const UD='Fifth Universal Definition of MI 2026',E='ESC ACS 2023',A='ACC/AHA ACS 2025';
  gx_page(host,'An artery can be shut with no classic ST elevation: up to 1 in 4 patients managed as NSTEMI have an occluded artery. Pain plus one of these patterns means call now, not after the troponin.'+gx_s(UD),[
  gx_sec('Patterns to call as an occlusion (tap one for its lesson)',gx_pats([
    ['hyperacute','','broad, bulky, symmetrical T waves, too big for their QRS, in one territory.','call now; repeat the ECG every 5 to 10 minutes while you wait.'],
    ['dewinter','','upsloping ST depression running into tall symmetrical T waves in the chest leads.','call as an LAD occlusion. It may never turn into ST elevation.'],
    ['post','','ST depression greatest in V1 to V4, often with upright T waves.','call as a posterior occlusion; record V7 to V9 without waiting for them.'],
    ['subtleinf','','a little ST elevation in III and aVF with any ST depression or new T inversion in aVL.','call; add V4R and V7 to V9; repeat in 5 to 10 minutes.'],
    ['aslanger','','ST elevation in III alone among II, III and aVF, with ST depression in V4 to V6 and an upright T there.','call: inferior occlusion with disease elsewhere.'],
    ['saflag','','ST elevation in I, aVL and V2 with ST depression in III.','call: high lateral occlusion.'],
    ['rbbb','New RBBB, LBBB or RBBB + LAFB with ischaemic signs','a new or presumed new block with ischaemic pain and other signs of ischaemia.','call; look for ST elevation in V1 to V3, where plain RBBB gives ST depression.'],
    ['sgarbossa','LBBB with positive Sgarbossa or Smith criteria','ST elevation of 1 mm or more going the same way as the QRS, ST depression of 1 mm or more in V1, V2 or V3, or ST elevation of at least 1 mm that is also a quarter or more of the S wave.','call.'],
    ['pacedmi','Paced rhythm with the same criteria','the same signs in a paced QRS.','call.'],
    ['ant','LAD occlusion that is still small','small ST elevation with fat T waves and short R waves in V2 to V4.','use the next section; if in doubt, call.'],
    ['wellens','Wellens: the artery has just reopened','biphasic or deep T inversion in V2 and V3, now pain-free.','admit, monitor, early angiography, no stress test. Pain returns: repeat the ECG at once and call as an occlusion, even if the T waves now look normal.']])+
    gx_li([['Prior bypass, a stent or an old block makes the ST segment harder to read. Compare old ECGs and call on the symptoms.'],
      ['<b>LBBB with ischaemic pain but negative criteria.</b> ACC/AHA: a new LBBB is not a STEMI equivalent without symptoms, and not proof of infarction by itself: judge the patient. ESC: strong suspicion of ongoing ischaemia is managed like ST elevation, whatever the age of the block. <b>Safer default: ongoing typical pain or instability goes to immediate angiography.</b>',A+'; '+E],
      ['The BARCELONA rule in LBBB: ST deviation of 1 mm or more with the QRS in any lead, or against it in a lead whose biggest QRS wave is 6 mm or less (Sn 93 to 95%, Sp 89 to 94%). Those figures are from its own authors. In 623 ED patients it was only Sn 53%, Sp 82%, no better than the Smith criteria (Sn 60%, Sp 86%). <b>A negative rule never rules out occlusion.</b>','Di Marco 2020; Lindow 2024']])+
    gx_s('Patterns: '+UD+'. Aslanger, de Winter, Wellens and South African flag are all named there.')),
  gx_sec('LAD occlusion or early repolarisation? Signs and calculator','<p>Only for one question: normal-variant ST elevation in V2 to V4, or a small LAD occlusion.</p>'+gx_calcHtml()+
    gx_li([['Formula: 0.052 × QTc − 0.151 × QRS in V2 − 0.268 × R in V4 + 1.062 × ST elevation in V3. At 18.2 or more: Sn 88.8%, Sp 94.7%, in the 314 ECGs it was built from; Sn 83.3%, Sp 87.7% when tested in other patients.','Driver 2017; Bozbeyoglu 2018'],
      ['<b>Terminal QRS distortion:</b> no S wave and no J wave in V2, or in V3. Seen in 0 of 171 early repolarisation ECGs. With chest pain, call it.','Lee 2016'],
      ['A low score never sends a patient in pain home.','Driver 2017: 16 of 143 occlusions missed']])+gx_links([['ber'],['hyperacute'],['ant'],['lvaneurysm']])),
  gx_sec('New RBBB with or without left anterior fascicular block, and total left main occlusion',gx_li([
      ['<b>New RBBB or RBBB + LAFB with ischaemic pain:</b> think proximal LAD or left main. Pads on, call the cath lab. Shock is common.',UD+'; Liu 2022'],
      ['<b>Total left main occlusion</b> most often looks like a big anterior and high lateral infarct in shock: ST elevation in I, aVL and V2 to V5, often none in V1, ST depression inferiorly.','Liu 2022; Zhou 2023'],
      ['ST elevation in both aVR and aVL: 96% specific for total left main occlusion, but only 27% sensitive. RBBB + LAFB was seen in 17% of total left main occlusions and in none of 89 subtotal ones.','Liu 2022, 552 patients'],
      ['In 116 total left main occlusions, 47% died in hospital. STEMI + LAFB + RBBB was 95% specific for death, 26% sensitive.','Liu 2025']])+gx_links([['rbbb'],['bifasc'],['ant'],['antlat']])),
  gx_sec('ST depression everywhere with ST elevation in aVR: urgent, but not a STEMI by itself',gx_li([
      ['Suggests severe disease in several arteries or the left main, or a heart short of oxygen for another reason. Look first for bleeding, sepsis, a fast rhythm and dissection.',E+'; '+UD],
      ['In 99 such patients only 10% of those sent to angiography had an acute occlusion, none in the left main or LAD, yet 31% died in hospital.','Harhash 2019'],
      ['<b>Do:</b> call cardiology now and treat the cause. Pain or instability that goes on needs immediate angiography.',E]])+gx_links([['subendo']])),
  gx_sec('Posterior leads are flat: does that cancel the call? No',gx_li([
      ['In suspected ACS, ischaemic ST depression that is greatest in V1 to V4 was 97% specific for occlusion.','Meyers 2021, 808 patients'],
      ['Positive V7 to V9 (0.5 mm or more; 1 mm in men under 40) support the call. Flat ones do not cancel it: little evidence shows that they separate posterior occlusion from subendocardial ischaemia.','Fourth Universal Definition 2018 (thresholds); Meyers 2021'],
      ['Under 1 mm of depression: look for a second clue, such as a bulky inferior or lateral T wave or slight ST elevation. Every posterior occlusion under 1 mm in that study had one.','Meyers 2021'],
      ['ACC/AHA: record V7 to V9 when you suspect a circumflex occlusion.',A]])+gx_links([['post'],['infpost']])),
  gx_sec('T inversion in aVL',gx_li([
      ['Common: found in 14% of ECGs in one series, so alone it can mean nothing.','Farhan, cited in Hassen 2015'],
      ['It can also be the first reciprocal sign of an inferior occlusion, or the only sign of a mid-LAD lesion.','Hassen 2015'],
      ['<b>Do:</b> if it is new, or comes with pain and bulky T waves in II, III and aVF, repeat the ECG in 5 to 10 minutes and compare old ECGs. 75% of 191 doctors shown one did not notice it.','Hassen 2015']])+gx_links([['subtleinf'],['inf']])),
  gx_sec('ECG after return of circulation',gx_li([
      ['<b>Wait at least 8 minutes, or repeat it.</b> False STEMI: 18.5% if recorded within 7 minutes, 7.2% at 8 to 33 minutes, 5.8% later.','Baldi 2021, 370 patients'],
      ['An early STEMI pattern: tell the cath lab, and repeat the ECG after 8 minutes. If it stays: angiography within 120 minutes of the diagnosis.','Baldi 2021; RCUK 2025'],
      ['Stable, no ST elevation: immediate angiography is not needed.',A]])),
  gx_sec('After thrombolysis: did it work?',gx_li([
      ['Repeat the 12-lead <b>60 to 90 minutes</b> after the drug. Measure the lead that was worst.','Australian ACS guideline 2025'],
      ['<b>Failed:</b> ST elevation has fallen by 50% or less, or pain goes on, or the patient is unstable. Transfer at once for rescue PCI. Do not repeat thrombolysis if transfer is possible: it did no better than no reperfusion. Only if timely transfer is impossible, the Australian guideline allows an extra half dose, with caution and cardiology advice.','Australian ACS guideline 2025; REACT 2005'],
      ['Rescue PCI: 84.6% free of death, reinfarction, stroke or severe heart failure at 6 months, against 68.7% with repeat thrombolysis.','REACT 2005, 427 patients'],
      ['<b>Worked:</b> still transfer. Angiography 2 to 24 hours after successful thrombolysis.',E],
      ['Transfer early, before you know: in a hospital without PCI, move as soon as the drug is in.','Australian ACS guideline 2025: early transfer pathways']])+gx_links([['aivr','AIVR: often reperfusion'],['wellens']])),
  gx_sec('RV infarct in shock: how much fluid?',gx_li([
      ['Give fluid only if the neck veins are not high and the lungs are clear: <b>250 ml of 0.9% saline IV</b>, then reassess.','Naegele 2022'],
      ['<b>Stop</b> if the pressure does not rise. With a central line, stop if CVP goes over 12 mmHg with no gain in pressure. More fluid stretches the RV and lowers output.','Naegele 2022'],
      ['Next: noradrenaline, aiming for a mean pressure of about 65 mmHg. Still poorly perfused: add dobutamine.','Naegele 2022'],
      ['<b>No nitrates</b> in suspected RV infarction, with systolic pressure under 90 mmHg or more than 30 mmHg below usual, or within 24 hours of sildenafil or vardenafil, or 48 hours of tadalafil. One 2023 meta-analysis found no clear harm, at very low certainty: the guidelines stand, and avoiding them is the safer default.',A+'; Wilkinson-Stokes 2023']])+gx_links([['rvmi'],['infchb']]))]);
  gx_calcWire(host);}

/* ---------------- page 2: metabolic and drug traps ---------------- */
function gx_trapsBuild(host){
  const U='UKKA 2026',P='AHA poisoning update 2023',Q='Quebec poison centre 2026';
  gx_page(host,'Slow, wide or shocked, and it does not fit: get a blood-gas potassium and glucose now, and ask what tablets they take. Adult doses.',[
  gx_sec('High potassium: who arrests, and doses',gx_li([
      ['<b>Rate under 50, junctional rhythm or a wide QRS: give calcium now, before the lab result.</b> Relative risk of an event within 6 hours: 12, 7.5 and 4.7. Peaked T waves did not predict one (0.8).','Durfey 2017, 188 patients with K⁺ 6.5 mmol/l or more'],
      ['<b>1. Calcium IV</b> if the ECG has changed: 10% calcium gluconate <b>30 ml over 10 minutes</b>, or 10% calcium chloride <b>10 ml over 5 minutes</b> (large vein or central line). Both hold 6.8 mmol. Repeat the ECG; give another dose after 5 minutes if the changes are still there.',U+'; RCUK 2025'],
      ['<b>2. Insulin IV:</b> 10 units of soluble insulin with 25 g of glucose.',U],
      ['<b>3. Salbutamol nebulised:</b> 10 to 20 mg, added to insulin, never alone. Ischaemic heart disease: 10 mg. Avoid in a fast arrhythmia (NHS protocols).',U],
      ['<b>4. Glucose afterwards.</b> If it was under 7 mmol/l before treatment, run 10% glucose at 50 ml/h for 5 hours. Check glucose at 0, 30, 60, 90, 120, 180, 240, 300 and 360 minutes.',U],
      ['<b>5. Repeat potassium</b> at 1, 2, 4, 6 and 24 hours. Get it out: treat the kidneys, binder, dialysis.',U],
      ['<b>In cardiac arrest.</b> AHA: benefit of calcium, bicarbonate and insulin is not established (2b); no inhaled salbutamol. RCUK and UKKA: 10% calcium chloride 10 ml IV, plus 50 mmol of sodium bicarbonate, plus insulin with glucose. <b>Default: give calcium; keep CPR going; flush between calcium and bicarbonate.</b>','AHA 2025; RCUK 2025; '+U]])+gx_links([['hyperk'],['sinewave'],['hyperkstemi']])),
  gx_sec('BRASH: slow, shocked, and the potassium is only a little high',gx_li([
      ['<b>B</b>radycardia, <b>R</b>enal failure, <b>A</b>V-node blocker, <b>S</b>hock, <b>H</b>yperkalaemia, each making the next worse. Often an older patient on a normal dose of a beta-blocker, diltiazem or verapamil who got dehydrated or septic.','Maruyama 2026'],
      ['<b>ECG:</b> junctional rhythm (37%), complete block (17%), profound sinus bradycardia, sinus arrest or slow AF. Peaked T waves and a wide QRS may be missing.','Maruyama 2026, published cases'],
      ['<b>Do, all together:</b> calcium IV as above; insulin with glucose; fluid if dry; stop the drug; treat the trigger.','Shah 2022; Maruyama 2026'],
      ['Still slow or shocked: <b>adrenaline infusion 2 to 10 micrograms/min IV</b>. It also moves potassium into cells. Not if digoxin is the drug: see the digoxin section.','Dose: AHA 2025, RCUK 2025; use in BRASH: Maruyama 2026; digoxin: Andrews 2023'],
      ['Atropine mostly fails. Pacing was needed in 24% and urgent dialysis in 11%, so call both teams early.','Maruyama 2026']])+gx_links([['sbrady'],['junc'],['afslow'],['chb'],['hyperk']])),
  gx_sec('Beta-blocker or calcium-channel blocker shock: numbers',gx_li([
      ['<b>Call the poisons centre and ICU at the start.</b>'],
      ['<b>Calcium IV</b> (calcium-channel blocker): 10% calcium chloride 10 to 20 ml by central line, or 10% calcium gluconate 30 to 60 ml. Repeat every 10 minutes if needed, up to 4 doses, then check the calcium. AHA uses the top of the range.',P+'; '+Q],
      ['<b>Noradrenaline IV</b> 0.01 to 3 micrograms/kg/min, or <b>adrenaline IV</b> 0.01 to 0.5 micrograms/kg/min. Very high rates may be needed.',Q+'; St-Onge 2017'],
      ['<b>High-dose insulin IV:</b> soluble insulin <b>1 unit/kg</b> bolus, then <b>1 unit/kg/h</b>, raised step by step up to 10 units/kg/h. About ten times a normal insulin dose: two people check it. Give it early, with the vasopressor.',P+'; St-Onge 2017'],
      ['With it: glucose infusion 0.5 to 1 g/kg/h, adjusted to keep glucose normal, and frequent glucose and potassium checks. Watch for fluid overload.',Q+'; '+P],
      ['<b>Glucagon IV</b> 2 to 10 mg, then 1 to 15 mg/h. Reasonable for beta-blockers (2a), uncertain for calcium-channel blockers (2b). Expect vomiting: protect the airway.',P],
      ['Atropine 0.5 to 1 mg IV every 3 to 5 minutes, up to 3 mg, may be tried. Pacing often fails to capture. Lipid emulsion is not advised by AHA.',P+'; St-Onge 2017'],
      ['Life-threatening <b>atenolol or sotalol</b>: dialysis may help (2b). Shock that resists drugs: ECMO (2a).',P]])+gx_links([['bbtox'],['ccbtox']])),
  gx_sec('Sodium-channel block: tricyclics, cocaine, flecainide and others',gx_li([
      ['<b>Look at aVR.</b> Terminal R of 3 mm or more: Sn 81%, PPV 43% for seizure or arrhythmia, and the only independent predictor. R/S ratio of 0.7 or more: Sn 75%, PPV 46%. A normal aVR lowers the risk but does not remove it.','Liebelt 1995, 79 patients'],
      ['QRS over 100 ms: seizures in 33%. QRS over 160 ms: ventricular arrhythmia in 50%.','Boehnert 1985, in Bruccoleri 2016'],
      ['<b>Sodium bicarbonate 8.4% IV: 1 to 2 mmol/kg</b> (1 ml = 1 mmol; often 50 to 100 mmol in an adult). Repeat while the QRS stays wide. Aim for a blood pH of 7.45 to 7.55. AHA range: 50 to 150 mmol.',P+'; Bruccoleri 2016'],
      ['Then an infusion of 150 mmol in 1 litre of 5% glucose at about 150 ml/h. Watch potassium: it falls.','Bruccoleri 2016']])+gx_links([['tca'],['ivcd']])),
  gx_sec('Digoxin toxicity: rhythms, antibodies, calcium',gx_li([
      ['<b>Irritable and blocked at once:</b> frequent PVCs, slow AF, AF that has become slow and regular, atrial tachycardia with block, junctional tachycardia, any AV block, bidirectional VT. Often with nausea, confusion, or blurred or coloured vision.','Ma 2001; Andrews 2023; LITFL ECG library (slow and regularised AF)'],
      ['<b>Life-threatening:</b> VT or VF, asystole, high-grade block, bradycardia that resists atropine, K⁺ over 6.5 mmol/l, or shock. Give <b>digoxin antibody fragments</b> IV; do not wait for a level.','Andrews 2023; '+P+' (class 1)'],
      ['<b>Antibody dose, 40 mg vials.</b> AHA: unknown acute overdose, critically ill, 10 to 20 vials; long-term toxicity, vials = level (ng/ml) × weight (kg) ÷ 100. European consensus: 5 vials in cardiac arrest, repeated if needed; otherwise 1 to 2 vials, repeated by response. <b>Ask the poisons centre which; do not delay the first vials.</b>',P+'; Andrews 2023'],
      ['Until it arrives: atropine or pacing for a slow rhythm, lidocaine for VT (all 2b). <b>Avoid adrenaline and isoprenaline: they can set off VF.</b> Dialysis does not remove digoxin.',P+'; Andrews 2023'],
      ['<b>High potassium and digoxin together.</b> Antibody fragments bring the potassium down. The old ban on calcium has weak support: 23 toxic patients given calcium had no arrhythmia in the next hour. AHA says the risk is not quantified. <b>Default: antibodies first; do not withhold calcium in arrest or with a wide QRS.</b> Stable patient on digoxin: some NHS protocols run it over 20 to 30 minutes.','Levine 2011; '+P+'; Andrews 2023'],
      ['Yellow oleander poisoning responds to the same antibodies (2a): AHA dose 30 vials (1200 mg).',P]])+gx_links([['digoxin'],['atblock'],['bidir'],['afslow'],['junc']])),
  gx_sec('Low potassium: how fast can it go in?',gx_li([
      ['Severe is under 2.5 mmol/l, or any level with ECG changes or arrhythmia: monitored bed.','NHS SPS, read 23/12/2026 (under 2.5)'],
      ['<b>Usual IV limit: 10 mmol/h.</b> Severe with symptoms: up to 20 mmol/h, on a monitor. Under 2 mmol/l: product label allows up to 40 mmol/h with continuous ECG, an ICU decision.','NHS SPS, read 23/12/2026; B. Braun potassium label'],
      ['Peripheral vein: no stronger than 40 mmol/l. Never push it undiluted into a patient with a pulse.','NHS SPS, read 23/12/2026'],
      ['Check and replace magnesium at the same time.','RCUK 2025'],
      ['<b>Cardiac arrest with proven low potassium.</b> AHA (2010 advice, quoted at second hand; no newer line found): bolus potassium not recommended. RCUK and ERC 2025: potassium chloride 20 mmol IV or IO over 2 to 3 minutes, then 10 mmol over 2 minutes. <b>Default: only in arrest, only with a low result on a gas, and the leader says it aloud.</b>','AHA 2010, as cited in Fletcher and Boller 2021; RCUK 2025']])+gx_links([['hypok'],['tdp']])),
  gx_sec('Low calcium: dose',gx_li([
      ['Treat now if calcium is under 1.9 mmol/l, or lower than normal with symptoms: tetany, stridor, seizure, long QT, arrhythmia.','Society for Endocrinology 2016'],
      ['<b>10% calcium gluconate 10 to 20 ml in 50 to 100 ml of 5% glucose IV over 10 minutes</b>, on an ECG monitor. Repeat until symptoms stop.','Society for Endocrinology 2016'],
      ['Then 100 ml of 10% calcium gluconate in 1 litre of 0.9% saline or 5% glucose at 50 to 100 ml/h, adjusted to the calcium. Correct magnesium. <b>Not this infusion in end-stage kidney failure or dialysis:</b> call nephrology. On digoxin: continuous ECG monitoring.','Society for Endocrinology 2016']])+gx_links([['hypocalc'],['lqt']])),
  gx_sec('Is the QT really long? Bundle branch block and pacing',gx_li([
      ['LBBB and RV pacing stretch the QT by about half the QRS width. <b>Modified QT = QT − 0.485 × QRS</b>, then correct for rate as usual.','Bogossian 2014'],
      ['Example: QT 480 ms, QRS 160 ms: 480 − 78 = 402 ms before rate correction.'],
      ['Tested in 60 people with LBBB made by pacing, not in RBBB. It is an estimate: with a suspect drug or low potassium, still monitor.','Bogossian 2014']])+gx_links([['lbbb'],['paced'],['lqt']])+'<div class="btnrow"><button type="button" class="btn ghost" data-concept="qtc">QTc calculator</button></div>')]);}

/* ---------------- page 3: fast rhythms ---------------- */
function gx_fastBuild(host){
  const A='AHA 2025',R='RCUK/ERC 2025',V='EHRA electrical storm consensus 2024';
  gx_page(host,'Shocked, fainting, ischaemic or in heart failure from the rhythm: shock first, drugs later. Adult doses unless a line says children. Slow rhythms and devices are at the end.',[
  gx_sec('First shock: joules',gx_tbl(['Rhythm','AHA 2025','RCUK/ERC 2025','Default that fits both'],[
      ['VT with a pulse, one shape','100 J','120 to 150 J','<b>120 to 150 J</b>'],
      ['AF','200 J or more','Maximum output','<b>Maximum output</b>'],
      ['Atrial flutter','200 J','70 to 120 J','They differ. <b>200 J</b> (AHA)'],
      ['Regular SVT','100 J','70 to 120 J','<b>100 J</b>'],
      ['Polymorphic VT','Unsynchronised, highest setting','No separate figure found','<b>Defibrillate, highest setting</b>'],
      ['VF or pulseless VT','Maker’s advice (120 to 200 J); unknown: maximum','At least 150 J','<b>Maker’s advice; unknown: maximum</b>']])+
    gx_li([['Press Sync again before every cardioversion. If it will not sync and the patient is crashing, shock unsynchronised.',A],['Sedate if awake. Biphasic values. A rate of 150/min or less is rarely the cause of shock, and sinus tachycardia is never shocked: treat the cause.']])+gx_s('Sources: '+A+' cardioversion and arrest algorithms; '+R+' adult ALS. Values of RCUK are the ERC values.')),
  gx_sec('Fast, broad and irregular: pre-excited AF',gx_li([
      ['<b>Any instability: synchronised shock now.</b>','ACC/AHA/ACCP/HRS AF 2023 (class 1)'],
      ['<b>Procainamide IV, stable patient.</b> AHA: 20 to 50 mg/min until it stops, pressure falls, QRS widens by more than 50%, or 17 mg/kg is in. RCUK/ERC: 10 to 15 mg/kg, maximum 1 g, over 20 minutes. Avoid in long QT or heart failure.',A+'; '+R],
      ['<b>Ibutilide IV:</b> 1 mg over 10 minutes (under 60 kg: 0.01 mg/kg). One repeat, 10 minutes after the first ends. Stop as soon as the AF ends. Correct potassium and magnesium first. Avoid in long QT (trials excluded QTc over 440 ms), heart failure or past polymorphic VT. <b>Never together with procainamide, amiodarone or sotalol, or within 4 hours of them.</b> Defibrillator ready; monitor for at least 4 hours: torsades.','US product label; class 1 in ACC/AHA 2023'],
      ['Neither in your pharmacy: cardiovert under sedation.','ACC/AHA 2023: drugs are the alternative to cardioversion'],
      ['<b>Never:</b> adenosine, verapamil, diltiazem, beta-blocker, digoxin or IV amiodarone. They can turn it into VF.','ACC/AHA 2023 (class 3 harm); ESC SVT 2019 for amiodarone']])+gx_links([['preaf'],['wpw']])),
  gx_sec('Broad, regular, stable: treat as VT',gx_li([
      ['<b>AHA:</b> drugs may be tried first (2b); cardiovert if they fail or are unsuitable (class 1). <b>ESC 2022 and ERC 2025:</b> cardiovert first if sedation is safe, above all with heart disease. <b>Default: cardioversion under sedation.</b>',A+'; ESC VA 2022; '+R],
      ['<b>Procainamide IV.</b> AHA: 20 to 50 mg/min, maximum 17 mg/kg, then 1 to 4 mg/min. RCUK/ERC: 10 to 15 mg/kg, maximum 1 g, over 20 minutes. Stop if pressure falls or QRS widens by more than 50%. Not in long QT or heart failure (AHA).',A+'; '+R],
      ['<b>Amiodarone IV.</b> AHA: 150 mg over 10 minutes, repeat if VT returns, then 1 mg/min for 6 hours. RCUK: 300 mg over 10 to 60 minutes, then 900 mg over 24 hours.',A+'; RCUK 2026 chart'],
      ['Procainamide ended VT in 67% against 38% for amiodarone, with fewer major cardiac events (9% against 41%). Small trial.','PROCAMIO 2017, 62 patients'],
      ['<b>Never verapamil or diltiazem.</b> Adenosine only if regular, one shape and stable, with pads on (AHA 2b); harmful if irregular, changing shape or unstable.',A],
      ['Drugs fail, or three shocks fail: call for help; RCUK then gives amiodarone 300 mg over 10 to 20 minutes, or procainamide, and shocks again.',R]])+gx_links([['vt'],['svtab'],['fasvt'],['rvotvt']])+'<div class="btnrow"><button type="button" class="btn ghost" data-concept="bct">Broad-complex decoder</button></div>'),
  gx_sec('Polymorphic VT: the cause picks the drug','<p><b>Sustained: unsynchronised shock first, whatever the cause.</b> Then read the QTc on sinus beats.</p>'+gx_s(A+' (class 1)')+
    gx_tbl(['Clue','Give','Avoid'],[
      ['<b>Long QT, pauses</b> (torsades)','Magnesium sulfate 2 g (8 mmol) IV over 10 minutes. Potassium to the top of normal. Stop the drug. Acquired and pause-dependent: isoprenaline IV from 5 micrograms/min, or pacing','Amiodarone, any QT-prolonging drug. Isoprenaline in congenital long QT'],
      ['<b>Normal QT, chest pain</b> (ischaemia)','Urgent angiography. Amiodarone 150 mg IV over 10 minutes, or lidocaine 1 to 1.5 mg/kg IV. Beta-blocker if not in shock','Relying on magnesium: no benefit with a normal QT'],
      ['<b>Young, exercise or fright, or bidirectional</b> (CPVT)','Beta-blocker, sedation or anaesthesia, opiates; expert advice on flecainide','Adrenaline: it can keep the VT going']])+
    gx_li([['Magnesium for torsades: AHA says it may be considered (2b), with no benefit when the QT is normal (class 3). The dose is from RCUK.',A+'; RCUK 2026 chart'],['Lidocaine and amiodarone with normal QT: 2b.',A+'; '+V+' for the lidocaine dose'],['CPVT: three child arrests; adrenaline fed the arrhythmia. If you do not know that it is CPVT, follow the normal arrest algorithm.','Bellamy 2019; '+V]])+gx_links([['tdp'],['pvt'],['bidir'],['lqt']])),
  gx_sec('Electrical storm: 3 or more VT or VF episodes in 24 hours',gx_li([
      ['Episodes at least 5 minutes apart that each needed treatment, ICD therapies included. Shock each unstable one.','ESC VA 2022; '+V],
      ['<b>Sedate early.</b> A benzodiazepine for every patient with recurring episodes; deep sedation and intubation if it goes on.',V],
      ['<b>Amiodarone IV</b> 5 mg/kg over 20 minutes to 2 hours, <b>plus propranolol</b>: 0.15 mg/kg IV over 10 minutes, or 160 mg by mouth over 24 hours in divided doses.',V+'; Chatzidou 2018'],
      ['With amiodarone, propranolol left 90% free of arrhythmia at 24 hours, metoprolol 53%.','Chatzidou 2018, 60 ICD patients'],
      ['Short-acting choice: <b>esmolol IV</b> 0.5 mg/kg over 1 minute, then 25 to 50 micrograms/kg/min, up to 250. No beta-blocker in shock, decompensated heart failure, asthma or AV block without a pacemaker.',V],
      ['Fix ischaemia, potassium and magnesium. Call electrophysiology early: ablation, overdrive pacing, nerve block.',V],
      ['<b>Different drugs:</b> long QT, see above; Brugada or idiopathic VF, isoprenaline; no class IC drugs. CPVT storm: no adrenaline and no isoprenaline.',V],
      ['Shock-resistant VF arrest: amiodarone 300 mg then 150 mg IV, or <b>lidocaine</b>. AHA: 1 to 1.5 mg/kg, then 0.5 to 0.75 mg/kg. RCUK: 100 mg after the 3rd shock, 50 mg after the 5th.',A+'; '+R]])+gx_links([['vt'],['vf'],['brugada']])),
  gx_sec('Adenosine: the safety line',gx_li([
      ['<b>Pads on first.</b> Adenosine can start AF, and with an accessory pathway that AF can be lethal.','ESC SVT 2019'],
      ['Dose, rapid IV push with a flush: AHA 6 mg, then 12 mg. RCUK/ERC 6, 12, then 18 mg.',A+'; '+R],
      ['<b>1 mg may be enough</b> through a central line or after a heart transplant.',A],
      ['<b>Asthma.</b> AHA: contraindicated. ESC: caution, verapamil instead if severe. <b>Default: do not give it.</b>',A+'; ESC SVT 2019'],
      ['Never in an irregular broad rhythm.',A]])+gx_links([['svt'],['avrt'],['preaf']])),
  gx_sec('AF or flutter with a fast rate: IV doses','<p>Ask first why it is fast: sepsis, bleeding, PE, pain, thyroid. Treat that. Exclude pre-excitation.</p>'+
    gx_tbl(['Drug','IV dose','Not in'],[
      ['Metoprolol','2.5 to 5 mg over 2 minutes, up to 3 doses','Decompensated heart failure, asthma, shock'],
      ['Esmolol','500 micrograms/kg over 1 minute, then 50 to 300 micrograms/kg/min','The same'],
      ['Diltiazem','0.25 mg/kg over 2 minutes; may repeat 0.35 mg/kg; then 5 to 15 mg/h','EF 40% or less, heart failure, low pressure'],
      ['Verapamil','5 to 10 mg over at least 2 minutes','As diltiazem'],
      ['Digoxin','0.25 to 0.5 mg over several minutes, then 0.25 mg every 6 hours, maximum 1.5 mg in 24 hours','Kidney failure: smaller doses. Add-on or second choice'],
      ['Amiodarone','150 to 300 mg over 1 hour, then 10 to 50 mg/h for 24 hours','When the others fail or in critical illness. May cardiovert: think of stroke']])+gx_s('ACC/AHA/ACCP/HRS AF guideline 2023, Table 21 and acute rate control; AHA rate-control table.')+
    gx_li([['Moderate or severe LV dysfunction: <b>no IV diltiazem or verapamil</b> (class 3 harm).','ACC/AHA 2023'],
      ['EF under 40% and stable: RCUK gives digoxin or a beta-blocker, aiming for a rate under 110/min.',R],
      ['<b>Hypertrophic cardiomyopathy or cardiac amyloid with AF: anticoagulate whatever the score.</b>','ESC AF 2024 (class 1)']])+gx_links([['af'],['flutter'],['flut11'],['afbbb']])),
  gx_sec('Children: sinus or SVT, and doses',gx_tbl(['Sign','Sinus tachycardia','SVT'],[
      ['Rate, infant','Usually under 220/min','Usually 220/min or more'],['Rate, child','Usually under 180/min','Usually 180/min or more'],['P waves','Present, normal','Absent or abnormal'],['RR interval','Varies','Fixed'],['Story','Fever, pain, fluid loss','Sudden change of rate']])+gx_s('AHA PALS 2025. QRS over 0.09 s is wide in a child: think VT.')+
    gx_li([['Sinus: treat the cause, not the rate.','AHA PALS 2025'],
      ['<b>Shocked SVT: synchronised shock.</b> AHA: 0.5 to 1 J/kg, then 2 J/kg. ERC: 1 J/kg, doubling to a maximum of 4 J/kg. <b>Default: start at 1 J/kg.</b>','AHA PALS 2025; ERC 2025'],
      ['<b>Adenosine IV or IO, rapid push and flush.</b> AHA: 0.1 mg/kg (maximum 6 mg), then 0.2 mg/kg (maximum 12 mg). ERC: 0.1 to 0.2 mg/kg (maximum 6 mg), then 0.3 mg/kg (maximum 12 to 18 mg).','AHA PALS 2025; ERC 2025'],
      ['Call a paediatric expert before any other drug.','AHA PALS 2025']])+gx_links([['pedsvt'],['stachy'],['infant']])),
  gx_sec('Slow rhythms: infusions, atropine traps, who can go to asystole',gx_li([
      ['<b>Risk of asystole:</b> recent asystole, Mobitz II, complete block with a broad QRS, or a pause over 3 seconds. Any one: pads on, pacing ready, even if well now.','ERC 2025 chart'],
      ['<b>Atropine IV.</b> AHA: 1 mg, every 3 to 5 minutes, maximum 3 mg, in any symptomatic bradycardia. RCUK/ERC: 500 micrograms, same interval and maximum.',A+'; '+R],
      ['<b>Wide QRS with high-grade block: do not rely on atropine. Go to pacing or an infusion.</b> AHA still allows it if it delays nothing; RCUK/ERC say do not give it, because it does not work and may worsen the block.',A+'; '+R],
      ['<b>Heart transplant: no atropine</b> (high-grade block or sinus arrest). Aminophylline 100 to 200 mg slowly IV instead.',R+'; ACC/AHA/HRS 2018'],
      ['<b>Infusions IV:</b> adrenaline 2 to 10 micrograms/min; dopamine 5 to 20 micrograms/kg/min (AHA); isoprenaline from 5 micrograms/min (RCUK/ERC). <b>Digoxin toxicity: no adrenaline or isoprenaline;</b> antibodies, atropine or pacing.',A+'; '+R+'; Andrews 2023'],
      ['Beta-blocker or calcium-channel blocker on board, or kidney failure: check potassium and see BRASH.'],
      ['<b>Alternating bundle branch block</b> (RBBB on one beat or ECG, LBBB on another) means disease on both sides. Pads, monitored bed, cardiology now: permanent pacemaker, with or without symptoms.','ACC/AHA/HRS 2018 (class 1)']])+gx_links([['mob2'],['hgavb'],['chb'],['ivr'],['trifasc']])+'<div class="btnrow"><button type="button" class="btn ghost" data-concept="traps">BRASH and drug traps</button></div>'),
  gx_sec('ICD: right shock, wrong shock, and the magnet',gx_li([
      ['<b>Right:</b> a broad fast rhythm before the shock or before a short burst of pacing spikes that ends it.',V],
      ['<b>Wrong:</b> narrow or irregular beats before the shock, usually fast AF or SVT; or noise from a broken lead. Often awake.',V],
      ['<b>Pauses with no spikes:</b> the device reads noise as beats and holds back pacing. A magnet does not cure this in an ICD.','HRS/ASA 2011; Beinart and Nazarian 2013'],
      ['<b>External pads first</b>, at least 8 cm from the box, front to back if you can. Monitor. Then the magnet.','ERC, in '+V],
      ['<b>Magnet on an ICD:</b> stops shocks and anti-tachycardia pacing while it is on. Bradycardia pacing stays as it was. Some devices are set to ignore it. On a pacemaker it gives fixed-rate pacing.','HRS/ASA 2011; Beinart and Nazarian 2013; '+V],
      ['With the magnet on, you are the defibrillator: someone stays at the bedside.'],
      ['Use it for repeated wrong shocks. Then treat the cause and get the device checked.',V]])+gx_links([['ftp'],['paced'],['pmt']])+'<div class="btnrow"><button type="button" class="btn ghost" data-concept="devices">Pacemakers, ICDs and CRT</button></div>'),
  gx_sec('PVCs: which ones are dangerous?',gx_li([
      ['<b>Do not send home without a cardiology plan:</b> fainting, symptoms on exertion, known heart disease, sudden death in a first-degree relative, runs of VT, or more than one shape.','Cleveland Clinic J Med 2016; Prisco 2023'],
      ['<b>Very early PVCs landing on the T wave:</b> coupling under about 300 ms is the usual trigger in idiopathic VF.','Prisco 2023; Surget 2023'],
      ['<b>Abnormal ECG between the PVCs:</b> Q waves, long QT, epsilon wave, Brugada pattern.','Cleveland Clinic J Med 2016 (first three)'],
      ['<b>Usually benign:</b> LBBB shape, tall in II, III and aVF, settling with exercise, in a normal heart.','Cleveland Clinic J Med 2016'],
      ['<b>Burden:</b> the lowest that caused cardiomyopathy was 10%; over 24% separated weak from normal hearts best. Order a 24-hour monitor and an echo.','Baman 2010, 174 patients'],
      ['In the ER: potassium, magnesium, ischaemia, digoxin and other drugs.']])+gx_links([['pvc'],['pvcmulti'],['rvotvt']]))]);}

/* ---------------- registration and Special topics ---------------- */
const GX_PAGES=[
  {id:'omi',kw:'omi occlusion lad de winter wellens hyperacute sgarbossa barcelona aslanger posterior thrombolysis reperfusion',name:'Occlusion MI without classic ST elevation',intro:'The patterns to call as a blocked artery, a calculator for the subtle LAD, and what to do after thrombolysis or cardiac arrest.',build:gx_omiBuild},
  {id:'traps',kw:'brash hyperkalaemia potassium calcium glucagon insulin digoxin fab bicarbonate tricyclic overdose poisoning atropine pacing magnet',name:'Slow, wide or shocked: metabolic and drug traps',intro:'BRASH, potassium, calcium, beta-blocker and calcium-channel blocker shock, digoxin, sodium-channel block: doses included.',build:gx_trapsBuild},
  {id:'fastrx',kw:'joules cardioversion adenosine amiodarone procainamide ibutilide esmolol propranolol electrical storm magnesium verapamil diltiazem rate control svt vt af wpw',name:'Fast rhythms: doses and decisions',intro:'First-shock energies, pre-excited AF, VT, electrical storm, AF rate control, children, bradycardia infusions, ICD faults: AHA beside ERC.',build:gx_fastBuild}];
/* lesson -> page */
const GX_OF={omi:['ant','hyperacute','dewinter','wellens','post','subtleinf','aslanger','saflag','sgarbossa','ber','lvaneurysm','subendo','rvmi','infpost','pacedmi','inf','rbbb'],
  traps:['hyperk','sinewave','hyperkstemi','bbtox','ccbtox','digoxin','tca','hypok','hypocalc','lqt','sbrady','junc','afslow'],
  fastrx:['preaf','vt','pvt','tdp','bidir','svt','avrt','af','flutter','flut11','pedsvt','pvc','pvcmulti','vf','antidromic','svtab','mob2','hgavb','chb','ivr','trifasc']};
try{
  GX_PAGES.forEach(t=>{t.eyebrow='Learn';t.mode=true;t.sec='learn';if(!CON[t.id]){MODES.push(t);CON[t.id]=t;}N2_PMAP[t.id]=['learn','concept-topics'];});
  const add=t=>{const b=t.build;t.build=function(host){b.apply(this,arguments);const g=host.querySelector('.tgrid2');
    if(g)g.insertAdjacentHTML('afterbegin',GX_PAGES.map(p=>'<button class="card tcard" data-go="concept-'+p.id+'"><b>'+esc(p.name)+'</b><span>'+esc(p.intro)+'</span></button>').join(''));};return t;};
  if(CON.topics)add(CON.topics);
  else Object.defineProperty(CON,'topics',{configurable:true,enumerable:false,get(){return undefined;},set(t){Object.defineProperty(CON,'topics',{configurable:true,enumerable:true,writable:true,value:add(t)});}});
}catch(e){console.warn('gaps pages',e);}

/* one link under the clinical pearl of the lessons above */
{const _ol=openLesson;openLesson=function(id){const r=_ol.apply(this,arguments);
  try{const pl=$('lPearl');let b=$('lGaps');if(!b&&pl){b=document.createElement('div');b.id='lGaps';b.className='btnrow';pl.after(b);}
    if(b){const p=GX_PAGES.find(x=>(GX_OF[x.id]||[]).includes(id));b.hidden=!p;b.innerHTML=p?'<button type="button" class="btn ghost" data-concept="'+p.id+'">'+esc(p.name)+' →</button>':'';}}catch(e){}
  return r;};}

/* ---------------- one added line per lesson: pearls and evidence only, never the look-for list (quiz options) ---------------- */
try{
  const pearl=(id,t)=>{if(PAT[id]&&PAT[id].pearl&&!PAT[id].pearl.includes(t))PAT[id].pearl+=' '+t;};
  const ev=(id,claim,stat,source)=>{const g=GLUE_DATA[id];if(g){g.evidence=g.evidence||[];if(!g.evidence.some(x=>x.claim===claim))g.evidence.push({claim,stat,source});}};
  pearl('sbrady','On a beta-blocker, diltiazem or verapamil with kidney injury or shock, think BRASH: check K⁺ now, even if the T waves look normal.');
  pearl('junc','With kidney injury and one of these drugs it is BRASH until the K⁺ says otherwise.');
  pearl('hyperk','A rate under 50, junctional rhythm or a wide QRS warns of an early arrest; peaked T waves alone do not (Durfey 2017).');
  pearl('pe','If V1–V4 are inverted, inversion in both III and V1 favours PE over ACS (Kosuge 2007: Sn 88%, Sp 99%, 127 selected patients).');
  pearl('pseudovt','Pulse-tapping artefact copies ischaemia: broad ST–T waves with abrupt edges on every beat, but one limb lead stays clean. I clean: move the left-leg electrode; II clean: left arm; III clean: right arm.');
  pearl('rvmi','Fluid has a limit: 250 ml at a time if the lungs are clear; if the pressure does not rise, stop and start noradrenaline.');
  pearl('sgarbossa','Criteria negative but pain goes on: ACC/AHA 2025: a new LBBB is not proof by itself, judge the patient; ESC 2023 still treats strong suspicion like ST elevation. Follow ESC: call.');
  pearl('subendo','Not a STEMI equivalent by itself: 10% had an acute occlusion, yet 31% died in hospital (Harhash 2019).');
  pearl('post','Flat posterior leads do not cancel the call while ischaemic pain goes on.');
  pearl('svt','Pads on before adenosine: it can start AF.');
  pearl('digoxin','In toxicity avoid adrenaline and isoprenaline: they can trigger VF (Andrews 2023).');
  pearl('af','Hypertrophic cardiomyopathy or cardiac amyloid: anticoagulate whatever the score (ESC 2024).');
  pearl('trifasc','RBBB and LBBB taking turns needs a pacemaker even without symptoms (ACC/AHA/HRS 2018).');
  pearl('cnst','Spiked helmet sign: ST elevation whose upstroke starts before the QRS points to critical illness or a brain bleed, though an infarct can cause it too.');
  ev('brugada2','Beta angle between the upslope of S and the downslope of r′ in V1–V2, to tell type 2 from incomplete RBBB','58° or more favours Brugada: NPV 87%, PPV 73% for a positive drug test (38 patients)','Chevallier et al, J Am Coll Cardiol, 2011');
  ev('ber','Terminal QRS distortion (no S wave and no J wave in V2 or V3) is not early repolarisation','Seen in 0 of 171 early repolarisation ECGs','Lee et al, Am J Emerg Med, 2016');
  ev('tca','R/S ratio in aVR of 0.7 or more for seizures or arrhythmia','Sn 75% · PPV 46% (79 patients)','Liebelt et al, Ann Emerg Med, 1995');
}catch(e){console.warn('gaps lines',e);}
