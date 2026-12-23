// A pretend browser (several origins, one cookie jar, back button), a pretend Google, and the REAL service code of the Yuzu repo. No network.
import { createHash, webcrypto } from 'node:crypto';
import { pathToFileURL } from 'node:url'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
export const YUZU = process.env.YUZU || '/root/r/Yuzu';
// (a copy, because node wants the .ts that the repo's own import leaves out)
const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'suite-')); fs.writeFileSync(copy + '/package.json', '{"type":"module"}');
for (const f of ['suite.ts', 'google.ts']) fs.writeFileSync(`${copy}/${f}`, fs.readFileSync(`${YUZU}/worker/${f}`, 'utf8').replace(/from "\.\/google"/g, 'from "./google.ts"'));
export const { suite, resetSuiteLimits, seal } = await import(pathToFileURL(copy + '/suite.ts'));
export const A = 'https://www.googleapis.com/auth/', CLIENT = '753489712404-ra7ahu34gjl305b4ss1765idmqg7am5s.apps.googleusercontent.com';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
/** Google. `mood`: what happens on its screen. */
export function google() {
  const G = { mood: 'yes', who: { sub: '1', email: 'owner@example.com' }, tick: null, grants: new Map(), codes: new Map(), tokens: new Map(), calls: [], screens: [], n: 0, narrow: true, down: false, frame: 'no', noRefresh: false };
  const mint = (scope, r) => { const t = 'at-' + ++G.n; G.tokens.set(t, { scope, r }); return t; };
  G.dead = (t) => { const x = G.tokens.get(t); return !x || (x.r && !G.grants.has(x.r)); };
  /** the page went to Google: → where Google sends it back, or null when it never does */
  G.screen = (u) => {
    const q = new URL(u).searchParams, back = q.get('redirect_uri'), state = q.get('state'); G.screens.push(Object.fromEntries(q));
    const code = q.get('response_type') === 'code', send = (o) => back + (code ? '?' : '#') + new URLSearchParams({ state, ...o });
    if (q.get('client_id') !== CLIENT || !/^https:\/\/[a-z]+\.citrusgrove\.dev\/$/.test(back)) return null;
    if (q.get('prompt') === 'none') return send({ error: 'interaction_required' });
    if (G.mood === 'nothing') return null; if (G.mood !== 'yes') return send({ error: G.mood });
    let scope = q.get('scope').split(' '); if (G.tick) scope = scope.filter((x) => G.tick(x)); scope = scope.join(' ');
    if (!code) return send({ access_token: (() => { const t = mint(scope); G.tokens.get(t).who = G.who.email; return t; })(), expires_in: '3599', token_type: 'Bearer', scope });
    const c = '4/0A' + webcrypto.randomUUID().replace(/-/g, ''); G.codes.set(c, { scope, back, ch: q.get('code_challenge'), off: q.get('access_type') === 'offline' && q.get('prompt') === 'consent', who: { ...G.who } });
    return send({ code: c, scope, authuser: '0', prompt: 'consent' });
  };
  /** the service talks to Google */
  G.fetch = async (url, init) => {
    const f = Object.fromEntries(new URLSearchParams(init.body)); G.calls.push({ url, f }); const say = (o, status = 200) => new Response(JSON.stringify(o), { status });
    if (G.down) throw new Error('down');
    if (/revoke/.test(url)) { const ok = G.grants.delete(f.token); return say({}, ok ? 200 : 400); }
    if (f.client_secret !== 'shh' || f.client_id !== CLIENT) return say({ error: 'invalid_client' }, 401);
    if (f.grant_type === 'authorization_code') { const c = G.codes.get(f.code); G.codes.delete(f.code); if (!c || c.back !== f.redirect_uri || createHash('sha256').update(f.code_verifier || '').digest('base64url') !== c.ch) return say({ error: 'invalid_grant' }, 400);
      const r = 'rt-' + ++G.n, keep = c.off && !G.noRefresh; if (keep) G.grants.set(r, c); return say({ access_token: mint(c.scope, keep ? r : ''), expires_in: 3599, scope: c.scope, id_token: `x.${b64({ aud: CLIENT, ...c.who })}.y`, ...(keep ? { refresh_token: r } : {}) }); }
    const g = G.grants.get(f.refresh_token); if (!g) return say({ error: 'invalid_grant' }, 400);
    if (f.scope && f.scope.split(' ').some((x) => !g.scope.split(' ').includes(x))) return say({ error: 'invalid_scope' }, 400);
    const scope = f.scope && G.narrow ? f.scope : g.scope; return say({ access_token: mint(scope, f.refresh_token), expires_in: 3599, scope });
  };
  return G;
}
/** One browser profile: a cookie jar and each origin's storage. */
export function browser(G, { service = true, secret = 'shh', full = false } = {}) {
  const B = { G, jar: new Map(), stores: new Map(), service, secret, full, offline: false, asked: [], other: null };
  const host = (o) => new URL(o).hostname, dom = 'citrusgrove.dev';
  const setCookie = (line, from) => { const [kv, ...at] = line.split(/;\s*/), i = kv.indexOf('='), n = kv.slice(0, i), v = kv.slice(i + 1), a = Object.fromEntries(at.map((x) => { const [k, ...r] = x.split('='); return [k.toLowerCase(), r.join('=') || true]; }));
    if (n.startsWith('__Host-') && (a.domain || a.path !== '/' || !a.secure)) throw new Error('browser refuses ' + n); const d = a.domain || '=' + from, k = d + '|' + n; if (String(a['max-age']) === '0') B.jar.delete(k); else B.jar.set(k, { n, v, d, http: !!a.httponly }); };
  const cookiesFor = (h, js) => [...B.jar.values()].filter((c) => (c.d === '=' + h || (c.d === dom && h.endsWith('.' + dom))) && !(js && c.http)).map((c) => `${c.n}=${c.v}`).join('; ');
  B.setCookie = setCookie;
  /** Open an address: a fresh page of that app. → what the page's own code sees as globals */
  B.open = (address) => {
    const u = new URL(address), origin = u.origin; if (!B.stores.has(origin)) B.stores.set(origin, new Map()); const S = B.stores.get(origin), W = { left: null, listeners: new Map(), frames: [], origin };
    const store = { getItem: (k) => (S.has(k) ? S.get(k) : null), setItem: (k, v) => { if (B.full) throw new Error('QuotaExceededError'); S.set(k, String(v)); }, removeItem: (k) => S.delete(k) };
    const loc = { get href() { return u.href; }, origin, protocol: u.protocol, host: u.host, hostname: u.hostname, get pathname() { return u.pathname; }, get search() { return u.search; }, get hash() { return u.hash; }, set hash(v) { u.hash = v; }, assign: (x) => { W.left = String(x); }, replace: (x) => { W.left = String(x); } };
    const on = (t, f) => { if (!W.listeners.has(t)) W.listeners.set(t, new Set()); W.listeners.get(t).add(f); }, off = (t, f) => W.listeners.get(t)?.delete(f);
    W.fire = (t, e = {}) => { for (const f of [...(W.listeners.get(t) || [])]) f({ type: t, ...e }); };
    const el = (tag) => ({ tagName: tag.toUpperCase(), style: {}, ls: {}, setAttribute() {}, addEventListener(t, f) { this.ls[t] = f; }, remove() { W.frames = W.frames.filter((x) => x !== this); }, contentWindow: {}, append() {} });
    const doc = { visibilityState: 'visible', addEventListener: on, removeEventListener: off, createElement: el, get cookie() { return cookiesFor(u.hostname, true); }, set cookie(v) { setCookie(v, u.hostname); },
      body: { append: (f) => { if (f.tagName !== 'IFRAME') return; W.frames.push(f); G.calls.push({ url: 'frame', f: {} }); setTimeout(() => { if (B.offline) return; const back = G.frame === 'yes' ? (() => { const q = new URL(f.src).searchParams, t = 'at-' + ++G.n; G.tokens.set(t, { scope: q.get('scope') }); return '#' + new URLSearchParams({ access_token: t, state: q.get('state'), scope: q.get('scope'), expires_in: '3599' }); })() : G.frame === 'no' ? '#' + new URLSearchParams({ error: 'interaction_required', state: new URL(f.src).searchParams.get('state') }) : null; if (back) W.fire('message', { origin, source: f.contentWindow, data: { quiet: back.slice(1) } }); else f.ls.load?.(); }, 1); } },
      head: { append: (s) => { setTimeout(() => s.onerror?.(), 1); } }, documentElement: { dataset: {} }, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null };
    const fetchFn = async (x, init = {}) => {
      const t = new URL(x, origin); B.asked.push({ from: origin, url: t.href, init }); if (B.offline) throw new TypeError('Failed to fetch');
      if (t.pathname.startsWith('/api/google/suite')) { if (!B.service) throw new TypeError('Failed to fetch');
        const head = { origin, 'sec-fetch-site': origin === t.origin ? 'same-origin' : 'same-site', ...(cookiesFor(t.hostname) ? { cookie: cookiesFor(t.hostname) } : {}) }, env = { GOOGLE_CLIENT_SECRET: B.secret };
        if (origin !== t.origin) { const p = await suite(new Request(t, { method: 'OPTIONS', headers: head }), env, t.pathname, G.fetch); if (p.status !== 204 || p.headers.get('access-control-allow-origin') !== origin || p.headers.get('access-control-allow-credentials') !== 'true') throw new TypeError('CORS'); }
        const r = await suite(new Request(t, { method: 'POST', headers: { ...head, ...init.headers }, body: init.body }), env, t.pathname, G.fetch); for (const c of r.headers.getSetCookie()) setCookie(c, t.hostname);
        if (origin !== t.origin && r.headers.get('access-control-allow-origin') !== origin) throw new TypeError('CORS'); if (B.dropAnswer) throw new TypeError('dropped'); return r; }
      if (/oauth2.googleapis.com\/revoke/.test(t.href)) { G.calls.push({ url: t.href, f: {} }); return new Response('{}'); }
      const tok = (init.headers?.Authorization || init.headers?.authorization || '').replace('Bearer ', ''); if (B.other) { const o = B.other(t, tok, init); if (o) return o; }
      if (/about/.test(t.href) && G.tokens.get(tok)?.who) return new Response(JSON.stringify({ user: { emailAddress: G.tokens.get(tok).who } }));
      if (G.dead(tok)) return new Response('{"error":{"message":"bad token"}}', { status: 401, headers: { 'content-type': 'application/json' } });
      return new Response(JSON.stringify(/userinfo/.test(t.href) ? { email: G.who.email } : /about/.test(t.href) ? { user: { emailAddress: G.who.email } } : { files: [], items: [], changes: [], startPageToken: '1', newStartPageToken: '1' }), { status: 200, headers: { 'content-type': 'application/json' } }); };
    W.g = { localStorage: store, sessionStorage: { getItem: (k) => S.get('ss:' + k) ?? null, setItem: (k, v) => S.set('ss:' + k, String(v)), removeItem: (k) => S.delete('ss:' + k) }, location: loc, history: { replaceState: (a, b, x) => { const n = new URL(x, u.href); u.pathname = n.pathname; u.search = n.search; u.hash = n.hash; } }, document: doc, fetch: fetchFn, addEventListener: on, removeEventListener: off, matchMedia: (q) => ({ matches: /standalone/.test(q), addEventListener() {}, addListener() {} }), crypto: webcrypto };
    W.nav = { onLine: !B.offline, userAgent: 'test', standalone: true }; W.address = () => u.href; W.store = S; return W;
  };
  return B;
}
/** Make this page the one whose code runs, and load a module fresh in it. */
let n = 0;
export async function enter(W, file) {
  for (const [k, v] of Object.entries(W.g)) Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
  Object.defineProperty(globalThis, 'navigator', { value: W.nav, configurable: true, writable: true }); globalThis.window = globalThis; globalThis.parent = globalThis; globalThis.self = globalThis;
  return file ? import(pathToFileURL(file).href + '?p=' + ++n) : null;
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export function checker() { let bad = 0, good = 0; return { check: (ok, what) => { if (ok) good++; else { bad++; console.log('  FAIL ' + what); } }, done: (name) => { console.log(`${name}: ${good} passed${bad ? `, ${bad} FAILED` : ''}`); return bad; } }; }
