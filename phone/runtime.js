// A very small Roku: just enough of its screen and its language for the games to run on a phone.
'use strict';
const Roku = (() => {
  // ---- the language ----
  const nil = a => a === undefined || a === null;
  const $eq = (a, b) => nil(a) || nil(b) ? nil(a) && nil(b) : a === b;
  const $int = a => Math.trunc(a), $div = (a, b) => Math.trunc(Math.trunc(a) / Math.trunc(b)), $mod = (a, b) => Math.trunc(a) % Math.trunc(b);
  const low = k => typeof k === 'string' ? k.toLowerCase() : k;
  const $get = (a, k) => { if (nil(a)) throw Error('nothing there to ask for ' + k); return a instanceof Node ? a.get(k) : a[k]; };
  const $set = (a, k, v) => { if (a instanceof Node) a.set(k, v); else a[k] = v; };
  const $at = (a, i) => { if (nil(a)) throw Error('nothing there to look in for ' + i); return Array.isArray(a) ? a[Math.trunc(i)] : a instanceof Node ? a.get(low(i)) : a[low(i)]; };
  const $put = (a, i, v) => { if (Array.isArray(a)) { i = Math.trunc(i); while (a.length < i) a.push(null); a[i] = v; } else if (a instanceof Node) a.set(low(i), v); else a[low(i)] = v; };
  const keys = a => Object.keys(a).sort();
  const $each = a => nil(a) ? [] : Array.isArray(a) ? a : keys(a);
  const json = v => JSON.stringify(v, (k, x) => x === undefined ? null : x);
  const unjson = t => { try { return JSON.parse(t, (k, v) => { if (v && typeof v === 'object' && !Array.isArray(v)) { const o = {}; for (const q in v) o[q.toLowerCase()] = v[q]; return o; } return v; }); } catch (e) { return null; } };
  const num = n => Number.isInteger(n) ? String(n) : String(+n.toPrecision(7));
  const STR = { len: s => s.length, left: (s, n) => s.slice(0, Math.max(0, n)), right: (s, n) => n <= 0 ? '' : s.slice(-n), mid: (s, a, n) => nil(n) ? s.slice(a) : s.substr(a, n), trim: s => s.trim(), instr: (s, a, b) => nil(b) ? s.indexOf(a) : s.indexOf(b, a), replace: (s, a, b) => s.split(a).join(b), split: (s, a) => s.split(a), tostr: s => s };
  const ARR = { count: a => a.length, push: (a, v) => { a.push(v); }, pop: a => nil(a[a.length - 1]) ? (a.pop(), null) : a.pop(), shift: a => a.length ? a.shift() : null, unshift: (a, v) => { a.unshift(v); }, delete: (a, i) => i >= 0 && i < a.length && !!a.splice(i, 1), append: (a, b) => { a.push(...b); }, clear: a => { a.length = 0; } };
  const OBJ = { count: a => Object.keys(a).length, doesexist: (a, k) => low(k) in a, keys, delete: (a, k) => delete a[low(k)], clear: a => { for (const k in a) delete a[k]; }, append: (a, b) => { Object.assign(a, b); } };
  const $call = (a, k, ...x) => {
    if (nil(a)) throw Error('nothing there to ' + k);
    const t = typeof a === 'string' ? STR : Array.isArray(a) ? ARR : typeof a === 'number' ? { tostr: num } : null;
    if (t) { if (!t[k]) throw Error('no ' + k); return t[k](a, ...x); }
    if (typeof a[k] === 'function') return a[k](...x);
    if (OBJ[k] && !(a instanceof Node)) return OBJ[k](a, ...x);
    throw Error('no ' + k + ' here');
  };
  let seed = (Math.random() * 2 ** 32) >>> 0;
  const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const files = {}, W = f => (m, ...x) => f(...x);
  const LIB = {
    rnd: W(n => n === 0 ? rnd() : 1 + Math.floor(rnd() * Math.trunc(n))), int: W(Math.floor), fix: W(Math.trunc), cint: W(Math.round), abs: W(Math.abs), sgn: W(Math.sign), sqr: W(Math.sqrt), sin: W(Math.sin), cos: W(Math.cos), tan: W(Math.tan), atn: W(Math.atan), exp: W(Math.exp), log: W(Math.log),
    chr: W(n => String.fromCodePoint(n)), asc: W(s => s.codePointAt(0) || 0), str: W(n => (n < 0 ? '' : ' ') + num(n)), stri: W(n => (n < 0 ? '' : ' ') + num(n)), val: W(s => parseFloat(s) || 0), len: W(s => s.length), left: W(STR.left), right: W(STR.right), mid: W((s, a, n) => nil(n) ? s.slice(a - 1) : s.substr(a - 1, n)), ucase: W(s => s.toUpperCase()), lcase: W(s => s.toLowerCase()), instr: W((a, s, t) => s.indexOf(t, a - 1) + 1),
    parsejson: W(unjson), formatjson: W(json), readasciifile: W(f => files[f.split('/').pop()] || ''), type: W(a => nil(a) ? 'Invalid' : typeof a),
    createobject: W((k, a) => { k = k.toLowerCase(); if (k === 'rosgnode') return new Node(a); if (k === 'roregistrysection') return prefs; if (k === 'rotimespan') return new Span(); if (k === 'rodatetime') return new When(); if (k === 'roassociativearray') return {}; throw Error('no ' + k); })
  };
  // ---- what it remembers, kept on the phone ----
  const store = typeof localStorage === 'undefined' ? { getItem: () => null, setItem() {}, removeItem() {} } : localStorage, P = 'room.';
  const prefs = { exists: k => { try { return store.getItem(P + k.toLowerCase()) !== null; } catch (e) { return false; } }, read: k => { try { return store.getItem(P + k.toLowerCase()) || ''; } catch (e) { return ''; } }, write: (k, v) => { try { store.setItem(P + k.toLowerCase(), v); } catch (e) {} return true; }, delete: k => { try { store.removeItem(P + k.toLowerCase()); } catch (e) {} return true; }, flush: () => true };
  // ---- time, which stops when the phone is put away ----
  let skew = 0, held = 0; const real = () => performance.now(), now = () => (held || real()) - skew;
  class Span { constructor() { this.t = now(); } mark() { this.t = now(); } totalmilliseconds() { return Math.round(now() - this.t); } totalseconds() { return Math.floor((now() - this.t) / 1000); } }
  class When { constructor() { this.d = new Date(); this.loc = false; } tolocaltime() { this.loc = true; } asseconds() { return Math.floor(this.d / 1000) - (this.loc ? this.d.getTimezoneOffset() * 60 : 0); } getmonth() { return (this.loc ? this.d.getMonth() : this.d.getUTCMonth()) + 1; } getdayofweek() { return this.loc ? this.d.getDay() : this.d.getUTCDay(); } getdayofmonth() { return this.loc ? this.d.getDate() : this.d.getUTCDate(); } getyear() { return this.loc ? this.d.getFullYear() : this.d.getUTCFullYear(); } gethours() { return this.loc ? this.d.getHours() : this.d.getUTCHours(); } getminutes() { return this.loc ? this.d.getMinutes() : this.d.getUTCMinutes(); } }
  const timers = new Set();
  // ---- the screen ----
  let dirty = true, hooks = { sound() {}, voice() {} };
  const START = { translation: [0, 0], width: 0, height: 0, opacity: 1, visible: true, rotation: 0, scale: [1, 1], scalerotatecenter: [0, 0], text: '', color: '0xDDDDDDFF', uri: '', blendcolor: '0xFFFFFFFF', horizalign: 'left', vertalign: 'top', id: '', wrap: false, linespacing: 8, size: 30, font: null, duration: 0, repeat: false };
  class Node {
    constructor(kind) { this.kind = kind; this.f = {}; this.kids = []; this.on = {}; this.up = null; }
    get(k) { const v = k in this.f ? this.f[k] : START[k]; return k === 'translation' || k === 'scale' ? v.slice() : v; }
    set(k, v) {
      const was = this.f[k]; this.f[k] = v; dirty = true;
      if (k === 'control') { if (this.kind === 'Timer') { if (v === 'start') { this.due = now() + this.get('duration') * 1000; timers.add(this); } else timers.delete(this); } else if (this.kind === 'SoundEffect' && v === 'play') hooks.sound(this.f.uri); }
      if (this.kind === 'Voice') hooks.voice(this, k, v);
      if (this.on[k] && (this.always || was !== v)) for (const fn of this.on[k]) fn();
    }
    createchild(kind) { const n = new Node(kind); n.owner = this.owner; n.up = this; this.kids.push(n); dirty = true; return n; }
    appendchild(n) { if (n.up) n.up.removechild(n); n.up = this; n.owner = this.owner; this.kids.push(n); dirty = true; return true; }
    insertchild(n, i) { n.up = this; n.owner = this.owner; this.kids.splice(i, 0, n); dirty = true; return true; }
    removechild(n) { const i = this.kids.indexOf(n); if (i < 0) return false; this.kids.splice(i, 1); n.up = null; dirty = true; return true; }
    getchild(i) { return this.kids[i] || null; }
    getchildcount() { return this.kids.length; }
    observefield(k, fn) { k = k.toLowerCase(); (this.on[k] = this.on[k] || []).push(() => { const o = this.owner; o.$f[fn.toLowerCase()](o.m); }); return true; }
  }
  const css = {}, colour = c => css[c] || (css[c] = (() => { const h = String(c).replace(/^0x|^#/i, '').padEnd(8, 'F'); return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${parseInt(h.slice(6, 8), 16) / 255})`; })());
  const pics = new Map(), tints = new Map(); let where = '';
  const path = u => where + u.replace(/^pkg:\//, '').replace(/^https:\/\/faemayhem\.github\.io\/roku-link\//, '');
  function pic(u) { let p = pics.get(u); if (!p) { p = new Image(); p.onload = () => { p.ok = true; dirty = true; }; p.onerror = () => { p.bad = true; }; p.src = path(u); pics.set(u, p); } return p.ok ? p : null; }
  function tinted(u, c) {
    const k = u + c; let t = tints.get(k); if (t) return t; const p = pic(u); if (!p) return null;
    t = document.createElement('canvas'); t.width = p.width; t.height = p.height; const g = t.getContext('2d'); g.drawImage(p, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = colour(c.slice(0, 8) + 'FF'); g.fillRect(0, 0, t.width, t.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(p, 0, 0);
    if (tints.size > 60) tints.delete(tints.keys().next().value); tints.set(k, t); return t;
  }
  const face = f => { const s = f ? f.get('size') : 30, b = f && /Bold/.test(f.get('uri')); return [(b ? '700 ' : '') + s + 'px ' + (b ? 'system-ui, Roboto, sans-serif' : 'Fell, serif'), s, b]; };
  const fits = new Map();
  function lines(g, t, wide, wrap) {
    const k = g.font + '|' + wide + '|' + wrap + '|' + t; let o = fits.get(k); if (o) return o; o = [];
    for (const para of String(t).split('\n')) { if (!wrap || !wide) { o.push(para); continue; } let l = ''; for (const w of para.split(' ')) { const q = l ? l + ' ' + w : w; if (l && g.measureText(q).width > wide) { o.push(l); l = w; } else l = q; } o.push(l); }
    if (fits.size > 400) fits.clear(); fits.set(k, o); return o;
  }
  function paint(g, n, a) {
    const f = n.f; if (f.visible === false) return; a *= 'opacity' in f ? Math.max(0, Math.min(1, f.opacity)) : 1; if (a <= 0.004) return;
    const t = f.translation || START.translation; g.save(); g.translate(t[0], t[1]);
    if (f.rotation || f.scale) { const c = f.scalerotatecenter || [0, 0], s = f.scale || [1, 1]; g.translate(c[0], c[1]); g.rotate(-(f.rotation || 0)); g.scale(s[0], s[1]); g.translate(-c[0], -c[1]); }
    if (f.clippingrect) { const c = f.clippingrect; g.beginPath(); g.rect(c[0], c[1], c[2], c[3]); g.clip(); }
    g.globalAlpha = a;
    if (n.kind === 'Rectangle') { g.fillStyle = colour(f.color || '0xFFFFFFFF'); g.fillRect(0, 0, f.width || 0, f.height || 0); }
    else if (n.kind === 'Poster' && f.uri) {
      const c = f.blendcolor && !/^0xFFFFFF/i.test(f.blendcolor) ? f.blendcolor : '', p = c ? tinted(f.uri, c) : pic(f.uri);
      if (p) { let w = f.width || p.width, h = f.height || p.height, x = 0, y = 0; if (/scaleToFit/i.test(f.loaddisplaymode || '')) { const s = Math.min(w / p.width, h / p.height); x = (w - p.width * s) / 2; y = (h - p.height * s) / 2; w = p.width * s; h = p.height * s; } g.drawImage(p, x, y, w, h); }
    } else if (n.kind === 'Label' && f.text) {
      const [font, size] = face(f.font); g.font = font; g.fillStyle = colour(f.color || START.color); const mt = g.measureText('Hg'), up = mt.fontBoundingBoxAscent || size * .9, lh = up + (mt.fontBoundingBoxDescent || size * .3), gap = 'linespacing' in f ? f.linespacing : 8, wide = f.width || 0;
      let l = lines(g, f.text, wide, f.wrap); const high = f.height || 0;
      if (high && f.wrap) { const fit = Math.max(1, Math.floor((high + gap + 2) / (lh + gap))); if (l.length > fit) { l = l.slice(0, fit); l[fit - 1] = l[fit - 1].replace(/\W*$/, '') + '…'; n.cut = true; } }
      const all = l.length * lh + (l.length - 1) * gap; let y = high && f.vertalign === 'center' ? (high - all) / 2 : high && f.vertalign === 'bottom' ? high - all : 0;
      const al = f.horizalign || 'left'; for (const s of l) { let w = g.measureText(s).width, sq = wide && w > wide ? wide / w : 1; g.save(); g.translate(al === 'center' ? (wide - w * sq) / 2 : al === 'right' ? wide - w * sq : 0, y + up); if (sq < 1) g.scale(sq, 1); g.fillText(s, 0, 0); g.restore(); y += lh + gap; }
    }
    for (const k of n.kids) paint(g, k, a); g.restore();
  }
  // ---- opening a game ----
  const parts = {};
  function open(name) {
    const d = parts[name]; if (!d) throw Error('no game called ' + name);
    const top = new Node('Group'), c = { $f: Object.create(LIB), m: {} }; top.owner = c; top.always = true; c.top = top; c.m.top = top;
    for (const k in d.fields) top.f[k] = d.fields[k]; for (const src of d.scripts) code[src](c.$f, $eq, $div, $mod, $get, $set, $at, $put, $call, $each, $int);
    for (const k in d.watch) (top.on[k] = top.on[k] || []).push(() => c.$f[d.watch[k]](c.m)); for (const q of d.kids) { const n = top.createchild(q.kind); Object.assign(n.f, q.f); }
    c.$f.init(c.m); return c;
  }
  const code = {};
  function beat() { const t = now(); for (const k of [...timers]) if (timers.has(k) && t >= k.due) { if (k.get('repeat')) k.due = Math.max(k.due + k.get('duration') * 1000, t); else timers.delete(k); for (const fn of k.on.fire || []) fn(); } }
  return {
    parts, code, files, prefs, open, beat, paint, Node, hooks, pics, rnd: LIB.rnd, now,
    close: c => { for (const t of [...timers]) if (t.owner === c) timers.delete(t); }, hold: on => { if (on && !held) held = real(); else if (!on && held) { skew += real() - held; held = 0; } }, get held() { return !!held; },
    get dirty() { return dirty; }, set dirty(v) { dirty = v; }, get seed() { return seed; }, set seed(v) { seed = v >>> 0; }, set where(v) { where = v; }, path, load: u => new Promise(r => { const p = pics.get(u); if (p && (p.ok || p.bad)) return r(); pic(u); const q = pics.get(u); q.addEventListener('load', r); q.addEventListener('error', r); }),
    get busy() { return timers.size; }
  };
})();
if (typeof module !== 'undefined') module.exports = Roku;
