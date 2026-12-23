/* ================= PAPER LOOK (15/12/2026) — Settings → Appearance → Look =================
   'paper' joins Pixel / Classic / Night and becomes everyone's look once (S.ui.lookV 3). Paper has its own Light / Dark /
   Auto row (S.ui.paperMode; Auto follows the system). html.paper + data-theme light|dark; the CSS is parts/98-paper.css.
   Wraps applyLook, lk_look, lk_migrate and lk_settings; nothing else changes. */
(function(){
  LK_LOOKS.unshift(['paper','ECG paper','Pink grid paper, light or dark']);
  const _mig=lk_migrate;
  lk_migrate=function(){try{const u0=uiS();if((u0.lookV||0)>=3)return u0;}catch(e){}const u=_mig.apply(this,arguments);
    /* no save here: the change rides along with the next save (an extra save at boot upset the restore logic) */
    if((u.lookV||0)<3){u.look='paper';if(!u.paperMode)u.paperMode='auto';u.lookV=3;}return u;};
  const _lk=lk_look;lk_look=function(){try{if(lk_u().look==='paper')return 'paper';}catch(e){}return _lk.apply(this,arguments);};
  const pmode=()=>{const m=lk_u().paperMode;return m==='light'||m==='dark'?m:'auto';};
  const dark=()=>{const m=pmode();if(m!=='auto')return m==='dark';try{return matchMedia('(prefers-color-scheme: dark)').matches;}catch(e){return false;}};
  const _al=applyLook;
  applyLook=function(){const h=document.documentElement;
    if(lk_look()!=='paper'){h.classList.remove('paper');return _al.apply(this,arguments);}
    const before=h.className+'|'+h.dataset.theme;
    h.classList.remove('px','night');h.classList.add('paper');h.dataset.look='paper';h.dataset.pxt='orange';
    h.dataset.theme=dark()?'dark':'light';h.dataset.density=lk_dens();
    try{let m=document.querySelector('meta[name="theme-color"]:not([media])');if(!m){m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m);}
      m.content=getComputedStyle(h).getPropertyValue('--bg').trim()||'#faf6f3';}catch(e){}
    if(before!==h.className+'|'+h.dataset.theme){try{PAL=null;}catch(e){}try{redrawAll();}catch(e){}}};
  try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(lk_look()==='paper'&&pmode()==='auto')applyLook();});}catch(e){}
  /* Settings: the Paper row (Auto / Light / Dark), shown only for the paper look */
  const _ls=lk_settings;
  lk_settings=function(){const r=_ls.apply(this,arguments);const sb=$('sheetBody');if(!sb||!sb.querySelector('#lkSet')||sb.querySelector('#lkPaRow'))return r;
    const row=document.createElement('div');row.className='set-row';row.id='lkPaRow';
    row.innerHTML='<span>Paper</span>'+lk_seg('data-lk-pa',[['auto','Auto'],['light','Light'],['dark','Dark']],pmode());
    const nb=sb.querySelector('#lkNbRow');(nb||sb.querySelector('#lkSet').lastChild).after(row);
    const sync=()=>{row.hidden=lk_look()!=='paper';row.querySelectorAll('[data-lk-pa]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lkPa===pmode())));
      sb.querySelectorAll('[data-lk-look]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lkLook===lk_look())));
      const pr=$('lkPxRow'),nr=$('lkNbRow');if(lk_look()==='paper'){if(pr)pr.hidden=true;if(nr)nr.hidden=true;}};
    sb.addEventListener('click',e=>{const b=e.target.closest('[data-lk-pa]');if(b){lk_u().paperMode=b.dataset.lkPa;save();applyLook();}
      if(e.target.closest('[data-lk-pa],[data-lk-look]'))setTimeout(sync,0);});
    sync();return r;};
  try{applyLook();}catch(e){}
})();
