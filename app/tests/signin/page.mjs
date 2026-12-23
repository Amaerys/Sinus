// One-page apps (Lime, Sinus, Dragonfruit): the built index.html in jsdom, with the pretend Google and the real service code.
import fs from 'node:fs'; import { createRequire } from 'node:module'; import { webcrypto } from 'node:crypto';
export * from './world.mjs';
const need = createRequire((process.env.TOOLS || '/root/tools') + '/x.js'), { JSDOM, VirtualConsole } = need('jsdom'), FDB = need('fake-indexeddb'); let last = null;
const ctx = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 1 : k === 'width' || k === 'length' ? 1 : k === 'data' ? new Uint8ClampedArray(4) : k in t && k !== 'arguments' && k !== 'caller' && typeof k === 'symbol' ? t[k] : ctx()), set: () => true, apply: () => ctx() });   // a canvas that swallows everything
export const errors = [];
export async function openPage(B, file, address, { wait = 700, canvas = false } = {}) {
  if (last) try { last.close(); } catch {}
  const W = B.open(address), vc = new VirtualConsole(); vc.on('jsdomError', (e) => { if (!/Not implemented|Could not (load|parse)/i.test(e.message)) errors.push(String(e.detail?.stack || e.message).slice(0, 600)); });
  const cookie = Object.getOwnPropertyDescriptor(W.g.document, 'cookie');
  const dom = new JSDOM(fs.readFileSync(file, 'utf8'), { url: address, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
    last = w; Object.defineProperty(w, 'localStorage', { value: W.g.localStorage }); Object.defineProperty(w.document, 'cookie', { get: () => cookie.get.call(W.g.document), set: (v) => cookie.set.call(W.g.document, v) });
    Object.defineProperty(w, 'crypto', { value: webcrypto }); w.fetch = (...a) => W.g.fetch(...a); w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.Response = Response; w.Request = Request; w.AbortController = AbortController; w.indexedDB = new FDB.IDBFactory(); w.IDBKeyRange = FDB.IDBKeyRange; w.Uint8Array = Uint8Array; w.CompressionStream = CompressionStream; w.DecompressionStream = DecompressionStream;
    w.matchMedia = (q) => ({ matches: /standalone/.test(q), addEventListener() {}, addListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.Element.prototype.animate = () => ({ finished: Promise.resolve(), cancel() {} }); w.Path2D = class { constructor() { return ctx(); } }; w.HTMLCanvasElement.prototype.getContext = () => (canvas ? ctx() : null); for (const c of ['ResizeObserver', 'IntersectionObserver']) w[c] = class { observe() {} unobserve() {} disconnect() {} };
    Object.defineProperty(w.navigator, 'onLine', { get: () => !B.offline, configurable: true });
  } });
  const w = dom.window; const add = w.document.body.append.bind(w.document.body); w.document.body.append = (...x) => x.forEach((f) => { if (f?.tagName === 'IFRAME') { W.asked = (W.asked || 0) + 1; setTimeout(() => f.dispatchEvent(new w.Event('load')), 1); } else add(f); });
  const goTo = (u) => { W.left = u; }; for (let i = 0; i < 20 && !(w.Quiet || w.__lime?.quiet || w.SINUS_QUIET); i++) await new Promise((r) => setTimeout(r, 20)); const Q = () => w.Quiet || w.__lime?.quiet || w.SINUS_QUIET; if (Q()) Q().go.to = goTo;
  await new Promise((r) => setTimeout(r, wait));
  const all = (s) => [...w.document.querySelectorAll(s)];
  return { w, d: w.document, W, address: () => w.location.href, text: () => w.document.body.textContent.replace(/\s+/g, ' '), button: (re) => all('button').find((b) => re.test(b.textContent.trim()) && !b.closest('[hidden]')), wait: (ms) => new Promise((r) => setTimeout(r, ms)) };
}
