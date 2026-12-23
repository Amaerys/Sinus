// logoplay.js for sinus: made by the logo task from one source. Do not edit it here; ask there for changes.
(function () {
  'use strict';
  // Sinus, the ECGs: the roll feeds out paper and the pen writes three even beats, P, QRS and T each time, then the paper winds back. Short and calm.
  const SCENE = { below: .5, play({ m, E, an, pin, group, add, $, name, box }) {
    const T = 1600, strip = $('.mk-strip'), ink = $('.mk-ink'), pen = $('.mk-pen'), roll = $('.mk-roll'); if (!strip || !ink || !pen || !roll) return 1;
    const paper = $('.strip').style, grid = $('.grid').style, n = 3, end = Math.max(190, name ? name.r + 12 : 230), w = (end - 48) / n; let d = 'M42 68', g = '';
    for (let i = 0; i < n; i++) { const x = 42 + i * w, p = (f) => (x + f * w).toFixed(1); d += `H${p(.1)}Q${p(.17)} 58 ${p(.24)} 68H${p(.33)}L${p(.37)} 71.500L${p(.43)} 34L${p(.49)} 77L${p(.53)} 68H${p(.62)}Q${p(.74)} 51 ${p(.86)} 68H${p(1)}`; }
    for (let x = 37; x < end - 3; x += 11) g += `M${x.toFixed(0)} 16V82`;
    // a taller strip than the logo's own, over the whole name, so that the line can be read
    const long = add(`<rect x="26" y="16" width="${(end - 26).toFixed(1)}" height="66" style="fill:${paper.fill};stroke:${paper.stroke};stroke-width:5"/><path d="M26 24H${end}M26 35.600H${end}M26 47.200H${end}M26 58.800H${end}M26 70.400H${end}${g}" style="fill:none;stroke:${grid.stroke};stroke-width:1.2;opacity:.75"/>`, m), line = add(`<path d="${d}" pathLength="100" fill="none" stroke-linecap="round" stroke-linejoin="round" style="stroke:${ink.style.stroke};stroke-width:5;stroke-dasharray:100 200"/>`, m), trace = line.firstChild;
    strip.before(long); ink.before(line); strip.remove(); const small = `scale(${(66 / (end - 26)).toFixed(3)},.515)`;
    pin(long, 26, 82); an(long, [{ transform: small, offset: 0, easing: E.out }, { transform: 'none', offset: .18 }, { transform: 'none', offset: .82, easing: E.io }, { transform: small, offset: 1 }], T, 0, E.line);
    an(ink, [{ opacity: 1, offset: 0 }, { opacity: 0, offset: .07 }, { opacity: 0, offset: .92 }, { opacity: 1, offset: 1 }], T, 0, E.line);
    an(trace, [{ strokeDashoffset: 100, opacity: 1, offset: 0 }, { strokeDashoffset: 100, opacity: 1, offset: .18 }, { strokeDashoffset: 0, opacity: 1, offset: .7 }, { strokeDashoffset: 0, opacity: 1, offset: .76 }, { strokeDashoffset: 0, opacity: 0, offset: .82 }, { strokeDashoffset: 0, opacity: 0, offset: 1 }], T, 0, E.line);
    // the pen goes along with its line, up and down with every beat (its point stands at 63.4, 68.6)
    let L = 0; try { L = trace.getTotalLength(); } catch { /* no drawing size: the pen only slides */ }
    const fr = [{ transform: 'none', offset: 0 }]; for (let i = 0; i <= 60; i++) { const q = L ? trace.getPointAtLength(L * i / 60) : { x: 42 + (end - 48) * i / 60, y: 68 }; fr.push({ transform: `translate(${(q.x - 63.4).toFixed(1)}px,${(q.y - 68.6).toFixed(1)}px)`, offset: +(.18 + .52 * i / 60).toFixed(4) }); }
    fr.push({ transform: `translate(${(end - 71).toFixed(1)}px,-6px)`, offset: .8, easing: E.io }, { transform: 'none', offset: .98 }, { transform: 'none', offset: 1 }); an(pen, fr, T, 0, E.line);
    pin(roll, 23, 85); an(roll, [{ transform: 'none', offset: 0, easing: E.out }, { transform: 'scale(1.2,1.66)', offset: .16 }, { transform: 'scale(1.2,1.66)', offset: .84, easing: E.io }, { transform: 'none', offset: 1 }], T, 0, E.line);
    const seam = roll.querySelector('path'); if (seam) { pin(seam, 23, 65); an(seam, [{ transform: 'rotate(0deg)', offset: 0 }, { transform: 'rotate(360deg)', offset: .22 }, { transform: 'rotate(360deg)', offset: .8 }, { transform: 'rotate(0deg)', offset: 1 }], T); }
    return T;
  } };

  // The moving logo and the way home. One drawing layer over the page: it takes no taps, moves nothing on the page and is gone when it ends.
  // In the page: <button data-lp="logo"> round the logo's <svg>, <button data-lp="name"> round the app's name. See README.md.
  const EASE = { out: 'cubic-bezier(.2,.8,.2,1)', in: 'cubic-bezier(.6,0,.9,.4)', io: 'cubic-bezier(.45,0,.4,1)', back: 'cubic-bezier(.3,1.5,.5,1)', line: 'linear' };
  const NS = 'http://www.w3.org/2000/svg';
  const COPY = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'display', 'shape-rendering'];
  let opt = {}, now = null, presses = 0;

  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.right > 0 ? r : null; };
  const markOf = (b) => [...b.querySelectorAll('svg')].find((s) => visible(s)) || null;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || (({ motion, effects }) => motion === 'off' || effects === 'off')(document.documentElement.dataset) || document.documentElement.classList.contains('nomotion') || !!opt.still?.();
  const el = (name, at = {}) => { const e = document.createElementNS(NS, name); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); return e; };

  /** A copy of the logo that keeps today's colours, whatever theme gave them. */
  function copyOf(svg) {
    const g = el('g'); for (const c of svg.childNodes) if (c.nodeType === 1) g.append(c.cloneNode(true));
    const from = [...svg.querySelectorAll('*')], to = [...g.querySelectorAll('*')];
    from.forEach((f, i) => {
      const s = getComputedStyle(f), t = to[i].style, busy = f.getAnimations().length > 0;
      for (const p of COPY) t.setProperty(p, s.getPropertyValue(p));
      if (!busy) { t.opacity = s.opacity; t.strokeDasharray = s.strokeDasharray; }
      t.setProperty('animation', 'none', 'important'); t.setProperty('transition', 'none', 'important');
    });
    return g;
  }

  function stopLogo() {
    if (!now) return; const n = now; now = null;
    clearTimeout(n.timer); for (const a of n.anims) { try { a.cancel(); } catch { /* gone */ } }
    n.stage.remove(); delete document.documentElement.dataset.lpOn;
  }
  /** Where the logo stands now; the layer goes with it. False when it is no longer there or something lies over it. */
  function place(first) {
    if (!now) return false; const n = now;
    let b = n.button; if (!b.isConnected) b = n.button = [...document.querySelectorAll('[data-lp="logo"]')].find(visible) || b;
    const svg = b.isConnected && markOf(b), r = svg && svg.getBoundingClientRect(); if (!r) return false;
    const over = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!first && !(over && b.contains(over))) return false;
    n.cam.setAttribute('transform', `translate(${r.left} ${r.top}) scale(${n.k}) translate(${-n.vb.x} ${-n.vb.y})`); return true;
  }

  /** While it plays: it follows the bar, and stops when the page is hidden, turned, or something opens over the logo. */
  let watching = false;
  function watch() {
    if (watching) return; watching = true; const check = () => { if (now && !place()) stopLogo(); };
    addEventListener('scroll', check, { passive: true, capture: true }); addEventListener('click', () => { if (now) requestAnimationFrame(check); }, true);
    addEventListener('resize', stopLogo); addEventListener('pagehide', stopLogo); document.addEventListener('visibilitychange', () => { if (document.hidden) stopLogo(); });
  }
  /** Plays the logo in this button from its start. A second press starts it again. */
  function playLogo(button = [...document.querySelectorAll('[data-lp="logo"]')].find(visible)) {
    watch(); stopLogo(); const svg = button && markOf(button); if (!svg || document.hidden || !svg.animate) return false;
    if (calm()) { svg.animate({ opacity: [1, 0.55, 1] }, { duration: 260 }); return true; }   // no movement: one short dim says that the press landed
    const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal, vb = v && v.width ? { x: v.x, y: v.y, w: v.width, h: v.height } : { x: 0, y: 0, w: r.width, h: r.height };
    const k = r.width / vb.w, W = document.documentElement.clientWidth, H = Math.min(innerHeight, Math.round(r.bottom + (SCENE.below ?? 2.4) * r.height));
    const stage = el('svg', { width: W, height: H, 'aria-hidden': 'true', focusable: 'false' });
    stage.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden;pointer-events:none;z-index:9999;margin:0;contain:strict;display:block`;
    const cam = el('g'), back = el('g'), m = copyOf(svg), front = el('g'); cam.append(back, m, front); stage.append(cam);
    document.documentElement.append(stage); document.documentElement.dataset.lpOn = '';
    const n = now = { button, stage, cam, k, vb, anims: [], timer: 0 }; place(true);
    const nameEl = [...document.querySelectorAll('[data-lp="name"]')].find(visible), nr = nameEl?.getBoundingClientRect();
    const X = (px) => (px - r.left) / k + vb.x, Y = (px) => (px - r.top) / k + vb.y, hour = new Date().getHours();
    const kit = {
      m, E: EASE, vb, k, press: presses++, hour, night: hour >= 18 || hour < 5,
      box: { l: X(0), t: Y(0), r: X(W), b: Y(H) }, name: nr ? { l: X(nr.left), r: X(nr.right), t: Y(nr.top), b: Y(nr.bottom) } : null,
      $: (s) => m.querySelector(s), $$: (s) => [...m.querySelectorAll(s)],
      /** One movement: one per element and property. at and ms in milliseconds. The easing is for each step between two frames, never for the whole, so an offset is a real moment. */
      an(e, frames, ms, at = 0, ease = EASE.io, more) { const f = Array.isArray(frames) ? frames.map((x) => ({ easing: ease, ...x })) : { easing: ease, ...frames }, a = e.animate(f, { duration: ms, delay: at, fill: 'both', ...more }); n.anims.push(a); return a; },
      pin(e, x, y) { e.style.transformBox = 'view-box'; e.style.transformOrigin = `${x}px ${y}px`; return e; },
      /** A group round these parts, in their place, so that they can move together. */
      group(...parts) { const g = el('g'); parts = parts.flat().filter(Boolean); parts[0].before(g); g.append(...parts); return g; },
      add(html, where = front) { const g = el('g'); g.innerHTML = html; where.append(g); return g; }, back, front,
      /** The logo comes closer and goes back. It stays inside the screen. */
      zoom(e, s, ms, inAt = 0.14, outAt = 0.84) {
        const cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2, dx = Math.max(0, X(3) - (cx - vb.w / 2 * s)), dy = Math.max(0, Y(3) - (cy - vb.h / 2 * s)), far = `translate(${dx}px,${dy}px) scale(${s})`;
        kit.pin(e, cx, cy); return kit.an(e, [{ transform: 'none', easing: EASE.out }, { transform: far, offset: inAt }, { transform: far, offset: outAt, easing: EASE.io }, { transform: 'none' }], ms, 0, EASE.line);
      },
    };
    let ms = 0; try { ms = SCENE.play(kit); } catch (err) { console.warn('logo', err); stopLogo(); return false; }   // a drawing that changed never costs the logo
    n.timer = setTimeout(stopLogo, ms + 20); return true;
  }

  // ---- a quick box on a page (keep: a selector for boxes that stand once on their page, never one that belongs to a card, a person or a question) ----
  const typed = new Map(); let held = [], asked = 0;
  const sign = (f) => [f.id, f.className, f.placeholder, f.getAttribute('aria-label')].join('|');
  function holdTyped() {
    document.activeElement?.blur?.();   // a field that saves when you leave it saves now
    if (opt.keep) for (const [f, v] of typed) if (f.isConnected && f.value === v && v && f.getClientRects().length) held = [...held.filter((x) => x.s !== sign(f)), { s: sign(f), v }];
    typed.clear();
  }
  function giveBack() {
    if (held.length) for (const f of document.querySelectorAll(opt.keep)) { if (f.value || !f.getClientRects().length) continue; const i = held.findIndex((x) => x.s === sign(f)); if (i < 0) continue; f.value = held.splice(i, 1)[0].v; f.dispatchEvent(new Event('input', { bubbles: true })); }
  }

  function press(e) {
    const b = e.target.closest?.('[data-lp]');
    if (!b) { if (held.length) setTimeout(giveBack, 80); return; }
    if (b.dataset.lp === 'logo') { playLogo(b); return; }
    if (b.dataset.lp !== 'name') return;
    e.preventDefault(); if (now) stopLogo();
    if (opt.atHome?.()) { (opt.top || (() => scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' })))(); return; }
    const open = Date.now() - asked > 6000 && opt.unsaved?.(); if (open) { asked = Date.now(); e.stopImmediatePropagation(); opt.tell?.(open); return; }   // words that only live on this page: say so, a second press leaves
    holdTyped(); opt.home?.();
  }
  /** home: opens the app's home page. unsaved: a sentence when something typed here would be lost, shown by tell. atHome: true when it is open (then the name goes to its top). still: true when the app's own motion switch is off. */
  function startLogoPlay(o = {}) {
    const again = !!opt.home; opt = o; if (again) return;
    document.addEventListener('click', press, true);
    document.addEventListener('input', (e) => { if (e.isTrusted && opt.keep && e.target.matches?.(opt.keep)) typed.set(e.target, e.target.value); }, true);
    addEventListener('popstate', () => setTimeout(giveBack, 80));
  }

  window.LogoPlay = { start: startLogoPlay, play: playLogo, stop: stopLogo };
})();
LogoPlay.start({home(){},unsaved(){try{return [...document.querySelectorAll('.gl-ta,.rd-ta,#rmTxt,#phRep')].some(t=>t.value.trim()&&t.value.trim()!==t.defaultValue.trim()&&t.offsetParent)?'What you wrote here is not kept. Press Sinus once more to leave it.':'';}catch(e){return '';}},tell:toast,atHome(){try{return !$('v-learn').hidden&&HOME2.on();}catch(e){return false;}}});
