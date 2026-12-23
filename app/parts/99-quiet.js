/* Google again without a tap. Part one is quiet.js, the same code as in every app of the family (change it everywhere or nowhere);
   part two ties it to Sinus's own sign-in. The one-line script at the top of sinus.html hands Google's answer over. */
// Google again without a tap. Its key lasts an hour; this fetches the next one in a hidden frame (Google's "prompt=none"): no window, no
// screen, and nothing leaves the page. It works while this browser is signed in to Google, already said yes to the app, and lets Google
// read its own cookies in a frame. When any of that is missing Google answers "no" at once and the app asks for a tap as before.
// The frame comes back to this app's own address with the answer after the #; the short script at the top of index.html hands it over
// and stops there, so the app never runs twice. The address is under "Authorized redirect URIs" of the shared client. Same file in every app.
var quietRun = null, quietNo = 0;
var QUIET_GRACE = 1200;   // the frame has loaded something that is not our own page: Google wants a screen, so don't wait for the whole deadline
var quietBusy = () => !!quietRun;
/** For tests and after a real sign-in: forget the last "no". */
var quietReset = () => { quietNo = 0; };
/** → { access_token, exp } or null. Never throws. After a "no" it stays quiet for ten minutes. */
function quietToken({ clientId, scope, hint = '', address = location.origin + '/', timeout = 9000 }) {
  if (quietRun) return quietRun;
  if (!clientId || navigator.onLine === false || Date.now() - quietNo < 600000 || window.parent !== window) return Promise.resolve(null);
  const state = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join(''), frame = document.createElement('iframe');
  quietRun = new Promise((res) => {
    const end = (v) => { clearTimeout(timer); removeEventListener('message', hear); frame.remove(); quietRun = null; if (!v) quietNo = Date.now(); res(v); };
    const hear = (e) => {
      if (e.origin !== location.origin || e.source !== frame.contentWindow || typeof e.data?.quiet !== 'string') return;
      const r = Object.fromEntries(new URLSearchParams(e.data.quiet));
      end(r.state === state && r.access_token && scope.split(' ').every((x) => !/drive|calendar/.test(x) || String(r.scope || '').split(' ').includes(x)) ? { access_token: r.access_token, exp: Date.now() + (+r.expires_in || 3600) * 1000 } : null);
    };
    let timer = setTimeout(() => end(null), timeout);
    frame.addEventListener('load', () => { clearTimeout(timer); timer = setTimeout(() => end(null), QUIET_GRACE); });
    addEventListener('message', hear);
    frame.hidden = true; frame.title = 'Google'; frame.setAttribute('aria-hidden', 'true');
    frame.src = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: clientId, redirect_uri: address, response_type: 'token', scope, include_granted_scopes: 'true', prompt: 'none', state, ...(hint ? { login_hint: hint } : {}) });
    document.body.append(frame);
  });
  return quietRun;
}
/** Keeps the key fresh while the app is on screen: five minutes before it ends, and when you come back to the app. */
function keepFresh({ minutesLeft, renew }) {
  const look = () => { if (document.visibilityState === 'visible' && navigator.onLine !== false && minutesLeft() < 5) renew(); };
  setInterval(look, 60000); document.addEventListener('visibilitychange', look); addEventListener('online', look);
}

/* gexp is 0 after Disconnect and after Google refused a key: then only a tap signs in again. */
const quietCfg=()=>(CLOUD_IN&&CLOUD_IN.get(CLOUD_IN.SYK))||{};
function quietGo(){const c=quietCfg()||{};
  if(!CLOUD_IN||c.kind!=='drive'||!c.client||!c.gexp||!c.gscope||c.gneed)return Promise.resolve(false);
  return quietToken({clientId:c.client,scope:CLOUD_IN.scope,hint:c.ghint||''}).then(r=>{const n=quietCfg()||{};if(!r||n.kind!=='drive'||!n.gexp)return false;
    CLOUD_IN.upd({gtok:r.access_token,gexp:r.exp});gHint();return true;});}
/* which Google account this is, so a phone with several accounts can renew by itself. Stays on this device. */
function gHint(){const c=quietCfg()||{};if(c.ghint||!CLOUD_IN.gTok())return;
  fetch('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)',{headers:{Authorization:'Bearer '+CLOUD_IN.gTok()}}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.user&&j.user.emailAddress)CLOUD_IN.upd({ghint:j.user.emailAddress});}).catch(()=>{});}
{const again=()=>{const was=!!CLOUD_IN.gTok();quietGo().then(ok=>{if(ok&&!was)CLOUD_IN.run(false);}).catch(()=>{});};
  setTimeout(()=>{if(!CLOUD_IN)return;if(!CLOUD_IN.gTok())again();else gHint();},2500);
  keepFresh({minutesLeft:()=>{const c=quietCfg()||{};return c.kind==='drive'&&c.gexp?(c.gexp-Date.now())/60000:60;},renew:again});}
