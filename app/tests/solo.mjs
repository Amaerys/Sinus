// Sinus for someone new on one phone (parts/99-solo.js). Needs playwright-core and a Chromium: CHROME=/path node tests/solo.mjs http://localhost:8080/
// (serve ../site first). Checks: Safari on an iPhone is told to install before the tour; the installed app hides nothing under its header with a
// notch; Settings names no other app; a backup file goes out through the share sheet and comes back on a new phone; an existing device is unchanged.
import {chromium} from 'playwright-core';
const U=process.argv[2]||'http://localhost:8080/';let bad=0;const ok=(n,c,x='')=>{console.log((c?'ok  ':'FAIL')+' '+n+(c?'':' '+x));if(!c)bad++;};
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
const UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1';
async function open(o={}){const c=await b.newContext({viewport:{width:390,height:844},userAgent:UA,isMobile:true,hasTouch:true});
  await c.addInitScript(o=>{if(o.app)Object.defineProperty(navigator,'standalone',{get:()=>true});if(o.human)Object.defineProperty(navigator,'webdriver',{get:()=>false});if(o.seed&&!localStorage['sinus-ecg-v1'])localStorage['sinus-ecg-v1']=o.seed;
    navigator.canShare=d=>!!d.files;navigator.share=async d=>{window.__sh=[d.files[0].name,await d.files[0].text()];};},o);
  const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));const cdp=await c.newCDPSession(p);if(o.app)await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:59,topMax:59,bottom:34,bottomMax:34}});
  await p.goto(U);await p.waitForTimeout(1800);return p;}
{const p=await open({human:1});ok('Safari: install first',await p.locator('#soloIn').count()===1&&await p.locator('#d17Tour').count()===0);await p.click('[data-soloweb]');await p.waitForTimeout(300);ok('Safari: tour after "in the browser"',await p.locator('#d17Tour').count()===1);}
{const p=await open({app:1});const g=await p.evaluate(()=>[document.querySelector('header.top').getBoundingClientRect().bottom,document.querySelector('.h2-hi').getBoundingClientRect().top]);ok('notch: greeting below the header',g[1]>=g[0]-1,g.join());
  await p.evaluate(()=>SINUS_RC.ev("S.stats.nsr={n:31,c:20};save()"));await p.goto(U+'#modules');await p.waitForTimeout(300);await p.goto(U+'#home');await p.waitForTimeout(400);ok('Home offers a backup',/Keep a copy/.test(await p.evaluate(()=>document.body.innerText)));
  await p.goto(U+'#settings');await p.waitForTimeout(600);const t=await p.evaluate(()=>document.querySelector('#sheetBody').innerText);ok('Settings names no other app',!/Citrus|Orange|Claude|Drive|GitHub|Black Template/.test(t));
  await p.click('#soloSave');await p.waitForTimeout(300);const s=await p.evaluate(()=>window.__sh);ok('backup file shared',!!s&&/^sinus-backup-/.test(s[0]));ok('no errors',!p.errs.length,p.errs.join());
  const q=await open({app:1});await q.goto(U+'#settings');await q.waitForTimeout(500);await q.setInputFiles('#soloPick',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(s[1])});await q.waitForTimeout(2800);ok('backup restores on a new phone',await q.evaluate(()=>JSON.parse(localStorage['sinus-ecg-v1']).stats.nsr.n)===31);
  const r=await open({app:1,seed:s[1]});ok('a device with progress is never marked solo',await r.evaluate(()=>!document.documentElement.classList.contains('solo')&&!localStorage.sinus_solo));}
await b.close();process.exit(bad?1:0);
