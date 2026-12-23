/* ================= SIG: the family design signature (lane 1, 26/11/2026; claude/signature.md) =================
   1. The mark: sigMark() returns Sinus's logo (since 15/12/2026 the paper roll and stylus, see below). sig_brand() puts it left of "Sinus" in every
      .brand (top bar, and any rail another part adds). html.sig-sync while a sync runs (the wheel turns; CSS keeps it still
      under prefers-reduced-motion and html.nomotion); html.sig-beat for one heartbeat after a right answer.
   2. Corner fold, peel and pip are CSS only (parts/30-sig.css). Other parts can mark "now" with class .sig-now
      (inline seed before the text) or [aria-current="date"].
   Public: sigMark(cls), SIG.beat(), SIG.busy(on). Changes no state and writes nothing. */
const SIG={seen:0,busyT:0};
/* 15/12/2026: the mark is now the owner's pick from the logo rounds (E2): a natural roll of ECG paper, the strip feeding
   out to the right and an orange stylus inking one beat. Classes: mk-strip, mk-ink (pathLength 100), mk-flat, mk-pen, seg (the
   red nib), mk-roll. States on <html>: sig-intro (once on open, or a tap on the logo), sig-sync (the pen keeps writing),
   sig-beat (one fresh beat after a right answer), sig-flat (a failed sync: the trace goes flat for a moment). */
function sigMark(cls){
  return '<svg class="sig-mark'+(cls?' '+cls:'')+'" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+
    '<g class="mk-strip"><rect class="strip" x="26" y="48" width="66" height="34"/><path class="grid" d="M26 59H92M26 70H92M37 48V82M48 48V82M59 48V82M70 48V82M81 48V82"/></g>'+
    '<path class="mk-ink" pathLength="100" d="M30 70H40L44 73L49 51L55 78L59 70H64"/>'+
    '<path class="mk-flat" d="M30 70H64"/>'+
    '<g class="mk-pen"><path class="pen-o" d="M86 12L64 66"/><path class="pen-i" d="M86 12L64 66"/><circle class="seg" cx="63.4" cy="68.6" r="3.6"/></g>'+
    '<g class="mk-roll"><ellipse class="roll" cx="23" cy="65" rx="13" ry="20"/><ellipse class="layer" cx="23" cy="65" rx="8.8" ry="13.6"/><path class="layer" d="M23 58V45.6"/><ellipse class="core" cx="23" cy="65" rx="4.8" ry="7.4"/><ellipse class="hole" cx="23" cy="65" rx="2.2" ry="3.4"/></g></svg>';}
function sig_brand(){try{document.querySelectorAll('.brand').forEach(b=>{if(b.querySelector('.sig-mark'))return;
  b.classList.add('sig-brand');const t=b.querySelector('b');const w=document.createElement('span');w.innerHTML=sigMark();
  b.insertBefore(w.firstChild,t||b.firstChild);});}catch(e){}}
SIG.busy=function(on){const h=document.documentElement;clearTimeout(SIG.busyT);h.classList.toggle('sig-sync',!!on);
  if(on)SIG.busyT=setTimeout(()=>h.classList.remove('sig-sync'),90000);};
SIG.flat=function(){const h=document.documentElement;if(!lk_motion())return;h.classList.add('sig-flat');clearTimeout(SIG.flatT);SIG.flatT=setTimeout(()=>h.classList.remove('sig-flat'),1600);};
SIG.intro=function(){const h=document.documentElement;if(!lk_motion())return;h.classList.remove('sig-intro');void h.offsetWidth;h.classList.add('sig-intro');
  clearTimeout(SIG.introT);SIG.introT=setTimeout(()=>h.classList.remove('sig-intro'),2300);};
SIG.beat=function(){const h=document.documentElement;if(!lk_motion())return;h.classList.remove('sig-beat');void h.offsetWidth;h.classList.add('sig-beat');
  clearTimeout(SIG.beatT);SIG.beatT=setTimeout(()=>h.classList.remove('sig-beat'),900);};
/* the sync-busy state lives in part-sync's config: syUpd({busy:true}) … syUpd({busy:false}) fires 'sinus:sync-busy' on document */
document.addEventListener('sinus:sync-busy',e=>{try{const on=e.detail&&e.detail.busy;SIG.busy(on);
  if(!on)setTimeout(()=>{try{const c=syGet(SYK)||{};if(c.ok===false&&c.errAt&&Date.now()-new Date(c.errAt).getTime()<15000)SIG.flat();}catch(x){}},250);}catch(x){}});
/* one beat when a single new answer lands in mxS().log and it is right (never in an exam, where feedback is held back) */
function sig_lastT(){try{const l=mxS().log;return l.length?l[l.length-1][0]:0;}catch(e){return 0;}}
SIG.seen=sig_lastT();
{const _s=save;save=function(){const r=_s.apply(this,arguments);try{const l=mxS().log;const e=l[l.length-1];
  if(e&&e[0]>SIG.seen){let fresh=0;for(let i=l.length-1;i>=0&&l[i][0]>SIG.seen&&fresh<2;i--)fresh++;SIG.seen=e[0];
    const exam=(typeof Q!=='undefined'&&Q.exam)||e[5]==='e'||(typeof MX!=='undefined'&&MX.mode==='exam');
    if(fresh===1&&e[2]===1&&!exam&&Date.now()-e[0]<5000)SIG.beat();}}catch(x){}return r;};}
sig_brand();
/* the opening act, once per launch, and again on a tap of the logo */
setTimeout(()=>{try{if(!navigator.webdriver)SIG.intro();}catch(e){}},350);
document.addEventListener('click',e=>{try{if(e.target.closest('.brand .sig-mark'))SIG.intro();}catch(x){}});
{let raf=0;try{new MutationObserver(()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(document.querySelector('.brand:not(.sig-brand)'))sig_brand();});}).observe(document.body,{childList:true,subtree:true});}catch(e){}}
window.SINUS_SIG={beat:()=>SIG.beat(),busy:on=>SIG.busy(on),flat:()=>SIG.flat(),intro:()=>SIG.intro(),mark:sigMark};
if(navigator.webdriver)window.SINUS_SIG.quizKey=()=>{try{return Q.realRec?Q.realRec.pats[0]:Q.cur&&Q.cur.id;}catch(e){return null;}};
/* Corner fold only on each screen's lead card (owner's feedback 25/11/2026, as in Zest 1.2.0): mark the first
   visible top-level card of the open view with .sig-lead. */
{let t=0;const lead=()=>{t=0;try{const m=document.querySelector('main');if(!m)return;
  let first=null;for(const c of m.querySelectorAll('.card')){if(c.parentElement.closest('.card'))continue;if(!c.offsetParent)continue;first=c;break;}
  m.querySelectorAll('.card.sig-lead').forEach(c=>{if(c!==first)c.classList.remove('sig-lead');});if(first)first.classList.add('sig-lead');}catch(e){}};
  const soon=()=>{if(!t)t=setTimeout(lead,120);};
  new MutationObserver(soon).observe(document.querySelector('main')||document.body,{childList:true,subtree:true});
  window.addEventListener('hashchange',soon);soon();}
