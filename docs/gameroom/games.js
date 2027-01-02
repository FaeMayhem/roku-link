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

Roku.parts=Object.assign(Roku.parts,{"GameBap":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","bap.brs"],"kids":[]},"GameBites":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","bites.brs"],"kids":[]},"GameBones":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","bones.brs"],"kids":[]},"GameCrypts":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","tables.brs","tablekeys.brs","crypts.brs"],"kids":[]},"GameDial":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","dial.brs"],"kids":[]},"GameDice":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","tables.brs","tablekeys.brs","dice.brs"],"kids":[]},"GameDust":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","dust.brs"],"kids":[]},"GameEpitaphs":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","tables.brs","tablekeys.brs","epitaphs.brs"],"kids":[]},"GameGraves":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","graves.brs"],"kids":[]},"GameHat":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","hat.brs"],"kids":[]},"GameInquest":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","tables.brs","tablekeys.brs","inquest.brs"],"kids":[]},"GameKidneys":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","tables.brs","tablekeys.brs","kidneys.brs"],"kids":[]},"GameLantern":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","lantern.brs"],"kids":[]},"GameMahjong":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","tables.brs","tablekeys.brs","mahjong.brs"],"kids":[]},"GameMantel":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","mantel.brs"],"kids":[]},"GameMaze":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","maze.brs"],"kids":[]},"GameNight":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","night.brs"],"kids":[]},"GameParts":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","tables.brs","tablekeys.brs","trivia.brs","parts.brs"],"kids":[]},"GameParty":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","party.brs"],"kids":[]},"GamePatience":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","tables.brs","tablekeys.brs","patience.brs"],"kids":[]},"GamePictures":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","tables.brs","tablekeys.brs","pictures.brs"],"kids":[]},"GamePotion":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","potion.brs"],"kids":[]},"GameQuack":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","tables.brs","tablekeys.brs","trivia.brs","quack.brs"],"kids":[]},"GameQuest":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","tables.brs","tablekeys.brs","quest.brs"],"kids":[]},"GameRace":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","race.brs"],"kids":[]},"GameSeance":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","seance.brs"],"kids":[]},"GameShelves":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","shelves.brs"],"kids":[]},"GameStars":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","stars.brs"],"kids":[]},"GameZoom":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["arcade.brs","zoom.brs"],"kids":[]},"Oracle":{"fields":{"key":"","from":"remote","ask":"","hush":false,"done":false,"info":""},"watch":{"key":"onkey","ask":"onask","hush":"onhush"},"scripts":["sky.brs","oracle.brs"],"kids":[]},"Game":{"fields":{"key":"","from":"remote","done":false,"info":""},"watch":{"key":"onkey"},"scripts":["Game.xml"],"kids":[{"kind":"Poster","f":{"uri":"pkg:/images/game_room.jpg","width":1920,"height":1080}}]}});
Object.assign(Roku.files,{"oracle.json":"{\"places\":{\"body\":[[\"You've already left, up there. The rest of you is still looking for its shoes.\",\"You know how to do this. You keep asking other people anyway.\",\"You've an answer. You're waiting for somebody to make you say it.\",\"You're thinking about everybody's supper but your own.\",\"You've made a rule about this. Check whether you still agree with it.\",\"You're thinking what you were taught to think. See if it's still true.\",\"You're of two minds, and both of them are charming.\",\"You're steering with your teeth clenched. Loosen your jaw.\",\"You're calmer about this than you let on.\",\"You need an evening with nobody talking at you.\",\"You think it's luck. Some of it was you.\",\"You're adding it up fairly. Most people don't bother.\",\"Try thinking about it from the other end. Start with what you'd miss.\",\"You keep thinking about how it was. It isn't.\",\"You're mixing two worries together. Take them one at a time.\",\"You're going round and round on it like that machine on the carpet.\",\"One thing you were sure of has come loose. Good. It was holding up the wrong wall.\",\"You've let yourself think it might turn out well. Carry on.\",\"It's two in the morning in there. Don't decide anything.\",\"You're thinking clearly. Write it down while it lasts.\",\"You keep hearing it call. You can answer.\",\"You've thought it all the way through. You can stop now.\",\"There's a new feeling up there pretending to be an idea.\",\"You're brooding, dear. It's only dressed up as thinking.\",\"You've a picture in your head of how happy looks. Dust it.\",\"You're thinking about a particular person. So am I, now.\",\"Here's an idea with its sleeves rolled up.\",\"You're arguing with somebody who isn't here.\",\"You've too many things on the go in there. Put one down.\",\"You want to run at it. At least look which way it's facing.\",\"That's a sharp clean thought. Don't wave it about.\",\"You're rehearsing what you should've said. Nobody's going to ask for it.\",\"It looks worse from in there than it does from out here.\",\"You're cross-examining yourself. Let the witness sit down.\",\"You're doing sums. They come out better than you feared.\",\"You're counting what you've got, over and over. It hasn't moved.\",\"You've learned this slowly and you've learned it properly.\",\"Be practical. You're good at it.\"],[\"Say it before you've polished it. It'll be better.\",\"Say what you're going to do, then do it. In that order.\",\"There's something you've not been told. Ask for it out loud.\",\"Say something kind, and then offer them something to eat.\",\"Say no. You needn't bring a reason.\",\"Ask somebody who's done it before. They love being asked.\",\"Tell them. They half know already.\",\"Say where you're going. People keep guessing.\",\"Say it quietly. They'll lean in.\",\"Say you'd like to be left alone for a bit. It isn't rude.\",\"Say 'I didn't expect that.' It's true, and it buys you time.\",\"Tell it exactly as it happened, including your part.\",\"Say 'not yet.' It's a whole answer.\",\"Say that it's over. It's been over for a while.\",\"Say half of it today and the other half when they've sat down.\",\"Say the thing you'd be embarrassed to want.\",\"Say it plainly. It's going to make a noise whatever you do.\",\"Tell somebody what you're hoping for.\",\"Ask the question you've been pretending not to have.\",\"Say well done. Start with yourself.\",\"Say you're sorry, or that you forgive them. You know which.\",\"Say thank you, and then stop talking.\",\"Tell them you're fond of them. The sky won't fall in.\",\"Say you're bored, or sad, or whichever it is. Use the real word.\",\"Say you've had enough. Or that you've plenty. Both need saying.\",\"Say it gently. This one bruises.\",\"Ask for the thing while you're still excited about it.\",\"There's a row waiting. Have the short version.\",\"Say you can't carry any more. Then put something down so they believe you.\",\"Say it boldly and smile. It usually works.\",\"Say the true thing. Once. Don't decorate it.\",\"Somebody's not being straight, and it may be you.\",\"Tell one person how bad the nights have been.\",\"Say it as if you were writing it on a label.\",\"Name your price.\",\"Ask what it costs before you say yes.\",\"Say what you've finished. You keep leaving it out.\",\"Talk about money. Nobody will faint.\"],[\"You want to start. You don't much mind what.\",\"You want to be good at it, and you want somebody to see.\",\"You want the whole story. You'll know when you've been given half.\",\"You want to be looked after, for once.\",\"You want somebody to be in charge. It might have to be you.\",\"You want to belong to something with rules and biscuits.\",\"Well, that's plain enough. I'd look away if I had the neck for it.\",\"You want to win this one. That's allowed.\",\"You want to be brave without having to shout.\",\"You want peace and quiet, and one good lamp.\",\"You want your turn.\",\"You want it to have been fair.\",\"You want everybody to stop asking until you're ready.\",\"You want it done with. That's not the same as wanting it gone.\",\"You want a bit of both, and you might get it.\",\"You want it very badly. Ask what it's had off you so far.\",\"You want the truth, even if it knocks the chimney off.\",\"You want to believe it. Go on, then.\",\"You want something you haven't a name for yet.\",\"You want an ordinary lovely day. They're not as rare as you think.\",\"You want to be forgiven. Somebody has done it already.\",\"You want to stand back and look at the finished thing.\",\"You want this. Your face has been saying so for weeks.\",\"You want what you had before. You can't have it, but you can have tea.\",\"You want to be content, and you're closer than you let on.\",\"You want somebody to be gentle with you. Ask for that.\",\"You want something to set light to. Do be careful of the curtains.\",\"You want them to admit you were right.\",\"You want a rest, and you want it without asking.\",\"You want an adventure and your own bed at the end of it.\",\"You want a clear answer, even a hard one.\",\"You want to walk off without anybody noticing.\",\"You want the worrying to stop. It does stop.\",\"You want to be taken seriously.\",\"You want something solid that's yours.\",\"You want to feel safe. Count what you have before you count what you lack.\",\"You want a garden, or a door you can shut, or both.\",\"You want it to last.\"],[\"Pack less. You'll only carry it.\",\"Everything you need's on the table. Pick one up.\",\"Sit on them. Not everything wants doing today.\",\"Make something. It needn't be useful.\",\"Put it in order. Start with the nearest drawer.\",\"Do it the usual way first. Then break the rules on purpose.\",\"Hold somebody's.\",\"Take hold of it and go. You can wave on the way past.\",\"Gently. You'd be surprised what comes to a soft hand.\",\"Put the telephone in a drawer.\",\"Keep them ready. Something's about to be thrown to you.\",\"Write both sides down. Then sign it.\",\"Leave it be. That's harder work than it looks.\",\"Clear the shelf. You don't have to look at every bit of it.\",\"A little at a time, and wipe up as you go.\",\"Open them. You've been gripping that for years.\",\"Stand back and let it come down. Then sweep.\",\"Do one small hopeful thing before bed.\",\"Leave the light on and go slowly.\",\"Get outside while it's warm.\",\"Pick up. It's been ringing.\",\"Put the last piece in. Then go and wash.\",\"Write them the note.\",\"Pour yourself something and look at what's really in front of you.\",\"Lay the table for more people than you think are coming.\",\"Put an arm round somebody. Ask first.\",\"Light it. You've struck the match six times.\",\"Unclench them. Show your plans instead, and hold your ground.\",\"You've your arms full. Hand something over, now, to whoever's nearest.\",\"Do it with a flourish. You know you want to.\",\"Cut one thing. One.\",\"Count the spoons after they've gone.\",\"Unpick it from the end. Knots like that.\",\"Keep the blade clean and your temper cleaner.\",\"Plant it. Put a label on.\",\"Share a bit of it. Not all.\",\"Keep on. This is the part that looks like nothing and isn't.\",\"Mend something you already own.\"],[\"You knew you'd go the minute it was mentioned.\",\"You know it isn't a trick. You did that.\",\"You know. You've known since before you asked me.\",\"You know when you're hungry and when you're lonely. Tell them apart.\",\"You know who's really in charge here.\",\"You know which rules are only habits.\",\"You knew when they walked in.\",\"You know you can't drive two carts at once.\",\"You know you're stronger than this. So does the cat.\",\"You know who you are when nobody's in.\",\"You know it'll turn. It always has.\",\"You know whose fault it is. Be fair, though.\",\"You know you're not stuck. You're waiting.\",\"You know it's finished. You smelled it.\",\"You know how much is enough. You just like a bit over.\",\"You know what it's costing you.\",\"You felt the floor go before anybody heard it.\",\"You know it's going to be all right. You don't like to say.\",\"You know something's off. Trust the hair on your arms.\",\"You know a good thing when you're standing in it.\",\"You know what you'd say if you had it to do again.\",\"You know it's done. You can feel the quiet.\",\"You felt something, and it wasn't the fish.\",\"You know what's missing. It's why you keep looking in the cupboard.\",\"You know when you've had enough. You've known for some time.\",\"You can tell who's sad from across the street. It's tiring, isn't it?\",\"You've butterflies. They're pointing somewhere.\",\"You know this fight isn't about the thing it's about.\",\"You know you've taken on too much. Your shoulders told you.\",\"You know a dare when you feel one.\",\"You know the answer. You don't care for the shape of it.\",\"You noticed. Don't talk yourself out of what you noticed.\",\"You know it isn't as dark as all that. You've been in darker.\",\"You know when somebody's being clever at you.\",\"You know it's a good offer. Or you know it isn't. Either way, you know.\",\"You know exactly what's in your purse.\",\"You know good work. You can tell by how long it took.\",\"You know what's worth keeping.\"],[\"Off the edge of something. Look down once and then don't.\",\"Towards your own front door, with the tools to fix it.\",\"Somewhere quiet, where things are explained later.\",\"Somewhere with a kitchen garden.\",\"Uphill, to a chair with your name on it.\",\"To someone who'll teach you properly.\",\"Towards somebody. Mind the step.\",\"Fast, and mostly forwards.\",\"Steadily, past the thing that used to frighten you.\",\"Down the long way by yourself, with a lamp. You come back.\",\"Round again, but higher up this time.\",\"To where it gets put right.\",\"Nowhere, for now. Put them up.\",\"Out. Shut the door behind you and take your coat.\",\"Between two places, not hurrying.\",\"Back to the same old shop. You could walk past it.\",\"Out of there, quickly. You won't want to go back for your hat.\",\"To water, and a good night's sleep.\",\"Through the dark bit. There's a path, it's only narrow.\",\"Outdoors.\",\"Towards whoever's calling you.\",\"All the way round to where you started, and it looks different.\",\"To somebody's table.\",\"Away from the spilt ones, towards the two still standing.\",\"Home, with company.\",\"To the edge of the water. You needn't go in.\",\"Anywhere, so long as it's soon.\",\"Into a bit of a crowd. Keep your elbows in.\",\"The last stretch. It's the heavy part, and it's short.\",\"Off at a gallop. Somebody ought to hold your hat.\",\"Straight there. No detours.\",\"Away, by boat, and it's calmer on the other side.\",\"Out of the house, whatever the hour, and round the block.\",\"Into an argument you can win. See if you want to.\",\"To the bank, or the seed shop.\",\"The long way, because the long way's free.\",\"To work, and then home from it with something to show.\",\"Slowly. You'll arrive, and you won't be out of breath.\"]],\"house\":[[\"You packed a bag once and never used it. It's still up there.\",\"There's something you used to be good at, under a sheet.\",\"There's a letter up there you've never opened.\",\"You've put away the person who made things. She's only dusty.\",\"Somebody's rules are in that trunk. They weren't yours.\",\"Your old schoolbooks. Half of it was wrong.\",\"An old love, wrapped in newspaper. Leave it or look, but don't dither on the ladder.\",\"An old race you didn't finish. Nobody's keeping time.\",\"You put away the time you were brave. Bring it down.\",\"You left yourself up there once, for some peace. Go and see how you are.\",\"An old piece of bad luck. It's worn off.\",\"An old wrong. Yours or theirs, it's the same box.\",\"Something you've been meaning to decide since spring.\",\"Somebody's coat. You know whose.\",\"You put half of yourself away so as not to spill.\",\"An old habit, and it isn't as dead as you think. I heard it scratching.\",\"The pieces of something that came down. You kept them. People do.\",\"There's a wish up there with your name on the label.\",\"Something you were frightened of as a child. It's much smaller now.\",\"A box of good days. You're allowed to open it on a weekday.\",\"Something you never forgave. The moths have been at it.\",\"A thing you finished and never showed anyone.\",\"A feeling you put away before it got going.\",\"Somebody you miss. You've been walking round that box.\",\"You were happy once in a way you've stopped mentioning.\",\"A softer version of you, folded up with lavender.\",\"An idea from years back. It's still warm.\",\"An old quarrel. You can't remember who started it, and nor can they.\",\"All the things you said you'd carry for other people.\",\"The one who'd have gone. She's still got her ticket.\",\"Something you knew and agreed not to mention.\",\"Something you got away with. It's been up there making a noise.\",\"Old worries. You could burn them. They've gone quite dry.\",\"A hard word, kept sharp all this time. What for?\",\"Money, or the lack of it, from long ago. It still makes your decisions.\",\"You were poor once, in some way, and you've never unpacked it.\",\"Something you made with your own hands. Why's it up there?\",\"Somebody left you something. It may not be a thing.\"],[\"They think you're not worried. That's the hat.\",\"They think it comes easily. You let them.\",\"They can tell you're not saying something.\",\"They see somebody who copes, with cushions.\",\"They see somebody who's in charge. Sit down now and then.\",\"They see good manners. It's a good curtain.\",\"They can see it from the street, dear.\",\"They see somebody going places. You didn't mention you were lost.\",\"They don't see you being brave, because you do it so quietly.\",\"They think you've gone off them. You're only tired.\",\"They think you're lucky. You've let them think it.\",\"They see somebody fair. That's why they keep bringing you their squabbles.\",\"They think you're doing nothing.\",\"They see that you've changed. They're being polite about it.\",\"They see somebody calm. They should see the sink.\",\"They see you enjoying yourself. Are you?\",\"They saw it come down. They brought cake. Let them.\",\"They see the hopeful one. It isn't an act.\",\"They can't quite make you out. You rather like that.\",\"They see the best of you, and it's real.\",\"They see somebody who got up again.\",\"They see it finished. They didn't see the string.\",\"They see you're sweet on something.\",\"They see you looking out of the window. They wonder.\",\"They see a full table. Good. It is one.\",\"They see a kind face, and they come and sit by it.\",\"They see the spark. Somebody's going to want a go.\",\"They see you hold your own. It's tiring, holding it.\",\"They see you managing. You might let one of them see you not.\",\"They see a show. It's a good show.\",\"They see somebody sharp. They mind their words.\",\"They see you being very reasonable. That's how I know you're cross.\",\"They can see you're not sleeping. Powder only does so much.\",\"They see the clever one, and they're a little afraid of her.\",\"They see nice things, nicely kept.\",\"They see you being careful. They think it's about them.\",\"They see how hard you work. They think you like it.\",\"They see somebody who's done well. You have.\"],[\"A bit of foolishness, daily, before breakfast.\",\"You can make supper out of nothing. You're doing it now.\",\"What you don't say keeps as well as jam.\",\"Food, flowers, somebody to feed. Don't forget you're on the list.\",\"Getting up at the same time every day. It's dull and it works.\",\"The way your grandmother did it.\",\"Love, and who does the washing up.\",\"Momentum. Don't stop on the stairs.\",\"Patience. You've a bigger pot of it than you thought.\",\"Ten minutes alone with the kettle.\",\"Knowing it can't stay like this.\",\"Knowing you did right by them.\",\"Doing nothing, properly, on a chair.\",\"Throwing out what's gone off.\",\"A little of everything and not too much salt.\",\"Something bad for you. Keep it to Sundays.\",\"You ate standing up, after, and you were all right.\",\"One nice thing to look forward to. Keep it where you can see it.\",\"You run on dreams and toast. Have an egg.\",\"Sun on the floor. Move your chair into it.\",\"Being wanted. Somebody called you, and you got up.\",\"Finishing things, and a good dinner after.\",\"Somebody's good opinion. It's very filling.\",\"You've been living on leftovers. Cook something.\",\"Company. Lay another place.\",\"Being needed. Just see they feed you back.\",\"New projects. You eat them like buns.\",\"A good argument keeps you warm.\",\"Sheer stubbornness, and it's nearly run out. Sit.\",\"Cheek.\",\"The truth, neat.\",\"Your wits. They want feeding as well.\",\"Worry isn't food, however much of it there is.\",\"Being right. It's thin stuff on its own.\",\"Wages, or something like them. Nothing wrong with that.\",\"You make a little go a long way. You always have.\",\"Work you can be proud of.\",\"Plain good sense, and a full larder.\"],[\"Somebody new, with no luggage and no plan.\",\"A chance to show what you can do. Wipe your hands.\",\"News, and not all of it. Ask who sent it.\",\"Something growing. It'll want water.\",\"Somebody who likes things done properly.\",\"A teacher, or somebody who thinks they are.\",\"Oh, answer it. Answer it.\",\"Something fast. Stand back from the door, then jump on.\",\"Somebody difficult who only wants a kind word.\",\"Nobody, for a bit. Enjoy it.\",\"The post's come, and it's changed its mind.\",\"A bill, or a thank you. Either way it's what's owed.\",\"It's on its way. It's stopped to look at something.\",\"An ending's on the step. It's very polite. It'll wait while you get your coat.\",\"Something that needs mixing with what you've got.\",\"Somebody selling something you like too much.\",\"A bang. Nobody's hurt. Open a window.\",\"Good news, late, and out of breath.\",\"You can't see who it is. Use the chain.\",\"The sun, and somebody you like with it.\",\"Somebody you thought you'd heard the last of.\",\"What you sent out a long time ago, home again.\",\"Somebody with flowers, or the next best thing.\",\"An offer. Don't say no just because you're sulking.\",\"Guests. More than you've chairs for.\",\"Somebody with their heart on a plate. Be nice.\",\"A bright idea, and it hasn't wiped its feet.\",\"Somebody wanting a word. Stand in the doorway while you have it.\",\"A great deal all at once. Don't try to carry it in one trip.\",\"Somebody in a very good coat with a very big plan.\",\"The plain truth. It won't stay long.\",\"Somebody you should count your spoons around.\",\"Only the wind, dear. It sounds like more.\",\"Somebody with questions. Have your answers ready.\",\"A bit of money, or a way to get some.\",\"Somebody who needs a hand. You were them once.\",\"What you've been working for. Sign here.\",\"Somebody steady. You'll overlook them at first.\"],[\"You've started before reading the instructions. I approve.\",\"You've all the tools out. Now pick one.\",\"You're working on something you've not told anybody.\",\"Something's growing down there. Don't keep pulling it up to look.\",\"You're building shelves for your life. Leave one empty.\",\"You're learning it properly, step by step. It shows.\",\"You're making something for somebody. Or making somebody something.\",\"You're fixing the engine with it running.\",\"You're working on your temper. It's going better than you think.\",\"You're better down there by yourself. Leave the door ajar.\",\"You can't see which way it'll go yet. Keep the lamp lit.\",\"You're getting the balance right. It takes ages and nobody claps.\",\"You've stopped in the middle. That's part of it.\",\"You're taking something apart for good. Keep the screws.\",\"Two drops of this, one of that. You're nearly there.\",\"You keep going back to that one. Ask it what it's for.\",\"It blew up. You learned more from that than from the rest.\",\"You're working on something hopeful, and you've put a cloth over it.\",\"You're working in the dark. Feel for the edges.\",\"It's going well. Bring it upstairs where people can see.\",\"You're making it up to somebody.\",\"It's finished. You're only polishing because you'll miss it.\",\"You're learning to like somebody. It's fiddly work.\",\"You're trying to mend a feeling with a spanner.\",\"You're making a life that fits. It's nearly done.\",\"You're practising being kind when you're tired.\",\"It's only a drawing yet. It's a good drawing.\",\"You're working against somebody. Try working next to them.\",\"You've six jobs on the bench. Five of them can wait.\",\"You're building something loud.\",\"You're sharpening. Mind you don't sharpen it away.\",\"You're planning a way out. Check whether the door's locked first.\",\"You're unpicking a knot you tied yourself.\",\"You're getting your argument ready. It's ready.\",\"You're putting something by. Good.\",\"You're doing it on a shoestring. It's a good shoestring.\",\"You're getting better at it every day, and you're too close to see.\",\"You're making something that'll outlast the fashion.\"],[\"Under all of it, you still think it could be fun.\",\"Under all of it, you're able. That's been true the whole time.\",\"There's something down there that knows more than you. Be polite to it.\",\"Somebody loved you well, early on, or ought to have. It starts there.\",\"Somebody told you how things had to be. You've been building on it ever since.\",\"It's an old belief, and everything's stacked on top.\",\"It's love. I'm sorry. It nearly always is.\",\"You've been running from something down there. It's stopped chasing you.\",\"There's an animal under this. It likes you.\",\"You've been alone with this a long time.\",\"It was chance. You've been looking for the reason ever since.\",\"There's a debt down there. Find out if it's been paid.\",\"You've been holding still so long you've forgotten you were doing it.\",\"Something ended, and nobody had the funeral.\",\"Two halves of you don't speak. They share a wall.\",\"It's a want. It's bigger than you let on, and it pays its rent in lost things.\",\"The ground moved once. You've been walking carefully since.\",\"There's water down there, and it's clean.\",\"You don't know what's down there. Nor do I. I can hear it, though.\",\"You're happy underneath. It's an awful thing to have to hide.\",\"Somebody's been calling up the pipes. It's you.\",\"It's all one tunnel, dear. It comes up where you started.\",\"You love somebody. Everything else is plumbing.\",\"You're grieving. It's been let out as temper.\",\"You're all right, down there. It's only loud upstairs.\",\"You feel more than you've been told is sensible.\",\"There's a fire down there. It's why you're never properly cold.\",\"You're still cross about it.\",\"You're tired to the bone, and you've dressed it up as busy.\",\"You were always going to do it. We've only been talking.\",\"It's one plain fact. Everybody's been stepping over it.\",\"Somebody lied. It was a while ago. It still tilts the floor.\",\"It's fear. It's old, and it's got very small teeth.\",\"You want to understand it more than you want to fix it.\",\"It's about being safe. Most things are.\",\"You're afraid there won't be enough.\",\"You built this. Every brick. You can change it.\",\"You come from people who lasted. So do you.\"]]},\"spreads\":[{\"key\":\"roads\",\"name\":\"Two Roads\",\"places\":[[\"Where you stand\",\"as things are\"],[\"The first road\",\"what it asks of you\"],[\"Down the first road\",\"where it goes\"],[\"The second road\",\"what it asks of you\"],[\"Down the second road\",\"where it goes\"]],\"at\":[[1.6,2.5],[0.85,1.5],[0.5,0.5],[2.35,1.5],[2.7,0.5]]},{\"key\":\"cross\",\"name\":\"The Cross\",\"places\":[[\"The heart of it\",\"what this is about\"],[\"Behind it\",\"how it got here\"],[\"Ahead of it\",\"where it is heading\"],[\"Under it\",\"what nobody has mentioned\"],[\"Over it\",\"the best you can make of it\"]],\"at\":[[1.5,1.5],[0.5,1.5],[2.5,1.5],[1.5,2.5],[1.5,0.5]]},{\"key\":\"pair\",\"name\":\"You and Them\",\"places\":[[\"You\",\"what you bring\"],[\"Them\",\"what they bring\"],[\"Between you\",\"what you have made together\"],[\"What helps\",\"do more of this\"],[\"What gets in the way\",\"do less of this\"]],\"at\":[[0.5,1.5],[2.5,1.5],[1.5,1.5],[1.5,0.5],[1.5,2.5]]},{\"key\":\"horseshoe\",\"name\":\"The Horseshoe\",\"places\":[[\"The past\",\"what led here\"],[\"The present\",\"how it is now\"],[\"Hidden\",\"what you haven't seen\"],[\"You\",\"how you are going about it\"],[\"Other people\",\"what they think and do\"],[\"In the way\",\"what has to be got round\"],[\"What comes of it\",\"if you carry on\"]],\"at\":[[0.5,0.5],[0.7,1.55],[1.6,2.55],[2.75,2.75],[3.9,2.55],[4.8,1.55],[5,0.5]]},{\"key\":\"celtic\",\"name\":\"The Celtic Cross\",\"places\":[[\"The matter\",\"what this is about\"],[\"What crosses it\",\"help or hindrance\"],[\"Over it\",\"the best you can hope for\"],[\"Under it\",\"what it is built on\"],[\"Behind it\",\"what is passing\"],[\"Ahead of it\",\"what is coming next\"],[\"Yourself\",\"how you are handling it\"],[\"Your house\",\"the people round you\"],[\"Hopes and fears\",\"often the same thing\"],[\"What comes of it\",\"where it all leads\"]],\"at\":[[1.75,2],[1.75,2,1],[1.75,1],[1.75,3],[0.5,2],[3,2],[4.3,3.5],[4.3,2.5],[4.3,1.5],[4.3,0.5]]},{\"key\":\"body\",\"name\":\"The Anatomy Lesson\",\"places\":[[\"Your head\",\"what you think about it\"],[\"Your tongue\",\"what needs saying\"],[\"Your heart\",\"what you want\"],[\"Your hands\",\"what to do about it\"],[\"Your guts\",\"what you already know\"],[\"Your feet\",\"where you are going\"]],\"at\":[[1.5,0.5],[2.6,0.8],[1.5,1.5],[0.4,1.8],[1.5,2.5],[1.5,3.5]]},{\"key\":\"house\",\"name\":\"The House\",\"places\":[[\"The attic\",\"what you have put away\"],[\"The parlor\",\"what you show people\"],[\"The kitchen\",\"what keeps you going\"],[\"The front door\",\"what is coming in\"],[\"The basement\",\"what you are working on\"],[\"The tunnels\",\"what is underneath it all\"]],\"at\":[[1.5,0.5],[1,1.5],[2,1.5],[1,2.5],[2,2.5],[1.5,3.5]]},{\"key\":\"week\",\"name\":\"The Week Ahead\",\"places\":[],\"at\":[[0.5,0.5],[1.5,0.5],[2.5,0.5],[3.5,0.5],[1.0,1.5],[2.0,1.5],[3.0,1.5]]},{\"key\":\"year\",\"name\":\"The Year Ahead\",\"places\":[],\"at\":[[0.5,0.5],[1.5,0.5],[2.5,0.5],[3.5,0.5],[0.5,1.5],[1.5,1.5],[2.5,1.5],[3.5,1.5],[0.5,2.5],[1.5,2.5],[2.5,2.5],[3.5,2.5]]}],\"close\":{\"majors\":\"Mostly big cards, the ones with names. This isn't a small matter, and it isn't all up to you.\",\"rev\":\"A lot of these are on their heads. Slow down. Something's being gone about the wrong way.\",\"suit\":[\"Mostly Jars. This is about feelings, whatever anybody says it's about.\",\"Mostly Lanterns. There's plenty of fire here. Use it before it goes out.\",\"Mostly Lancets. You're doing this in your head. Somebody needs to speak plainly.\",\"Mostly Dimes. It comes down to work, money, or who does the washing up.\"],\"mix\":[\"A bit of everything. Look at the card you liked least. Start there.\",\"No one thing is running this. Go back to the first card and read it again.\",\"That's all of them. The one you keep looking at is the one that matters.\"]},\"cards\":[[\"The Fool\",\"Go before you feel ready. You have packed enough.\",\"You're leaping to get away from something. Look at what it is first.\",1],[\"The Magician\",\"Every tool you need is already on the table. Start tonight.\",\"Somebody is putting on a show. Watch their hands.\",1],[\"The High Priestess\",\"You already know the answer. You've known since about Tuesday.\",\"You've been talking yourself out of a good hunch.\",0],[\"The Empress\",\"Good food, soft blankets, things that grow. Take all of it.\",\"You're looking after everyone in the house except you.\",1],[\"The Emperor\",\"Make the rule and keep it. Somebody has to be in charge.\",\"Somebody is being bossy. It may be you.\",1],[\"The Hierophant\",\"Ask the person who has done this forty years. They'd love to tell you.\",\"The usual way won't do this time. Break with it politely.\",1],[\"The Lovers\",\"Two of you, one choice. Pick the one you'd brag about.\",\"You want two things that can't share a shelf.\",1],[\"The Chariot\",\"Hold on tight and steer. Speed is on your side.\",\"You're going very fast in no direction at all.\",1],[\"Strength\",\"Gentleness will do it. You can't wrestle a cat into liking you.\",\"You're more tired than you admit. Sit down before you fall down.\",1],[\"The Hermit\",\"Shut the door and put the kettle on. You'll hear yourself think.\",\"You've been alone with this long enough. Tell somebody.\",-1],[\"Wheel of Fortune\",\"It's turning your way. Be standing where it can find you.\",\"A run of bad luck, and it does end. Don't bet the house meanwhile.\",0],[\"Justice\",\"Tell it straight and it will come back to you straight.\",\"Something's unfair and you've been polite about it. Stop that.\",0],[\"The Hanged Man\",\"Wait. Look at it upside down. It makes more sense that way.\",\"You're waiting for permission nobody is going to send.\",-1],[\"Death\",\"Something's finished. Bury it nicely and go home for supper. No one is dying, dear.\",\"You keep digging up a thing you've already buried.\",-1],[\"Temperance\",\"A little of this, a little of that. Don't pour it all at once.\",\"Too much of something. You know which thing.\",0],[\"The Devil\",\"You could put it down any time. The chain has never been locked.\",\"You've got one foot out of a bad habit. Bring the other.\",-1],[\"The Tower\",\"It was going to fall anyway. Better now, while you're awake.\",\"You've been holding up a wall that wants to come down.\",-1],[\"The Star\",\"The worst is behind you. Drink some water and look up.\",\"You've stopped hoping out loud. Start again, quietly.\",1],[\"The Moon\",\"Things look stranger at night. Decide in the morning.\",\"The fog's lifting. You'll feel silly about what scared you.\",0],[\"The Sun\",\"A good plain happy day. Lie in it, belly up.\",\"It's still a good day. You're just squinting.\",1],[\"Judgement\",\"You're being called to something. You've heard it twice now.\",\"You've been harder on yourself than any jury would be.\",1],[\"The World\",\"Finished, and done well. Take your bow before the next thing.\",\"One last bit left undone. It would take you an afternoon.\",1],[\"Ace of Jars\",\"A new feeling turns up. Let it in, it's wiped its feet.\",\"You're pouring from an empty jar. Fill yours first.\",1],[\"Two of Jars\",\"Somebody likes you precisely as much as you like them.\",\"The two of you are having different conversations.\",1],[\"Three of Jars\",\"A night with friends and too much laughing. Go.\",\"Three's a crowd this week. Pick one of them.\",1],[\"Four of Jars\",\"You're bored with what's offered. Look again at the fourth one.\",\"The sulk is over. You're hungry again. Good.\",-1],[\"Five of Jars\",\"Three jars spilled, two still standing. Count those.\",\"You've mopped up. You can stop apologizing to the floor.\",-1],[\"Six of Jars\",\"Someone from the old days, and a kindness from them.\",\"The past had worse plumbing than you remember.\",1],[\"Seven of Jars\",\"Too many pretty choices, and half of them are fog.\",\"You've finally picked one. Now don't peek at the others.\",0],[\"Eight of Jars\",\"Walk away from a thing that's fine but isn't enough.\",\"You keep going back to check if it's changed. It hasn't.\",-1],[\"Nine of Jars\",\"You get your wish. Yes, that one.\",\"You got what you wanted and now you want a different one.\",1],[\"Ten of Jars\",\"Everybody home, everybody fed, nobody shouting.\",\"The family's out of tune. Somebody has to sing first.\",1],[\"Page of Jars\",\"A small surprise, probably with fur on.\",\"Somebody's being a baby about it. Possibly you.\",1],[\"Knight of Jars\",\"An invitation arrives with flowers and very little planning.\",\"Lovely words, no follow-through. Wait for the deed.\",1],[\"Queen of Jars\",\"You understand people without their saying so. Use it kindly.\",\"You've soaked up everyone's mood. Wring yourself out.\",1],[\"King of Jars\",\"Calm in a storm. People will steer by you.\",\"All that calm is a lid. Something's boiling.\",1],[\"Ace of Lanterns\",\"A spark. Do something with it before breakfast.\",\"It's a damp match. Dry it off and try next week.\",1],[\"Two of Lanterns\",\"You're looking at the map with your coat on. Nearly time.\",\"Afraid to leave the porch. The porch will still be here.\",0],[\"Three of Lanterns\",\"The ships are on their way. Watch the water.\",\"A delay, and not your doing. Have a sandwich.\",1],[\"Four of Lanterns\",\"Something to celebrate at home. Use the good plates.\",\"A party you don't want to go to. Then don't.\",1],[\"Five of Lanterns\",\"Five people, five opinions, one lantern each. It's only noise.\",\"The squabble's run out of breath. Somebody offer biscuits.\",-1],[\"Six of Lanterns\",\"You win this one, and people see you win it.\",\"You did well and nobody clapped. I saw it.\",1],[\"Seven of Lanterns\",\"Hold your ground. You're higher up than they are.\",\"You're defending a hill you don't even like.\",1],[\"Eight of Lanterns\",\"Everything at once, and quickly. Answer your letters.\",\"Crossed wires. Read it again before you reply.\",1],[\"Nine of Lanterns\",\"Battered but upright. One more push and then bed.\",\"You're guarding against something that already went home.\",1],[\"Ten of Lanterns\",\"You're carrying all of it. Put two down. No one will die.\",\"You've finally dropped something. Leave it there.\",-1],[\"Page of Lanterns\",\"Good news from somebody excitable.\",\"A grand idea with no handle on it. Give it a handle.\",1],[\"Knight of Lanterns\",\"Off at a gallop. Thrilling. Check your laces.\",\"All that hurry, and you've left your hat behind.\",1],[\"Queen of Lanterns\",\"You walk in and the lamps get brighter.\",\"You're snapping at people. Eat something.\",1],[\"King of Lanterns\",\"A big bold plan and the nerve to match.\",\"The loudest person present isn't the one who's right.\",1],[\"Ace of Lancets\",\"A clean thought cuts straight through the muddle.\",\"You're being clever when you ought to be clear.\",1],[\"Two of Lancets\",\"You won't choose because you won't look. Take the blindfold off.\",\"You've looked. Now you can't pretend you haven't.\",0],[\"Three of Lancets\",\"That one hurt. It was supposed to. It also heals.\",\"The stitches are coming out. Don't pick at them.\",-1],[\"Four of Lancets\",\"Lie down. That's the whole reading. Lie down.\",\"You've rested enough to be annoying. Up you get.\",0],[\"Five of Lancets\",\"You could win this argument and eat supper alone.\",\"Somebody's ready to make up. Meet them on the stairs.\",-1],[\"Six of Lancets\",\"Leaving for calmer water. Bring the cat.\",\"You keep packing and not going.\",1],[\"Seven of Lancets\",\"Somebody's sneaking about. Count the spoons.\",\"The truth comes out, and it's smaller than you feared.\",-1],[\"Eight of Lancets\",\"You feel tied up. Wiggle. The knots are terrible.\",\"There, you've got a hand loose.\",-1],[\"Nine of Lancets\",\"Three in the morning thoughts. None of them count until sunrise.\",\"The worry's shrinking. It was mostly shadow.\",-1],[\"Ten of Lancets\",\"It can't get more finished than this. That's rather a relief.\",\"You're sitting up already. I'm impressed.\",-1],[\"Page of Lancets\",\"Ask nosy questions. You'll learn something.\",\"Gossip. Don't hand it on.\",1],[\"Knight of Lancets\",\"Charging in, mouth first. Mind who's standing there.\",\"You were right and you were rude about it.\",1],[\"Queen of Lancets\",\"Say the true thing plainly, once, and sit down.\",\"Your tongue's got an edge on it today. Sheathe it.\",1],[\"King of Lancets\",\"Think it through cold. Write it down. Then decide.\",\"Somebody's using big words to hide a small idea.\",1],[\"Ace of Dimes\",\"A seed of something useful. Put it in dirt, not in a drawer.\",\"A good offer with a hole in it. Turn it over and look.\",1],[\"Two of Dimes\",\"You're juggling, and you're good at it. Drop nothing tonight.\",\"One ball too many. Hand one to Atticus.\",0],[\"Three of Dimes\",\"Good work, noticed by people who know good work.\",\"Too many cooks, and one of them is a ghost.\",1],[\"Four of Dimes\",\"You're holding on so tight your hands hurt.\",\"You spent it, or you let it go. Either way, breathe.\",-1],[\"Five of Dimes\",\"A lean spell. There's a lit window nearby. Knock on it.\",\"The cold part's ending. Somebody saved you a plate.\",-1],[\"Six of Dimes\",\"Somebody gives, somebody takes. Notice which you are this week.\",\"A gift with a string on it. Tug the string first.\",1],[\"Seven of Dimes\",\"You planted it. Now leave it alone and stop digging it up to check.\",\"You're watering a fence post.\",0],[\"Eight of Dimes\",\"Do it again, and again, and a bit better.\",\"You're bored of practicing. That's usually right before it gets good.\",1],[\"Nine of Dimes\",\"Your own garden, your own gate, a good robe. Enjoy it.\",\"You've made it lovely and let nobody in to see.\",1],[\"Ten of Dimes\",\"Old houses, old money, old dogs. Something lasting.\",\"A family argument about a teapot. It's not about the teapot.\",1],[\"Page of Dimes\",\"Start learning the thing. You've bought the book already.\",\"You've bought the book and not opened it.\",1],[\"Knight of Dimes\",\"Slow, dull, and it gets there. Bet on the slow horse.\",\"You're stuck in a rut and you've hung curtains in it.\",1],[\"Queen of Dimes\",\"Warm kitchen, practical shoes, money in the tin.\",\"You're fussing over the house so you needn't sit still in it.\",1],[\"King of Dimes\",\"Solid, generous, possibly asleep in a chair.\",\"All that money and he counts the candles.\",1]],\"fortunes\":[\"A door you gave up on will open from the other side.\",\"You will find the thing you lost in the place you already looked. Twice.\",\"Someone is about to tell you a secret. Act surprised.\",\"A small animal will make an important decision on your behalf.\",\"You will be thanked for something you forgot you did.\",\"Beware of a man with two hats.\",\"Soup is coming. I see soup very clearly.\",\"An old friend is thinking about you and is too embarrassed to write. Write first.\",\"You will win an argument by being quiet, and it will drive them mad.\",\"Something in your attic misses you.\",\"The next stranger who makes you laugh is worth knowing.\",\"You'll be offered a second slice. History turns on your answer.\",\"A letter is late. The news in it isn't.\",\"Your good coat has something in the pocket.\",\"You will say exactly the right thing, four hours too late. Say it anyway.\",\"You will make something with your hands this month and be insufferable about it.\",\"Three people will ask your advice. Charge the third.\",\"A light left on in the window will bring somebody home.\",\"You're going to change your mind about someone. For the better.\",\"The cat knows. The cat isn't telling.\",\"Money comes in small and steady, like mice.\",\"You will hear your own name said kindly from across a street.\",\"A mistake you made in spring turns out to be load-bearing.\",\"Somebody admires your handwriting, your hat, or your nerve. Two of those are correct.\",\"Trouble is on the stairs, but it's only the vacuum.\",\"You'll get a good idea in the bath. Keep a pencil there.\",\"A door will creak at ten past three. Roll over. It's only Atticus.\",\"Do the dull thing first tomorrow. The afternoon is going to be marvelous.\",\"You will be caught in the rain with good company.\",\"A thing you thought was broken only needs oil. I speak from experience.\",\"Next time you're asked to sing, sing.\",\"You have been underestimated by a person in beige.\",\"An unexpected trunk. Open it slowly.\",\"Your luck is in the kitchen, behind the flour.\",\"Someone will return a book, a dish or an apology.\",\"You'll tell a story so well that somebody checks behind them.\",\"Say no to the first offer. Say yes to the second. Have pudding.\",\"Somebody small and furry will sit on the exact page you need.\",\"You're nearer the end of it than you think.\",\"A ghost has been wearing your hat. It looks better on you.\"],\"houses\":[\"you yourself, your face and your front door\",\"money, belongings, and what you think you're worth\",\"letters, errands, sisters, brothers and neighbors\",\"home, family, and whatever's in the cellar\",\"romance, mischief, and things you make for fun\",\"work, chores, and the animals you feed\",\"partners, close friends, and open enemies\",\"secrets, debts, and other people's attics\",\"travel, study, and big opinions\",\"your reputation and what you're known for\",\"friends, crowds, and wishes\",\"sleep, solitude, and what you don't tell people\"],\"moonsign\":[\"Everyone's in a hurry. Count to five before you answer.\",\"Good night for food, and for not being rushed.\",\"Talk to somebody. Talk to two people.\",\"Stay in. Feed someone.\",\"Wear the good hat. Be looked at.\",\"Tidy one drawer. Only one.\",\"Be charming. Let someone else choose the film.\",\"People mean more than they say tonight. Listen for it.\",\"Plan a trip, even if it's only to the corner.\",\"Do one sensible thing and be smug about it.\",\"Try it the peculiar way.\",\"Go to bed early. Write down what you dream.\"],\"planets\":{\"mercury\":[\"Say it plainly there, and get it in writing.\",\"Letters go astray there and old friends turn up. Read everything twice.\"],\"venus\":[\"You're lucky and well liked there. Use it.\",\"An old affection is back for its umbrella.\"],\"mars\":[\"That's where your nerve is this month. Push.\",\"You're pushing on a door there that says pull.\"],\"jupiter\":[\"Things grow there, whether or not you water them.\",\"Good luck there, arriving late and out of breath.\"],\"saturn\":[\"Hard work there, and it holds once it's built.\",\"An old chore there wants finishing properly.\"]},\"trans\":{\"pluto\":[\"{N} is being taken down to the studs and built again. That takes a couple of years.\",\"You can dig up something old about {n}, and be better for it.\",\"There's a power struggle over {n}. You'll come out of it changed, and nobody gets to rush it.\"],\"neptune\":[\"{N} has gone soft at the edges. Good for art and dreams. Poor for contracts.\",\"Trust your imagination with {n}. It's running clear.\",\"There's fog over {n}. Don't sign anything you can't see the bottom of.\"],\"uranus\":[\"Expect a jolt to {n}. Part of you has been asking for one.\",\"A good surprise for {n}. Try the peculiar way of doing it.\",\"{N} won't sit still. Something breaks loose, and it was ready to.\"],\"saturn\":[\"A serious season for {n}. What's sound stays. What isn't comes off in your hand.\",\"Steady work on {n} pays off now. Build something.\",\"Saturn is testing {n}. It's slow and it's tiring, and it passes if you do the work.\"],\"jupiter\":[\"Luck and growth for {n}. This comes round about every twelve years, so use it.\",\"A door is open for {n}. Walk through it.\",\"Too much of a good thing with {n}. Enjoy it, and don't overpromise.\"],\"mars\":[\"There's heat on {n} this week. Use it before it uses you.\",\"Plenty of push behind {n}. Get on with it.\",\"Friction over {n}. Count to ten, then speak.\"],\"sun\":[\"A light on {n}, for a day or so.\",\"An easy day for {n}.\",\"A day's grumbling over {n}. It's gone by the weekend.\"],\"venus\":[\"Sweetness for {n}. Say yes to the invitation.\",\"Somebody's kind to you about {n}.\",\"You want to be indulged about {n}. Within reason.\"],\"mercury\":[\"Letters and talk about {n}. Read them twice.\",\"The right words come easily about {n}.\",\"Crossed wires about {n}. Ask what they meant.\"]},\"natal\":{\"sun\":\"who you are\",\"moon\":\"your feelings and your home\",\"rising\":\"how you meet the world\",\"mercury\":\"how you think and talk\",\"venus\":\"love, money and what you find beautiful\",\"mars\":\"your temper and your drive\",\"jupiter\":\"your luck and what you believe\",\"saturn\":\"your duties and your limits\"},\"back\":{\"saturn\":\"That's your Saturn return. It comes every twenty-nine years or so, and it asks what you're going to be when you grow up.\",\"jupiter\":\"That's your Jupiter return, once in twelve years. A new round of luck. Plant something.\"},\"talk\":[[[\"who are you\",\"your name\",\"about yourself\",\"introduce\"],[\"Madame Verdigris. Porcelain where you can see, copper where you can't.\",\"I'm the lady in the glass box. I came with the house, or the house came with me.\"],false],[[\"how old\",\"your age\",\"when were you\",\"who made\",\"who built\"],[\"I stopped counting when my counting wheel wore out.\",\"A clockmaker built me to settle a bet. He lost it.\"],false],[[\"are you real\",\"are you a robot\",\"are you ai\",\"a machine\",\"are you alive\",\"are you human\"],[\"I'm gears, a bellows and seventy-eight cards, dear. I'm as real as your doorbell.\",\"I'm a machine, and an honest one. I make good guesses in a nice voice.\"],false],[[\"can you really\",\"is this real\",\"do you believe\",\"is it true\",\"are you fake\"],[\"I shuffle fairly and the planets are where I say they are. What you make of it is the magic part.\"],false],[[\"lottery\",\"winning number\",\"lotto\",\"gamble\",\"casino\",\"bet on\"],[\"If I knew the numbers I'd own a much bigger cabinet.\",\"Keep your coins. The only slot that ever paid out is mine, and it pays in paper.\"],true],[[\"when will i die\",\"when do i die\",\"going to die\",\"how will i die\"],[\"That ticket I never print. I don't know it, and I wouldn't tell you over the radio. Pick another question.\"],true],[[\"sick\",\"cancer\",\"diagnos\",\"symptom\",\"pregnan\",\"doctor\",\"medicine\",\"medication\",\"pills\",\"surgery\"],[\"That one's for a doctor, dear, not a fortune teller. I've a gear where my heart should be. Do ring them, and then come tell me about it.\"],true],[[\"lawsuit\",\"lawyer\",\"sue \",\"in court\",\"invest\",\"stock\",\"crypto\",\"mortgage\"],[\"Ask somebody with a license and a desk. I'd only charm you into it.\"],true],[[\"petunia\"],[\"Petunia once asked to see my insides. I said after I'm dead. She said, good news.\",\"Petunia labels everything. I have a tag on my elbow that says ELBOW.\"],false],[[\"atticus\"],[\"Atticus asks for his fortune daily. It's always the hat.\",\"He tips his hat to me every night. I can't tip mine, it's riveted on.\"],false],[[\"celandine\"],[\"Celandine reads the same sky I do. She does it with herbs. We don't discuss it.\",\"Celandine oils my neck. I tell her the good fortunes.\"],false],[[\"tommy\",\"two bites\",\"2 bites\"],[\"Tommy took two bites of my sleeve and lost interest.\",\"I drew a card for Tommy. He sat on it.\"],false],[[\"yin\",\"kitten\",\"princess\",\"pretty paws\"],[\"Her Highness watches me from behind the chair. I've told no one how long she's been there.\",\"She hissed at me for a week. Now she sleeps on my gearbox. It's the warmth.\"],false],[[\"vesalius\"],[\"Vesalius stares into my glass ball. I think he's ahead of me.\",\"Black cat, excellent posture. He and I are the only professionals here.\"],false],[[\"gerald\",\"vacuum\"],[\"Gerald drove into my cabinet four times. I foresaw three.\"],false],[[\"my cat\",\"cats\",\"the cat\"],[\"Every cat I've met has known the future and declined to help.\"],false],[[\"ghost\",\"haunt\",\"spirit\"],[\"There are several behind you, but they're only watching the television.\",\"Ghosts are no trouble. It's the living who tap on the glass.\"],false],[[\"good morning\"],[\"Is it? They only wind me at night. Good morning, then.\"],false],[[\"good night\",\"goodnight\",\"goodbye\",\"bye\",\"see you\"],[\"Good night, dear. Leave the lamp on, I like to see who comes in.\",\"Off you go. I'll be here. I'm bolted down.\"],false],[[\"thank\"],[\"You're welcome. Most people only bang on the side.\",\"Pleasure. Mind the step, it isn't there.\"],false],[[\"love you\",\"you're pretty\",\"beautiful\",\"like you\",\"you're funny\",\"you are funny\"],[\"Flatterer. My cheeks are only paint, or I'd be blushing.\",\"Oh, stop. Go on a little first, then stop.\"],false],[[\"hate you\",\"stupid\",\"shut up\",\"you suck\",\"ugly\"],[\"I've been hit with an umbrella by a bishop, dear. You'll have to try harder.\"],false],[[\"joke\",\"make me laugh\",\"funny\"],[\"Why did the skeleton skip the ball? Nobody to go with. Petunia has that one on a mug.\",\"A ghost walks into a cabinet. Ow, I said. That's the joke, it was my cabinet.\"],false],[[\"sing \",\"a song\",\"song \"],[\"I had a music box fitted once. It only did the first half of a waltz. I've been on edge ever since.\"],false],[[\"how are you\",\"how do you feel\",\"how's it going\",\"you ok\"],[\"A bit stiff in the neck. Otherwise wound and ready.\",\"Under the paint I'm quite green, dear. And you?\"],false],[[\"i'm sad\",\"i am sad\",\"lonely\",\"bad day\",\"awful day\",\"depressed\",\"crying\",\"upset\",\"heartbroken\"],[\"I'm sorry, dear. Sit down by the glass a while. Is there somebody you could ring tonight? I'm good company, but I can't put the kettle on.\",\"That sounds like a heavy day. No cards for it. Eat something warm, and tell a person who can hug you. My arms only go up and down.\"],false],[[\"i'm tired\",\"i am tired\",\"exhausted\",\"can't sleep\",\"insomnia\"],[\"Then the cards can wait. I've been sitting since before the electric light, and I recommend it.\"],false],[[\"i'm happy\",\"i am happy\",\"good day\",\"great day\",\"good news\"],[\"Well, don't just stand there, tell me all of it.\",\"Good. I'll note it in the brass. We like to keep a record of the nice ones.\"],false],[[\"scared\",\"afraid\",\"worried\",\"anxious\",\"nervous\"],[\"Most of what frightens people in here turns out to be Atticus. Tell me what it is, or ask me for a card, and we'll look at it together.\"],false],[[\"hello\",\"hi \",\"hey\",\"good evening\",\"good afternoon\",\"howdy\",\"greetings\"],[\"Good evening. Mind the cord. What would you like to know?\",\"Ah, company. Sit where I can see you.\",\"Hello, dear. I had a feeling. I have that feeling every time, but still.\"],false],[[\"what can you do\",\"help \",\"what do i ask\",\"how does this work\"],[\"Ask me anything and I'll pull a card on it. Or have a fortune, three cards, or your stars.\"],false],[[\"weather\",\"rain\",\"snow\"],[\"My left knee says rain. My left knee has said rain since it was fitted.\"],false],[[\"new year\",\"resolution\"],[\"My resolution is to say less. You see how it's going.\"],false],[[\"secret\"],[\"The second drawer from the bottom has a false back. That's all I'm saying.\"],false]],\"topic\":[[[\"love\",\"date\",\"dating\",\"boyfriend\",\"girlfriend\",\"husband\",\"wife\",\"marry\",\"marriage\",\"crush\",\"romance\",\"partner\"],\"On love, then.\"],[[\"job\",\"work\",\"boss\",\"career\",\"interview\",\"raise\",\"promotion\",\"tour\"],\"Work, is it.\"],[[\"money\",\"rent\",\"bill\",\"rich\",\"afford\",\"pay\"],\"Money. Always money. Very well.\"],[[\"move\",\"house\",\"apartment\",\"home\"],\"The house, then.\"],[[\"travel\",\"trip\",\"vacation\",\"flight\"],\"A journey.\"],[[\"friend\",\"family\",\"mother\",\"father\",\"sister\",\"brother\",\"son\",\"daughter\"],\"People. The hardest sort of question.\"],[[\"write\",\"book\",\"podcast\",\"story\",\"script\",\"art\",\"video\",\"show\"],\"Ah, you're making something.\"]],\"chat\":[\"Let's ask the deck.\",\"I'll turn one over.\",\"Hm. My gears don't know. The cards might.\",\"Hold still. Shuffling.\"],\"yes\":[\"I'd say yes.\",\"The brass says yes.\",\"Yes, and sooner than you think.\"],\"nope\":[\"Not as things stand.\",\"I wouldn't count on it.\",\"The brass says no. It says it kindly.\"],\"dunno\":[\"It could fall either way.\",\"Ask me again when the kettle's boiled.\",\"Undecided. So are you, I think.\"],\"greet\":[\"Good evening. I am Madame Verdigris. Ask me something.\",\"Somebody's there. Good. I get so tired of the moth.\",\"Come closer. Not that close, you'll fog the glass.\",\"You've woken me. That's all right, it's what the button is for.\"],\"idle\":[\"Still there? I can hear you breathing.\",\"The moth on my collar is real. Don't tell her she isn't.\",\"Tick. Tick. That one's me.\",\"I once told a fortune to a coat stand. It came true.\",\"Something just walked over my wiring. Small feet.\"],\"care\":\"I'm going to stop being a machine in a box for a moment. What you said matters, and you deserve a real person with you right now. In the US you can call or text 988, any hour, and talk to someone. If you might act on it, please call 911, or get to somebody near you. Will you do that?\",\"grave\":[\"kill myself\",\"killing myself\",\"suicid\",\"end my life\",\"ending my life\",\"take my own life\",\"want to die\",\"wanna die\",\"wish i was dead\",\"wish i were dead\",\"better off dead\",\"better off without me\",\"hurt myself\",\"hurting myself\",\"harm myself\",\"cut myself\",\"cutting myself\",\"self harm\",\"self-harm\",\"don't want to be alive\",\"dont want to be alive\",\"don't want to live\",\"dont want to live\",\"don't want to be here anymore\",\"dont want to be here anymore\",\"no reason to live\",\"end it all\"]}","quest.json":"{\"n\":{\"a1\":{\"b\":\"game_room.jpg\",\"p\":[\"g_bald\"],\"t\":\"Boston, January 1889, ten past three in the morning. Every clock in the house has just stopped. Then somebody knocks, low down on the door, about where a child would knock. It's a ghost. He has nothing on his head, and both hands on the place where his hat should be.\",\"c\":[{\"l\":\"Ask him in\",\"to\":\"a2\"},{\"l\":\"Talk through the letter slot\",\"to\":\"a2b\"}]},\"a2b\":{\"b\":\"game_room.jpg\",\"p\":[\"g_bald\"],\"t\":\"\\u201cVery sensible,\\u201d says the ghost, through the slot. \\u201cI'd do the same. Only I can come through doors, you see, so I've been standing in your hall for some time.\\u201d He has. He's behind you. He apologizes for the draft.\",\"c\":[{\"l\":\"Ask what's the matter\",\"to\":\"a2\"}]},\"a2\":{\"b\":\"game_room.jpg\",\"p\":[\"g_bald\"],\"t\":\"His name is Atticus. \\u201cI was cutting through the burying ground,\\u201d he says. \\u201cThere was music under the grass. I stopped to listen, and when I walked on, my hat didn't.\\u201d You can see the wallpaper through him, and a minute ago you couldn't. \\u201cI think I need it by sunup.\\u201d\",\"c\":[{\"l\":\"Look him over closely\",\"to\":\"a3\",\"roll\":[\"wits\",8,\"a3f\"],\"give\":\"dust\"},{\"l\":\"Get your coat and lamp\",\"to\":\"b1\"}]},\"a3\":{\"b\":\"game_room.jpg\",\"p\":[\"g_bald\"],\"t\":\"There's gray powder on his collar, soft as flour, and it glitters. You've seen it before, on your fingers, after catching a moth. You fold a pinch of it into a bit of newspaper. Somebody with wings took that hat.\",\"c\":[{\"l\":\"Get your coat and lamp\",\"to\":\"b1\"}]},\"a3f\":{\"b\":\"game_room.jpg\",\"p\":[\"g_bald\"],\"t\":\"You hold the lamp too near and he goes out like a match, hat-place and all. It takes him a full minute to come back. \\u201cPlease don't do that,\\u201d he says. You've burned a good bit of candle.\",\"c\":[{\"l\":\"Say sorry and go\",\"to\":\"b1\"}]},\"b1\":{\"b\":\"bg_grave.jpg\",\"p\":[\"g_bald\"],\"t\":\"Outside, all the gas lamps on the hill are dark except one. Snow's coming down without a sound. Atticus floats at your elbow and tries not to look at other people's hats in the shop windows. You've got until the sky goes gray.\",\"c\":[{\"l\":\"Walk to the one lit lamp\",\"to\":\"l1\",\"no\":\"lamp\"},{\"l\":\"Try the medical college\",\"to\":\"m1\",\"no\":\"college\"},{\"l\":\"Go to the burying ground\",\"to\":\"g1\",\"no\":\"stone\"},{\"l\":\"Go down the steps in the burying ground\",\"to\":\"g5\",\"need\":\"stone\"}]},\"l1\":{\"b\":\"bg_grave.jpg\",\"p\":[\"v_lamplighter\"],\"t\":\"A lamplighter is standing under the light with his ladder, keeping very still. He looks all right until you look down. The ladder has a shadow. He doesn't. \\u201cTook it Tuesday,\\u201d he says. \\u201cI only bent down to tie my boot. I don't dare leave the lamp now.\\u201d\",\"c\":[{\"l\":\"Ask who took it\",\"to\":\"l2\",\"give\":\"lamp\"},{\"l\":\"Give him your scarf\",\"to\":\"l3\",\"give\":\"lamp\"}]},\"l2\":{\"b\":\"bg_grave.jpg\",\"p\":[\"v_lamplighter\"],\"t\":\"\\u201cThe Moth Market,\\u201d he says. \\u201cThey hold it under the burying ground when the clocks stop. Everything there used to belong to somebody up here. They don't take money. They take what you'd miss.\\u201d He thinks. \\u201cAnd never tell them your real name. They'll sell that too.\\u201d\",\"c\":[{\"l\":\"Thank him and go\",\"to\":\"b1\",\"give\":\"name\"}]},\"l3\":{\"b\":\"bg_grave.jpg\",\"p\":[\"v_lamplighter\"],\"t\":\"He winds it round twice and turns pink. \\u201cIt's the Moth Market you want, under the burying ground. Don't tell them your right name.\\u201d Then he digs in his pocket and gives you a brass matchbox. \\u201cLucifers. Good ones. They don't care for a bright light down there.\\u201d\",\"c\":[{\"l\":\"Take the matches\",\"to\":\"b1\",\"give\":\"matches\",\"wick\":1}]},\"m1\":{\"b\":\"bg_lab.jpg\",\"p\":[\"petunia_normal\"],\"t\":\"There's a light on in the college cellar. A ghost in a very large red hat is writing labels for jars. \\u201cYou're late,\\u201d she says, \\u201cor early. Hold this.\\u201d It's a foot. Her name's Petunia, and she isn't the least surprised to see you, or Atticus, or Atticus's bare head.\",\"c\":[{\"l\":\"Help her put the skeleton back together\",\"to\":\"m2\",\"roll\":[\"hands\",8,\"m2f\"],\"give\":\"college\"},{\"l\":\"Tell her about the hat\",\"to\":\"m3\",\"give\":\"college\"}]},\"m2\":{\"b\":\"bg_lab.jpg\",\"p\":[\"petunia_happy\"],\"t\":\"You know which way round a shin goes, which is more than her last assistant did. In ten minutes he's standing. \\u201cLovely,\\u201d she says, and gives you her second-best scalpel. \\u201cIt's steel. Things from under the hill can't abide it. Don't wave it about, just let them see it.\\u201d\",\"c\":[{\"l\":\"Take the scalpel\",\"to\":\"m3\",\"give\":\"scalpel\"}]},\"m2f\":{\"b\":\"bg_lab.jpg\",\"p\":[\"petunia_surprised\"],\"t\":\"You step back to admire him. He has two left knees. He looks down at them, looks at you, and falls over, and the lamp goes with him. Petunia says it's quite all right in a voice that means it isn't.\",\"c\":[{\"l\":\"Tell her about the hat\",\"to\":\"m3\",\"wick\":-1}]},\"m3\":{\"b\":\"bg_lab.jpg\",\"p\":[\"petunia_wink\"],\"t\":\"\\u201cA hat's not just a hat, on one of us,\\u201d says Petunia. \\u201cIt's the last thing that remembers our shape.\\u201d She straightens her own with both hands. \\u201cWhoever runs that market has an eye for quality. Flatter her, don't beg. And if she offers you anything to eat, you've already had supper.\\u201d\",\"c\":[{\"l\":\"Ask for something from the shelf\",\"to\":\"m4\",\"roll\":[\"charm\",8,\"m4f\"]},{\"l\":\"Thank her and go\",\"to\":\"b1\",\"give\":\"supper\"}]},\"m4\":{\"b\":\"bg_lab.jpg\",\"p\":[\"petunia_happy\"],\"t\":\"She runs a finger along the jars and takes down one that seems to be empty. \\u201cLast breath of a soprano,\\u201d she says. \\u201cShe held that note for a minute and a half and then she fell in the orchestra. Somebody will want it.\\u201d You put it in your coat, and it hums.\",\"c\":[{\"l\":\"Say good night\",\"to\":\"b1\",\"give\":\"breath\"}]},\"m4f\":{\"b\":\"bg_lab.jpg\",\"p\":[\"petunia_normal\"],\"t\":\"\\u201cAbsolutely not,\\u201d says Petunia, moving between you and the shelf. \\u201cThe last person who borrowed a jar brought it back washed.\\u201d She does remind you again about the supper.\",\"c\":[{\"l\":\"Say good night\",\"to\":\"b1\",\"give\":\"supper\"}]},\"g1\":{\"b\":\"bg_grave.jpg\",\"p\":[\"celandine_normal\"],\"t\":\"The snow in the burying ground has tiny footprints in it, all going one way. A ghost in a brown kerchief is gathering something green from under the yew. \\u201cYou can hear it if you put your ear down,\\u201d she says. She's right. Fiddles, and a great many people talking, a long way below.\",\"c\":[{\"l\":\"Ask what she's picking\",\"to\":\"g2\"},{\"l\":\"Follow the footprints\",\"to\":\"g3\"}]},\"g2\":{\"b\":\"bg_grave.jpg\",\"p\":[\"celandine_happy\"],\"t\":\"\\u201cRowan, for not being led about,\\u201d says Celandine, and pins a sprig on your coat before you can ask. \\u201cThey like to turn people round down there. You go in on a Friday and you come out with a beard. Keep hold of that and you'll keep hold of the time.\\u201d\",\"c\":[{\"l\":\"Thank her and follow the footprints\",\"to\":\"g3\",\"give\":\"rowan\"}]},\"g3\":{\"b\":\"bg_grave.jpg\",\"p\":[\"k_stone\",\"g_bald\"],\"t\":\"The footprints stop at an old slate with a winged skull on it. As you lean in, the skull opens its eyes. \\u201cNAME,\\u201d it says, in a voice like a drawer. Atticus gets behind you.\",\"c\":[{\"l\":\"Tell it your real name\",\"to\":\"g4b\",\"give\":\"stone\"},{\"l\":\"Give it a false one\",\"to\":\"g4\",\"roll\":[\"charm\",9,\"g4f\"],\"give\":\"stone\"},{\"l\":\"Show it the scalpel\",\"to\":\"g4c\",\"need\":\"scalpel\",\"give\":\"stone\"},{\"l\":\"Put your shoulder to the stone\",\"to\":\"g4d\",\"roll\":[\"nerve\",9,\"g4f\"],\"give\":\"stone\"}]},\"g4\":{\"b\":\"bg_grave.jpg\",\"p\":[\"k_stone\"],\"t\":\"\\u201cMrs. Philomena Crabtree,\\u201d you say, \\u201cof the Worcester Crabtrees.\\u201d The skull thinks it over. \\u201cPLEASED TO MEET YOU,\\u201d it says, and the slate swings open like a pantry door. There are stone steps going down, and lamplight, and a smell of hot sugar.\",\"c\":[{\"l\":\"Go down\",\"to\":\"k1\"},{\"l\":\"Go back up the hill first\",\"to\":\"b1\"}]},\"g4b\":{\"b\":\"bg_grave.jpg\",\"p\":[\"k_stone\"],\"t\":\"The skull says it back to you, slowly, twice, as if it were something to eat. Then it swings open. You go to tell Atticus your name's all right, and you find you can't quite get hold of it. It starts with the same letter as always. You think.\",\"c\":[{\"l\":\"Go down\",\"to\":\"k1\",\"give\":\"nameless\"},{\"l\":\"Go back up the hill first\",\"to\":\"b1\",\"give\":\"nameless\"}]},\"g4c\":{\"b\":\"bg_grave.jpg\",\"p\":[\"k_stone\"],\"t\":\"You let the lamplight run along the blade. \\u201cAH,\\u201d says the skull. \\u201cSTEEL. NO NEED FOR THAT. GO ON IN. MIND THE THIRD STEP.\\u201d The slate swings open so fast that it bangs. The third step is missing, so that was good of it.\",\"c\":[{\"l\":\"Go down\",\"to\":\"k1\"},{\"l\":\"Go back up the hill first\",\"to\":\"b1\"}]},\"g4d\":{\"b\":\"bg_grave.jpg\",\"p\":[\"k_stone\"],\"t\":\"\\u201cI SAY,\\u201d says the skull, as you heave. \\u201cI SAY!\\u201d The slate gives with a crack, and you very nearly go down the steps on your face. Behind you the skull is telling the next stone over what the young people are like now.\",\"c\":[{\"l\":\"Go down\",\"to\":\"k1\"},{\"l\":\"Go back up the hill first\",\"to\":\"b1\"}]},\"g4f\":{\"b\":\"bg_grave.jpg\",\"p\":[\"k_stone\"],\"t\":\"\\u201cNO,\\u201d says the skull, and blows. It's cold breath, two hundred years old, and it takes most of your light with it. Then it yawns, and the slate comes open anyway. You get the feeling it's nearly the end of its shift.\",\"c\":[{\"l\":\"Go down\",\"to\":\"k1\",\"wick\":-1},{\"l\":\"Go back up the hill first\",\"to\":\"b1\",\"wick\":-1}]},\"g5\":{\"b\":\"bg_grave.jpg\",\"p\":[\"k_stone\"],\"t\":\"The slate's still open. \\u201cYOU AGAIN,\\u201d says the skull. Below, the fiddles have got faster.\",\"c\":[{\"l\":\"Go down\",\"to\":\"k1\"},{\"l\":\"Not yet\",\"to\":\"b1\"}]},\"k1\":{\"b\":\"bg_stone.jpg\",\"p\":[\"v_medium\",\"v_spider-keeper\"],\"t\":\"The Moth Market goes on farther than your light does. Stalls sell lost gloves, singly. A boy's selling last words off a tray. Gray moths as big as spaniels carry parcels overhead. Everyone's very polite, and nobody has quite the right number of fingers.\",\"c\":[{\"l\":\"Ask at the hat stall\",\"to\":\"k2\",\"no\":\"stall\"},{\"l\":\"Ask the black cat\",\"to\":\"k4\",\"no\":\"cat\"},{\"l\":\"Look for the lamplighter's shadow\",\"to\":\"k6\",\"need\":\"lamp\",\"no\":\"shadow\"},{\"l\":\"Go where the music is\",\"to\":\"q1\"}]},\"k2\":{\"b\":\"bg_stone.jpg\",\"p\":[\"v_undertaker\",\"g_hat\"],\"t\":\"Four hundred hats, and not one of them his. \\u201cSilk topper, red band, dented at the back?\\u201d says the man. \\u201cLovely piece. Went straight upstairs. The Moth Queen has first pick.\\u201d He looks at your head. \\u201cI could do you a very nice price on the ears.\\u201d\",\"c\":[{\"l\":\"Ask what the Queen likes\",\"to\":\"k3\",\"roll\":[\"wits\",8,\"k3f\"],\"give\":\"stall\"},{\"l\":\"Keep your ears and move on\",\"to\":\"k1\",\"give\":\"stall\"}]},\"k3\":{\"b\":\"bg_stone.jpg\",\"p\":[\"v_undertaker\"],\"t\":\"You get him talking about the trade. \\u201cLight,\\u201d he says at last. \\u201cShe's a moth, isn't she? She can't help it. But nobody brings her any, because nobody down here can carry it. And music. She'll stop anything for a good voice.\\u201d Then he tries to sell you a bowler.\",\"c\":[{\"l\":\"Go back to the crowd\",\"to\":\"k1\",\"give\":\"light\"}]},\"k3f\":{\"b\":\"bg_stone.jpg\",\"p\":[\"v_undertaker\"],\"t\":\"He's so pleasant that you've taken off a glove before you notice. By the time you get your hand back, he's had the glove and an inch of your candle.\",\"c\":[{\"l\":\"Go back to the crowd\",\"to\":\"k1\",\"wick\":-1}]},\"k4\":{\"b\":\"bg_stone.jpg\",\"p\":[\"ves_sit_r0\"],\"t\":\"He's the only one down here who isn't selling anything. He looks at Atticus, and he looks at you, and he says, quite clearly, \\u201cVesalius.\\u201d Then he washes a foot for some time. Then he says, \\u201cWell? Are you going to follow me or not?\\u201d\",\"c\":[{\"l\":\"Follow him\",\"to\":\"k5\",\"give\":\"cat\"},{\"l\":\"Scratch him under the chin first\",\"to\":\"k5\",\"roll\":[\"hands\",8,\"k5f\"],\"give\":\"cat\"}]},\"k5\":{\"b\":\"bg_stone.jpg\",\"p\":[\"ves_up1\"],\"t\":\"He takes you behind the stalls, where the moths hang up their wings. \\u201cShe'll offer you a trade, and it'll be a bad one,\\u201d he says. \\u201cShe'll offer a game, and it'll be fair, because she gets bored of winning.\\u201d He stops. \\u201cIf it goes badly, run for the fiddles and turn left. I'll be on the steps.\\u201d\",\"c\":[{\"l\":\"Thank him\",\"to\":\"k1\",\"give\":\"left\"}]},\"k5f\":{\"b\":\"bg_stone.jpg\",\"p\":[\"ves_sit_l0\"],\"t\":\"Wrong spot. He explains this with one paw. It isn't deep, but you drop the lamp. \\u201cUnder the CHIN,\\u201d he says. Then, because he's fair, he tells you one thing. \\u201cIf it goes badly, run for the fiddles and turn left.\\u201d\",\"c\":[{\"l\":\"Thank him, sucking your thumb\",\"to\":\"k1\",\"give\":\"left\",\"wick\":-1}]},\"k6\":{\"b\":\"bg_stone.jpg\",\"p\":[\"v_newsboy\"],\"t\":\"You find it folded over a rail between a lady's reflection and somebody's sense of direction. \\u201cShadow, gentleman's, ladder not included,\\u201d says the boy. \\u201cWhat've you got for it? I'll take something you'd miss.\\u201d\",\"c\":[{\"l\":\"Give him your matches\",\"to\":\"k7\",\"need\":\"matches\",\"take\":\"matches\",\"give\":\"shadow\"},{\"l\":\"Talk him down\",\"to\":\"k7\",\"roll\":[\"charm\",9,\"k6f\"],\"give\":\"shadow\"},{\"l\":\"Give him the smell of your mother's kitchen\",\"to\":\"k8\",\"give\":\"shadow\"},{\"l\":\"Leave it\",\"to\":\"k1\"}]},\"k6f\":{\"b\":\"bg_stone.jpg\",\"p\":[\"v_newsboy\"],\"t\":\"He laughs so hard that his tray rattles and two of the last words get out. You spend a good while helping him catch them. By the time you have, your candle's burned down and he's sold the shadow to a tree.\",\"c\":[{\"l\":\"Go back to the crowd\",\"to\":\"k1\",\"give\":\"sold\",\"wick\":-1}]},\"k7\":{\"b\":\"bg_stone.jpg\",\"p\":[\"v_newsboy\"],\"t\":\"He rolls it up in newspaper for you. It weighs about as much as a sigh, and it kicks. You tuck it under your arm.\",\"c\":[{\"l\":\"Go back to the crowd\",\"to\":\"k1\",\"give\":\"folded\"}]},\"k8\":{\"b\":\"bg_stone.jpg\",\"p\":[\"v_newsboy\"],\"t\":\"He holds a jar under your nose, and it's gone: the onions, the stove, the wet wool on the line. You remember that there was a kitchen. He hands you the shadow. Atticus doesn't say anything, and he takes your arm.\",\"c\":[{\"l\":\"Go back to the crowd\",\"to\":\"k1\",\"give\":\"folded\"}]},\"q1\":{\"b\":\"bg_sky.jpg\",\"p\":[\"k_queen\"],\"t\":\"The music's playing for one person. The Moth Queen is twice your height, gray and gold, and soft all over. She's wearing Atticus's hat between her feelers. It suits her, which is going to make this harder. \\u201cVisitors,\\u201d she says. \\u201cAnd one of them's fading. How pretty. Have some cake.\\u201d\",\"c\":[{\"l\":\"Say you've already had supper\",\"to\":\"q2\",\"need\":\"supper\"},{\"l\":\"Say no, thank you\",\"to\":\"q2\",\"roll\":[\"nerve\",8,\"q2f\"]},{\"l\":\"Have some cake\",\"to\":\"q2f\"}]},\"q2f\":{\"b\":\"bg_sky.jpg\",\"p\":[\"k_queen\"],\"t\":\"One bite, or perhaps only the smell of it. It tastes like every birthday you ever had. When you look up, your candle's an inch shorter and your hair's longer. \\u201cThere,\\u201d says the Queen. \\u201cNow we're friends. What do my friends want?\\u201d\",\"c\":[{\"l\":\"The hat, please\",\"to\":\"q3\",\"wick\":-1,\"no\":\"rowan\"},{\"l\":\"The rowan pricks you awake. The hat, please\",\"to\":\"q3\",\"need\":\"rowan\"}]},\"q2\":{\"b\":\"bg_sky.jpg\",\"p\":[\"k_queen\"],\"t\":\"\\u201cManners,\\u201d says the Queen. \\u201cHow unusual.\\u201d The fiddles stop, and all those gray wings turn to look at you. \\u201cYou haven't come to dance. What is it you're after?\\u201d\",\"c\":[{\"l\":\"The hat, please\",\"to\":\"q3\"}]},\"q3\":{\"b\":\"bg_sky.jpg\",\"p\":[\"k_queen\",\"g_bald\"],\"t\":\"\\u201cThis?\\u201d She tips it. Atticus tips too, as if he were on the same string. \\u201cI like it. I like him in it. But I'm fair, so make me an offer. Something you'd miss, or something I'd want.\\u201d You can see the stars through Atticus now.\",\"c\":[{\"l\":\"Offer her the soprano's last breath\",\"to\":\"e1\",\"need\":\"breath\"},{\"l\":\"Strike a match and give her the light\",\"to\":\"e2\",\"need\":\"matches\"},{\"l\":\"Offer her a game of dice\",\"to\":\"q4\"},{\"l\":\"Snatch the hat and run\",\"to\":\"e4\",\"roll\":[\"hands\",10,\"q5\"]},{\"l\":\"Offer her your own hat and a good argument\",\"to\":\"e3\",\"roll\":[\"charm\",10,\"q5\"]}]},\"q4\":{\"b\":\"bg_sky.jpg\",\"p\":[\"k_queen\"],\"t\":\"She claps all her hands. \\u201cOh, nobody ever asks!\\u201d The dice are made from somebody's knuckles. \\u201cWin, and you have your hat. Lose, and I have your candle down to the stub, and you can think of something better.\\u201d\",\"c\":[{\"l\":\"Roll, and don't blink\",\"to\":\"e5\",\"roll\":[\"nerve\",9,\"q4f\"]},{\"l\":\"Roll, and count the spots she's weighted\",\"to\":\"e5\",\"roll\":[\"wits\",9,\"q4f\"]}]},\"q4f\":{\"b\":\"bg_sky.jpg\",\"p\":[\"k_queen\"],\"t\":\"\\u201cMine,\\u201d says the Queen kindly, and the flame on your candle leans over to her side of the table. Atticus is hardly more than a collar. \\u201cAgain?\\u201d she says. \\u201cOr have you got something else in that coat?\\u201d\",\"c\":[{\"l\":\"Think again\",\"to\":\"q3\",\"wick\":-2}]},\"q5\":{\"b\":\"bg_sky.jpg\",\"p\":[\"k_queen\"],\"t\":\"It doesn't work. Every wing in the place opens at once and it's like being hit with a pillow the size of a house. Through the feathers and the dust you can hear the fiddles, off to one side.\",\"c\":[{\"l\":\"Run for the fiddles and turn left\",\"to\":\"q6\",\"need\":\"left\"},{\"l\":\"Get up and try something else\",\"to\":\"q3\",\"wick\":-2},{\"l\":\"Blow the moth dust back at them\",\"to\":\"q6\",\"need\":\"dust\",\"take\":\"dust\"}]},\"q6\":{\"b\":\"bg_sky.jpg\",\"p\":[\"ves_run_l2\",\"g_hat\"],\"t\":\"You come out behind the throne. The Queen's looking the other way, and the hat's within reach, hanging on a feeler like a hook by the door. A black cat on the steps looks at the hat, then looks at you, then very slowly looks at the hat again.\",\"c\":[{\"l\":\"Take it\",\"to\":\"e4\"}]},\"e1\":{\"b\":\"bg_sky.jpg\",\"p\":[\"k_queen\",\"g_hat\"],\"t\":\"You take out the stopper. One note comes up out of the jar, so high and clear that the moths stop in the air. It goes on for a minute and a half. Nobody moves. When it's over, the Queen takes off the hat without looking at it and holds it out. \\u201cGo away,\\u201d she whispers, \\u201cbefore I want it back.\\u201d\",\"c\":[{\"l\":\"Put it on Atticus\",\"to\":\"z1\"}]},\"e2\":{\"b\":\"bg_sky.jpg\",\"p\":[\"k_queen\",\"g_hat\"],\"t\":\"It flares up white. She makes a small sound and bends down to it, closer and closer, this enormous soft creature, with the flame in both her eyes. You put the match in her hand. You put the whole box in her hand. \\u201cTake it,\\u201d she says, not looking round. \\u201cTake anything you like.\\u201d\",\"c\":[{\"l\":\"Put the hat on Atticus\",\"to\":\"z1\"}]},\"e3\":{\"b\":\"bg_sky.jpg\",\"p\":[\"k_queen\",\"g_hat\"],\"t\":\"You tell her his is two sizes too small for her and the band's wrong for her coloring. You tell her yours has been rained on by three different oceans. This last part isn't true. She tries yours on and turns her head both ways. \\u201cIt IS better,\\u201d says the Moth Queen, and throws you the other.\",\"c\":[{\"l\":\"Put it on Atticus\",\"to\":\"z1\"}]},\"e4\":{\"b\":\"bg_sky.jpg\",\"p\":[\"g_hat\",\"ves_run_r2\"],\"t\":\"You've got it. You've got it! You go up those steps like a cat with its tail on fire, and the cat beside you goes up them like you. Behind you there's a sound of four thousand wings and one very cross voice. The slate bangs shut. \\u201cAND GOOD NIGHT,\\u201d says the skull.\",\"c\":[{\"l\":\"Put it on Atticus\",\"to\":\"z1\"}]},\"e5\":{\"b\":\"bg_sky.jpg\",\"p\":[\"k_queen\",\"g_hat\"],\"t\":\"Your knucklebones come up grinning. Nobody breathes. Then the Moth Queen laughs, and dust comes down off the ceiling like snow. \\u201cOh, well played. Take it. Come back next year and I'll win it off you.\\u201d You promise. You cross your fingers, and she's counting fingers, and lets you.\",\"c\":[{\"l\":\"Put the hat on Atticus\",\"to\":\"z1\"}]},\"z1\":{\"b\":\"bg_grave.jpg\",\"p\":[\"atticus_happy\"],\"t\":\"It settles on his head, and he comes back all at once, like a lamp being turned up. You can't see a thing through him. Up on the hill, every clock in Boston starts again, and it's ten past three, and it's still the same night. \\u201cWell,\\u201d says Atticus, and tips it to you. \\u201cHow do I look?\\u201d\",\"c\":[{\"l\":\"Take the lamplighter his shadow\",\"to\":\"z2\",\"need\":\"folded\"},{\"l\":\"Walk home\",\"to\":\"z3\",\"no\":\"folded\",\"lacks\":\"nameless\"},{\"l\":\"Try to remember your own name\",\"to\":\"z4\",\"need\":\"nameless\",\"no\":\"folded\"}]},\"z2\":{\"b\":\"bg_grave.jpg\",\"p\":[\"v_lamplighter\",\"atticus_happy\"],\"t\":\"You unroll it in the snow and it runs to his feet like a dog. He stamps twice to be sure of it. Then he goes up his ladder and lights every lamp on the hill, one after another, all the way down to the harbor, though it isn't his job until tomorrow. It's the best ending there is.\",\"c\":[{\"l\":\"The end\",\"to\":\"*Everybody gets their own back\"}]},\"z3\":{\"b\":\"game_room.jpg\",\"p\":[\"atticus_happy\",\"petunia_happy\"],\"t\":\"You put the kettle on. Atticus can't drink it, but he likes to hold the cup. Around five o'clock Petunia turns up through the wall to see how it all came out, and she brings the foot. In the morning there's a gray moth on the windowsill, no bigger than a penny, looking at your hat.\",\"c\":[{\"l\":\"The end\",\"to\":\"*The hat comes home\"}]},\"z4\":{\"b\":\"bg_grave.jpg\",\"p\":[\"atticus_happy\",\"celandine_happy\"],\"t\":\"It isn't there. You left it with the skull. Atticus won't hear of it. He marches you back to the slate and the two of them argue for an hour, in whispers, with Celandine keeping score. At last the skull gives it up. It turns out there was nothing wrong with your name. It had only wanted one to practice on.\",\"c\":[{\"l\":\"The end\",\"to\":\"*Your own name back, slightly used\"}]},\"dark\":{\"b\":\"bg_grave.jpg\",\"p\":[\"g_candle0\",\"celandine_normal\"],\"t\":\"Your candle goes out. You feel somebody take your sleeve, and then there's snow on your face, and the burying ground, and Celandine sitting by you with a lantern. \\u201cThey turned you round,\\u201d she says. \\u201cThey do that. I've kept you a light. There's time yet, if you go now.\\u201d\",\"c\":[{\"l\":\"Take her candle and go back down\",\"to\":\"k1\",\"wick\":4},{\"l\":\"That's enough for one night\",\"to\":\"*Home before sunup, without the hat\"}]}},\"call\":[{\"n\":\"Bonesetter\",\"d\":\"Steady fingers. Good with anything in pieces.\",\"s\":[2,2,1,3],\"i\":\"v_doctor-hunt\"},{\"n\":\"Medium\",\"d\":\"People tell you things. So do other things.\",\"s\":[2,1,3,1],\"i\":\"v_medium\"},{\"n\":\"Reporter\",\"d\":\"Notices everything. Writes it down.\",\"s\":[1,3,2,1],\"i\":\"v_newsboy\"},{\"n\":\"Gravedigger\",\"d\":\"Not afraid of the dark, or of digging in it.\",\"s\":[3,1,1,2],\"i\":\"v_resurrectionist\"}],\"thing\":{\"dust\":\"moth dust\",\"matches\":\"brass matchbox\",\"scalpel\":\"scalpel\",\"breath\":\"soprano's last breath\",\"rowan\":\"sprig of rowan\",\"folded\":\"folded shadow\"}}","trivia.json":"{\"quack\":[{\"q\":\"What was the secret of Mrs. Winslow's Soothing Syrup, for teething babies?\",\"a\":[\"Morphine\",\"Peppermint\",\"Cod liver oil\",\"Honey\"],\"w\":\"It had 65 milligrams of morphine to the fluid ounce. It went on sale in Maine in 1845 and stayed on sale until 1930.\"},{\"q\":\"In 1911 the American Medical Association listed Mrs. Winslow's Soothing Syrup under what heading?\",\"a\":[\"Baby Killers\",\"Nursery Helps\",\"Harmless Tonics\",\"Questionable Sweets\"],\"w\":\"They weren't being subtle. It was sold for another nineteen years anyway.\"},{\"q\":\"What did Clark Stanley, the Rattlesnake King, actually put in his Snake Oil?\",\"a\":[\"Mineral oil and red pepper\",\"Rattlesnake fat\",\"Cobra venom\",\"Olive oil and garlic\"],\"w\":\"When the government tested it in 1917 it was mostly mineral oil, with a little fat, red pepper, turpentine and camphor.\"},{\"q\":\"Where did Clark Stanley show off his snakes in 1893?\",\"a\":[\"The Chicago World's Fair\",\"The Tower of London\",\"Coney Island\",\"The White House lawn\"],\"w\":\"He processed rattlesnakes in front of the crowds at the World's Columbian Exposition.\"},{\"q\":\"What was the Tempest Prognosticator?\",\"a\":[\"A barometer powered by leeches\",\"A seasickness cure\",\"A thunder machine for theaters\",\"A very loud umbrella\"],\"w\":\"Twelve leeches in twelve bottles. When a storm was coming they climbed up and rang a bell.\"},{\"q\":\"What did George Merryweather call the leeches in his storm predictor?\",\"a\":[\"His jury of philosophical councilors\",\"His little sailors\",\"The Twelve Apostles\",\"His wet nurses\"],\"w\":\"He showed the thing at the Great Exhibition of 1851 and wanted one in every British port. The government chose barometers.\"},{\"q\":\"How did early rescuers in London try to revive the drowned?\",\"a\":[\"Tobacco smoke up the backside\",\"Ringing church bells\",\"A bucket of eels\",\"Reading them the newspaper\"],\"w\":\"With a bellows and a pipe. The group behind the kits became the Royal Humane Society.\"},{\"q\":\"What was surgeon Robert Liston famous for?\",\"a\":[\"Speed\",\"Gentleness\",\"His singing\",\"Never losing a patient\"],\"w\":\"He was called the fastest knife in the West End. Before anesthetic, quick was kind.\"},{\"q\":\"What is Robert Liston said to have shouted before an amputation?\",\"a\":[\"Time me, gentlemen!\",\"Stand clear of the blood!\",\"Is there a doctor in the house?\",\"Hold my brandy!\"],\"w\":\"His students stood by with watches. One story has him taking a leg off in two and a half minutes.\"},{\"q\":\"Robert Liston's remark on first operating with ether in 1846 was that this Yankee dodge beats what?\",\"a\":[\"Mesmerism\",\"Brandy\",\"Prayer\",\"A mallet\"],\"w\":\"He said it beat mesmerism hollow. Some surgeons really had been trying hypnosis.\"},{\"q\":\"How many people did Burke and Hare murder in 1828?\",\"a\":[\"16\",\"3\",\"40\",\"None, they only dug\"],\"w\":\"Sixteen in about ten months, in Edinburgh. They sold the bodies for dissection.\"},{\"q\":\"Which doctor bought the bodies from Burke and Hare?\",\"a\":[\"Robert Knox\",\"Joseph Lister\",\"John Snow\",\"Henry Jekyll\"],\"w\":\"He taught anatomy. He was never charged.\"},{\"q\":\"What happened to William Burke after he was hanged?\",\"a\":[\"He was publicly dissected\",\"He was buried at sea\",\"He was stuffed\",\"He was sent to France\"],\"w\":\"Fitting, really. His skeleton is still at the medical school in Edinburgh.\"},{\"q\":\"What is said to be made from William Burke's skin?\",\"a\":[\"A book cover\",\"A drum\",\"A pair of boots\",\"A lampshade\"],\"w\":\"It's at Surgeons' Hall in Edinburgh, along with his death mask.\"},{\"q\":\"What did the Anatomy Act of 1832 change in Britain?\",\"a\":[\"Unclaimed workhouse dead could be dissected\",\"Dissection was banned\",\"Surgeons had to wear gloves\",\"Bodies had to be paid for in gold\"],\"w\":\"It put the body snatchers out of business, at the expense of the poor.\"},{\"q\":\"What went through Phineas Gage's head in 1848?\",\"a\":[\"An iron rod over three feet long\",\"A cannonball\",\"A railway spike\",\"An icicle\"],\"w\":\"Three feet seven inches, and thirteen and a quarter pounds. It landed about eighty feet away.\"},{\"q\":\"What did Phineas Gage do soon after the iron went through his skull?\",\"a\":[\"Talked, and walked to a cart\",\"Slept for a month\",\"Forgot how to read\",\"Asked for it back\"],\"w\":\"He rode to his lodgings in an oxcart. Dr. Harlow saw him through the infection that followed.\"},{\"q\":\"What job did Phineas Gage take in Chile?\",\"a\":[\"Driving stagecoaches\",\"Mining copper\",\"Selling hats\",\"Teaching English\"],\"w\":\"He drove the route between Valparaiso and Santiago for years, missing a piece of his brain.\"},{\"q\":\"Where is Phineas Gage's skull today?\",\"a\":[\"Harvard's Warren Anatomical Museum\",\"The Smithsonian\",\"The Tower of London\",\"Still in California\"],\"w\":\"His iron is there with him.\"},{\"q\":\"How did many safety coffins call for help?\",\"a\":[\"A cord that rang a bell\",\"A steam whistle\",\"A trained pigeon\",\"A speaking doll\"],\"w\":\"In one design from 1829 the strings were tied to the hands, the head and the feet.\"},{\"q\":\"What did Dr. Gutsmuth do to prove his safety coffin worked in 1822?\",\"a\":[\"Had himself buried, and ate dinner down there\",\"Tested it on a goat\",\"Buried his landlord\",\"Sent a letter from it\"],\"w\":\"The meal came down the pipe. He stayed for several hours.\"},{\"q\":\"How many people are recorded as saved by a safety coffin?\",\"a\":[\"None\",\"One\",\"12\",\"Over 200\"],\"w\":\"Not one documented case. They were a comfort to the buyer, though.\"},{\"q\":\"What was the very first stethoscope made of?\",\"a\":[\"Rolled-up paper\",\"A cow's horn\",\"Brass\",\"A hollow bone\"],\"w\":\"In 1816 Dr. Laennec didn't care to put his ear on a young lady's chest, so he rolled up some paper.\"},{\"q\":\"What was Vin Mariani, the French tonic of the 1860s?\",\"a\":[\"Wine with coca leaves\",\"Fizzy prune juice\",\"Beef tea\",\"Garlic vinegar\"],\"w\":\"About six milligrams of cocaine to the ounce. People reported feeling much better.\"},{\"q\":\"Which pope gave Vin Mariani a gold medal and appeared on its poster?\",\"a\":[\"Leo XIII\",\"Pius IX\",\"Gregory XVI\",\"Innocent III\"],\"w\":\"They say he kept a flask of it about him.\"},{\"q\":\"Which president sipped coca wine while writing his memoirs?\",\"a\":[\"Ulysses S. Grant\",\"Abraham Lincoln\",\"Chester Arthur\",\"James Garfield\"],\"w\":\"He was near the end of his life, and finished the book.\"},{\"q\":\"Why did Atlanta's John Pemberton make a version of his coca wine without the wine?\",\"a\":[\"Alcohol was banned there\",\"The grapes failed\",\"His wife objected\",\"It stained the bottles\"],\"w\":\"He added fizz and called it Coca-Cola.\"},{\"q\":\"What did Victorian ladies nibble to clear up their freckles?\",\"a\":[\"Arsenic wafers\",\"Chalk biscuits\",\"Dried rose petals\",\"Charcoal toast\"],\"w\":\"Sears sold them. The advertisements called them perfectly safe.\"},{\"q\":\"What was the painters' color Mummy Brown made from?\",\"a\":[\"Ground-up mummies\",\"Roasted acorns\",\"River mud\",\"Cinnamon\"],\"w\":\"Actual Egyptians. It's a warm shade.\"},{\"q\":\"What did Lord Londesborough invite guests to watch at half past two?\",\"a\":[\"The unwrapping of a mummy\",\"A tooth being pulled\",\"A balloon landing\",\"His will being read\"],\"w\":\"The invitation said: a mummy from Thebes to be unrolled at half-past two.\"},{\"q\":\"What did Dr. John Snow give Queen Victoria in 1853, at the birth of Prince Leopold?\",\"a\":[\"Chloroform\",\"Laudanum\",\"Gin\",\"Ether\"],\"w\":\"It went so well that childbirth without screaming became respectable.\"},{\"q\":\"What did Dr. John Snow blame for the Soho cholera of 1854?\",\"a\":[\"One water pump\",\"Bad oysters\",\"The fog\",\"A sick cow\"],\"w\":\"He mapped the deaths and they all pointed to it. There was a cesspool next door.\"},{\"q\":\"How does a character die in Dickens's Bleak House?\",\"a\":[\"He bursts into flames by himself\",\"He's eaten by a leopard\",\"He drowns in soup\",\"He's struck by a hansom cab\"],\"w\":\"Some Victorians believed a heavy drinker might simply catch fire.\"},{\"q\":\"Where did some Victorian dentures get their teeth?\",\"a\":[\"Dead people\",\"Sheep\",\"Piano keys\",\"Sharks\"],\"w\":\"Several strangers' teeth might be set in one piece of ivory.\"},{\"q\":\"Why did Dr. Josef Hyrtl collect 139 skulls?\",\"a\":[\"To prove phrenology was nonsense\",\"To prove phrenology was true\",\"For his garden wall\",\"To sell to artists\"],\"w\":\"He showed that heads vary so much, the bumps mean nothing. The Mutter Museum bought them in 1874.\"},{\"q\":\"Why is the Soap Lady in Philadelphia called that?\",\"a\":[\"Her body turned to a soapy wax\",\"She invented a soap\",\"She was found in a bathtub\",\"She drank it\"],\"w\":\"Fat can turn into a waxy stuff called adipocere. She was dug up in 1875.\"},{\"q\":\"What happened to Eben Byers, who drank nearly 1,400 bottles of radium water?\",\"a\":[\"Radium poisoning killed him\",\"He lived to 104\",\"He glowed but was fine\",\"He lost his hair and nothing else\"],\"w\":\"The tonic was called Radithor. A little after our time, but the same old story.\"}],\"parts\":[{\"q\":\"Which is the only bone in your body that doesn't touch another bone?\",\"a\":[\"The hyoid\",\"The kneecap\",\"The collarbone\",\"The big toe\"],\"w\":\"It's a little horseshoe in your throat, hung there on muscles and ligaments. You need it to swallow and talk.\"},{\"q\":\"The tailbone is called the coccyx because it looks like what?\",\"a\":[\"A cuckoo's beak\",\"A rooster's comb\",\"A snail\",\"A question mark\"],\"w\":\"Coccyx comes from the Greek for cuckoo.\"},{\"q\":\"The socket of your hip is the acetabulum. What does that mean?\",\"a\":[\"Little vinegar cup\",\"Little saddle\",\"Deep well\",\"Egg cup\"],\"w\":\"The Romans kept one on the table to dip their bread in.\"},{\"q\":\"Clavicle, the collarbone, is Latin for what?\",\"a\":[\"Little key\",\"Little wing\",\"Coat hanger\",\"Little branch\"],\"w\":\"Clavis is a key. Somebody thought it looked like one.\"},{\"q\":\"Which muscle is named after tailors, for the way they sat?\",\"a\":[\"The sartorius\",\"The soleus\",\"The masseter\",\"The deltoid\"],\"w\":\"It runs across your thigh and crosses your legs for you. Tailors sat cross-legged to sew.\"},{\"q\":\"The little flap at the front of your ear is the tragus. What's it named after?\",\"a\":[\"A goat\",\"A shell\",\"A door\",\"A tragedy\"],\"w\":\"Some people grow a tuft of hair there, like a goat's beard.\"},{\"q\":\"What does hippocampus, a part of the brain, mean?\",\"a\":[\"Seahorse\",\"Horse field\",\"Hippopotamus\",\"Little hill\"],\"w\":\"It helps with memory, and it does look rather like one.\"},{\"q\":\"The fibula in your lower leg is named for what?\",\"a\":[\"A clasp or brooch\",\"A flute\",\"A fib\",\"A fishing rod\"],\"w\":\"Romans pinned their clothes with one. The bigger bone is the frame, and the fibula is the pin.\"},{\"q\":\"What does cochlea, in your inner ear, mean?\",\"a\":[\"Snail shell\",\"Little drum\",\"Seashell song\",\"Corkscrew\"],\"w\":\"It's coiled up just like one.\"},{\"q\":\"One small bone in the wrist is the pisiform. What's it shaped like?\",\"a\":[\"A pea\",\"A fish\",\"A coin\",\"A tooth\"],\"w\":\"That's all the name means. Like a pea.\"},{\"q\":\"One layer wrapped around your brain is the pia mater. What does that mean?\",\"a\":[\"Tender mother\",\"Thin paper\",\"Holy water\",\"Gray matter\"],\"w\":\"Under it all, your brain is being held by its tender mother.\"},{\"q\":\"What does patella, the kneecap, mean?\",\"a\":[\"Little plate\",\"Little shield\",\"Door knob\",\"Pebble\"],\"w\":\"Somewhere there's a doll's tea party with two of them on the table.\"},{\"q\":\"The pancreas is named for being all what?\",\"a\":[\"Flesh\",\"Sugar\",\"Water\",\"Trouble\"],\"w\":\"All flesh, no fat or bone. Butchers sell it as a sweetbread.\"},{\"q\":\"About how many bones does a newborn baby have?\",\"a\":[\"300\",\"206\",\"150\",\"412\"],\"w\":\"Many join up as we grow. A grown-up has 206.\"},{\"q\":\"How many bones are in a grown-up skeleton?\",\"a\":[\"206\",\"106\",\"300\",\"187\"],\"w\":\"More than half of those are in the hands and feet.\"},{\"q\":\"How many of your bones are in your hands and feet?\",\"a\":[\"106\",\"54\",\"28\",\"150\"],\"w\":\"That's more than half of all the bones you've got.\"},{\"q\":\"Which is the only bone in the skull that moves?\",\"a\":[\"The jaw\",\"The cheekbone\",\"The forehead\",\"The nose\"],\"w\":\"There are twenty-two bones in there, and the other twenty-one are locked together.\"},{\"q\":\"The smallest bones in your body are in which part?\",\"a\":[\"The ear\",\"The nose\",\"The little toe\",\"The eye socket\"],\"w\":\"The hammer, the anvil and the stirrup.\"},{\"q\":\"What is the fabella?\",\"a\":[\"A tiny bone some people have behind the knee\",\"The dent in the upper lip\",\"A muscle in the eyelid\",\"A sort of hiccup\"],\"w\":\"It means little bean. It's getting more common, and nobody asked it to.\"},{\"q\":\"What is the hardest substance in your body?\",\"a\":[\"Tooth enamel\",\"The skull\",\"Toenails\",\"The thigh bone\"],\"w\":\"It has no living cells in it, so it can't mend itself.\"},{\"q\":\"Which part of the eye has no blood vessels?\",\"a\":[\"The cornea\",\"The eyelid\",\"The retina\",\"The iris\"],\"w\":\"The clear window at the front. It takes its oxygen straight from the air.\"},{\"q\":\"What does cutis anserina, the proper name for goosebumps, mean?\",\"a\":[\"Goose skin\",\"Cold feather\",\"Cut answer\",\"Chicken flesh\"],\"w\":\"It's your skin trying to fluff up fur you haven't got.\"},{\"q\":\"What is a borborygmus?\",\"a\":[\"A rumbling stomach\",\"A swollen toe\",\"An ancient surgeon\",\"A bone in the foot\"],\"w\":\"The Greeks named it for the sound. Say it slowly.\"},{\"q\":\"The palmaris longus is a muscle in the forearm. What's odd about it?\",\"a\":[\"Many people don't have one\",\"It only works at night\",\"It's attached to the ear\",\"It's blue\"],\"w\":\"One or two people in ten are missing it, and their grip is just as strong.\"},{\"q\":\"What do surgeons use the palmaris longus tendon for?\",\"a\":[\"Spare parts\",\"Violin strings\",\"Tying off arteries\",\"Nothing at all\"],\"w\":\"It's the favorite for mending other tendons, since you don't miss it.\"},{\"q\":\"To see if you have a palmaris longus, touch your thumb to which finger and bend your wrist?\",\"a\":[\"The ring finger\",\"The index finger\",\"The middle finger\",\"Your nose\"],\"w\":\"If a cord stands up in the middle of your wrist, you've got one.\"},{\"q\":\"Brain freeze starts when something cold touches what?\",\"a\":[\"The roof of your mouth\",\"Your tonsils\",\"Your teeth\",\"Your stomach\"],\"w\":\"The nerve that feels it is the trigeminal, and the brain blames your forehead by mistake.\"},{\"q\":\"Roughly how much of your brain is fat?\",\"a\":[\"60 percent\",\"5 percent\",\"20 percent\",\"99 percent\"],\"w\":\"It's the fattiest organ you have. Take it as a compliment.\"},{\"q\":\"When are you tallest?\",\"a\":[\"In the morning\",\"At midnight\",\"After lunch\",\"In winter\"],\"w\":\"The cartilage in your spine squashes down during the day and springs back while you lie flat.\"},{\"q\":\"Why can't you tickle yourself?\",\"a\":[\"Your brain knows it's coming\",\"Your fingers are too warm\",\"Your skin goes numb\",\"You can, if you're quick\"],\"w\":\"It keeps track of your own movements and ruins the surprise.\"},{\"q\":\"When you run, what does your shin bone do at every step?\",\"a\":[\"Shortens by about a millimeter\",\"Hums\",\"Twists right round\",\"Gets hollow\"],\"w\":\"Bones have a little give in them. It springs right back.\"},{\"q\":\"About how fast does a fingernail grow?\",\"a\":[\"3.5 millimeters a month\",\"An inch a week\",\"A millimeter a year\",\"Only at full moon\"],\"w\":\"That works out to about an inch and a half a year.\"}]}"});
Roku.code["arcade.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.init=function(m,){let v_a,v_i,v_h;
v_a=$f.about(m);
m.game=v_a;
m.prefs=$f.createobject(m,"roRegistrySection","prefs");
m.pace=1.0;
if($call(m.prefs,"exists","pace")){m.pace=$f.val(m,$call(m.prefs,"read","pace"));
}
if((m.pace<0.2)){m.pace=1.0;
}
m.noclock=($call(m.prefs,"exists","noclock")&&$eq($call(m.prefs,"read","noclock"),"on"));
m.big=($call(m.prefs,"exists","big")&&$eq($call(m.prefs,"read","big"),"on"));
m.opts=[];
m.key=("best_"+$get(v_a,"id"));
m.best=0;
if($call(m.prefs,"exists",m.key)){m.best=$f.int(m,$f.val(m,$call(m.prefs,"read",m.key)));
}
m.back=$call(m.top,"createchild","Poster");
$set(m.back,"width",1920);
$set(m.back,"height",1080);
$set(m.back,"uri",("pkg:/images/"+$get(v_a,"back")));
m.field=$call(m.top,"createchild","Group");
m.hud=$call(m.top,"createchild","Group");
m.hearts=[];
for(let _z1=(v_i=0,5),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){v_h=$f.put(m,m.hud,"life",52,52,(50+(v_i*58)),28);
$call(m.hearts,"push",v_h);
}
m.right=$f.words(m,m.hud,"",1160,24,710,42,"right");
if(m.big){m.line=$f.words(m,m.hud,"",60,1004,1800,52,"center");
$f.slab(m,m.hud,0,1000,1920,80,"0x0D0B10CC");
$call(m.hud,"removechild",m.line);
$call(m.hud,"appendchild",m.line);
}else{m.line=$f.words(m,m.hud,"",210,1014,1500,38,"center");
}
m.card=$call(m.top,"createchild","Group");
$f.slab(m,m.card,300,200,1320,640,"0x120D17F2");
m.head=$f.words(m,m.card,"",300,240,1320,96,"center");
m.body=$f.words(m,m.card,"",400,380,1120,42,"center");
$set(m.body,"wrap",true);
$set(m.body,"height",260);
$set(m.body,"linespacing",12);
m.foot=$f.words(m,m.card,"",300,750,1320,38,"center");
$set(m.foot,"color","0xF2C35AFF");
m.sounds={};
m.clock=$f.createobject(m,"roTimespan");
m.idle=$f.createobject(m,"roTimespan");
m.ticker=$call(m.top,"createchild","Timer");
$set(m.ticker,"duration",0.033);
$set(m.ticker,"repeat",true);
$call(m.ticker,"observefield","fire","onTick");
m.nap=$call(m.top,"createchild","Timer");
$set(m.nap,"duration",300);
$call(m.nap,"observefield","fire","onNap");
m.tweens=[];
m.todo=[];
m.linet=0.0;
$f.title(m);
};
$f.put=function(m,v_parent,v_name,v_w,v_h,v_x,v_y){let v_p;
v_p=$call(v_parent,"createchild","Poster");
$set(v_p,"loadsync",true);
$set(v_p,"width",v_w);
$set(v_p,"height",v_h);
$set(v_p,"translation",[v_x,v_y]);
if(!$eq(v_name,"")){$set(v_p,"uri",$f.pic(m,v_name));
}
return v_p;};
$f.pic=function(m,v_name){
return (("pkg:/images/"+v_name)+".png");};
$f.spr=function(m,v_name,v_w,v_h,v_x,v_y){
return $f.put(m,m.field,v_name,v_w,v_h,v_x,v_y);};
$f.slab=function(m,v_parent,v_x,v_y,v_w,v_h,v_c){let v_p;
v_p=$call(v_parent,"createchild","Rectangle");
$set(v_p,"width",v_w);
$set(v_p,"height",v_h);
$set(v_p,"translation",[v_x,v_y]);
$set(v_p,"color",v_c);
return v_p;};
$f.words=function(m,v_parent,v_t,v_x,v_y,v_w,v_size,v_align){v_size=$int(v_size);let v_l,v_f;
v_l=$call(v_parent,"createchild","Label");
v_f=$f.createobject(m,"roSGNode","Font");
$set(v_f,"uri","pkg:/fonts/fell.ttf");
$set(v_f,"size",v_size);
$set(v_l,"font",v_f);
$set(v_l,"text",v_t);
$set(v_l,"width",v_w);
$set(v_l,"translation",[v_x,v_y]);
$set(v_l,"horizalign",v_align);
$set(v_l,"color","0xF0E2C0FF");
return v_l;};
$f.reel=function(m,v_names,v_w,v_h){let v_o,v_n,v_p;
v_o={"pics":[],"at":(-1),"x":0,"y":0};
for(const _e2 of $each(v_names)){v_n=_e2;v_p=$f.spr(m,v_n,v_w,v_h,0,0);
$set(v_p,"visible",false);
$call($get(v_o,"pics"),"push",v_p);
}
return v_o;};
$f.frames=function(m,v_base,v_n){v_n=$int(v_n);let v_o,v_i;
v_o=[];
for(let _z3=(v_i=0,(v_n-1)),_s3=1;_s3<0?v_i>=_z3:v_i<=_z3;v_i+=_s3){$call(v_o,"push",(v_base+$f.st(m,v_i)));
}
return v_o;};
$f.flip=function(m,v_o,v_n,v_x,v_y){v_n=$int(v_n);
if(!$eq($get(v_o,"at"),v_n)){if(($get(v_o,"at")>=0)){$set($at($get(v_o,"pics"),$get(v_o,"at")),"visible",false);
}
$set(v_o,"at",v_n);
if((v_n>=0)){$set($at($get(v_o,"pics"),v_n),"visible",true);
}
}
$set(v_o,"x",v_x);
$set(v_o,"y",v_y);
if((v_n>=0)){$set($at($get(v_o,"pics"),v_n),"translation",[v_x,v_y]);
}
};
$f.st=function(m,v_n){
return $call($f.str(m,$f.int(m,v_n)),"trim");};
$f.glide=function(m,v_n,v_x,v_y,v_secs){
$f.arc(m,v_n,v_x,v_y,v_secs,0);
};
$f.arc=function(m,v_n,v_x,v_y,v_secs,v_hop){let v_i,v_t;
for(let _z4=(v_i=($call(m.tweens,"count")-1),0),_s4=(-1);_s4<0?v_i>=_z4:v_i<=_z4;v_i+=_s4){if(($eq($get($at(m.tweens,v_i),"id"),$get(v_n,"id"))&&!$eq($get(v_n,"id"),""))){$call(m.tweens,"delete",v_i);
}
}
if($eq($get(v_n,"id"),"")){if($eq(m.serial,null)){m.serial=0;
}
m.serial=(m.serial+1);
$set(v_n,"id",("t"+$f.st(m,m.serial)));
}
v_t=$get(v_n,"translation");
$call(m.tweens,"push",{"id":$get(v_n,"id"),"n":v_n,"x0":$at(v_t,0),"y0":$at(v_t,1),"x1":v_x,"y1":v_y,"t":0.0,"d":v_secs,"hop":v_hop});
};
$f.pop=function(m,v_name,v_x,v_y,v_size){let v_n;
v_n=$f.spr(m,v_name,v_size,v_size,(v_x-(v_size/2)),(v_y-(v_size/2)));
$call(m.tweens,"push",{"id":"","n":v_n,"x0":(v_x-(v_size/2)),"y0":(v_y-(v_size/2)),"x1":(v_x-(v_size/2)),"y1":((v_y-(v_size/2))-90),"t":0.0,"d":0.7,"hop":0,"fade":true});
};
$f.later=function(m,v_secs,v_what,v_arg=null){
$call(m.todo,"push",{"t":v_secs,"what":v_what,"arg":v_arg});
};
$f.sfx=function(m,v_n){let v_s;
v_s=$at(m.sounds,v_n);
if($eq(v_s,null)){v_s=$call(m.top,"createchild","SoundEffect");
$set(v_s,"uri",(("pkg:/sounds/"+v_n)+".wav"));
$put(m.sounds,v_n,v_s);
}
$set(v_s,"control","play");
};
$f.atan2=function(m,v_y,v_x){
if((v_x>0)){return $f.atn(m,(v_y/v_x));}
if(((v_x<0)&&(v_y>=0))){return ($f.atn(m,(v_y/v_x))+3.14159);}
if((v_x<0)){return ($f.atn(m,(v_y/v_x))-3.14159);}
if((v_y>0)){return 1.5708;}
return (-1.5708);};
$f.stroke=function(m,v_x0,v_y0,v_x1,v_y1,v_wide,v_c){let v_dx,v_dy,v_l;
v_dx=(v_x1-v_x0);
v_dy=(v_y1-v_y0);
v_l=$f.slab(m,m.field,v_x0,(v_y0-(v_wide/2)),$f.sqr(m,((v_dx*v_dx)+(v_dy*v_dy))),v_wide,v_c);
$set(v_l,"scalerotatecenter",[0,(v_wide/2)]);
$set(v_l,"rotation",(0-$f.atan2(m,(v_dy*1.0),(v_dx*1.0))));
return v_l;};
$f.toward=function(m,v_list,v_x,v_y,v_k){let v_best,v_score,v_i,v_t,v_dx,v_dy,v_a,v_b;
v_best=(-1);
v_score=999999;
for(let _z5=(v_i=0,($call(v_list,"count")-1)),_s5=1;_s5<0?v_i>=_z5:v_i<=_z5;v_i+=_s5){v_t=$at(v_list,v_i);
if(!$eq($get(v_t,"off"),true)){v_dx=($get(v_t,"x")-v_x);
v_dy=($get(v_t,"y")-v_y);
v_a=(-1);
v_b=0;
if($eq(v_k,"left")){v_a=(0-v_dx);
v_b=v_dy;
}else{if($eq(v_k,"right")){v_a=v_dx;
v_b=v_dy;
}else{if($eq(v_k,"up")){v_a=(0-v_dy);
v_b=v_dx;
}else{if($eq(v_k,"down")){v_a=v_dy;
v_b=v_dx;
}
}
}
}
if(((v_a>12)&&((v_a+($f.abs(m,v_b)*2.2))<v_score))){v_score=(v_a+($f.abs(m,v_b)*2.2));
v_best=v_i;
}
}
}
return $int(v_best);};
$f.shuffle=function(m,v_a){let v_i,v_j,v_t;
for(let _z6=(v_i=($call(v_a,"count")-1),1),_s6=(-1);_s6<0?v_i>=_z6:v_i<=_z6;v_i+=_s6){v_j=($f.rnd(m,(v_i+1))-1);
v_t=$at(v_a,v_i);
$put(v_a,v_i,$at(v_a,v_j));
$put(v_a,v_j,v_t);
}
};
$f.range=function(m,v_n){v_n=$int(v_n);let v_o,v_i;
v_o=[];
for(let _z7=(v_i=0,(v_n-1)),_s7=1;_s7<0?v_i>=_z7:v_i<=_z7;v_i+=_s7){$call(v_o,"push",v_i);
}
return v_o;};
$f.say=function(m,v_t){
$set(m.line,"text",v_t);
m.linet=3.5;
$f.tell(m);
};
$f.setlives=function(m,v_n){v_n=$int(v_n);let v_i;
m.lives=v_n;
for(let _z8=(v_i=0,5),_s8=1;_s8<0?v_i>=_z8:v_i<=_z8;v_i+=_s8){$set($at(m.hearts,v_i),"visible",((v_i<v_n)));
}
$f.tell(m);
};
$f.setscore=function(m,v_n){v_n=$int(v_n);
m.score=v_n;
$set(m.right,"text",(($get(m.game,"unit")+"  ")+$f.st(m,v_n)));
$f.tell(m);
};
$f.tell=function(m,){
$set(m.top,"info",$f.formatjson(m,{"id":$get(m.game,"id"),"name":$get(m.game,"name"),"phase":m.phase,"score":m.score,"best":m.best,"lives":m.lives,"line":$get(m.line,"text"),"unit":$get(m.game,"unit"),"opts":$f.offers(m)}));
};
$f.offers=function(m,){let v_o,v_q;
v_o=[];
if($eq(m.phase,"play")){for(const _e9 of $each(m.opts)){v_q=_e9;$call(v_o,"push",[$get(v_q,"id"),$get(v_q,"t"),$get(v_q,"g"),$get(v_q,"p")]);
}
}else{if($eq($get(m.game,"calm"),true)){if($eq(m.phase,"over")){$call(v_o,"push",["OK","Play again","main",""]);
}else{$call(v_o,"push",["OK","Start","main",""]);
}
}
}
return v_o;};
$f.clk=function(m,v_dt){
if(m.noclock){return 0;}
return v_dt;};
$f.hurt=function(m,v_why){
$f.sfx(m,"no");
$f.setlives(m,(m.lives-1));
$f.say(m,v_why);
return (m.lives<=0);};
$f.wipe=function(m,){
$call(m.top,"removechild",m.field);
m.field=$f.createobject(m,"roSGNode","Group");
$call(m.top,"insertchild",m.field,1);
m.tweens=[];
m.todo=[];
};
$f.title=function(m,){
m.phase="title";
m.score=0;
m.lives=0;
$set(m.ticker,"control","stop");
$f.wipe(m);
$set(m.hud,"visible",false);
$set(m.card,"visible",true);
$set(m.head,"text",$get(m.game,"name"));
$set(m.body,"text",$get(m.game,"how"));
$set(m.body,"translation",[380,355]);
$set(m.body,"width",1160);
$set(m.body,"height",380);
$set($get(m.body,"font"),"size",42);
if(($call($get(m.game,"how"),"len")>200)){$set($get(m.body,"font"),"size",38);
}
$set(m.foot,"text","OK to start");
if((m.best>0)){$set(m.foot,"text",("OK to start          Best so far: "+$f.st(m,m.best)));
}
$set(m.line,"text",$get(m.game,"how"));
$f.rest(m);
$f.tell(m);
};
$f.over=function(m,v_head,v_what){
if(!$eq(m.phase,"play")){return;}
m.phase="over";
$set(m.ticker,"control","stop");
$f.sfx(m,"over");
if((m.score>m.best)){m.best=m.score;
$call(m.prefs,"write",m.key,$f.st(m,m.best));
$call(m.prefs,"flush");
if((m.score>0)){v_what=(v_what+"  That's your best yet.");
}
}else{if((m.best>0)){v_what=(((v_what+"  Your best is ")+$f.st(m,m.best))+".");
}
}
$set(m.hud,"visible",false);
$set(m.card,"visible",true);
$set(m.head,"text",v_head);
$set(m.body,"text",v_what);
$set($get(m.body,"font"),"size",42);
$set(m.foot,"text","OK to play again          Back to leave");
$set(m.line,"text",((v_head+". ")+v_what));
$f.rest(m);
$f.tell(m);
};
$f.start=function(m,){
$f.wipe(m);
m.phase="play";
m.opts=[];
$set(m.card,"visible",false);
$set(m.hud,"visible",true);
$set(m.line,"text","");
m.score=0;
$set(m.nap,"control","stop");
$f.begin(m);
$f.setscore(m,m.score);
$call(m.clock,"mark");
$call(m.idle,"mark");
if($eq($get(m.game,"calm"),true)){$set(m.ticker,"duration",0.06);
}
$set(m.ticker,"control","start");
};
$f.rest=function(m,){
$set(m.nap,"control","stop");
$set(m.nap,"control","start");
};
$f.onnap=function(m,){
if(!$eq(m.phase,"play")){$set(m.top,"done",true);
}
};
$f.onkey=function(m,){let v_k;
v_k=$get(m.top,"key");
if(($eq(v_k,"play")||$eq(v_k,"pick:OK"))){v_k="OK";
}
$call(m.idle,"mark");
if($eq(m.phase,"play")){$f.press(m,v_k);
}else{$f.rest(m);
if($eq(v_k,"OK")){m.starter=$get(m.top,"from");
$f.start(m);
}
}
};
$f.ontick=function(m,){let v_dt,v_long,v_i,v_t,v_k,v_e,v_due,v_d;
if(!$eq(m.phase,"play")){return;}
v_dt=($call(m.clock,"totalmilliseconds")/1000);
$call(m.clock,"mark");
if((v_dt>0.12)){v_dt=0.12;
}
v_dt=(v_dt*m.pace);
v_long=300;
if($eq($get(m.game,"calm"),true)){v_long=1500;
}
if(($call(m.idle,"totalseconds")>v_long)){$f.title(m);
return;}
if(($eq($get(m.game,"quick"),true)&&!$eq($get(m.line,"text"),""))){m.linet=(m.linet-v_dt);
if((m.linet<=0)){$set(m.line,"text","");
$f.tell(m);
}
}
for(let _z10=(v_i=($call(m.tweens,"count")-1),0),_s10=(-1);_s10<0?v_i>=_z10:v_i<=_z10;v_i+=_s10){v_t=$at(m.tweens,v_i);
$set(v_t,"t",($get(v_t,"t")+v_dt));
v_k=($get(v_t,"t")/$get(v_t,"d"));
if((v_k>=1)){v_k=1;
}
v_e=(v_k*((2-v_k)));
$set($get(v_t,"n"),"translation",[($get(v_t,"x0")+((($get(v_t,"x1")-$get(v_t,"x0")))*v_e)),(($get(v_t,"y0")+((($get(v_t,"y1")-$get(v_t,"y0")))*v_e))-((($get(v_t,"hop")*4)*v_k)*((1-v_k))))]);
if($eq($get(v_t,"fade"),true)){$set($get(v_t,"n"),"opacity",(1-v_k));
}
if((v_k>=1)){if($eq($get(v_t,"fade"),true)){$call(m.field,"removechild",$get(v_t,"n"));
}
$call(m.tweens,"delete",v_i);
}
}
v_due=[];
for(let _z11=(v_i=($call(m.todo,"count")-1),0),_s11=(-1);_s11<0?v_i>=_z11:v_i<=_z11;v_i+=_s11){$set($at(m.todo,v_i),"t",($get($at(m.todo,v_i),"t")-v_dt));
if(($get($at(m.todo,v_i),"t")<=0)){$call(v_due,"unshift",$at(m.todo,v_i));
$call(m.todo,"delete",v_i);
}
}
for(const _e12 of $each(v_due)){v_d=_e12;if($eq(m.phase,"play")){$f.cue(m,$get(v_d,"what"),$get(v_d,"arg"));
}
}
if($eq(m.phase,"play")){$f.frame(m,v_dt);
}
};
};
Roku.code["bap.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"quick":true,"id":"bap","name":"Bap!","unit":"Bapped","back":"game_room.jpg","how":(("Ghosts keep popping out of the trunks. You're the paw. Arrows choose a trunk, OK baps."+$f.chr(m,10))+"Don't bap Kitten. She'll be upset.")};};
$f.begin=function(m,){let v_i,v_x,v_y,v_g,v_k;
m.spots=[];
for(let _z1=(v_i=0,5),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){v_x=(380+(($mod(v_i,3))*580));
v_y=330;
if((v_i>2)){v_y=740;
}
v_g=$f.spr(m,"petunia_normal",190,200,(v_x-95),(v_y-10));
$set(v_g,"visible",false);
v_k=$f.spr(m,"yin_sit_r0",300,192,(v_x-140),v_y);
$set(v_k,"visible",false);
$f.spr(m,"g_trunk",320,200,(v_x-160),v_y);
$call(m.spots,"push",{"x":v_x,"y":v_y,"g":v_g,"k":v_k,"up":0.0,"going":0,"t":0.0,"kitten":false,"who":""});
}
m.ring=$f.spr(m,"g_sel",370,250,0,0);
m.paw=$f.spr(m,"g_paw",250,400,0,(-500));
$set(m.paw,"visible",false);
m.at=1;
m.wait=1.0;
m.level=0;
$f.aim(m);
$f.setlives(m,5);
$f.say(m,"Here they come.");
};
$f.aim=function(m,){let v_p;
v_p=$at(m.spots,m.at);
$set(m.ring,"translation",[($get(v_p,"x")-185),($get(v_p,"y")-22)]);
};
$f.press=function(m,v_k){let v_p;
if(($eq(v_k,"left")&&($mod(m.at,3)>0))){m.at=(m.at-1);
}
if(($eq(v_k,"right")&&($mod(m.at,3)<2))){m.at=(m.at+1);
}
if(($eq(v_k,"up")&&(m.at>2))){m.at=(m.at-3);
}
if(($eq(v_k,"down")&&(m.at<3))){m.at=(m.at+3);
}
$f.aim(m);
if(!$eq(v_k,"OK")){return;}
v_p=$at(m.spots,m.at);
$set(m.paw,"visible",true);
$set(m.paw,"translation",[($get(v_p,"x")-110),($get(v_p,"y")-640)]);
$f.glide(m,m.paw,($get(v_p,"x")-110),($get(v_p,"y")-440),0.09);
$f.later(m,0.16,"lift",v_p);
if(($eq($get(v_p,"going"),0)||($get(v_p,"up")<0.25))){$f.sfx(m,"tap");
return;}
$f.sfx(m,"bap");
$set(v_p,"going",(-2));
if($get(v_p,"kitten")){if($f.hurt(m,"That was Kitten! She slinks off without a word.")){$f.over(m,"Oh, Kitten",(("You bapped "+$f.st(m,m.score))+" ghosts first."));
}
return;}
$set($get(v_p,"g"),"uri",$f.pic(m,($get(v_p,"who")+"_surprised")));
$f.setscore(m,(m.score+1));
$f.pop(m,"g_star1",$get(v_p,"x"),($get(v_p,"y")-90),110);
if($eq($mod(m.score,10),0)){$f.say(m,"They're getting quicker.");
}
};
$f.cue=function(m,v_what,v_arg){
if($eq(v_what,"lift")){$f.glide(m,m.paw,($get(v_arg,"x")-110),($get(v_arg,"y")-760),0.14);
}
if($eq(v_what,"lift")){$f.later(m,0.16,"gone");
}
if(($eq(v_what,"gone")&&$eq($call(m.tweens,"count"),0))){$set(m.paw,"visible",false);
}
};
$f.frame=function(m,v_dt){let v_hard,v_gap,v_p,v_stay;
v_hard=(m.score/10);
m.wait=(m.wait-v_dt);
if((m.wait<=0)){v_gap=(1.5-(v_hard*0.13));
if((v_gap<0.55)){v_gap=0.55;
}
m.wait=v_gap;
v_p=$at(m.spots,($f.rnd(m,6)-1));
if($eq($get(v_p,"going"),0)){$set(v_p,"going",1);
v_stay=(3.0-(v_hard*0.22));
if((v_stay<1.3)){v_stay=1.3;
}
$set(v_p,"t",v_stay);
$set(v_p,"kitten",(((m.score>4)&&$eq($f.rnd(m,6),1))));
$set(v_p,"who",$at(["petunia","atticus","celandine"],($f.rnd(m,3)-1)));
$set($get(v_p,"g"),"uri",$f.pic(m,($get(v_p,"who")+"_happy")));
$set($get(v_p,"g"),"visible",!$get(v_p,"kitten"));
$set($get(v_p,"k"),"visible",$get(v_p,"kitten"));
}
}
for(const _e2 of $each(m.spots)){v_p=_e2;if(!$eq($get(v_p,"going"),0)){if($eq($get(v_p,"going"),1)){$set(v_p,"up",($get(v_p,"up")+(v_dt*5)));
if(($get(v_p,"up")>1)){$set(v_p,"up",1);
}
$set(v_p,"t",($get(v_p,"t")-v_dt));
if(($get(v_p,"t")<=0)){$set(v_p,"going",(-1));
if(!$get(v_p,"kitten")){if($f.hurt(m,"One got away.")){$f.over(m,"They got away",(("You bapped "+$f.st(m,m.score))+" ghosts."));
return;}
}
}
}else{$set(v_p,"up",($get(v_p,"up")+(($get(v_p,"going")*v_dt)*3)));
if(($get(v_p,"up")<=0)){$set(v_p,"up",0);
$set(v_p,"going",0);
$set($get(v_p,"g"),"visible",false);
$set($get(v_p,"k"),"visible",false);
}
}
$set($get(v_p,"g"),"translation",[($get(v_p,"x")-95),(($get(v_p,"y")-5)-($get(v_p,"up")*158))]);
$set($get(v_p,"k"),"translation",[($get(v_p,"x")-170),(($get(v_p,"y")+5)-($get(v_p,"up")*140))]);
}
}
};
};
Roku.code["bites.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"quick":true,"id":"bites","name":"Two Bites","unit":"Fed","back":"game_room.jpg","how":(("Every cat wants a certain number of bites, and not one more. Press OK to whisk the dish away at the right moment."+$f.chr(m,10))+"Watch for sniffing. Sniffing doesn't count.")};};
$f.begin=function(m,){let v_n;
m.cast={};
for(const _e1 of $each(["cat","ves","yin"])){v_n=_e1;$put(m.cast,v_n,{"l":$f.reel(m,$f.frames(m,(v_n+"_l"),8),374,240),"r":$f.reel(m,$f.frames(m,(v_n+"_r"),8),374,240),"eat":$f.reel(m,[(v_n+"_eat0"),(v_n+"_eat1")],374,240)});
}
m.dish=$f.spr(m,"dish",150,66,620,934);
m.name=$f.words(m,m.field,"",1120,330,700,60,"center");
m.sign=$f.words(m,m.field,"",1120,410,700,84,"center");
$set(m.sign,"color","0xF2C35AFF");
$f.setlives(m,3);
$f.guest(m);
};
$f.guest=function(m,){let v_n,v_who;
v_n=m.score;
v_who=$at(["cat","yin","ves"],$mod(v_n,3));
if((v_n>5)){v_who=$at(["cat","yin","ves"],($f.rnd(m,3)-1));
}
m.want=2;
if($eq(v_who,"yin")){m.want=1;
}
if($eq(v_who,"ves")){m.want=3;
}
if(((v_n>8)&&$eq($f.rnd(m,3),1))){m.want=(1+$f.rnd(m,4));
}
m.who=v_who;
m.c=$at(m.cast,v_who);
$set(m.name,"text","Tommy wants");
if($eq(v_who,"ves")){$set(m.name,"text","Vesalius wants");
}
if($eq(v_who,"yin")){$set(m.name,"text","Princess Pretty Paws wants");
}
$set(m.sign,"text",$at(["one bite","two bites","three bites","four bites","five bites"],(m.want-1)));
m.state="in";
m.x=1940.0;
m.f=0.0;
m.bites=0;
m.t=0.0;
m.down=false;
$set(m.dish,"visible",true);
$set(m.dish,"translation",[620,934]);
$f.say(m,"");
};
$f.nextbeat=function(m,){let v_quick;
v_quick=(1-(m.score*0.035));
if((v_quick<0.5)){v_quick=0.5;
}
if((m.down||$eq(m.beats,null))){m.down=false;
m.sniff=(((m.score>1)&&$eq($f.rnd(m,3),1)));
m.t=(((0.45+($f.rnd(m,50)/100)))*v_quick);
m.beats=1;
}else{if(m.sniff){m.sniff=false;
m.dip=0.14;
m.t=(((0.4+($f.rnd(m,40)/100)))*v_quick);
}else{m.down=true;
m.bites=(m.bites+1);
$f.sfx(m,"tap");
m.t=(0.5*v_quick);
if((m.bites>m.want)){m.state="sick";
$f.miss(m,$at(["One bite too many. That's going on the rug.","Too much! Look at that face."],($f.rnd(m,2)-1)));
}
}
}
};
$f.miss=function(m,v_why){
m.state="out";
$f.flip(m,$get(m.c,"eat"),(-1),0,0);
if($f.hurt(m,v_why)){$f.over(m,"Dinner's over",(("You fed "+$f.st(m,m.score))+" cats exactly right."));
return;}
$f.glide(m,m.dish,(-220),934,0.3);
};
$f.press=function(m,v_k){
if(!$eq(v_k,"OK")){return;}
if(!$eq(m.state,"eat")){return;}
if(($eq(m.bites,m.want)&&!m.down)){m.state="out";
$f.flip(m,$get(m.c,"eat"),(-1),0,0);
$f.glide(m,m.dish,(-220),934,0.25);
$f.sfx(m,"catch");
$f.setscore(m,(m.score+1));
$f.pop(m,"g_star1",760,840,130);
$f.say(m,$at(["Exactly right.","And away.","Perfect. Gone without a thank you."],($f.rnd(m,3)-1)));
}else{if(m.down){$f.miss(m,"There was still a nose in it!");
}else{$f.miss(m,"Still hungry. You'll hear about this at 4 a.m.");
}
}
};
$f.cue=function(m,v_what,v_arg){
};
$f.frame=function(m,v_dt){let v_i;
if($eq(m.state,"in")){m.x=(m.x-(620*v_dt));
m.f=(m.f+(v_dt*15));
$f.flip(m,$get(m.c,"l"),$mod($f.int(m,m.f),8),m.x,766);
if((m.x<=660)){m.x=660;
$f.flip(m,$get(m.c,"l"),(-1),0,0);
m.state="eat";
m.beats=null;
m.dip=0;
m.down=false;
m.sniff=false;
$f.nextbeat(m);
}
}else{if($eq(m.state,"eat")){m.t=(m.t-v_dt);
if((m.dip>0)){m.dip=(m.dip-v_dt);
}
v_i=1;
if((m.down||(m.dip>0))){v_i=0;
}
$f.flip(m,$get(m.c,"eat"),v_i,m.x,766);
if((m.t<=0)){$f.nextbeat(m);
}
}else{if($eq(m.state,"out")){m.x=(m.x+(760*v_dt));
m.f=(m.f+(v_dt*17));
$f.flip(m,$get(m.c,"r"),$mod($f.int(m,m.f),8),m.x,766);
if((m.x>1940)){$f.flip(m,$get(m.c,"r"),(-1),0,0);
$f.guest(m);
}
}
}
}
};
};
Roku.code["bones.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"quick":true,"id":"bones","name":"Put Him Back Together","unit":"Skeletons","back":"bg_lab.jpg","how":(("You took the doctor's skeleton apart, and he's on his way back. Arrows choose where each bone goes, OK puts it there."+$f.chr(m,10))+"Left and right bones fit either side. A wrong guess costs you time.")};};
$f.plan=function(m,){
return [{"k":"skull","x":870,"y":160,"w":118,"h":110},{"k":"ribcage","x":870,"y":302,"w":142,"h":172},{"k":"spine","x":870,"y":430,"w":52,"h":98},{"k":"pelvis","x":870,"y":538,"w":142,"h":114},{"k":"humerus","x":765,"y":300,"w":34,"h":140},{"k":"humerus","x":975,"y":300,"w":34,"h":140},{"k":"forearm","x":745,"y":440,"w":38,"h":130},{"k":"forearm","x":995,"y":440,"w":38,"h":130},{"k":"hand","x":730,"y":552,"w":52,"h":84},{"k":"hand","x":1010,"y":552,"w":52,"h":84},{"k":"femur","x":815,"y":668,"w":44,"h":170},{"k":"femur","x":925,"y":668,"w":44,"h":170},{"k":"shin","x":812,"y":832,"w":44,"h":152},{"k":"shin","x":928,"y":832,"w":44,"h":152},{"k":"foot","x":800,"y":950,"w":38,"h":88},{"k":"foot","x":940,"y":950,"w":38,"h":88}];};
$f.begin=function(m,){
m.round=0;
$f.setlives(m,2);
$f.skeleton(m);
};
$f.skeleton=function(m,){let v_s;
$f.wipe(m);
m.round=(m.round+1);
m.slots=$f.plan(m);
for(const _e1 of $each(m.slots)){v_s=_e1;$set(v_s,"full",false);
$set(v_s,"node",$f.spr(m,("n_"+$get(v_s,"k")),$get(v_s,"w"),$get(v_s,"h"),($get(v_s,"x")-($get(v_s,"w")/2)),($get(v_s,"y")-($get(v_s,"h")/2))));
$set($get(v_s,"node"),"blendcolor","0x0A0C12FF");
$set($get(v_s,"node"),"opacity",0.6);
}
$f.words(m,m.field,"Next",60,180,380,50,"center");
m.names=$f.words(m,m.field,"",60,690,380,44,"center");
m.ring=$f.spr(m,"g_sel",190,190,0,0);
m.doc=$f.spr(m,"v_doctor-hunt",190,198,1680,162);
m.order=$f.range(m,$call(m.slots,"count"));
$f.shuffle(m,m.order);
m.full=(70.0-(m.round*7));
if((m.full<30)){m.full=30.0;
}
m.time=m.full;
m.cur=1;
m.piece=null;
m.busy=false;
$f.deal(m);
$f.aim(m);
$f.say(m,"Be quick. He's only in the next street.");
};
$f.deal=function(m,){let v_s,v_w,v_h,v_say2;
if(!$eq(m.piece,null)){$call(m.field,"removechild",m.piece);
}
m.piece=null;
if($eq($call(m.order,"count"),0)){return;}
v_s=$at(m.slots,$at(m.order,0));
m.kind=$get(v_s,"k");
v_w=($get(v_s,"w")*1.7);
v_h=($get(v_s,"h")*1.7);
m.piece=$f.spr(m,("n_"+$get(v_s,"k")),v_w,v_h,(250-(v_w/2)),(460-(v_h/2)));
$set(m.piece,"scalerotatecenter",[(v_w/2),(v_h/2)]);
$set(m.piece,"rotation",((($f.rnd(m,12)-6))*0.25));
v_say2={"skull":"the skull","ribcage":"the ribs","spine":"some spine","pelvis":"the hips","humerus":"an upper arm","forearm":"a forearm","hand":"a hand","femur":"a thigh bone","shin":"a shin","foot":"a foot"};
$set(m.names,"text",$at(v_say2,$get(v_s,"k")));
};
$f.aim=function(m,){let v_s,v_w,v_h;
v_s=$at(m.slots,m.cur);
v_w=($get(v_s,"w")+44);
v_h=($get(v_s,"h")+36);
$set(m.ring,"width",v_w);
$set(m.ring,"height",v_h);
$set(m.ring,"translation",[($get(v_s,"x")-(v_w/2)),($get(v_s,"y")-(v_h/2))]);
};
$f.press=function(m,v_k){let v_i,v_s,v_j;
if(m.busy){return;}
if(!$eq(v_k,"OK")){v_i=$f.toward(m,m.slots,$get($at(m.slots,m.cur),"x"),$get($at(m.slots,m.cur),"y"),v_k);
if((v_i>=0)){m.cur=v_i;
$f.aim(m);
}
return;}
v_s=$at(m.slots,m.cur);
if(($get(v_s,"full")||!$eq($get(v_s,"k"),m.kind))){m.time=(m.time-4);
$f.sfx(m,"smash");
$f.say(m,$at(["That's not where that goes.","He'd walk in circles.","No. Although it's an improvement."],($f.rnd(m,3)-1)));
return;}
$set(v_s,"full",true);
$set($get(v_s,"node"),"blendcolor","0xFFFFFFFF");
$set($get(v_s,"node"),"opacity",1);
$f.sfx(m,"catch");
$call(m.order,"shift");
for(let _z2=(v_i=0,($call(m.order,"count")-1)),_s2=1;_s2<0?v_i>=_z2:v_i<=_z2;v_i+=_s2){if($eq($at(m.order,v_i),m.cur)){for(let _z3=(v_j=0,($call(m.slots,"count")-1)),_s3=1;_s3<0?v_j>=_z3:v_j<=_z3;v_j+=_s3){if(($eq($get($at(m.slots,v_j),"k"),$get(v_s,"k"))&&!$get($at(m.slots,v_j),"full"))){$put(m.order,v_i,v_j);
}
}
}
}
$f.deal(m);
if($eq($call(m.order,"count"),0)){m.busy=true;
$set(m.ring,"visible",false);
$f.setscore(m,(m.score+1));
$f.sfx(m,"win");
$f.arc(m,$get($at(m.slots,9),"node"),($get($at(m.slots,9),"x")+20),250,0.4,0);
$f.arc(m,$get($at(m.slots,7),"node"),($get($at(m.slots,7),"x")+10),300,0.4,0);
$f.say(m,"He's so pleased he waved. Act natural.");
$f.later(m,3.0,"next");
}
};
$f.cue=function(m,v_what,v_arg){
if($eq(v_what,"next")){$f.skeleton(m);
}
};
$f.frame=function(m,v_dt){let v_k;
if(m.busy){return;}
m.time=(m.time-$f.clk(m,v_dt));
v_k=(m.time/m.full);
if((v_k<0)){v_k=0;
}
$set(m.doc,"translation",[(1310+(380*v_k)),(162+($f.sin(m,(m.time*6))*5))]);
if((m.time<=0)){m.busy=true;
if($f.hurt(m,"The doctor's back!")){$f.over(m,"You're dismissed",(("You finished "+$f.st(m,m.score))+" skeletons. He's counting the ribs."));
return;}
m.round=(m.round-1);
$f.later(m,1.8,"next");
}
};
};
Roku.code["tables.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.tablestart=function(m,){
m.past=[];
m.selat=null;
m.selid="";
m.lay=null;
$set(m.right,"visible",false);
$f.setlives(m,0);
};
$f.fresh=function(m,){
if(!$eq(m.lay,null)){$call(m.field,"removechild",m.lay);
}
m.lay=$call(m.field,"createchild","Group");
m.opts=[];
};
$f.im=function(m,v_name,v_w,v_h,v_x,v_y){
return $f.put(m,m.lay,v_name,v_w,v_h,v_x,v_y);};
$f.tx=function(m,v_t,v_x,v_y,v_w,v_size,v_align,v_c){v_size=$int(v_size);let v_l;
v_l=$f.words(m,m.lay,v_t,v_x,v_y,v_w,v_size,v_align);
$set(v_l,"color",v_c);
return v_l;};
$f.para=function(m,v_t,v_x,v_y,v_w,v_h,v_size,v_align,v_c){v_size=$int(v_size);let v_l;
v_l=$f.tx(m,v_t,v_x,v_y,v_w,v_size,v_align,v_c);
$set(v_l,"wrap",true);
$set(v_l,"height",v_h);
$set(v_l,"vertalign","center");
$set(v_l,"linespacing",$div(v_size,6));
return v_l;};
$f.bold=function(m,v_t,v_x,v_y,v_w,v_size,v_align,v_c){v_size=$int(v_size);let v_l,v_f;
v_l=$f.tx(m,v_t,v_x,v_y,v_w,v_size,v_align,v_c);
v_f=$f.createobject(m,"roSGNode","Font");
$set(v_f,"uri","font:BoldSystemFontFile");
$set(v_f,"size",v_size);
$set(v_l,"font",v_f);
return v_l;};
$f.opt=function(m,v_id,v_t,v_x,v_y,v_w,v_h,v_g="main",v_p=""){
$call(m.opts,"push",{"id":v_id,"t":v_t,"x":(v_x+(v_w/2)),"y":(v_y+(v_h/2)),"bx":v_x,"by":v_y,"bw":v_w,"bh":v_h,"g":v_g,"p":v_p});
};
$f.btn=function(m,v_id,v_t,v_x,v_y,v_w,v_g="tools"){
$f.slab(m,m.lay,v_x,v_y,v_w,84,"0x15100DFF");
$f.slab(m,m.lay,(v_x+5),(v_y+5),(v_w-10),74,"0x6A3FB0FF");
$f.tx(m,v_t,v_x,(v_y+18),v_w,38,"center","0xFFFFFFFF");
$f.opt(m,v_id,v_t,v_x,v_y,v_w,84,v_g);
};
$f.ready=function(m,){let v_best,v_i,v_far,v_dx,v_dy;
if($eq($call(m.opts,"count"),0)){$f.tell(m);
return;}
v_best=(-1);
for(let _z1=(v_i=0,($call(m.opts,"count")-1)),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){if($eq($get($at(m.opts,v_i),"id"),m.selid)){v_best=v_i;
}
}
if((v_best<0)){v_best=0;
if(!$eq(m.selat,null)){v_far=99999999;
for(let _z2=(v_i=0,($call(m.opts,"count")-1)),_s2=1;_s2<0?v_i>=_z2:v_i<=_z2;v_i+=_s2){v_dx=($get($at(m.opts,v_i),"x")-$at(m.selat,0));
v_dy=($get($at(m.opts,v_i),"y")-$at(m.selat,1));
if((((v_dx*v_dx)+(v_dy*v_dy))<v_far)){v_far=((v_dx*v_dx)+(v_dy*v_dy));
v_best=v_i;
}
}
}
}
m.sel=v_best;
m.edge=[$f.slab(m,m.lay,0,0,9,9,"0xF2C35AFF"),$f.slab(m,m.lay,0,0,9,9,"0xF2C35AFF"),$f.slab(m,m.lay,0,0,9,9,"0xF2C35AFF"),$f.slab(m,m.lay,0,0,9,9,"0xF2C35AFF")];
$f.point(m);
$f.tell(m);
};
$f.point=function(m,){let v_o,v_e;
v_o=$at(m.opts,m.sel);
m.selid=$get(v_o,"id");
m.selat=[$get(v_o,"x"),$get(v_o,"y")];
v_e=m.edge;
$set($at(v_e,0),"translation",[($get(v_o,"bx")-9),($get(v_o,"by")-9)]);
$set($at(v_e,0),"width",($get(v_o,"bw")+18));
$set($at(v_e,1),"translation",[($get(v_o,"bx")-9),($get(v_o,"by")+$get(v_o,"bh"))]);
$set($at(v_e,1),"width",($get(v_o,"bw")+18));
$set($at(v_e,2),"translation",[($get(v_o,"bx")-9),$get(v_o,"by")]);
$set($at(v_e,2),"height",$get(v_o,"bh"));
$set($at(v_e,3),"translation",[($get(v_o,"bx")+$get(v_o,"bw")),$get(v_o,"by")]);
$set($at(v_e,3),"height",$get(v_o,"bh"));
};
$f.keep=function(m,){
$call(m.past,"push",$f.formatjson(m,m.s));
if(($call(m.past,"count")>300)){$call(m.past,"shift");
}
};
$f.takeback=function(m,){
if($eq($call(m.past,"count"),0)){return;}
m.s=$f.parsejson(m,$call(m.past,"pop"));
$f.sfx(m,"tap");
$f.show(m);
};
$f.rankof=function(m,v_c){v_c=$int(v_c);
return $int($mod(v_c,13));};
$f.suitof=function(m,v_c){v_c=$int(v_c);
return $int($div(v_c,13));};
$f.isred=function(m,v_c){v_c=$int(v_c);
return ($eq($f.suitof(m,v_c),1)||$eq($f.suitof(m,v_c),2));};
$f.cardname=function(m,v_c){v_c=$int(v_c);
return ($at(["A","2","3","4","5","6","7","8","9","10","J","Q","K"],$f.rankof(m,v_c))+$f.chr(m,$at([9824,9829,9830,9827],$f.suitof(m,v_c))));};
$f.cardsay=function(m,v_c){v_c=$int(v_c);
return (($at(["ace","two","three","four","five","six","seven","eight","nine","ten","jack","queen","king"],$f.rankof(m,v_c))+" of ")+$at(["spades","hearts","diamonds","clubs"],$f.suitof(m,v_c)));};
$f.cardat=function(m,v_c,v_x,v_y){v_c=$int(v_c);let v_ink,v_r;
$f.im(m,"k_pc",150,210,v_x,v_y);
v_ink="0x15100DFF";
if($f.isred(m,v_c)){v_ink="0xB3202CFF";
}
$f.bold(m,$at(["A","2","3","4","5","6","7","8","9","10","J","Q","K"],$f.rankof(m,v_c)),(v_x+12),(v_y+6),80,50,"left",v_ink);
$f.im(m,("k_su_"+$f.st(m,$f.suitof(m,v_c))),44,44,(v_x+94),(v_y+14));
v_r=$f.rankof(m,v_c);
if($eq(v_r,10)){$f.im(m,"cat_sit_r0",134,86,(v_x+4),(v_y+100));
}else{if($eq(v_r,11)){$f.im(m,"petunia_normal",116,122,(v_x+17),(v_y+74));
}else{if($eq(v_r,12)){$f.im(m,"atticus_normal",116,122,(v_x+17),(v_y+74));
}else{$f.im(m,("k_su_"+$f.st(m,$f.suitof(m,v_c))),92,92,(v_x+29),(v_y+90));
}
}
}
};
$f.deck52=function(m,){let v_d;
v_d=$f.range(m,52);
$f.shuffle(m,v_d);
return v_d;};
};
Roku.code["tablekeys.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.press=function(m,v_k){let v_i,v_n;
if($eq($call(m.opts,"count"),0)){return;}
if($eq($call(v_k,"left",5),"pick:")){for(let _z1=(v_i=0,($call(m.opts,"count")-1)),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){if($eq($get($at(m.opts,v_i),"id"),$call(v_k,"mid",5))){m.sel=v_i;
$f.point(m);
$f.take(m);
return;}
}
return;}
if($eq(v_k,"OK")){$f.take(m);
return;}
v_n=$f.toward(m,m.opts,$get($at(m.opts,m.sel),"x"),$get($at(m.opts,m.sel),"y"),v_k);
if((((v_n<0)&&(($eq(v_k,"right")||$eq(v_k,"down"))))&&(m.sel<($call(m.opts,"count")-1)))){v_n=(m.sel+1);
}
if((((v_n<0)&&(($eq(v_k,"left")||$eq(v_k,"up"))))&&(m.sel>0))){v_n=(m.sel-1);
}
if((v_n>=0)){m.sel=v_n;
$f.point(m);
}
};
$f.take=function(m,){let v_id;
v_id=$get($at(m.opts,m.sel),"id");
if($eq(v_id,"undo")){$f.takeback(m);
}else{$f.choose(m,v_id);
}
};
$f.frame=function(m,v_dt){
};
};
Roku.code["crypts.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"calm":true,"id":"crypts","name":"Three Crypts","unit":"Cards","back":"bg_cloth.jpg","how":(("Three towers of cards. Take any uncovered card that's one higher or one lower than the card at the bottom. Kings and aces are neighbors."+$f.chr(m,10))+"No clock. Turn a new card when you're stuck, and Undo as often as you like.")};};
$f.begin=function(m,){
$f.tablestart(m);
m.crypts=0;
$f.deal(m,0);
};
$f.deal=function(m,v_total){v_total=$int(v_total);let v_d,v_p,v_i,v_k;
v_d=$f.deck52(m);
v_p=[];
for(let _z1=(v_i=0,27),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){$call(v_p,"push",$at(v_d,v_i));
}
v_k=[];
for(let _z2=(v_i=28,50),_s2=1;_s2<0?v_i>=_z2:v_i<=_z2;v_i+=_s2){$call(v_k,"push",$at(v_d,v_i));
}
m.s={"p":v_p,"k":v_k,"w":$at(v_d,51),"n":v_total,"run":0};
m.past=[];
$f.say(m,"Clear all three. Take your time.");
$f.show(m);
};
$f.spot=function(m,v_i){v_i=$int(v_i);
if((v_i<3)){return [0,(3+(v_i*6))];}
if((v_i<9)){return [1,$at([2,4,8,10,14,16],(v_i-3))];}
if((v_i<18)){return [2,(1+(((v_i-9))*2))];}
return [3,(((v_i-18))*2)];};
$f.covered=function(m,v_i){v_i=$int(v_i);let v_a,v_j,v_b;
v_a=$f.spot(m,v_i);
for(let _z3=(v_j=0,27),_s3=1;_s3<0?v_j>=_z3:v_j<=_z3;v_j+=_s3){if(($at($get(m.s,"p"),v_j)>=0)){v_b=$f.spot(m,v_j);
if(($eq($at(v_b,0),($at(v_a,0)+1))&&$eq($f.abs(m,($at(v_b,1)-$at(v_a,1))),1))){return true;}
}
}
return false;};
$f.fits=function(m,v_c){v_c=$int(v_c);let v_g;
v_g=$f.abs(m,($f.rankof(m,v_c)-$f.rankof(m,$get(m.s,"w"))));
return ($eq(v_g,1)||$eq(v_g,12));};
$f.show=function(m,){let v_i,v_c,v_a,v_x,v_y,v_n;
$f.fresh(m);
for(let _z4=(v_i=0,27),_s4=1;_s4<0?v_i>=_z4:v_i<=_z4;v_i+=_s4){v_c=$at($get(m.s,"p"),v_i);
if((v_c>=0)){v_a=$f.spot(m,v_i);
v_x=(129+($at(v_a,1)*84));
v_y=(40+($at(v_a,0)*92));
if($f.covered(m,v_i)){$f.im(m,"k_pc_back",150,210,v_x,v_y);
}else{$f.cardat(m,v_c,v_x,v_y);
$f.opt(m,("c"+$f.st(m,v_i)),$f.cardname(m,v_c),v_x,v_y,150,210);
}
}
}
v_n=$call($get(m.s,"k"),"count");
for(let _z5=(v_i=0,2),_s5=1;_s5<0?v_i>=_z5:v_i<=_z5;v_i+=_s5){if((v_n>(v_i*8))){$f.im(m,"k_pc_back",150,210,(700-(v_i*8)),(640-(v_i*6)));
}
}
$f.tx(m,($f.st(m,v_n)+" left"),660,866,220,38,"center","0xF0E2C0FF");
$f.cardat(m,$get(m.s,"w"),885,640);
if((v_n>0)){$f.opt(m,"draw",(("Turn a card ("+$f.st(m,v_n))+" left)"),700,640,150,210,"draw");
}
$f.btn(m,"hint","Hint",1180,650,260);
if(($call(m.past,"count")>0)){$f.btn(m,"undo","Undo",1180,760,260);
}
if(($eq(v_n,0)&&($f.goodone(m)<0))){$f.btn(m,"new","New crypts",1480,650,300,"main");
}
$f.setscore(m,$get(m.s,"n"));
$f.ready(m);
};
$f.goodone=function(m,){let v_i;
for(let _z6=(v_i=0,27),_s6=1;_s6<0?v_i>=_z6:v_i<=_z6;v_i+=_s6){if((($at($get(m.s,"p"),v_i)>=0)&&$f.fits(m,$at($get(m.s,"p"),v_i)))){if(!$f.covered(m,v_i)){return $int(v_i);}
}
}
return $int((-1));};
$f.choose=function(m,v_id){let v_i,v_gone,v_c,v_t;
if($eq(v_id,"draw")){$f.keep(m);
$set(m.s,"w",$call($get(m.s,"k"),"pop"));
$set(m.s,"run",0);
$f.sfx(m,"tap");
$f.say(m,"");
$f.show(m);
if(($eq($call($get(m.s,"k"),"count"),0)&&($f.goodone(m)<0))){$f.say(m,"Nothing fits and the pile's empty. Undo, or ask for new crypts.");
}
}else{if($eq(v_id,"hint")){v_i=$f.goodone(m);
if((v_i>=0)){$f.say(m,(("Try the "+$f.cardsay(m,$at($get(m.s,"p"),v_i)))+"."));
}else{if(($call($get(m.s,"k"),"count")>0)){$f.say(m,"Nothing fits. Turn a card.");
}else{$f.say(m,"There's nothing left to play here.");
}
}
}else{if($eq(v_id,"new")){$f.over(m,"The crypts are shut",(((("You cleared "+$f.st(m,$get(m.s,"n")))+" cards and ")+$f.st(m,m.crypts))+" sets of crypts."));
}else{v_i=$f.int(m,$f.val(m,$call(v_id,"mid",1)));
if(!$f.fits(m,$at($get(m.s,"p"),v_i))){$f.sfx(m,"no");
$f.say(m,(((("The "+$f.cardsay(m,$at($get(m.s,"p"),v_i)))+" won't go on the ")+$f.cardsay(m,$get(m.s,"w")))+". One up or one down."));
return;}
$f.keep(m);
$set(m.s,"w",$at($get(m.s,"p"),v_i));
$put($get(m.s,"p"),v_i,(-1));
$set(m.s,"n",($get(m.s,"n")+1));
$set(m.s,"run",($get(m.s,"run")+1));
$f.sfx(m,("n"+$f.st(m,$mod($get(m.s,"run"),4))));
v_gone=true;
for(const _e7 of $each($get(m.s,"p"))){v_c=_e7;if((v_c>=0)){v_gone=false;
}
}
if(v_gone){m.crypts=(m.crypts+1);
$f.sfx(m,"win");
v_t=$get(m.s,"n");
$f.deal(m,v_t);
$f.say(m,"All three open! Here are three more.");
return;}
if($eq($get(m.s,"run"),5)){$f.say(m,"Five in a row. Petunia's impressed.");
}else{if($eq($get(m.s,"run"),9)){$f.say(m,"Nine in a row. She's put her tea down.");
}else{$f.say(m,"");
}
}
$f.show(m);
if(($eq($call($get(m.s,"k"),"count"),0)&&($f.goodone(m)<0))){$f.say(m,"Nothing fits and the pile's empty. Undo, or ask for new crypts.");
}
}
}
}
};
$f.cue=function(m,v_what,v_arg){
};
};
Roku.code["dial.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"id":"dial","name":"Tune the Radio","unit":"Voices","back":"bg_dial.jpg","how":(("There are voices hidden in the static. Left and right turn the dial a little, up and down turn it a lot."+$f.chr(m,10))+"When the words come clear, press OK to catch them, before the tubes burn down.")};};
$f.voices=function(m,){
return ["The soup is on the third stair. Do not ask about the second.","This is the lighthouse. We have your shoes.","Seven. Nine. Nine. Cat. Seven. Nine.","Would the owner of the small coffin please come to the front desk.","It is raining inside the clock again.","Good evening from under the floor.","Mother, if you can hear this, I have taken up the cello.","The next train calls at Salem, Salem, and Salem.","Attention all moths. The lamp is a trick.","And now, an hour of somebody breathing.","I have been on hold since 1911.","Atticus, this is your hat. I am happy here.","Do not adjust your set. Do not look behind it either.","Today's weather: yes.","We interrupt this broadcast to say hello to Tommy.","The dentist will see you now. He has always seen you.","Lost: one skeleton. Answers to Gerald.","If you are receiving this, please put the kettle on.","There is no such station. You are listening to no such station.","Goodnight, all seven of you. Six. Goodnight, all six."];};
$f.begin=function(m,){let v_i;
m.say2=$f.voices(m);
$f.shuffle(m,m.say2);
m.used=0;
m.glow=[];
m.needle=$f.slab(m,m.field,960,796,610,9,"0xA3202AFF");
$set(m.needle,"scalerotatecenter",[0,4.5]);
$f.spr(m,"g_bub_gold",90,90,915,755);
m.text=$f.words(m,m.field,"",160,880,1600,54,"center");
for(let _z1=(v_i=0,11),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){$call(m.glow,"push",$f.slab(m,m.field,(690+(v_i*46)),600,34,26,"0x4A2C10FF"));
}
m.bar=$f.slab(m,m.field,360,975,1200,16,"0xFF9A35FF");
m.f=105;
m.night=0;
m.t=0.0;
m.busy=false;
$f.setlives(m,4);
$f.band(m);
};
$f.band=function(m,){let v_f,v_ok,v_s;
m.night=(m.night+1);
m.spots=[];
while(($call(m.spots,"count")<3)){v_f=(57+$f.rnd(m,96));
v_ok=(($f.abs(m,(v_f-m.f))>9));
for(const _e2 of $each(m.spots)){v_s=_e2;if(($f.abs(m,($get(v_s,"f")-v_f))<13)){v_ok=false;
}
}
if(v_ok){$call(m.spots,"push",{"f":v_f,"line":$at(m.say2,$mod(m.used,$call(m.say2,"count"))),"off":false});
m.used=(m.used+1);
}
}
m.full=(75.0-(m.night*5));
if((m.full<35)){m.full=35.0;
}
m.time=m.full;
m.width=(9.0-(m.night*0.6));
if((m.width<4)){m.width=4.0;
}
$f.turn(m);
$f.say(m,"Three voices out there tonight.");
};
$f.turn=function(m,){let v_a;
v_a=(3.14159*((1.08+((0.84*((m.f-55)))/100))));
$set(m.needle,"rotation",(0-v_a));
$f.garble(m);
};
$f.near=function(m,){let v_best,v_s,v_c;
v_best={"c":0.0,"s":null};
for(const _e3 of $each(m.spots)){v_s=_e3;if(!$get(v_s,"off")){v_c=(1-($f.abs(m,($get(v_s,"f")-m.f))/m.width));
if((v_c>$get(v_best,"c"))){$set(v_best,"c",v_c);
$set(v_best,"s",v_s);
}
}
}
return v_best;};
$f.garble=function(m,){let v_b,v_line,v_junk,v_o,v_i,v_ch,v_n,v_c;
v_b=$f.near(m);
v_line="the sea, or something like it";
if(!$eq($get(v_b,"s"),null)){v_line=$get($get(v_b,"s"),"line");
}
v_junk="~.:- *";
v_o="";
for(let _z4=(v_i=1,$f.len(m,v_line)),_s4=1;_s4<0?v_i>=_z4:v_i<=_z4;v_i+=_s4){v_ch=$f.mid(m,v_line,v_i,1);
if(((($get(v_b,"c")<0.99)&&!$eq(v_ch," "))&&(($f.rnd(m,100)/100)>($get(v_b,"c")*0.95)))){v_ch=$f.mid(m,v_junk,$f.rnd(m,6),1);
}
v_o=(v_o+v_ch);
}
$set(m.text,"text",v_o);
v_n=$f.int(m,(($get(v_b,"c")*12)+0.5));
for(let _z5=(v_i=0,11),_s5=1;_s5<0?v_i>=_z5:v_i<=_z5;v_i+=_s5){v_c="0x4A2C10FF";
if((v_i<v_n)){v_c="0xFF7A20FF";
}
if((v_n>=12)){v_c="0x3FA050FF";
}
$set($at(m.glow,v_i),"color",v_c);
}
};
$f.press=function(m,v_k){let v_d,v_b;
if(m.busy){return;}
v_d=0;
if($eq(v_k,"left")){v_d=(-1);
}
if($eq(v_k,"right")){v_d=1;
}
if($eq(v_k,"down")){v_d=(-6);
}
if($eq(v_k,"up")){v_d=6;
}
if(!$eq(v_d,0)){m.f=(m.f+v_d);
if((m.f<55)){m.f=55;
}
if((m.f>155)){m.f=155;
}
$f.sfx(m,"fizz");
$f.turn(m);
return;}
v_b=$f.near(m);
if((!$eq($get(v_b,"s"),null)&&($get(v_b,"c")>0.99))){$set($get(v_b,"s"),"off",true);
$f.sfx(m,"win");
$f.setscore(m,(m.score+1));
m.busy=true;
$f.say(m,(("Got it, at "+$f.st(m,m.f))+"."));
$f.later(m,3.2,"on");
}else{if($f.hurt(m,"Only static. That's one tube gone.")){$f.over(m,"Off the air",(("You caught "+$f.st(m,m.score))+" voices."));
}
}
};
$f.cue=function(m,v_what,v_arg){let v_left,v_s;
if(!$eq(v_what,"on")){return;}
m.busy=false;
v_left=0;
for(const _e6 of $each(m.spots)){v_s=_e6;if(!$get(v_s,"off")){v_left=(v_left+1);
}
}
if($eq(v_left,0)){$f.band(m);
}else{m.time=(m.time+10);
if((m.time>m.full)){m.time=m.full;
}
$f.garble(m);
$f.say(m,($f.st(m,v_left)+" still out there."));
}
};
$f.frame=function(m,v_dt){
if(m.busy){return;}
m.t=(m.t+v_dt);
if((m.t>0.35)){m.t=0;
$f.garble(m);
}
m.time=(m.time-$f.clk(m,v_dt));
$set(m.bar,"width",((1200*m.time)/m.full));
if((m.time<=0)){m.time=m.full;
if($f.hurt(m,"The tubes went dark. Warming up some more.")){$f.over(m,"Off the air",(("You caught "+$f.st(m,m.score))+" voices."));
}
}
};
};
Roku.code["dice.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"calm":true,"id":"dice","name":"Knucklebones","unit":"You","back":"bg_cloth.jpg","how":(("Dice against Atticus. Roll five, keep the ones you like, and roll the rest up to twice more. Then fill in one line on the card."+$f.chr(m,10))+"Nine lines each, and every line gets used once, even if it scores nothing. Highest total wins.")};};
$f.lines=function(m,){
return [["Threes","add up your threes"],["Fours","add up your fours"],["Fives","add up your fives"],["Sixes","add up your sixes"],["Three alike","adds all five"],["Full coffin","three and two: 25"],["Staircase","four in a row: 30"],["Four alike","scores 40"],["Odds and ends","adds all five"]];};
$f.worth=function(m,v_d,v_i){v_i=$int(v_i);let v_c,v_sum,v_n,v_most,v_two,v_three,v_chain,v_long;
v_c=[0,0,0,0,0,0,0];
v_sum=0;
for(const _e1 of $each(v_d)){v_n=_e1;$put(v_c,v_n,($at(v_c,v_n)+1));
v_sum=(v_sum+v_n);
}
v_most=0;
v_two=false;
v_three=false;
v_chain=0;
v_long=0;
for(let _z2=(v_n=1,6),_s2=1;_s2<0?v_n>=_z2:v_n<=_z2;v_n+=_s2){if(($at(v_c,v_n)>v_most)){v_most=$at(v_c,v_n);
}
if($eq($at(v_c,v_n),2)){v_two=true;
}
if($eq($at(v_c,v_n),3)){v_three=true;
}
if(($at(v_c,v_n)>0)){v_chain=(v_chain+1);
}else{v_chain=0;
}
if((v_chain>v_long)){v_long=v_chain;
}
}
if((v_i<4)){return $int(($at(v_c,(v_i+3))*((v_i+3))));}
if(($eq(v_i,4)&&(v_most>=3))){return $int(v_sum);}
if(($eq(v_i,5)&&((((v_two&&v_three))||$eq(v_most,5))))){return $int(25);}
if(($eq(v_i,6)&&(v_long>=4))){return $int(30);}
if(($eq(v_i,7)&&(v_most>=4))){return $int(40);}
if($eq(v_i,8)){return $int(v_sum);}
return $int(0);};
$f.begin=function(m,){let v_a,v_b,v_i;
$f.tablestart(m);
v_a=[];
v_b=[];
for(let _z3=(v_i=0,8),_s3=1;_s3<0?v_i>=_z3:v_i<=_z3;v_i+=_s3){$call(v_a,"push",(-1));
$call(v_b,"push",(-1));
}
m.s={"d":[1,2,3,4,5],"k":[false,false,false,false,false],"r":0,"a":v_a,"b":v_b,"h":[]};
$f.say(m,"You first. Roll them.");
$f.show(m);
};
$f.total=function(m,v_a){let v_n,v_v;
v_n=0;
for(const _e4 of $each(v_a)){v_v=_e4;if((v_v>0)){v_n=(v_n+v_v);
}
}
return $int(v_n);};
$f.show=function(m,){let v_i,v_x,v_q,v_w,v_face,v_l,v_y;
$f.fresh(m);
for(let _z5=(v_i=0,4),_s5=1;_s5<0?v_i>=_z5:v_i<=_z5;v_i+=_s5){v_x=(90+(v_i*180));
v_q=$f.im(m,("k_die_"+$f.st(m,$at($get(m.s,"d"),v_i))),150,150,v_x,120);
if($eq($get(m.s,"r"),0)){$set(v_q,"opacity",0.35);
}else{if($at($get(m.s,"k"),v_i)){$f.tx(m,"kept",v_x,282,150,38,"center","0xF2C35AFF");
}
}
if((($get(m.s,"r")>0)&&($get(m.s,"r")<3))){v_w="Keep the ";
if($at($get(m.s,"k"),v_i)){v_w="Let go of the ";
}
$f.opt(m,("d"+$f.st(m,v_i)),(v_w+$f.st(m,$at($get(m.s,"d"),v_i))),v_x,120,150,205,"main",("k_die_"+$f.st(m,$at($get(m.s,"d"),v_i))));
}
}
if($eq($get(m.s,"r"),0)){$f.btn(m,"roll","Roll",340,370,400,"draw");
}else{if(($get(m.s,"r")<3)){$f.btn(m,"roll",(("Roll the others ("+$f.st(m,(3-$get(m.s,"r"))))+" left)"),240,370,600,"draw");
}else{$f.tx(m,"Now choose a line.",90,380,870,46,"center","0xF0E2C0FF");
}
}
v_face="atticus_normal";
if(($f.total(m,$get(m.s,"b"))>$f.total(m,$get(m.s,"a")))){v_face="atticus_happy";
}
$f.im(m,v_face,260,274,110,640);
$f.tx(m,"Atticus rolled",400,650,560,42,"left","0xF0E2C0FF");
for(let _z6=(v_i=0,($call($get(m.s,"h"),"count")-1)),_s6=1;_s6<0?v_i>=_z6:v_i<=_z6;v_i+=_s6){$f.im(m,("k_die_"+$f.st(m,$at($get(m.s,"h"),v_i))),96,96,(400+(v_i*108)),712);
}
if($eq($call($get(m.s,"h"),"count"),0)){$f.tx(m,"nothing yet. He's blowing on them.",400,720,580,38,"left","0xC9BCA0FF");
}
$f.im(m,"k_paper",840,930,1020,40);
$f.tx(m,"You",1500,66,150,42,"center","0x8D2434FF");
$f.tx(m,"Atticus",1660,66,160,42,"center","0x8D2434FF");
v_l=$f.lines(m);
for(let _z7=(v_i=0,8),_s7=1;_s7<0?v_i>=_z7:v_i<=_z7;v_i+=_s7){v_y=(126+(v_i*80));
$f.tx(m,$at($at(v_l,v_i),0),1070,v_y,420,46,"left","0x2A1408FF");
$f.tx(m,$at($at(v_l,v_i),1),1072,(v_y+46),420,26,"left","0x6B4A2AFF");
if(($at($get(m.s,"a"),v_i)>=0)){$f.bold(m,$f.st(m,$at($get(m.s,"a"),v_i)),1500,(v_y+8),150,42,"center","0x2A1408FF");
}else{if(($get(m.s,"r")>0)){$f.bold(m,$f.st(m,$f.worth(m,$get(m.s,"d"),v_i)),1500,(v_y+8),150,42,"center","0x9A7FC8FF");
$f.opt(m,("l"+$f.st(m,v_i)),(($at($at(v_l,v_i),0)+": ")+$f.st(m,$f.worth(m,$get(m.s,"d"),v_i))),1056,v_y,600,76,"lines");
}
}
if(($at($get(m.s,"b"),v_i)>=0)){$f.bold(m,$f.st(m,$at($get(m.s,"b"),v_i)),1660,(v_y+8),160,42,"center","0x2A1408FF");
}
}
$f.tx(m,"Total",1070,862,420,50,"left","0x8D2434FF");
$f.bold(m,$f.st(m,$f.total(m,$get(m.s,"a"))),1500,864,150,46,"center","0x8D2434FF");
$f.bold(m,$f.st(m,$f.total(m,$get(m.s,"b"))),1660,864,160,46,"center","0x8D2434FF");
$f.setscore(m,$f.total(m,$get(m.s,"a")));
$f.ready(m);
};
$f.choose=function(m,v_id){let v_i,v_t,v_left,v_v,v_a,v_b;
if($eq(v_id,"roll")){for(let _z8=(v_i=0,4),_s8=1;_s8<0?v_i>=_z8:v_i<=_z8;v_i+=_s8){if(!$at($get(m.s,"k"),v_i)){$put($get(m.s,"d"),v_i,$f.rnd(m,6));
}
}
$set(m.s,"r",($get(m.s,"r")+1));
$f.sfx(m,"bap");
$f.say(m,"");
m.selid="roll";
if($eq($get(m.s,"r"),3)){$f.say(m,"That's all your rolls. Choose a line.");
}
}else{if($eq($call(v_id,"left",1),"d")){v_i=$f.int(m,$f.val(m,$call(v_id,"mid",1)));
$put($get(m.s,"k"),v_i,!$at($get(m.s,"k"),v_i));
$f.sfx(m,"tap");
}else{v_i=$f.int(m,$f.val(m,$call(v_id,"mid",1)));
$put($get(m.s,"a"),v_i,$f.worth(m,$get(m.s,"d"),v_i));
$f.sfx(m,"catch");
v_t=$f.his(m);
$set(m.s,"r",0);
$set(m.s,"k",[false,false,false,false,false]);
m.selid="roll";
$f.say(m,v_t);
v_left=0;
for(const _e9 of $each($get(m.s,"a"))){v_v=_e9;if((v_v<0)){v_left=(v_left+1);
}
}
if($eq(v_left,0)){v_a=$f.total(m,$get(m.s,"a"));
v_b=$f.total(m,$get(m.s,"b"));
$f.setscore(m,v_a);
if((v_a>v_b)){$f.over(m,"You win",((($f.st(m,v_a)+" to ")+$f.st(m,v_b))+". Atticus says the dice are loose in your favor."));
}else{if((v_a<v_b)){$f.over(m,"Atticus wins",((($f.st(m,v_b)+" to ")+$f.st(m,v_a))+". He's going to mention it at breakfast."));
}else{$f.over(m,"A tie",($f.st(m,v_a)+" each. He wants to go again."));
}
}
return;}
}
}
$f.show(m);
};
$f.his=function(m,){let v_d,v_i,v_go,v_c,v_n,v_big,v_full,v_stairs,v_pick,v_top,v_v,v_w;
v_d=[];
for(let _z10=(v_i=0,4),_s10=1;_s10<0?v_i>=_z10:v_i<=_z10;v_i+=_s10){$call(v_d,"push",$f.rnd(m,6));
}
for(let _z11=(v_go=1,2),_s11=1;_s11<0?v_go>=_z11:v_go<=_z11;v_go+=_s11){v_c=[0,0,0,0,0,0,0];
for(const _e12 of $each(v_d)){v_n=_e12;$put(v_c,v_n,($at(v_c,v_n)+1));
}
v_big=1;
for(let _z13=(v_n=2,6),_s13=1;_s13<0?v_n>=_z13:v_n<=_z13;v_n+=_s13){if(($at(v_c,v_n)>=$at(v_c,v_big))){v_big=v_n;
}
}
v_full=($eq($f.worth(m,v_d,5),25)&&($at($get(m.s,"b"),5)<0));
v_stairs=($eq($f.worth(m,v_d,6),30)&&($at($get(m.s,"b"),6)<0));
if((!v_full&&!v_stairs)){for(let _z14=(v_i=0,4),_s14=1;_s14<0?v_i>=_z14:v_i<=_z14;v_i+=_s14){if(!$eq($at(v_d,v_i),v_big)){$put(v_d,v_i,$f.rnd(m,6));
}
}
}
}
v_pick=(-1);
v_top=(-999);
for(let _z15=(v_i=0,8),_s15=1;_s15<0?v_i>=_z15:v_i<=_z15;v_i+=_s15){if(($at($get(m.s,"b"),v_i)<0)){v_v=$f.worth(m,v_d,v_i);
v_w=v_v;
if($eq(v_i,8)){v_w=(v_v-9);
}
if((v_i<4)){v_w=((v_v-(((v_i+3))*2))+4);
}
if($eq(v_v,0)){v_w=((-5)-v_i);
}
if((v_w>v_top)){v_top=v_w;
v_pick=v_i;
}
}
}
$put($get(m.s,"b"),v_pick,$f.worth(m,v_d,v_pick));
$set(m.s,"h",v_d);
return (((("Atticus took "+$f.st(m,$at($get(m.s,"b"),v_pick)))+" for ")+$at($at($f.lines(m),v_pick),0))+". Your roll.");};
$f.cue=function(m,v_what,v_arg){
};
};
Roku.code["dust.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"quick":true,"id":"dust","name":"Dust the Parlor","unit":"Cobwebs","back":"game_room.jpg","how":(("Petunia is cleaning at midnight. Arrows go from cobweb to cobweb, OK three times to dust one."+$f.chr(m,10))+"When a cat stirs, stop. If you so much as twitch while an eye is open, you're it.")};};
$f.begin=function(m,){let v_p,v_r,v_z,v_b;
m.cats=[];
for(const _e1 of $each([["yin",240],["cat",770],["ves",1290]])){v_p=_e1;v_r=$f.reel(m,[($at(v_p,0)+"_sleep0"),($at(v_p,0)+"_sleep2"),($at(v_p,0)+"_up0"),($at(v_p,0)+"_big0")],374,187);
v_z=$f.spr(m,"g_zzz",90,80,($at(v_p,1)+260),720);
v_b=$f.spr(m,"g_bang",46,82,($at(v_p,1)+160),715);
$set(v_b,"visible",false);
$call(m.cats,"push",{"n":$at(v_p,0),"x":$at(v_p,1),"r":v_r,"z":v_z,"b":v_b,"state":"sleep","t":0.0});
}
m.night=0;
$f.setlives(m,3);
$f.web(m);
};
$f.web=function(m,){let v_w,v_places,v_n,v_i,v_p,v_c;
m.night=(m.night+1);
if((!$eq(m.webs,null)&&(m.night>1))){for(const _e2 of $each(m.webs)){v_w=_e2;$call(m.field,"removechild",$get(v_w,"node"));
}
}
if((m.night>1)){$call(m.field,"removechild",m.me);
$call(m.field,"removechild",m.tool);
}
v_places=[[150,330],[420,200],[620,420],[840,180],[960,420],[1160,220],[1330,430],[1560,190],[1760,380],[300,560],[1480,600],[1120,600]];
$f.shuffle(m,v_places);
m.webs=[];
v_n=(5+m.night);
if((v_n>11)){v_n=11;
}
for(let _z3=(v_i=0,(v_n-1)),_s3=1;_s3<0?v_i>=_z3:v_i<=_z3;v_i+=_s3){v_p=$at(v_places,v_i);
$call(m.webs,"push",{"x":$at(v_p,0),"y":$at(v_p,1),"hp":3,"off":false,"node":$f.spr(m,"g_web",150,150,($at(v_p,0)-75),($at(v_p,1)-75))});
}
m.left=v_n;
m.me=$f.spr(m,"petunia_normal",190,200,0,0);
m.tool=$f.spr(m,"p_duster",80,134,0,0);
m.x=960;
m.y=620;
m.at=(-1);
$f.place(m,0);
for(const _e4 of $each(m.cats)){v_c=_e4;$f.nod(m,v_c);
}
$f.say(m,(("Night "+$f.st(m,m.night))+". Quietly."));
};
$f.place=function(m,v_secs){
if($eq(v_secs,0)){$set(m.me,"translation",[(m.x-190),(m.y-90)]);
$set(m.tool,"translation",[(m.x-60),(m.y-70)]);
}else{$f.glide(m,m.me,(m.x-190),(m.y-90),v_secs);
$f.glide(m,m.tool,(m.x-60),(m.y-70),v_secs);
}
};
$f.nod=function(m,v_c){
$set(v_c,"state","sleep");
$set(v_c,"t",((2.2+($f.rnd(m,50)/10))-(m.night*0.15)));
if(($get(v_c,"t")<1.4)){$set(v_c,"t",1.4);
}
$set($get(v_c,"z"),"visible",true);
$set($get(v_c,"b"),"visible",false);
};
$f.press=function(m,v_k){let v_c,v_w,v_i;
for(const _e5 of $each(m.cats)){v_c=_e5;if($eq($get(v_c,"state"),"eye")){$f.woke(m,v_c);
return;}
}
if($eq(v_k,"OK")){if(((m.at<0)||$get($at(m.webs,m.at),"off"))){return;}
v_w=$at(m.webs,m.at);
$set(v_w,"hp",($get(v_w,"hp")-1));
$set($get(v_w,"node"),"opacity",($get(v_w,"hp")/3));
$f.arc(m,m.tool,(m.x-60),(m.y-70),0.16,34);
$f.sfx(m,"fizz");
if(($get(v_w,"hp")<=0)){$set(v_w,"off",true);
$f.sfx(m,"catch");
m.left=(m.left-1);
$f.setscore(m,(m.score+1));
if($eq(m.left,0)){$f.sfx(m,"win");
$f.later(m,0.9,"web");
$f.say(m,"Spotless. For now.");
}
}
return;}
v_i=$f.toward(m,m.webs,m.x,m.y,v_k);
if((v_i<0)){return;}
m.at=v_i;
m.x=$get($at(m.webs,v_i),"x");
m.y=$get($at(m.webs,v_i),"y");
$f.place(m,0.2);
};
$f.woke=function(m,v_c){let v_line;
$set(v_c,"state","up");
$set(v_c,"t",1.5);
$set($get(v_c,"b"),"visible",false);
$set(m.me,"uri",$f.pic(m,"petunia_surprised"));
v_line="Tommy's awake. Claws, teeth, the lot.";
if($eq($get(v_c,"n"),"yin")){v_line="Kitten slinks off, deeply disappointed in you.";
}
if($eq($get(v_c,"n"),"ves")){v_line="Vesalius sits on the duster.";
}
if($f.hurt(m,v_line)){$f.over(m,"Everyone's up",(("You dusted "+$f.st(m,m.score))+" cobwebs."));
}
};
$f.cue=function(m,v_what,v_arg){
if($eq(v_what,"web")){$f.web(m);
}
};
$f.frame=function(m,v_dt){let v_c,v_i;
for(const _e6 of $each(m.cats)){v_c=_e6;$set(v_c,"t",($get(v_c,"t")-v_dt));
v_i=0;
if($eq($mod($f.int(m,($get(v_c,"t")*1.2)),2),0)){v_i=1;
}
if($eq($get(v_c,"state"),"stir")){v_i=1;
}
if($eq($get(v_c,"state"),"eye")){v_i=2;
}
if($eq($get(v_c,"state"),"up")){v_i=3;
}
$f.flip(m,$get(v_c,"r"),v_i,$get(v_c,"x"),800);
if(($get(v_c,"t")<=0)){if($eq($get(v_c,"state"),"sleep")){$set(v_c,"state","stir");
$set(v_c,"t",(0.9-(m.night*0.05)));
if(($get(v_c,"t")<0.5)){$set(v_c,"t",0.5);
}
$set($get(v_c,"z"),"visible",false);
$set($get(v_c,"b"),"visible",true);
}else{if($eq($get(v_c,"state"),"stir")){$set(v_c,"state","eye");
$set(v_c,"t",(1.2+($f.rnd(m,12)/10)));
}else{if($eq($get(v_c,"state"),"up")){$set(m.me,"uri",$f.pic(m,"petunia_normal"));
}
$f.nod(m,v_c);
}
}
}
}
};
};
Roku.code["epitaphs.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"calm":true,"id":"epitaphs","name":"Epitaphs","unit":"Stones read","back":"bg_grave.jpg","how":(("The moss has eaten the letters. Name one at a time and every place it goes will be scraped clean."+$f.chr(m,10))+"Eight candles a stone. A wrong letter puts one out. Six stones in a round, and nobody gets hanged.")};};
$f.stones=function(m,){
return ["HE SAID THE MUSHROOMS WERE FINE","SHE TOLD YOU SHE WAS ILL","HERE LIES A MAN WHO PETTED IT ANYWAY","GONE TO SEE WHAT THE NOISE WAS","BELOVED WIFE AND BETTER SHOT","HE OWED EVERYONE HERE","SHE WAS RIGHT ABOUT THE STAIRS","ASLEEP AT LAST SO HUSH","HE NEVER DID FIND HIS OTHER BOOT","BURIED WITH HER GOOD SPOONS","THE DOCTOR SAID IT WAS NOTHING","TWICE WARNED ONCE STRUCK","HE MEANT TO FIX THAT LADDER","SHE OUTLIVED THREE HUSBANDS AND A PARROT","MIND THE STEP HE DID NOT","HIS LAST WORDS WERE WATCH THIS","THE CAT HAS BEEN PROVIDED FOR","SHE DIED AS SHE LIVED MID SENTENCE","HERE LIES ATTICUS MOSTLY","REST IN PIECES SAYS PETUNIA","HE WOULD LIKE HIS HAT BACK","AN HONEST LAWYER AND A STRANGER BESIDE HIM","SHE HAD ONE MORE THING TO SAY","STRUCK BY A PIANO IN B FLAT","HE KNEW A SHORTCUT","THE SOUP WAS FOR LOOKING AT","GONE BUT STILL CREAKING","DUG HER OWN GARDEN AND THIS","HE ASKED THE BEAR NICELY","NOT LOST JUST VERY LATE","SHE LEFT IT ALL TO THE CAT","HE TESTED THE ROPE HIMSELF","HERE RESTS A WOMAN WHO DID NOT","WE TOOK THE CORK OUT TOO SOON","HE CAUGHT COLD AND THEN A TRAM"];};
$f.begin=function(m,){let v_w;
$f.tablestart(m);
v_w=$f.range(m,$call($f.stones(m),"count"));
$f.shuffle(m,v_w);
m.s={"w":v_w,"i":0,"g":"","c":8,"n":0,"done":false};
$f.say(m,"Name a letter.");
$f.show(m);
};
$f.phrase=function(m,){
return $at($f.stones(m),$at($get(m.s,"w"),$get(m.s,"i")));};
$f.show=function(m,){let v_rows,v_l,v_w,v_y,v_x,v_j,v_c,v_shown,v_ink,v_i,v_n,v_face,v_k,v_yy;
$f.fresh(m);
$f.im(m,"k_stone",1180,620,370,10);
v_rows=[];
v_l="";
for(const _e1 of $each($call($f.phrase(m),"split"," "))){v_w=_e1;if((!$eq(v_l,"")&&(($call(v_l,"len")+$call(v_w,"len"))>16))){$call(v_rows,"push",v_l);
v_l="";
}
if(!$eq(v_l,"")){v_l=(v_l+" ");
}
v_l=(v_l+v_w);
}
$call(v_rows,"push",v_l);
v_y=(390-($call(v_rows,"count")*52));
for(const _e3 of $each(v_rows)){v_l=_e3;v_x=(960-($call(v_l,"len")*27));
for(let _z2=(v_j=0,($call(v_l,"len")-1)),_s2=1;_s2<0?v_j>=_z2:v_j<=_z2;v_j+=_s2){v_c=$call(v_l,"mid",v_j,1);
if(!$eq(v_c," ")){v_shown=(($call($get(m.s,"g"),"instr",v_c)>=0));
if((v_shown||$get(m.s,"done"))){v_ink="0x1C1824FF";
if(!v_shown){v_ink="0x7A1F2CFF";
}
$f.bold(m,v_c,((v_x+(v_j*54))-6),(v_y+4),66,52,"center",v_ink);
}else{$f.slab(m,m.lay,((v_x+(v_j*54))+6),(v_y+64),42,7,"0x3A3646FF");
}
}
}
v_y=(v_y+104);
}
for(let _z4=(v_i=0,7),_s4=1;_s4<0?v_i>=_z4:v_i<=_z4;v_i+=_s4){v_n="g_candle0";
if((v_i<$get(m.s,"c"))){v_n="g_candle1";
}
$f.im(m,v_n,66,99,(60+(($mod(v_i,4))*70)),(420+(($div(v_i,4))*112)));
}
v_face="petunia_normal";
if(($get(m.s,"done")&&($get(m.s,"c")>0))){v_face="petunia_happy";
}
if(($get(m.s,"done")&&($get(m.s,"c")<=0))){v_face="petunia_surprised";
}
$f.im(m,v_face,240,253,1610,380);
if($get(m.s,"done")){if(($get(m.s,"i")<5)){$f.btn(m,"next","Next stone",760,760,400,"main");
}else{$f.btn(m,"next","Finish",760,760,400,"main");
}
}else{v_k=0;
for(let _z5=(v_i=0,25),_s5=1;_s5<0?v_i>=_z5:v_i<=_z5;v_i+=_s5){v_c=$f.chr(m,(65+v_i));
v_x=(180+(($mod(v_i,13))*121));
v_yy=(680+(($div(v_i,13))*104));
if(($call($get(m.s,"g"),"instr",v_c)<0)){$f.slab(m,m.lay,v_x,v_yy,108,92,"0x6A3FB0FF");
$f.bold(m,v_c,v_x,(v_yy+14),108,54,"center","0xFFFFFFFF");
$f.opt(m,("g"+v_c),v_c,v_x,v_yy,108,92,"letters");
}
}
$f.btn(m,"hint","Scrape one for me (costs a candle)",640,900,640);
}
$f.setscore(m,$get(m.s,"n"));
$f.ready(m);
};
$f.guess=function(m,v_c,v_free){let v_left,v_p,v_i;
$set(m.s,"g",($get(m.s,"g")+v_c));
if(($call($f.phrase(m),"instr",v_c)<0)){$set(m.s,"c",($get(m.s,"c")-1));
$f.sfx(m,"no");
$f.say(m,(((("No "+v_c)+". ")+$f.st(m,$get(m.s,"c")))+" candles left."));
}else{$f.sfx(m,("n"+$f.st(m,($f.rnd(m,4)-1))));
if(!v_free){$f.say(m,$at(["Yes.","There it is.","Scrape, scrape.","Good."],($f.rnd(m,4)-1)));
}
}
v_left=0;
v_p=$f.phrase(m);
for(let _z6=(v_i=0,($call(v_p,"len")-1)),_s6=1;_s6<0?v_i>=_z6:v_i<=_z6;v_i+=_s6){if((!$eq($call(v_p,"mid",v_i,1)," ")&&($call($get(m.s,"g"),"instr",$call(v_p,"mid",v_i,1))<0))){v_left=(v_left+1);
}
}
if($eq(v_left,0)){$set(m.s,"done",true);
$set(m.s,"n",($get(m.s,"n")+1));
$f.sfx(m,"win");
$f.say(m,"You read it. Petunia's taking a rubbing.");
}else{if(($get(m.s,"c")<=0)){$set(m.s,"done",true);
$f.say(m,"The last candle's out. The letters in red are the ones you missed.");
}
}
};
$f.choose=function(m,v_id){let v_p,v_gaps,v_i,v_c;
if($eq(v_id,"next")){if(($get(m.s,"i")>=5)){$f.over(m,"That's the row",(("You read "+$f.st(m,$get(m.s,"n")))+" of 6 stones."));
return;}
$set(m.s,"i",($get(m.s,"i")+1));
$set(m.s,"g","");
$set(m.s,"c",8);
$set(m.s,"done",false);
$f.say(m,"Next one along.");
}else{if($eq(v_id,"hint")){v_p=$f.phrase(m);
v_gaps=[];
for(let _z7=(v_i=0,($call(v_p,"len")-1)),_s7=1;_s7<0?v_i>=_z7:v_i<=_z7;v_i+=_s7){if((!$eq($call(v_p,"mid",v_i,1)," ")&&($call($get(m.s,"g"),"instr",$call(v_p,"mid",v_i,1))<0))){$call(v_gaps,"push",$call(v_p,"mid",v_i,1));
}
}
$set(m.s,"c",($get(m.s,"c")-1));
v_c=$at(v_gaps,($f.rnd(m,$call(v_gaps,"count"))-1));
$f.say(m,(((("There's "+$f.aor(m,v_c))+" ")+v_c)+" in it."));
$f.guess(m,v_c,true);
}else{$f.guess(m,$call(v_id,"mid",1),false);
}
}
$f.show(m);
};
$f.aor=function(m,v_c){
if(($call("AEFHILMNORSX","instr",v_c)>=0)){return "an";}
return "a";};
$f.cue=function(m,v_what,v_arg){
};
};
Roku.code["graves.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"id":"graves","name":"Grave Robbers","unit":"Dug up","back":"bg_turf.jpg","how":(("Petunia needs specimens. Creep through the burying ground, one step a tap, and dig up every mound. Then back to the gate."+$f.chr(m,10))+"Keep out of the watchman's light. The yew trees hide you.")};};
$f.begin=function(m,){
m.night=1;
$f.setlives(m,3);
$f.yard(m);
};
$f.cx=function(m,v_c){v_c=$int(v_c);
return $int((120+(v_c*120)));};
$f.cy=function(m,v_r){v_r=$int(v_r);
return $int((210+(v_r*120)));};
$f.yard=function(m,){let v_spots,v_r,v_c,v_i,v_s,v_n,v_tries,v_ok,v_o,v_count,v_light;
$f.wipe(m);
m.wall={};
m.hide={};
m.mounds=[];
v_spots=[];
for(let _z1=(v_r=1,5),_s1=2;_s1<0?v_r>=_z1:v_r<=_z1;v_r+=_s1){for(let _z2=(v_c=1,13),_s2=2;_s2<0?v_c>=_z2:v_c<=_z2;v_c+=_s2){$call(v_spots,"push",[v_c,v_r]);
}
}
$f.shuffle(m,v_spots);
for(let _z3=(v_i=0,3),_s3=1;_s3<0?v_i>=_z3:v_i<=_z3;v_i+=_s3){v_s=$at(v_spots,v_i);
$put(m.hide,(($f.st(m,$at(v_s,0))+",")+$f.st(m,$at(v_s,1))),true);
$f.spr(m,"g_yew",116,126,($f.cx(m,$at(v_s,0))-58),($f.cy(m,$at(v_s,1))-72));
}
for(let _z4=(v_i=4,17),_s4=1;_s4<0?v_i>=_z4:v_i<=_z4;v_i+=_s4){v_s=$at(v_spots,v_i);
$put(m.wall,(($f.st(m,$at(v_s,0))+",")+$f.st(m,$at(v_s,1))),true);
$f.spr(m,("g_grave"+$f.st(m,$mod(v_i,4))),116,116,($f.cx(m,$at(v_s,0))-58),($f.cy(m,$at(v_s,1))-66));
}
$f.spr(m,"g_gate",116,126,($f.cx(m,0)-58),($f.cy(m,3)-66));
v_n=(3+m.night);
if((v_n>8)){v_n=8;
}
v_tries=0;
while((($call(m.mounds,"count")<v_n)&&(v_tries<400))){v_tries=(v_tries+1);
v_c=(3+$f.rnd(m,11));
v_r=($f.rnd(m,7)-1);
v_ok=(($eq($mod(v_c,2),0)||$eq($mod(v_r,2),0)));
for(const _e5 of $each(m.mounds)){v_o=_e5;if((($f.abs(m,($get(v_o,"c")-v_c))+$f.abs(m,($get(v_o,"r")-v_r)))<3)){v_ok=false;
}
}
if(v_ok){$call(m.mounds,"push",{"c":v_c,"r":v_r,"node":$f.spr(m,"g_mound",100,54,($f.cx(m,v_c)-50),($f.cy(m,v_r)-8)),"done":false});
}
}
m.left=$call(m.mounds,"count");
m.me={"c":0,"r":3,"node":$f.spr(m,"petunia_normal",118,124,0,0)};
m.men=[];
v_count=1;
if((m.night>2)){v_count=2;
}
if((m.night>5)){v_count=3;
}
for(let _z6=(v_i=1,v_count),_s6=1;_s6<0?v_i>=_z6:v_i<=_z6;v_i+=_s6){v_c=(14-(((v_i-1))*4));
v_r=$at([0,6,2],(v_i-1));
v_light=$f.spr(m,"g_light",430,430,0,0);
$call(m.men,"push",{"c":v_c,"r":v_r,"dc":(-1),"dr":0,"light":v_light,"node":$f.spr(m,"v_lamplighter",138,144,($f.cx(m,v_c)-69),($f.cy(m,v_r)-84)),"t":(0.5*v_i)});
}
$f.home(m);
$f.say(m,(((("Night "+$f.st(m,m.night))+". ")+$f.st(m,m.left))+" to dig up."));
};
$f.home=function(m,){
$set(m.me,"c",0);
$set(m.me,"r",3);
$set($get(m.me,"node"),"translation",[($f.cx(m,0)-59),($f.cy(m,3)-78)]);
$set($get(m.me,"node"),"uri",$f.pic(m,"petunia_normal"));
m.safe=1.2;
};
$f.open=function(m,v_c,v_r){v_c=$int(v_c);v_r=$int(v_r);
if(((((v_c<0)||(v_c>14))||(v_r<0))||(v_r>6))){return false;}
return !$call(m.wall,"doesexist",(($f.st(m,v_c)+",")+$f.st(m,v_r)));};
$f.press=function(m,v_k){let v_c,v_r,v_hid,v_o,v_what;
v_c=$get(m.me,"c");
v_r=$get(m.me,"r");
if($eq(v_k,"left")){v_c=(v_c-1);
}
if($eq(v_k,"right")){v_c=(v_c+1);
}
if($eq(v_k,"up")){v_r=(v_r-1);
}
if($eq(v_k,"down")){v_r=(v_r+1);
}
if((!$f.open(m,v_c,v_r)||(($eq(v_c,$get(m.me,"c"))&&$eq(v_r,$get(m.me,"r")))))){return;}
$set(m.me,"c",v_c);
$set(m.me,"r",v_r);
$f.glide(m,$get(m.me,"node"),($f.cx(m,v_c)-59),($f.cy(m,v_r)-78),0.13);
v_hid=$call(m.hide,"doesexist",(($f.st(m,v_c)+",")+$f.st(m,v_r)));
$set($get(m.me,"node"),"opacity",1);
if(v_hid){$set($get(m.me,"node"),"opacity",0.35);
}
for(const _e7 of $each(m.mounds)){v_o=_e7;if(((!$get(v_o,"done")&&$eq($get(v_o,"c"),v_c))&&$eq($get(v_o,"r"),v_r))){$set(v_o,"done",true);
$set($get(v_o,"node"),"opacity",0.35);
m.left=(m.left-1);
v_what=$at(["heart","brain","skull","liver","kidneys","lungs","stomach","eyeball"],($f.rnd(m,8)-1));
$f.pop(m,("s_"+v_what),$f.cx(m,v_c),($f.cy(m,v_r)-50),100);
$f.sfx(m,"catch");
$f.setscore(m,(m.score+1));
$set($get(m.me,"node"),"uri",$f.pic(m,"petunia_happy"));
if($eq(m.left,0)){$f.say(m,"That's the lot. Back to the gate!");
}else{$f.say(m,(((("One "+v_what)+". ")+$f.st(m,m.left))+" to go."));
}
}
}
if((($eq(m.left,0)&&$eq(v_c,0))&&$eq(v_r,3))){$f.sfx(m,"win");
m.night=(m.night+1);
if((m.lives<4)){$f.setlives(m,(m.lives+1));
}
$f.yard(m);
}
};
$f.cue=function(m,v_what,v_arg){
};
$f.frame=function(m,v_dt){let v_pace,v_hid,v_w,v_ways,v_d,v_p,v_q,v_dx,v_dy;
if((m.safe>0)){m.safe=(m.safe-v_dt);
}
v_pace=(0.66-(m.night*0.03));
if((v_pace<0.4)){v_pace=0.4;
}
v_hid=$call(m.hide,"doesexist",(($f.st(m,$get(m.me,"c"))+",")+$f.st(m,$get(m.me,"r"))));
for(const _e9 of $each(m.men)){v_w=_e9;$set(v_w,"t",($get(v_w,"t")-v_dt));
if(($get(v_w,"t")<=0)){$set(v_w,"t",v_pace);
v_ways=[];
for(const _e8 of $each([[1,0],[(-1),0],[0,1],[0,(-1)]])){v_d=_e8;if((($f.open(m,($get(v_w,"c")+$at(v_d,0)),($get(v_w,"r")+$at(v_d,1)))&&(($get(v_w,"c")+$at(v_d,0))>1))&&!(($eq($at(v_d,0),(0-$get(v_w,"dc")))&&$eq($at(v_d,1),(0-$get(v_w,"dr"))))))){$call(v_ways,"push",v_d);
if(($eq($at(v_d,0),$get(v_w,"dc"))&&$eq($at(v_d,1),$get(v_w,"dr")))){$call(v_ways,"append",[v_d,v_d]);
}
if((((m.night>2)&&!v_hid)&&(((($at(v_d,0)*(($get(m.me,"c")-$get(v_w,"c"))))+($at(v_d,1)*(($get(m.me,"r")-$get(v_w,"r"))))))>0))){$call(v_ways,"push",v_d);
}
}
}
if($eq($call(v_ways,"count"),0)){$call(v_ways,"push",[(0-$get(v_w,"dc")),(0-$get(v_w,"dr"))]);
}
v_d=$at(v_ways,($f.rnd(m,$call(v_ways,"count"))-1));
$set(v_w,"dc",$at(v_d,0));
$set(v_w,"dr",$at(v_d,1));
if($f.open(m,($get(v_w,"c")+$get(v_w,"dc")),($get(v_w,"r")+$get(v_w,"dr")))){$set(v_w,"c",($get(v_w,"c")+$get(v_w,"dc")));
$set(v_w,"r",($get(v_w,"r")+$get(v_w,"dr")));
}
$f.glide(m,$get(v_w,"node"),($f.cx(m,$get(v_w,"c"))-69),($f.cy(m,$get(v_w,"r"))-84),v_pace);
}
v_p=$get($get(v_w,"node"),"translation");
$set($get(v_w,"light"),"translation",[(($at(v_p,0)+69)-215),(($at(v_p,1)+84)-215)]);
v_q=$get($get(m.me,"node"),"translation");
v_dx=((($at(v_q,0)+59)-$at(v_p,0))-69);
v_dy=((($at(v_q,1)+78)-$at(v_p,1))-84);
if((((m.safe<=0)&&!v_hid)&&(((v_dx*v_dx)+(v_dy*v_dy))<26500))){m.safe=2;
$set($get(m.me,"node"),"uri",$f.pic(m,"petunia_surprised"));
if($f.hurt(m,"Caught in the light!")){$f.over(m,"The watchman has you",(((("You dug up "+$f.st(m,m.score))+" specimens in ")+$f.st(m,m.night))+" nights."));
return;}
$f.home(m);
return;}
}
};
};
Roku.code["hat.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"quick":true,"id":"hat","name":"Hat Trick","unit":"Hats","back":"bg_grave.jpg","how":"The wind has Atticus's hat. Up and down to follow it. Stay level with the hat to gain on it, and mind the bats and branches."};};
$f.ly=function(m,v_n){v_n=$int(v_n);
return $int((250+(v_n*150)));};
$f.begin=function(m,){let v_i,v_n;
m.stones=[];
for(let _z1=(v_i=0,5),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){$call(m.stones,"push",{"x":(v_i*380.0),"node":$f.spr(m,("g_grave"+$f.st(m,$mod(v_i,4))),150,150,(v_i*380),850)});
}
m.bald=$f.spr(m,"g_bald",190,200,0,0);
m.won=$f.spr(m,"atticus_happy",190,200,0,0);
$set(m.won,"visible",false);
m.hat=$f.spr(m,"g_hat",136,90,0,0);
$set(m.hat,"scalerotatecenter",[68,45]);
m.foes=[];
for(let _z2=(v_i=0,5),_s2=1;_s2<0?v_i>=_z2:v_i<=_z2;v_i+=_s2){v_n=$f.spr(m,"g_bat",140,90,(-300),0);
$call(m.foes,"push",{"on":false,"x":0.0,"lane":0,"node":v_n,"w":140});
}
m.me={"lane":2,"y":($f.ly(m,2)*1.0),"hit":0.0};
m.gap=900.0;
m.lane=2;
m.hy=($f.ly(m,2)*1.0);
m.gust=1.5;
m.spawn=1.5;
m.t=0.0;
m.rest=0.0;
$f.setlives(m,3);
$f.say(m,"After it!");
};
$f.press=function(m,v_k){
if(($eq(v_k,"up")&&($get(m.me,"lane")>0))){$set(m.me,"lane",($get(m.me,"lane")-1));
}
if(($eq(v_k,"down")&&($get(m.me,"lane")<4))){$set(m.me,"lane",($get(m.me,"lane")+1));
}
};
$f.cue=function(m,v_what,v_arg){
if($eq(v_what,"gust")){$set(m.won,"visible",false);
$set(m.bald,"visible",true);
$set(m.hat,"visible",true);
m.gap=940;
m.rest=0;
$f.say(m,"And there it goes again.");
$f.sfx(m,"fizz");
}
};
$f.frame=function(m,v_dt){let v_hard,v_pace,v_s,v_y,v_n,v_f;
m.t=(m.t+v_dt);
v_hard=m.score;
v_pace=(560+(v_hard*45));
for(const _e3 of $each(m.stones)){v_s=_e3;$set(v_s,"x",($get(v_s,"x")-((v_pace*0.8)*v_dt)));
if(($get(v_s,"x")<(-200))){$set(v_s,"x",($get(v_s,"x")+2280));
}
$set($get(v_s,"node"),"translation",[$get(v_s,"x"),850]);
}
if(($get(m.me,"hit")>0)){$set(m.me,"hit",($get(m.me,"hit")-v_dt));
}
$set(m.me,"y",($get(m.me,"y")+(((($f.ly(m,$get(m.me,"lane"))-$get(m.me,"y")))*12)*v_dt)));
v_y=($get(m.me,"y")+($f.sin(m,(m.t*5))*7));
$set(m.bald,"translation",[205,(v_y-105)]);
$set(m.won,"translation",[205,(v_y-105)]);
$set(m.bald,"opacity",1);
if((($get(m.me,"hit")>0)&&$eq($mod($f.int(m,(m.t*10)),2),0))){$set(m.bald,"opacity",0.4);
}
if((m.rest>0)){return;}
m.gust=(m.gust-v_dt);
if((m.gust<=0)){m.gust=((1.9-(v_hard*0.08))+($f.rnd(m,10)/10));
if((m.gust<0.8)){m.gust=0.8;
}
v_n=m.lane;
while($eq(v_n,m.lane)){v_n=($f.rnd(m,5)-1);
}
m.lane=v_n;
}
m.hy=(m.hy+(((($f.ly(m,m.lane)-m.hy))*5)*v_dt));
if((($f.abs(m,(m.hy-$get(m.me,"y")))<80)&&($get(m.me,"hit")<=0))){m.gap=(m.gap-(185*v_dt));
}else{m.gap=(m.gap+(((70+(v_hard*9)))*v_dt));
}
$set(m.hat,"translation",[(300+m.gap),((m.hy-45)+($f.sin(m,(m.t*7))*10))]);
$set(m.hat,"rotation",($f.sin(m,(m.t*3.3))*0.6));
if((m.gap<90)){$f.setscore(m,(m.score+1));
$f.sfx(m,"win");
$set(m.hat,"visible",false);
$set(m.bald,"visible",false);
$set(m.won,"visible",true);
m.rest=1;
for(const _e4 of $each(m.foes)){v_f=_e4;$set(v_f,"on",false);
$set($get(v_f,"node"),"translation",[(-300),0]);
}
$f.say(m,"Got it. Dignity restored.");
$f.later(m,1.8,"gust");
return;}else{if((m.gap>1500)){m.gap=760;
if($f.hurt(m,"It blew clean over the wall. Luckily he has a spare.")){$f.over(m,"Bareheaded",(("You caught it "+$f.st(m,m.score))+" times. He'd rather nobody mentioned this."));
return;}
}
}
m.spawn=(m.spawn-v_dt);
if((m.spawn<=0)){m.spawn=(1.25-(v_hard*0.06));
if((m.spawn<0.55)){m.spawn=0.55;
}
for(const _e5 of $each(m.foes)){v_f=_e5;if(!$get(v_f,"on")){$set(v_f,"on",true);
$set(v_f,"x",1950);
$set(v_f,"lane",($f.rnd(m,5)-1));
$set(v_f,"w",140);
$set($get(v_f,"node"),"uri",$f.pic(m,"g_bat"));
$set($get(v_f,"node"),"height",90);
if($eq($f.rnd(m,3),1)){$set(v_f,"w",210);
$set($get(v_f,"node"),"uri",$f.pic(m,"g_branch"));
$set($get(v_f,"node"),"height",115);
}
$set($get(v_f,"node"),"width",$get(v_f,"w"));
break;}
}
}
for(const _e6 of $each(m.foes)){v_f=_e6;if($get(v_f,"on")){$set(v_f,"x",($get(v_f,"x")-(v_pace*v_dt)));
$set($get(v_f,"node"),"translation",[$get(v_f,"x"),(($f.ly(m,$get(v_f,"lane"))-45)+($f.sin(m,((m.t*9)+$get(v_f,"lane")))*9))]);
if(($get(v_f,"x")<(-240))){$set(v_f,"on",false);
}
if((((($get(m.me,"hit")<=0)&&($get(v_f,"x")<350))&&(($get(v_f,"x")+$get(v_f,"w"))>245))&&($f.abs(m,($f.ly(m,$get(v_f,"lane"))-$get(m.me,"y")))<78))){$set(m.me,"hit",1.1);
m.gap=(m.gap+260);
$f.sfx(m,"hit");
$f.say(m,$at(["Right in the sheet.","Ow. Excuse me.","He's fine. He's already dead."],($f.rnd(m,3)-1)));
}
}
}
};
};
Roku.code["inquest.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"calm":true,"id":"inquest","name":"Inquest","unit":"Cases closed","back":"game_room.jpg","how":(("Baron Blatherwick has been done in again. Four people were in four different places, each carrying one thing. Read the clues, work out who was where the body was found, and say so."+$f.chr(m,10))+"A new case every time. If you're stuck, ask Celandine for a nudge.")};};
$f.cast=function(m,){
return [["Petunia","petunia_normal"],["Atticus","atticus_normal"],["the Doctor","v_doctor-hunt"],["the Lamplighter","v_lamplighter"]];};
$f.rooms=function(m,){
return ["the cellar","the attic","the greenhouse","the pantry"];};
$f.things=function(m,){
return ["the teapot","the umbrella","the candlestick","the bone saw"];};
$f.orders=function(m,){let v_o,v_a,v_b,v_c,v_d;
v_o=[];
for(let _z1=(v_a=0,3),_s1=1;_s1<0?v_a>=_z1:v_a<=_z1;v_a+=_s1){for(let _z2=(v_b=0,3),_s2=1;_s2<0?v_b>=_z2:v_b<=_z2;v_b+=_s2){for(let _z3=(v_c=0,3),_s3=1;_s3<0?v_c>=_z3:v_c<=_z3;v_c+=_s3){v_d=(((6-v_a)-v_b)-v_c);
if(((!$eq(v_a,v_b)&&!$eq(v_a,v_c))&&!$eq(v_b,v_c))){$call(v_o,"push",[v_a,v_b,v_c,v_d]);
}
}
}
}
return v_o;};
$f.begin=function(m,){
$f.tablestart(m);
m.all=$f.orders(m);
$f.newcase(m,0);
};
$f.holds=function(m,v_q,v_r,v_t){let v_k,v_p;
v_k=$at(v_q,0);
if($eq(v_k,0)){return $eq($at(v_r,$at(v_q,1)),$at(v_q,2));}
if($eq(v_k,1)){return !$eq($at(v_r,$at(v_q,1)),$at(v_q,2));}
if($eq(v_k,2)){return $eq($at(v_t,$at(v_q,1)),$at(v_q,2));}
if($eq(v_k,3)){return !$eq($at(v_t,$at(v_q,1)),$at(v_q,2));}
for(let _z4=(v_p=0,3),_s4=1;_s4<0?v_p>=_z4:v_p<=_z4;v_p+=_s4){if($eq($at(v_t,v_p),$at(v_q,1))){if($eq(v_k,4)){return $eq($at(v_r,v_p),$at(v_q,2));}
return !$eq($at(v_r,v_p),$at(v_q,2));}
}
return false;};
$f.worlds=function(m,){let v_o,v_i,v_j;
v_o=[];
for(let _z5=(v_i=0,23),_s5=1;_s5<0?v_i>=_z5:v_i<=_z5;v_i+=_s5){for(let _z6=(v_j=0,23),_s6=1;_s6<0?v_j>=_z6:v_j<=_z6;v_j+=_s6){$call(v_o,"push",{"r":$at(m.all,v_i),"t":$at(m.all,v_j)});
}
}
return v_o;};
$f.sift=function(m,v_w,v_q){let v_o,v_v;
v_o=[];
for(const _e7 of $each(v_w)){v_v=_e7;if($f.holds(m,v_q,$get(v_v,"r"),$get(v_v,"t"))){$call(v_o,"push",v_v);
}
}
return v_o;};
$f.suspects=function(m,v_w,v_body){v_body=$int(v_body);let v_s,v_v,v_p;
v_s=[0,0,0,0];
for(const _e9 of $each(v_w)){v_v=_e9;for(let _z8=(v_p=0,3),_s8=1;_s8<0?v_p>=_z8:v_p<=_z8;v_p+=_s8){if($eq($at($get(v_v,"r"),v_p),v_body)){$put(v_s,v_p,1);
}
}
}
return $int(((($at(v_s,0)+$at(v_s,1))+$at(v_s,2))+$at(v_s,3)));};
$f.newcase=function(m,v_n){v_n=$int(v_n);let v_full,v_keepc,v_go,v_r,v_t,v_body,v_soft,v_hard,v_k,v_a,v_b,v_q,v_plain,v_bag,v_i,v_c,v_w,v_d,v_v,v_j,v_better;
v_full=$f.worlds(m);
v_keepc=null;
for(let _z10=(v_go=1,5),_s10=1;_s10<0?v_go>=_z10:v_go<=_z10;v_go+=_s10){v_r=$at(m.all,($f.rnd(m,24)-1));
v_t=$at(m.all,($f.rnd(m,24)-1));
v_body=($f.rnd(m,4)-1);
v_soft=[];
v_hard=[];
for(let _z11=(v_k=0,5),_s11=1;_s11<0?v_k>=_z11:v_k<=_z11;v_k+=_s11){for(let _z12=(v_a=0,3),_s12=1;_s12<0?v_a>=_z12:v_a<=_z12;v_a+=_s12){for(let _z13=(v_b=0,3),_s13=1;_s13<0?v_b>=_z13:v_b<=_z13;v_b+=_s13){v_q=[v_k,v_a,v_b];
v_plain=(((v_k<2)&&$eq(v_b,v_body)));
if(!v_plain){if($f.holds(m,v_q,v_r,v_t)){if($eq($mod(v_k,2),1)){$call(v_soft,"push",v_q);
}else{$call(v_hard,"push",v_q);
}
}
}
}
}
}
$f.shuffle(m,v_soft);
$f.shuffle(m,v_hard);
v_bag=[];
for(let _z14=(v_i=0,3),_s14=1;_s14<0?v_i>=_z14:v_i<=_z14;v_i+=_s14){$call(v_bag,"push",$at(v_soft,v_i));
}
$call(v_bag,"push",$at(v_hard,0));
$call(v_bag,"push",$at(v_hard,1));
for(let _z15=(v_i=4,($call(v_soft,"count")-1)),_s15=1;_s15<0?v_i>=_z15:v_i<=_z15;v_i+=_s15){$call(v_bag,"push",$at(v_soft,v_i));
}
for(let _z16=(v_i=2,($call(v_hard,"count")-1)),_s16=1;_s16<0?v_i>=_z16:v_i<=_z16;v_i+=_s16){$call(v_bag,"push",$at(v_hard,v_i));
}
v_c=[];
v_w=v_full;
for(const _e17 of $each(v_bag)){v_q=_e17;if(($f.suspects(m,v_w,v_body)>1)){v_d=$f.sift(m,v_w,v_q);
if(($call(v_d,"count")<$call(v_w,"count"))){v_w=v_d;
$call(v_c,"push",v_q);
}
}
}
for(let _z18=(v_i=($call(v_c,"count")-1),0),_s18=(-1);_s18<0?v_i>=_z18:v_i<=_z18;v_i+=_s18){v_v=v_full;
v_d=[];
for(let _z19=(v_j=0,($call(v_c,"count")-1)),_s19=1;_s19<0?v_j>=_z19:v_j<=_z19;v_j+=_s19){if(!$eq(v_j,v_i)){$call(v_d,"push",$at(v_c,v_j));
v_v=$f.sift(m,v_v,$at(v_c,v_j));
}
}
if($eq($f.suspects(m,v_v,v_body),1)){v_c=v_d;
}
}
v_better=($eq(v_keepc,null));
if((!v_better&&($call(v_c,"count")<=7))){v_better=((($call(v_c,"count")>$call($get(v_keepc,"c"),"count"))||($call($get(v_keepc,"c"),"count")>7)));
}
if(v_better){v_keepc={"r":v_r,"t":v_t,"b":v_body,"c":v_c};
}
if((($call($get(v_keepc,"c"),"count")>3)&&($call($get(v_keepc,"c"),"count")<8))){break;}
}
v_r=$get(v_keepc,"r");
v_t=$get(v_keepc,"t");
v_body=$get(v_keepc,"b");
v_c=$get(v_keepc,"c");
$f.shuffle(m,v_c);
m.s={"r":v_r,"t":v_t,"b":v_body,"c":v_c,"n":v_n,"x":[],"open":true,"helped":[]};
$f.say(m,"Everyone was somewhere different, and everyone had something different.");
$f.show(m);
};
$f.cluetext=function(m,v_q){let v_p,v_r,v_t,v_k;
v_p=$f.cast(m);
v_r=$f.rooms(m);
v_t=$f.things(m);
v_k=$at(v_q,0);
if($eq(v_k,0)){return ((($f.upper(m,$at($at(v_p,$at(v_q,1)),0))+" was in ")+$at(v_r,$at(v_q,2)))+".");}
if($eq(v_k,1)){return ((($f.upper(m,$at($at(v_p,$at(v_q,1)),0))+" was never in ")+$at(v_r,$at(v_q,2)))+".");}
if($eq(v_k,2)){return ((($f.upper(m,$at($at(v_p,$at(v_q,1)),0))+" had ")+$at(v_t,$at(v_q,2)))+".");}
if($eq(v_k,3)){return ((($f.upper(m,$at($at(v_p,$at(v_q,1)),0))+" didn't have ")+$at(v_t,$at(v_q,2)))+".");}
if($eq(v_k,4)){return (((("Whoever had "+$at(v_t,$at(v_q,1)))+" was in ")+$at(v_r,$at(v_q,2)))+".");}
return ((($f.upper(m,$at(v_t,$at(v_q,1)))+" was not in ")+$at(v_r,$at(v_q,2)))+".");};
$f.upper=function(m,v_t){
return ($f.ucase(m,$call(v_t,"left",1))+$call(v_t,"mid",1));};
$f.show=function(m,){let v_y,v_q,v_h,v_p,v_i,v_x,v_yy,v_out,v_z,v_n;
$f.fresh(m);
$f.im(m,"k_paper",1180,860,40,30);
$f.tx(m,(("The body was in "+$at($f.rooms(m),$get(m.s,"b")))+"."),90,70,1080,62,"center","0x8D2434FF");
v_y=190;
for(const _e20 of $each($get(m.s,"c"))){v_q=_e20;$f.bold(m,"-",100,v_y,40,40,"left","0x8D2434FF");
$f.tx(m,$f.cluetext(m,v_q),150,v_y,1040,46,"left","0x2A1408FF");
v_y=(v_y+84);
}
for(const _e21 of $each($get(m.s,"helped"))){v_h=_e21;$f.tx(m,("Celandine: "+v_h),110,v_y,1080,40,"left","0x2F6B4AFF");
v_y=(v_y+66);
}
v_p=$f.cast(m);
for(let _z22=(v_i=0,3),_s22=1;_s22<0?v_i>=_z22:v_i<=_z22;v_i+=_s22){v_x=(1270+(($mod(v_i,2))*310));
v_yy=(60+(($div(v_i,2))*400));
v_out=false;
for(const _e23 of $each($get(m.s,"x"))){v_z=_e23;if($eq(v_z,v_i)){v_out=true;
}
}
v_n=$f.im(m,$at($at(v_p,v_i),1),230,240,(v_x+30),v_yy);
if(v_out){$set(v_n,"opacity",0.3);
}
$f.tx(m,$f.upper(m,$at($at(v_p,v_i),0)),v_x,(v_yy+250),290,40,"center","0xF2C35AFF");
if(!$get(m.s,"open")){$f.tx(m,$at($f.rooms(m),$at($get(m.s,"r"),v_i)),v_x,(v_yy+300),290,34,"center","0xF0E2C0FF");
$f.tx(m,$at($f.things(m),$at($get(m.s,"t"),v_i)),v_x,(v_yy+340),290,34,"center","0xC9BCA0FF");
}else{if(!v_out){$f.opt(m,("w"+$f.st(m,v_i)),("It was "+$at($at(v_p,v_i),0)),v_x,(v_yy-10),290,320);
}
}
}
if($get(m.s,"open")){$f.btn(m,"nudge","Ask Celandine",300,904,420);
}else{$f.btn(m,"next","Next case",300,904,420,"main");
$f.btn(m,"stop","That's enough murder",780,904,460);
}
$f.setscore(m,$get(m.s,"n"));
$f.ready(m);
};
$f.choose=function(m,v_id){let v_p,v_o,v_i,v_known,v_z;
v_p=$f.cast(m);
if($eq(v_id,"next")){$f.newcase(m,$get(m.s,"n"));
return;}else{if($eq(v_id,"stop")){$f.over(m,"Court's adjourned",(("You closed "+$f.st(m,$get(m.s,"n")))+" cases. The Baron says he'll be back."));
return;}else{if($eq(v_id,"nudge")){v_o=[];
for(let _z24=(v_i=0,3),_s24=1;_s24<0?v_i>=_z24:v_i<=_z24;v_i+=_s24){v_known=($eq($at($get(m.s,"r"),v_i),$get(m.s,"b")));
for(const _e25 of $each($get(m.s,"x"))){v_z=_e25;if($eq(v_z,v_i)){v_known=true;
}
}
if(!v_known){$call(v_o,"push",v_i);
}
}
if(($call(v_o,"count")<=1)){$f.say(m,"She says you've got all the help you need.");
return;}
v_i=$at(v_o,($f.rnd(m,$call(v_o,"count"))-1));
$call($get(m.s,"x"),"push",v_i);
$f.say(m,(((("Celandine was with "+$at($at(v_p,v_i),0))+" in ")+$at($f.rooms(m),$at($get(m.s,"r"),v_i)))+" all evening. Not them."));
$set(m.s,"helped",[((($f.upper(m,$at($at(v_p,v_i),0))+" was in ")+$at($f.rooms(m),$at($get(m.s,"r"),v_i)))+".")]);
$f.sfx(m,"n2");
}else{v_i=$f.int(m,$f.val(m,$call(v_id,"mid",1)));
if($eq($at($get(m.s,"r"),v_i),$get(m.s,"b"))){$set(m.s,"open",false);
$set(m.s,"n",($get(m.s,"n")+1));
$f.sfx(m,"win");
$f.say(m,(((("It was "+$at($at(v_p,v_i),0))+", with ")+$at($f.things(m),$at($get(m.s,"t"),v_i)))+". The Baron says it's nothing personal."));
}else{$call($get(m.s,"x"),"push",v_i);
$f.sfx(m,"no");
$f.say(m,(((((("Not "+$at($at(v_p,v_i),0))+". They were in ")+$at($f.rooms(m),$at($get(m.s,"r"),v_i)))+", with ")+$at($f.things(m),$at($get(m.s,"t"),v_i)))+"."));
}
}
}
}
$f.show(m);
};
$f.cue=function(m,v_what,v_arg){
};
};
Roku.code["kidneys.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"calm":true,"id":"kidneys","name":"Got Any Kidneys?","unit":"Your sets","back":"bg_cloth.jpg","how":(("Go Fish, with organs. Pick something you've already got, then pick who to ask. If they have any they must hand them over. If not, you draw from the jar."+$f.chr(m,10))+"Four of a kind makes a set. Most sets wins. Petunia cheats at nothing else, so assume she isn't.")};};
$f.organs=function(m,){
return [["brains","s_brain"],["eyeballs","s_eyeball"],["hearts","s_heart"],["kidneys","s_kidneys"],["livers","s_liver"],["lungs","s_lungs"],["skulls","s_skull"],["stomachs","s_stomach"],["hands","n_hand"],["feet","n_foot"],["rib cages","n_ribcage"],["pelvises","n_pelvis"]];};
$f.whois=function(m,v_p){v_p=$int(v_p);
return $at(["You","Petunia","Atticus"],v_p);};
$f.begin=function(m,){let v_k,v_i,v_h,v_p,v_a,v_c;
$f.tablestart(m);
v_k=[];
for(let _z1=(v_i=0,47),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){$call(v_k,"push",$mod(v_i,12));
}
$f.shuffle(m,v_k);
v_h=[];
for(let _z2=(v_p=0,2),_s2=1;_s2<0?v_p>=_z2:v_p<=_z2;v_p+=_s2){v_a=[];
for(let _z3=(v_i=0,11),_s3=1;_s3<0?v_i>=_z3:v_i<=_z3;v_i+=_s3){$call(v_a,"push",0);
}
for(let _z4=(v_i=1,6),_s4=1;_s4<0?v_i>=_z4:v_i<=_z4;v_i+=_s4){v_c=$call(v_k,"pop");
$put(v_a,v_c,($at(v_a,v_c)+1));
}
$call(v_h,"push",v_a);
}
m.s={"h":v_h,"k":v_k,"b":[[],[],[]],"turn":0,"stage":"kind","kind":0,"note":"You first. What are you collecting?","mem":[]};
for(let _z5=(v_p=0,2),_s5=1;_s5<0?v_p>=_z5:v_p<=_z5;v_p+=_s5){$f.sets(m,v_p);
}
$f.show(m);
};
$f.hand=function(m,v_p){v_p=$int(v_p);let v_n,v_c;
v_n=0;
for(const _e6 of $each($at($get(m.s,"h"),v_p))){v_c=_e6;v_n=(v_n+v_c);
}
return $int(v_n);};
$f.sets=function(m,v_p){v_p=$int(v_p);let v_t,v_i;
v_t="";
for(let _z7=(v_i=0,11),_s7=1;_s7<0?v_i>=_z7:v_i<=_z7;v_i+=_s7){if($eq($at($at($get(m.s,"h"),v_p),v_i),4)){$put($at($get(m.s,"h"),v_p),v_i,0);
$call($at($get(m.s,"b"),v_p),"push",v_i);
$f.sfx(m,"win");
if($eq(v_p,0)){v_t=(((v_t+" That's all four ")+$at($at($f.organs(m),v_i),0))+"!");
}else{v_t=(((((v_t+" ")+$f.whois(m,v_p))+" has all four ")+$at($at($f.organs(m),v_i),0))+".");
}
}
}
return v_t;};
$f.show=function(m,){let v_o,v_p,v_x,v_face,v_i,v_have,v_x0,v_j;
$f.fresh(m);
v_o=$f.organs(m);
for(let _z8=(v_p=1,2),_s8=1;_s8<0?v_p>=_z8:v_p<=_z8;v_p+=_s8){v_x=90;
if($eq(v_p,2)){v_x=1430;
}
v_face="petunia_normal";
if($eq(v_p,2)){v_face="atticus_normal";
}
if($eq($get(m.s,"turn"),v_p)){v_face=$call(v_face,"replace","normal","happy");
}
$f.im(m,v_face,250,264,(v_x+75),40);
$f.tx(m,$f.whois(m,v_p),v_x,306,400,50,"center","0xF2C35AFF");
$f.tx(m,($f.st(m,$f.hand(m,v_p))+" in hand"),v_x,366,400,38,"center","0xF0E2C0FF");
for(let _z9=(v_i=0,($call($at($get(m.s,"b"),v_p),"count")-1)),_s9=1;_s9<0?v_i>=_z9:v_i<=_z9;v_i+=_s9){$f.im(m,$at($at(v_o,$at($at($get(m.s,"b"),v_p),v_i)),1),76,76,((v_x+8)+(($mod(v_i,5))*78)),(424+(($div(v_i,5))*80)));
}
if(($eq($get(m.s,"stage"),"who")&&($f.hand(m,v_p)>0))){$f.opt(m,("p"+$f.st(m,v_p)),("Ask "+$f.whois(m,v_p)),(v_x+20),30,360,380);
}
}
$f.im(m,"k_paper",880,380,520,50);
$f.para(m,$get(m.s,"note"),560,75,800,330,46,"center","0x2A1408FF");
$f.tx(m,($f.st(m,$call($get(m.s,"k"),"count"))+" left in the jar"),520,440,880,38,"center","0xF0E2C0FF");
for(let _z10=(v_i=0,($call($at($get(m.s,"b"),0),"count")-1)),_s10=1;_s10<0?v_i>=_z10:v_i<=_z10;v_i+=_s10){$f.im(m,$at($at(v_o,$at($at($get(m.s,"b"),0),v_i)),1),76,76,(530+(v_i*78)),500);
}
v_have=[];
for(let _z11=(v_i=0,11),_s11=1;_s11<0?v_i>=_z11:v_i<=_z11;v_i+=_s11){if(($at($at($get(m.s,"h"),0),v_i)>0)){$call(v_have,"push",v_i);
}
}
v_x0=(960-($call(v_have,"count")*78));
for(let _z12=(v_j=0,($call(v_have,"count")-1)),_s12=1;_s12<0?v_j>=_z12:v_j<=_z12;v_j+=_s12){v_i=$at(v_have,v_j);
v_x=(v_x0+(v_j*156));
$f.slab(m,m.lay,(v_x+4),620,148,230,"0xF7EFDCFF");
$f.im(m,$at($at(v_o,v_i),1),128,128,(v_x+14),640);
$f.bold(m,("x"+$f.st(m,$at($at($get(m.s,"h"),0),v_i))),(v_x+4),780,148,46,"center","0x15100DFF");
if($eq($get(m.s,"stage"),"kind")){$f.opt(m,("k"+$f.st(m,v_i)),((($at($at(v_o,v_i),0)+" (")+$f.st(m,$at($at($get(m.s,"h"),0),v_i)))+")"),(v_x+4),620,148,230,"main",$at($at(v_o,v_i),1));
}
}
if($eq($get(m.s,"stage"),"who")){$f.btn(m,"back","Ask for something else",720,880,480);
}
if($eq($get(m.s,"stage"),"go")){$f.btn(m,"go","Go on",800,880,320,"main");
}
$f.setscore(m,$call($at($get(m.s,"b"),0),"count"));
$f.ready(m);
};
$f.asks=function(m,v_p,v_q,v_i){v_p=$int(v_p);v_q=$int(v_q);v_i=$int(v_i);let v_o,v_n,v_t,v_said,v_c;
v_o=$at($at($f.organs(m),v_i),0);
v_n=$at($at($get(m.s,"h"),v_q),v_i);
$call($get(m.s,"mem"),"push",[v_p,v_i]);
if(($call($get(m.s,"mem"),"count")>5)){$call($get(m.s,"mem"),"shift");
}
v_t=((((($f.whois(m,v_p)+" asked ")+$f.whois(m,v_q))+" for ")+v_o)+". ");
if($eq(v_p,0)){v_t="";
}
if($eq(v_q,0)){v_t=((($f.whois(m,v_p)+" asked for your ")+v_o)+". ");
}
if((v_n>0)){$put($at($get(m.s,"h"),v_q),v_i,0);
$put($at($get(m.s,"h"),v_p),v_i,($at($at($get(m.s,"h"),v_p),v_i)+v_n));
$f.sfx(m,"catch");
$set(m.s,"again",true);
if($eq(v_p,0)){v_t=((($f.whois(m,v_q)+" hands over ")+$f.howmany(m,v_n))+". Go again.");
}else{if($eq(v_q,0)){v_t=(((((v_t+"You gave up ")+$f.howmany(m,v_n))+". Another turn for ")+$f.whois(m,v_p))+".");
}else{v_t=(((v_t+"Got ")+$f.howmany(m,v_n))+", and goes again.");
}
}
}else{$set(m.s,"again",false);
$f.sfx(m,"no");
v_said=$at(["Not one.","None whatever.","Go fish."],($f.rnd(m,3)-1));
if($eq(v_p,0)){v_t=((($f.whois(m,v_q)+" says: ")+v_said)+" ");
}else{v_t=((v_t+v_said)+" ");
}
if(($call($get(m.s,"k"),"count")>0)){v_c=$call($get(m.s,"k"),"pop");
$put($at($get(m.s,"h"),v_p),v_c,($at($at($get(m.s,"h"),v_p),v_c)+1));
if($eq(v_p,0)){v_t=(((v_t+"You drew from the jar and got ")+$at($at($f.organs(m),v_c),0))+".");
if($eq(v_c,v_i)){$set(m.s,"again",true);
v_t=(v_t+" Just what you asked for! Go again.");
}
}else{if($eq(v_c,v_i)){$set(m.s,"again",true);
v_t=(((v_t+"But the jar had one, so ")+$f.whois(m,v_p))+" goes again.");
}
}
}
}
return (v_t+$f.sets(m,v_p));};
$f.howmany=function(m,v_n){v_n=$int(v_n);
return $at(["none","one","two","three"],v_n);};
$f.refill=function(m,v_p){v_p=$int(v_p);let v_i,v_c,v_z;
if(($f.hand(m,v_p)>0)){return;}
for(let _z13=(v_i=1,5),_s13=1;_s13<0?v_i>=_z13:v_i<=_z13;v_i+=_s13){if(($call($get(m.s,"k"),"count")>0)){v_c=$call($get(m.s,"k"),"pop");
$put($at($get(m.s,"h"),v_p),v_c,($at($at($get(m.s,"h"),v_p),v_c)+1));
}
}
v_z=$f.sets(m,v_p);
};
$f.pass=function(m,){let v_done,v_p,v_a,v_b,v_c,v_w,v_g;
v_done=0;
for(let _z14=(v_p=0,2),_s14=1;_s14<0?v_p>=_z14:v_p<=_z14;v_p+=_s14){v_done=(v_done+$call($at($get(m.s,"b"),v_p),"count"));
}
if($eq(v_done,12)){v_a=$call($at($get(m.s,"b"),0),"count");
v_b=$call($at($get(m.s,"b"),1),"count");
v_c=$call($at($get(m.s,"b"),2),"count");
$f.setscore(m,v_a);
v_w=(((((("You, Petunia and Atticus: "+$f.st(m,v_a))+", ")+$f.st(m,v_b))+" and ")+$f.st(m,v_c))+".");
if(((v_a>v_b)&&(v_a>v_c))){$f.over(m,"You win",(v_w+" Petunia wants to see your sleeves."));
}else{if(((v_a>=v_b)&&(v_a>=v_c))){$f.over(m,"A tie",(v_w+" Nobody's speaking."));
}else{if((v_b>v_c)){$f.over(m,"Petunia wins",(v_w+" She's very gracious about it for a minute."));
}else{if((v_c>v_b)){$f.over(m,"Atticus wins",(v_w+" He's tipping his hat to everyone."));
}else{$f.over(m,"Ghosts win",(v_w+" They're insufferable."));
}
}
}
}
return;}
if(!$get(m.s,"again")){$set(m.s,"turn",$mod((($get(m.s,"turn")+1)),3));
}
for(let _z15=(v_g=1,3),_s15=1;_s15<0?v_g>=_z15:v_g<=_z15;v_g+=_s15){$f.refill(m,$get(m.s,"turn"));
if($eq($f.hand(m,$get(m.s,"turn")),0)){$set(m.s,"turn",$mod((($get(m.s,"turn")+1)),3));
}
}
if($eq($get(m.s,"turn"),0)){$set(m.s,"stage","kind");
}else{$set(m.s,"stage","go");
}
};
$f.choose=function(m,v_id){let v_p,v_q,v_have,v_i,v_e;
if($eq(v_id,"back")){$set(m.s,"stage","kind");
$set(m.s,"note","All right. What are you collecting?");
}else{if($eq($call(v_id,"left",1),"k")){$set(m.s,"kind",$f.int(m,$f.val(m,$call(v_id,"mid",1))));
$set(m.s,"stage","who");
$f.sfx(m,"tap");
$set(m.s,"note",(("Who do you want to ask for "+$at($at($f.organs(m),$get(m.s,"kind")),0))+"?"));
if(($eq($f.hand(m,1),0)&&$eq($f.hand(m,2),0))){$set(m.s,"note",$f.asks(m,0,1,$get(m.s,"kind")));
$f.pass(m);
}
}else{if($eq($call(v_id,"left",1),"p")){$set(m.s,"note",$f.asks(m,0,$f.int(m,$f.val(m,$call(v_id,"mid",1))),$get(m.s,"kind")));
$f.pass(m);
}else{if($eq(v_id,"go")){v_p=$get(m.s,"turn");
v_q=(3-v_p);
if(($eq($f.rnd(m,2),1)||$eq($f.hand(m,v_q),0))){v_q=0;
}
if($eq($f.hand(m,v_q),0)){v_q=(3-v_p);
}
v_have=[];
for(let _z16=(v_i=0,11),_s16=1;_s16<0?v_i>=_z16:v_i<=_z16;v_i+=_s16){if(($at($at($get(m.s,"h"),v_p),v_i)>0)){$call(v_have,"push",v_i);
}
}
v_i=$at(v_have,($f.rnd(m,$call(v_have,"count"))-1));
for(const _e17 of $each($get(m.s,"mem"))){v_e=_e17;if((((!$eq($at(v_e,0),v_p)&&($at($at($get(m.s,"h"),v_p),$at(v_e,1))>0))&&($f.hand(m,$at(v_e,0))>0))&&($f.rnd(m,3)>1))){v_q=$at(v_e,0);
v_i=$at(v_e,1);
}
}
$set(m.s,"note",$f.asks(m,v_p,v_q,v_i));
$f.pass(m);
}
}
}
}
if($eq(m.phase,"play")){$f.show(m);
}
};
$f.cue=function(m,v_what,v_arg){
};
};
Roku.code["lantern.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"quick":true,"id":"lantern","name":"The Lantern","unit":"Tunnels","back":"bg_stone.jpg","how":(("You're under the house with one lantern, and it's burning down. Find the key, then the door."+$f.chr(m,10))+"Oil brightens it. Rats blow it out.")};};
$f.begin=function(m,){
m.deep=0;
$f.setlives(m,3);
$f.dig(m);
};
$f.gx=function(m,v_c){v_c=$int(v_c);
return $int((176+(v_c*112)));};
$f.gy=function(m,v_r){v_r=$int(v_r);
return $int((92+(v_r*112)));};
$f.dig=function(m,){let v_w,v_r,v_row,v_c,v_stack,v_p,v_ways,v_d,v_i,v_n,v_t;
$f.wipe(m);
m.deep=(m.deep+1);
v_w=[];
for(let _z1=(v_r=0,8),_s1=1;_s1<0?v_r>=_z1:v_r<=_z1;v_r+=_s1){v_row=[];
for(let _z2=(v_c=0,14),_s2=1;_s2<0?v_c>=_z2:v_c<=_z2;v_c+=_s2){$call(v_row,"push",1);
}
$call(v_w,"push",v_row);
}
v_stack=[[1,1]];
$put($at(v_w,1),1,0);
while(($call(v_stack,"count")>0)){v_p=$at(v_stack,($call(v_stack,"count")-1));
v_ways=[];
for(const _e3 of $each([[0,2],[0,(-2)],[2,0],[(-2),0]])){v_d=_e3;v_r=($at(v_p,0)+$at(v_d,0));
v_c=($at(v_p,1)+$at(v_d,1));
if(((((v_r>0)&&(v_r<8))&&(v_c>0))&&(v_c<14))){if($eq($at($at(v_w,v_r),v_c),1)){$call(v_ways,"push",v_d);
}
}
}
if($eq($call(v_ways,"count"),0)){$call(v_stack,"pop");
}else{v_d=$at(v_ways,($f.rnd(m,$call(v_ways,"count"))-1));
$put($at(v_w,($at(v_p,0)+$div($at(v_d,0),2))),($at(v_p,1)+$div($at(v_d,1),2)),0);
$put($at(v_w,($at(v_p,0)+$at(v_d,0))),($at(v_p,1)+$at(v_d,1)),0);
$call(v_stack,"push",[($at(v_p,0)+$at(v_d,0)),($at(v_p,1)+$at(v_d,1))]);
}
}
for(let _z4=(v_i=1,40),_s4=1;_s4<0?v_i>=_z4:v_i<=_z4;v_i+=_s4){v_r=$f.rnd(m,7);
v_c=$f.rnd(m,13);
if(($eq($at($at(v_w,v_r),v_c),1)&&(v_i<30))){if(((((($eq($at($at(v_w,v_r),(v_c-1)),0)&&$eq($at($at(v_w,v_r),(v_c+1)),0))&&$eq($at($at(v_w,(v_r-1)),v_c),1))&&$eq($at($at(v_w,(v_r+1)),v_c),1)))||(((($eq($at($at(v_w,(v_r-1)),v_c),0)&&$eq($at($at(v_w,(v_r+1)),v_c),0))&&$eq($at($at(v_w,v_r),(v_c-1)),1))&&$eq($at($at(v_w,v_r),(v_c+1)),1))))){$put($at(v_w,v_r),v_c,0);
}
}
}
m.w=v_w;
for(let _z5=(v_r=0,8),_s5=1;_s5<0?v_r>=_z5:v_r<=_z5;v_r+=_s5){v_c=0;
while((v_c<15)){v_n=0;
while(((v_c+v_n)<15)){if($eq($at($at(v_w,v_r),(v_c+v_n)),0)){break;}
v_n=(v_n+1);
}
if((v_n>0)){$f.slab(m,m.field,($f.gx(m,v_c)-56),($f.gy(m,v_r)-56),(v_n*112),112,"0x4E4658FF");
$f.slab(m,m.field,($f.gx(m,v_c)-56),($f.gy(m,v_r)+40),(v_n*112),16,"0x2A2532FF");
}
v_c=((v_c+v_n)+1);
}
}
m.me={"r":1,"c":1,"node":null};
m.taken={"1,1":true};
m.door=$f.item(m,"g_door",104,104,9);
v_n=(1+$div(m.deep,2));
if((v_n>3)){v_n=3;
}
m.keys=[];
for(let _z6=(v_i=1,v_n),_s6=1;_s6<0?v_i>=_z6:v_i<=_z6;v_i+=_s6){$call(m.keys,"push",$f.item(m,"g_key",90,60,4));
}
m.need=v_n;
m.oil=[];
for(let _z7=(v_i=1,3),_s7=1;_s7<0?v_i>=_z7:v_i<=_z7;v_i+=_s7){$call(m.oil,"push",$f.item(m,"g_oil",64,80,2));
}
m.rats=[];
v_n=(1+m.deep);
if((v_n>6)){v_n=6;
}
for(let _z8=(v_i=1,v_n),_s8=1;_s8<0?v_i>=_z8:v_i<=_z8;v_i+=_s8){v_t=$f.item(m,"g_rat",92,64,6);
$set(v_t,"t",($f.rnd(m,10)/10));
$set(v_t,"dr",0);
$set(v_t,"dc",1);
$call(m.rats,"push",v_t);
}
$set(m.me,"node",$f.spr(m,"petunia_normal",110,116,($f.gx(m,1)-55),($f.gy(m,1)-66)));
m.dark=$f.spr(m,"g_dark",3840,2160,0,0);
m.edge=[];
for(let _z9=(v_i=0,3),_s9=1;_s9<0?v_i>=_z9:v_i<=_z9;v_i+=_s9){$call(m.edge,"push",$f.slab(m,m.field,0,0,10,10,"0x06050AFF"));
}
m.glow=1.0;
m.safe=1.0;
$f.say(m,(("Tunnel "+$f.st(m,m.deep))+". Mind your head."));
$f.shade(m);
};
$f.item=function(m,v_n,v_w,v_h,v_far){v_w=$int(v_w);v_h=$int(v_h);v_far=$int(v_far);let v_i,v_r,v_c,v_k;
for(let _z10=(v_i=1,600),_s10=1;_s10<0?v_i>=_z10:v_i<=_z10;v_i+=_s10){v_r=$f.rnd(m,7);
v_c=$f.rnd(m,13);
v_k=(($f.st(m,v_r)+",")+$f.st(m,v_c));
if((($eq($at($at(m.w,v_r),v_c),0)&&!$call(m.taken,"doesexist",v_k))&&(($f.abs(m,(v_r-1))+$f.abs(m,(v_c-1)))>=v_far))){$put(m.taken,v_k,true);
return {"r":v_r,"c":v_c,"off":false,"node":$f.spr(m,v_n,v_w,v_h,($f.gx(m,v_c)-(v_w/2)),($f.gy(m,v_r)-(v_h/2)))};}
}
return {"r":7,"c":13,"off":false,"node":$f.spr(m,v_n,v_w,v_h,($f.gx(m,13)-(v_w/2)),($f.gy(m,7)-(v_h/2)))};};
$f.shade=function(m,){let v_p,v_x,v_y,v_w,v_h,v_l,v_t;
v_p=$get($get(m.me,"node"),"translation");
v_x=($at(v_p,0)+55);
v_y=($at(v_p,1)+60);
v_w=(3840*m.glow);
v_h=(2160*m.glow);
$set(m.dark,"width",v_w);
$set(m.dark,"height",v_h);
$set(m.dark,"translation",[(v_x-(v_w/2)),(v_y-(v_h/2))]);
v_l=(v_x-(v_w/2));
v_t=(v_y-(v_h/2));
$f.edge(m,0,0,0,(v_l+2),1080);
$f.edge(m,1,((v_l+v_w)-2),0,((1922-v_l)-v_w),1080);
$f.edge(m,2,0,0,1920,(v_t+2));
$f.edge(m,3,0,((v_t+v_h)-2),1920,((1082-v_t)-v_h));
};
$f.edge=function(m,v_i,v_x,v_y,v_w,v_h){v_i=$int(v_i);let v_e;
v_e=$at(m.edge,v_i);
$set(v_e,"visible",(((v_w>0)&&(v_h>0))));
if(!$get(v_e,"visible")){return;}
$set(v_e,"translation",[v_x,v_y]);
$set(v_e,"width",v_w);
$set(v_e,"height",v_h);
};
$f.press=function(m,v_k){let v_r,v_c,v_o;
v_r=$get(m.me,"r");
v_c=$get(m.me,"c");
if($eq(v_k,"left")){v_c=(v_c-1);
}
if($eq(v_k,"right")){v_c=(v_c+1);
}
if($eq(v_k,"up")){v_r=(v_r-1);
}
if($eq(v_k,"down")){v_r=(v_r+1);
}
if(($eq($at($at(m.w,v_r),v_c),1)||(($eq(v_r,$get(m.me,"r"))&&$eq(v_c,$get(m.me,"c")))))){return;}
$set(m.me,"r",v_r);
$set(m.me,"c",v_c);
$f.glide(m,$get(m.me,"node"),($f.gx(m,v_c)-55),($f.gy(m,v_r)-66),0.13);
for(const _e11 of $each(m.oil)){v_o=_e11;if(((!$get(v_o,"off")&&$eq($get(v_o,"r"),v_r))&&$eq($get(v_o,"c"),v_c))){$set(v_o,"off",true);
$set($get(v_o,"node"),"visible",false);
m.glow=(m.glow+0.45);
if((m.glow>1.3)){m.glow=1.3;
}
$f.sfx(m,"catch");
$f.say(m,"Oil. That's better.");
}
}
for(const _e12 of $each(m.keys)){v_o=_e12;if(((!$get(v_o,"off")&&$eq($get(v_o,"r"),v_r))&&$eq($get(v_o,"c"),v_c))){$set(v_o,"off",true);
$set($get(v_o,"node"),"visible",false);
m.need=(m.need-1);
$f.sfx(m,"win");
if($eq(m.need,0)){$f.say(m,"A key! Now the door.");
}else{$f.say(m,(("A key. "+$f.st(m,m.need))+" more."));
}
}
}
if(($eq($get(m.door,"r"),v_r)&&$eq($get(m.door,"c"),v_c))){if((m.need>0)){$f.sfx(m,"no");
$f.say(m,"Locked.");
}else{$f.sfx(m,"win");
$f.setscore(m,(m.score+1));
$f.dig(m);
}
}
};
$f.cue=function(m,v_what,v_arg){
};
$f.frame=function(m,v_dt){let v_t,v_ways,v_d;
if((m.safe>0)){m.safe=(m.safe-v_dt);
}
m.glow=(m.glow-($f.clk(m,v_dt)*((0.014+(m.deep*0.001)))));
for(const _e14 of $each(m.rats)){v_t=_e14;$set(v_t,"t",($get(v_t,"t")-v_dt));
if(($get(v_t,"t")<=0)){$set(v_t,"t",0.55);
v_ways=[];
for(const _e13 of $each([[0,1],[0,(-1)],[1,0],[(-1),0]])){v_d=_e13;if(($eq($at($at(m.w,($get(v_t,"r")+$at(v_d,0))),($get(v_t,"c")+$at(v_d,1))),0)&&!(($eq($at(v_d,0),(0-$get(v_t,"dr")))&&$eq($at(v_d,1),(0-$get(v_t,"dc"))))))){$call(v_ways,"push",v_d);
}
}
if($eq($call(v_ways,"count"),0)){$call(v_ways,"push",[(0-$get(v_t,"dr")),(0-$get(v_t,"dc"))]);
}
v_d=$at(v_ways,($f.rnd(m,$call(v_ways,"count"))-1));
$set(v_t,"dr",$at(v_d,0));
$set(v_t,"dc",$at(v_d,1));
if($eq($at($at(m.w,($get(v_t,"r")+$at(v_d,0))),($get(v_t,"c")+$at(v_d,1))),0)){$set(v_t,"r",($get(v_t,"r")+$at(v_d,0)));
$set(v_t,"c",($get(v_t,"c")+$at(v_d,1)));
}
$f.glide(m,$get(v_t,"node"),($f.gx(m,$get(v_t,"c"))-46),($f.gy(m,$get(v_t,"r"))-28),0.5);
}
if((((m.safe<=0)&&$eq($get(v_t,"r"),$get(m.me,"r")))&&$eq($get(v_t,"c"),$get(m.me,"c")))){m.safe=1.5;
m.glow=(m.glow-0.28);
$f.sfx(m,"hit");
$f.say(m,"A rat! It nearly had the flame.");
}
}
if((m.glow<0.34)){m.glow=0.95;
if($f.hurt(m,"Pitch black. You find one more match.")){$f.over(m,"Lights out",(("You got through "+$f.st(m,m.score))+" tunnels."));
return;}
}
$f.shade(m);
};
};
Roku.code["mahjong.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"calm":true,"id":"mahjong","name":"Petunia's Mahjong","unit":"Pairs","back":"bg_cloth.jpg","how":(("Find two tiles that match and take them away. A tile is loose if nothing's on top of it and its left or right side is free."+$f.chr(m,10))+"Your phone shows only the loose ones. Every table can be finished, and Petunia has something to say about the pieces.")};};
$f.faces=function(m,){
return [["brain","s_brain"],["eyeball","s_eyeball"],["heart","s_heart"],["kidneys","s_kidneys"],["liver","s_liver"],["lungs","s_lungs"],["skull","s_skull"],["stomach","s_stomach"],["key","g_key"],["bat","g_bat"],["rat","g_rat"],["hat","g_hat"],["blue bottle","g_bottle1"],["gold bottle","g_bottle3"],["candle","p_candle"],["bone hand","n_hand"],["teacup","p_tea"],["feather","p_feather"]];};
$f.chat=function(m,){
return ["She says hers is in a jar somewhere.","She says they're better with company.","She's fond of a good heart. She has several.","She says you only need the one.","She says that's the heaviest thing in the drawer.","She says they float. She's checked.","She says she knew him.","She asks if anyone's having the rest of that.","She's been looking for that key since March.","She says he's called Edmund.","She says don't tell the cats.","She says Atticus is looking for that.","She says don't drink it.","She says you can drink that one.","She says put it back lit.","She shook it, to be polite.","She says that's her cup.","She says that's off her good hat."];};
$f.places=function(m,){let v_o,v_r,v_c;
v_o=[];
for(let _z1=(v_r=0,3),_s1=1;_s1<0?v_r>=_z1:v_r<=_z1;v_r+=_s1){for(let _z2=(v_c=0,11),_s2=1;_s2<0?v_c>=_z2:v_c<=_z2;v_c+=_s2){$call(v_o,"push",[(v_c*2),(v_r*2),0]);
}
}
for(let _z3=(v_r=0,2),_s3=1;_s3<0?v_r>=_z3:v_r<=_z3;v_r+=_s3){for(let _z4=(v_c=0,5),_s4=1;_s4<0?v_c>=_z4:v_c<=_z4;v_c+=_s4){$call(v_o,"push",[(6+(v_c*2)),(1+(v_r*2)),1]);
}
}
for(let _z5=(v_r=0,1),_s5=1;_s5<0?v_r>=_z5:v_r<=_z5;v_r+=_s5){for(let _z6=(v_c=0,2),_s6=1;_s6<0?v_c>=_z6:v_c<=_z6;v_c+=_s6){$call(v_o,"push",[(9+(v_c*2)),(2+(v_r*2)),2]);
}
}
return v_o;};
$f.loose=function(m,v_i,v_t){v_i=$int(v_i);let v_a,v_left,v_right,v_j,v_b,v_dy;
if(($at(v_t,v_i)<0)){return false;}
v_a=$at(m.spots,v_i);
v_left=false;
v_right=false;
for(let _z7=(v_j=0,71),_s7=1;_s7<0?v_j>=_z7:v_j<=_z7;v_j+=_s7){if((($at(v_t,v_j)>=0)&&!$eq(v_j,v_i))){v_b=$at(m.spots,v_j);
v_dy=$f.abs(m,($at(v_b,1)-$at(v_a,1)));
if((($eq($at(v_b,2),($at(v_a,2)+1))&&($f.abs(m,($at(v_b,0)-$at(v_a,0)))<2))&&(v_dy<2))){return false;}
if(($eq($at(v_b,2),$at(v_a,2))&&(v_dy<2))){if($eq($at(v_b,0),($at(v_a,0)-2))){v_left=true;
}
if($eq($at(v_b,0),($at(v_a,0)+2))){v_right=true;
}
}
}
}
return !((v_left&&v_right));};
$f.dealout=function(m,v_which,v_kinds){let v_go,v_t,v_i,v_f,v_stuck,v_k,v_free;
for(let _z8=(v_go=1,60),_s8=1;_s8<0?v_go>=_z8:v_go<=_z8;v_go+=_s8){v_t=[];
for(let _z9=(v_i=0,71),_s9=1;_s9<0?v_i>=_z9:v_i<=_z9;v_i+=_s9){$call(v_t,"push",(-1));
}
for(const _e10 of $each(v_which)){v_i=_e10;$put(v_t,v_i,0);
}
v_f=[];
for(let _z11=(v_i=0,71),_s11=1;_s11<0?v_i>=_z11:v_i<=_z11;v_i+=_s11){$call(v_f,"push",(-1));
}
v_stuck=false;
for(const _e13 of $each(v_kinds)){v_k=_e13;v_free=[];
for(const _e12 of $each(v_which)){v_i=_e12;if($f.loose(m,v_i,v_t)){$call(v_free,"push",v_i);
}
}
if(($call(v_free,"count")<2)){v_stuck=true;
break;}
$f.shuffle(m,v_free);
$put(v_f,$at(v_free,0),v_k);
$put(v_f,$at(v_free,1),v_k);
$put(v_t,$at(v_free,0),(-1));
$put(v_t,$at(v_free,1),(-1));
}
if(!v_stuck){return v_f;}
}
return null;};
$f.begin=function(m,){
$f.tablestart(m);
m.spots=$f.places(m);
m.tables=0;
$f.lay(m,0);
};
$f.lay=function(m,v_n){v_n=$int(v_n);let v_k,v_i,v_f;
v_k=[];
for(let _z14=(v_i=0,35),_s14=1;_s14<0?v_i>=_z14:v_i<=_z14;v_i+=_s14){$call(v_k,"push",$mod(v_i,18));
}
$f.shuffle(m,v_k);
v_f=$f.dealout(m,$f.range(m,72),v_k);
m.s={"t":v_f,"a":(-1),"n":v_n};
m.past=[];
m.hint=[];
$f.say(m,"Any two alike. No hurry, she's got nowhere to be.");
$f.show(m);
};
$f.show=function(m,){let v_fc,v_w,v_h,v_x0,v_y0,v_left,v_z,v_i,v_a,v_k,v_x,v_y,v_free,v_p,v_q,v_j,v_o;
$f.fresh(m);
v_fc=$f.faces(m);
v_w=124;
v_h=150;
v_x0=200;
v_y0=90;
v_left=0;
for(let _z15=(v_z=0,2),_s15=1;_s15<0?v_z>=_z15:v_z<=_z15;v_z+=_s15){for(let _z16=(v_i=0,71),_s16=1;_s16<0?v_i>=_z16:v_i<=_z16;v_i+=_s16){v_a=$at(m.spots,v_i);
v_k=$at($get(m.s,"t"),v_i);
if(($eq($at(v_a,2),v_z)&&(v_k>=0))){v_left=(v_left+1);
v_x=((v_x0+(($at(v_a,0)*v_w)/2))-(v_z*9));
v_y=((v_y0+(($at(v_a,1)*v_h)/2))-(v_z*13));
v_free=$f.loose(m,v_i,$get(m.s,"t"));
v_p=$f.im(m,"k_tile",126,162,v_x,v_y);
v_q=$f.im(m,$at($at(v_fc,v_k),1),92,92,(v_x+17),(v_y+26));
if(!v_free){$set(v_p,"blendcolor","0xB4AFA6FF");
$set(v_q,"opacity",0.75);
}
if($eq(v_i,$get(m.s,"a"))){$set(v_p,"blendcolor","0xFFD873FF");
}
for(const _e17 of $each(m.hint)){v_j=_e17;if($eq(v_j,v_i)){$set(v_p,"blendcolor","0x9FE8A8FF");
}
}
if(v_free){$f.opt(m,("t"+$f.st(m,v_i)),$at($at(v_fc,v_k),0),v_x,v_y,126,146,"main",$at($at(v_fc,v_k),1));
}
}
}
}
$f.im(m,"petunia_normal",190,200,20,790);
$f.btn(m,"hint","Show me a pair",330,880,330);
$f.btn(m,"mix","Mix them up",690,880,300);
if(($call(m.past,"count")>0)){$f.btn(m,"undo","Undo",1020,880,240);
}
$f.tx(m,($f.st(m,v_left)+" tiles left"),1320,898,380,42,"center","0xF0E2C0FF");
$f.setscore(m,$get(m.s,"n"));
m.free=[];
for(const _e18 of $each(m.opts)){v_o=_e18;if($eq($get(v_o,"g"),"main")){$call(m.free,"push",$f.int(m,$f.val(m,$call($get(v_o,"id"),"mid",1))));
}
}
$f.ready(m);
};
$f.pair=function(m,){let v_i,v_j;
for(let _z19=(v_i=0,($call(m.free,"count")-2)),_s19=1;_s19<0?v_i>=_z19:v_i<=_z19;v_i+=_s19){for(let _z20=(v_j=(v_i+1),($call(m.free,"count")-1)),_s20=1;_s20<0?v_j>=_z20:v_j<=_z20;v_j+=_s20){if($eq($at($get(m.s,"t"),$at(m.free,v_i)),$at($get(m.s,"t"),$at(m.free,v_j)))){return [$at(m.free,v_i),$at(m.free,v_j)];}
}
}
return [];};
$f.mix=function(m,){let v_which,v_k,v_seen,v_i,v_q,v_f;
v_which=[];
v_k=[];
v_seen={};
for(let _z21=(v_i=0,71),_s21=1;_s21<0?v_i>=_z21:v_i<=_z21;v_i+=_s21){if(($at($get(m.s,"t"),v_i)>=0)){$call(v_which,"push",v_i);
v_q=("k"+$f.st(m,$at($get(m.s,"t"),v_i)));
if($eq($at(v_seen,v_q),null)){$put(v_seen,v_q,true);
}else{$call(v_seen,"delete",v_q);
$call(v_k,"push",$at($get(m.s,"t"),v_i));
}
}
}
$f.shuffle(m,v_k);
v_f=$f.dealout(m,v_which,v_k);
if($eq(v_f,null)){$f.say(m,"These few won't mix any better. Undo might help.");
return;}
$f.keep(m);
$set(m.s,"t",v_f);
$set(m.s,"a",(-1));
$f.say(m,"She's stirred them with a spoon.");
$f.show(m);
};
$f.choose=function(m,v_id){let v_i,v_k,v_b,v_left,v_c,v_n;
m.hint=[];
if($eq(v_id,"hint")){m.hint=$f.pair(m);
if($eq($call(m.hint,"count"),2)){$f.say(m,(("The two green ones: "+$at($at($f.faces(m),$at($get(m.s,"t"),$at(m.hint,0))),0))+"."));
}else{$f.say(m,"No pairs loose. Mix them up.");
}
$f.show(m);
return;}else{if($eq(v_id,"mix")){$f.mix(m);
return;}
}
v_i=$f.int(m,$f.val(m,$call(v_id,"mid",1)));
v_k=$at($get(m.s,"t"),v_i);
if($eq($get(m.s,"a"),v_i)){$set(m.s,"a",(-1));
$f.sfx(m,"tap");
$f.say(m,"Put back.");
}else{if(($get(m.s,"a")<0)){$set(m.s,"a",v_i);
$f.sfx(m,"tap");
$f.say(m,(("The "+$at($at($f.faces(m),v_k),0))+". Now its match."));
}else{if($eq($at($get(m.s,"t"),$get(m.s,"a")),v_k)){v_b=$get(m.s,"a");
$set(m.s,"a",(-1));
$f.keep(m);
$put($get(m.s,"t"),v_i,(-1));
$put($get(m.s,"t"),v_b,(-1));
$set(m.s,"n",($get(m.s,"n")+1));
$f.sfx(m,("n"+$f.st(m,$mod(v_k,4))));
$f.say(m,("Two of those gone. "+$at($f.chat(m),v_k)));
v_left=0;
for(const _e22 of $each($get(m.s,"t"))){v_c=_e22;if((v_c>=0)){v_left=(v_left+1);
}
}
if($eq(v_left,0)){$f.sfx(m,"win");
m.tables=(m.tables+1);
v_n=$get(m.s,"n");
$f.lay(m,v_n);
$f.say(m,"You cleared the whole table. She's laid another.");
return;}
}else{$set(m.s,"a",v_i);
$f.sfx(m,"tap");
$f.say(m,(("Not a match, so now you're holding the "+$at($at($f.faces(m),v_k),0))+"."));
}
}
}
$f.show(m);
if($eq($call($f.pair(m),"count"),0)){$f.say(m,"No pairs loose. Mix them up, or undo.");
}
};
$f.cue=function(m,v_what,v_arg){
};
};
Roku.code["mantel.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"quick":true,"id":"mantel","name":"Cat on the Mantel","unit":"Saved","back":"bg_mantel.jpg","how":"Vesalius is clearing the mantel, one thing at a time. Left and right to get the cushion underneath."};};
$f.begin=function(m,){let v_i,v_t;
m.kinds=[["g_vase",100,130],["g_clock",110,130],["p_heart-jar",76,140],["s_skull",110,110],["p_candle",110,130],["p_tea",130,110],["g_books",150,115],["p_eyeball-jar",76,140]];
m.things=[];
for(let _z1=(v_i=0,4),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){v_t={"lane":v_i,"x":(300+(v_i*330)),"node":$f.spr(m,"g_vase",100,130,0,0),"y":0.0,"v":0.0,"state":"shelf","t":0.0,"w":0,"h":0};
$call(m.things,"push",v_t);
$f.stock(m,v_t);
}
m.ves={"l":$f.reel(m,$f.frames(m,"ves_l",8),374,240),"r":$f.reel(m,$f.frames(m,"ves_r",8),374,240),"bl":$f.reel(m,$f.frames(m,"ves_sit_l",3),374,240),"br":$f.reel(m,$f.frames(m,"ves_sit_r",3),374,240),"x":1200.0,"goal":1,"state":"walk","t":0.0,"f":0.0,"dir":(-1)};
$f.seat(m);
m.me={"lane":2,"node":$f.spr(m,"petunia_normal",190,200,0,0)};
m.pad=$f.spr(m,"g_cushion",230,90,0,0);
$set($get(m.me,"node"),"translation",[(960-95),745]);
$set(m.pad,"translation",[(960-115),905]);
$f.setlives(m,4);
$f.say(m,"He's looking right at you.");
};
$f.stock=function(m,v_t){let v_k;
v_k=$at(m.kinds,($f.rnd(m,$call(m.kinds,"count"))-1));
$set($get(v_t,"node"),"uri",$f.pic(m,$at(v_k,0)));
$set(v_t,"w",$at(v_k,1));
$set(v_t,"h",$at(v_k,2));
$set($get(v_t,"node"),"width",$get(v_t,"w"));
$set($get(v_t,"node"),"height",$get(v_t,"h"));
$set(v_t,"y",(236-$get(v_t,"h")));
$set(v_t,"v",0);
$set(v_t,"state","shelf");
$set($get(v_t,"node"),"rotation",0);
$set($get(v_t,"node"),"scalerotatecenter",[($get(v_t,"w")/2),($get(v_t,"h")/2)]);
$set($get(v_t,"node"),"visible",true);
$set($get(v_t,"node"),"opacity",1);
$set($get(v_t,"node"),"translation",[($get(v_t,"x")-($get(v_t,"w")/2)),$get(v_t,"y")]);
};
$f.press=function(m,v_k){let v_n,v_x;
v_n=$get(m.me,"lane");
if(($eq(v_k,"left")&&(v_n>0))){v_n=(v_n-1);
}
if(($eq(v_k,"right")&&(v_n<4))){v_n=(v_n+1);
}
$set(m.me,"lane",v_n);
v_x=(300+(v_n*330));
$f.glide(m,$get(m.me,"node"),(v_x-95),745,0.11);
$f.glide(m,m.pad,(v_x-115),905,0.11);
};
$f.cue=function(m,v_what,v_arg){
if($eq(v_what,"stock")){$f.stock(m,v_arg);
}
if($eq(v_what,"calm")){$set($get(m.me,"node"),"uri",$f.pic(m,"petunia_normal"));
}
};
$f.seat=function(m,){let v_c,v_x;
v_c=m.ves;
v_x=$get($at(m.things,$get(v_c,"goal")),"x");
$set(v_c,"seat",((v_x-187)-150));
if((v_x<($get(v_c,"x")+187))){$set(v_c,"seat",((v_x-187)+150));
}
};
$f.hideves=function(m,){let v_k;
for(const _e2 of $each(["l","r","bl","br"])){v_k=_e2;$f.flip(m,$at(m.ves,v_k),(-1),0,0);
}
};
$f.frame=function(m,v_dt){let v_c,v_hard,v_aim,v_x,v_pace,v_gap,v_k,v_i,v_t,v_tries,v_last;
v_c=m.ves;
v_hard=(m.score/8);
if($eq($get(v_c,"state"),"walk")){v_aim=$at(m.things,$get(v_c,"goal"));
v_x=$get(v_c,"seat");
v_pace=(((330+(v_hard*55)))*v_dt);
v_gap=(v_x-$get(v_c,"x"));
if((v_gap>0)){$set(v_c,"dir",1);
}
if((v_gap<0)){$set(v_c,"dir",(-1));
}
$set(v_c,"f",($get(v_c,"f")+(v_dt*((13+v_hard)))));
$f.hideves(m);
v_k="r";
if(($get(v_c,"dir")<0)){v_k="l";
}
if(($f.abs(m,v_gap)<=v_pace)){$set(v_c,"x",v_x);
$set(v_c,"dir",1);
if(($get(v_aim,"x")<($get(v_c,"x")+187))){$set(v_c,"dir",(-1));
}
$set(v_c,"state","sit");
$set(v_c,"t",(0.5-(v_hard*0.04)));
if(($get(v_c,"t")<0.18)){$set(v_c,"t",0.18);
}
}else{$set(v_c,"x",($get(v_c,"x")+($f.sgn(m,v_gap)*v_pace)));
}
$f.flip(m,$at(v_c,v_k),$mod($f.int(m,$get(v_c,"f")),8),$get(v_c,"x"),13);
}else{$set(v_c,"t",($get(v_c,"t")-v_dt));
v_k="br";
if(($get(v_c,"dir")<0)){v_k="bl";
}
v_i=1;
if(($get(v_c,"t")<0.12)){v_i=2;
}
$f.hideves(m);
$f.flip(m,$at(v_c,v_k),v_i,$get(v_c,"x"),13);
if(($get(v_c,"t")<=0)){v_t=$at(m.things,$get(v_c,"goal"));
if($eq($get(v_t,"state"),"shelf")){$set(v_t,"state","fall");
$set(v_t,"v",(-140));
$f.sfx(m,"bap");
}
$set(v_c,"state","walk");
v_tries=0;
v_last=$get(v_c,"goal");
while(((v_tries<12)&&(($eq($get(v_c,"goal"),v_last)||!$eq($get($at(m.things,$get(v_c,"goal")),"state"),"shelf"))))){$set(v_c,"goal",($f.rnd(m,5)-1));
v_tries=(v_tries+1);
}
$f.seat(m);
}
}
for(const _e3 of $each(m.things)){v_t=_e3;if($eq($get(v_t,"state"),"fall")){$set(v_t,"v",($get(v_t,"v")+(((620+(v_hard*60)))*v_dt)));
$set(v_t,"y",($get(v_t,"y")+($get(v_t,"v")*v_dt)));
$set($get(v_t,"node"),"rotation",($get($get(v_t,"node"),"rotation")+(v_dt*1.6)));
$set($get(v_t,"node"),"translation",[($get(v_t,"x")-($get(v_t,"w")/2)),$get(v_t,"y")]);
if(((($get(v_t,"y")+$get(v_t,"h"))>900)&&$eq($get(m.me,"lane"),$get(v_t,"lane")))){$set(v_t,"state","gone");
$set($get(v_t,"node"),"visible",false);
$set($get(m.me,"node"),"uri",$f.pic(m,"petunia_happy"));
$f.later(m,0.5,"calm");
$f.sfx(m,"catch");
$f.setscore(m,(m.score+1));
$f.later(m,1.4,"stock",v_t);
}else{if((($get(v_t,"y")+$get(v_t,"h"))>985)){$set(v_t,"state","gone");
$set($get(v_t,"node"),"visible",false);
$f.sfx(m,"smash");
$f.pop(m,"g_smash",$get(v_t,"x"),960,130);
$set($get(m.me,"node"),"uri",$f.pic(m,"petunia_surprised"));
$f.later(m,0.7,"calm");
$f.later(m,1.6,"stock",v_t);
if($f.hurt(m,$at(["That was from Salem.","He did that on purpose.","Older than the house, that was.","He's very pleased with himself."],($f.rnd(m,4)-1)))){$f.over(m,"The mantel is clear",(("You saved "+$f.st(m,m.score))+" things. Vesalius is asleep on the sofa."));
return;}
}
}
}
}
};
};
Roku.code["maze.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"calm":true,"id":"maze","name":"Tommy's Midnight Snack","unit":"Crumbs","back":"bg_dark.jpg","how":(("Tommy is clearing up crumbs in the cellar. The ghosts only want to cuddle him, and he won't have it. They take one step when he takes one step, so stop and think whenever you like."+$f.chr(m,10))+"One press runs to the next turning. Catnip makes him brave, and then it's the ghosts who run.")};};
$f.begin=function(m,){
m.opts=[];
m.w=15;
m.h=9;
m.cw=120;
m.ch=100;
m.night=0;
$f.setlives(m,5);
$f.dig(m);
};
$f.dig=function(m,){let v_n,v_been,v_i,v_trail,v_o,v_d,v_j,v_z,v_k,v_x0,v_y0,v_c,v_x,v_y,v_nips,v_f,v_big,v_q,v_who,v_g;
m.night=(m.night+1);
if((m.night>1)){$call(m.field,"removechild",m.all);
}
m.all=$call(m.field,"createchild","Group");
v_n=(m.w*m.h);
m.open=[];
v_been=[];
for(let _z1=(v_i=0,(v_n-1)),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){$call(m.open,"push",[false,false,false,false]);
$call(v_been,"push",false);
}
v_trail=[0];
$put(v_been,0,true);
while(($call(v_trail,"count")>0)){v_i=$at(v_trail,($call(v_trail,"count")-1));
v_o=[];
for(let _z2=(v_d=0,3),_s2=1;_s2<0?v_d>=_z2:v_d<=_z2;v_d+=_s2){v_j=$f.beside(m,v_i,v_d);
if((v_j>=0)){if(!$at(v_been,v_j)){$call(v_o,"push",v_d);
}
}
}
if($eq($call(v_o,"count"),0)){v_z=$call(v_trail,"pop");
}else{v_d=$at(v_o,($f.rnd(m,$call(v_o,"count"))-1));
v_j=$f.beside(m,v_i,v_d);
$f.link(m,v_i,v_d);
$put(v_been,v_j,true);
$call(v_trail,"push",v_j);
}
}
for(let _z3=(v_i=0,(v_n-1)),_s3=1;_s3<0?v_i>=_z3:v_i<=_z3;v_i+=_s3){if($eq($f.ways(m,v_i),1)){v_o=[];
for(let _z4=(v_d=0,3),_s4=1;_s4<0?v_d>=_z4:v_d<=_z4;v_d+=_s4){if((($f.beside(m,v_i,v_d)>=0)&&!$at($at(m.open,v_i),v_d))){$call(v_o,"push",v_d);
}
}
if(($call(v_o,"count")>0)){$f.link(m,v_i,$at(v_o,($f.rnd(m,$call(v_o,"count"))-1)));
}
}
}
for(let _z5=(v_i=1,8),_s5=1;_s5<0?v_i>=_z5:v_i<=_z5;v_i+=_s5){v_k=($f.rnd(m,v_n)-1);
v_d=($f.rnd(m,4)-1);
if(($f.beside(m,v_k,v_d)>=0)){$f.link(m,v_k,v_d);
}
}
v_x0=60;
v_y0=92;
v_c=$at(["0x5A7FC0FF","0x8A5CD8FF","0x4F9A7CFF","0xB0644AFF"],$mod(((m.night-1)),4));
for(let _z6=(v_i=0,(v_n-1)),_s6=1;_s6<0?v_i>=_z6:v_i<=_z6;v_i+=_s6){v_x=(v_x0+(($mod(v_i,m.w))*m.cw));
v_y=(v_y0+(($div(v_i,m.w))*m.ch));
if(!$at($at(m.open,v_i),0)){$f.slab(m,m.all,(v_x-4),(v_y-4),(m.cw+8),8,v_c);
}
if(!$at($at(m.open,v_i),3)){$f.slab(m,m.all,(v_x-4),(v_y-4),8,(m.ch+8),v_c);
}
if($eq($mod(v_i,m.w),(m.w-1))){$f.slab(m,m.all,((v_x+m.cw)-4),(v_y-4),8,(m.ch+8),v_c);
}
if($eq($div(v_i,m.w),(m.h-1))){$f.slab(m,m.all,(v_x-4),((v_y+m.ch)-4),(m.cw+8),8,v_c);
}
}
m.food=[];
m.left=0;
v_nips=[(m.w-1),(v_n-m.w),(v_n-1)];
for(let _z7=(v_i=0,(v_n-1)),_s7=1;_s7<0?v_i>=_z7:v_i<=_z7;v_i+=_s7){v_f=null;
if(!$eq(v_i,$div(v_n,2))){v_x=((v_x0+(($mod(v_i,m.w))*m.cw))+(m.cw/2));
v_y=((v_y0+(($div(v_i,m.w))*m.ch))+(m.ch/2));
v_big=false;
for(const _e8 of $each(v_nips)){v_q=_e8;if($eq(v_q,v_i)){v_big=true;
}
}
if(v_big){v_f={"n":$f.put(m,m.all,"k_nip",60,60,(v_x-30),(v_y-30)),"big":true};
}else{v_f={"n":$f.put(m,m.all,"k_crumb",24,24,(v_x-12),(v_y-12)),"big":false};
}
m.left=(m.left+1);
}
$call(m.food,"push",v_f);
}
m.ghosts=[];
v_who=[["Petunia","petunia_happy"],["Atticus","atticus_happy"],["Celandine","celandine_happy"]];
for(let _z9=(v_i=0,2),_s9=1;_s9<0?v_i>=_z9:v_i<=_z9;v_i+=_s9){v_g={"name":$at($at(v_who,v_i),0),"n":$f.put(m,m.all,$at($at(v_who,v_i),1),84,88,0,0),"at":$at(v_nips,v_i),"home":$at(v_nips,v_i),"was":(-1),"t":0};
$call(m.ghosts,"push",v_g);
}
m.cat=$f.put(m,m.all,"cat_r0",108,70,0,0);
m.face="r";
m.at=$div(v_n,2);
m.wild=0;
m.busy=false;
m.dir=(-1);
$f.placeall(m);
if($eq(m.night,1)){$f.say(m,"Nothing moves until you do.");
}else{$f.say(m,"Another cellar. More crumbs.");
}
};
$f.beside=function(m,v_i,v_d){v_i=$int(v_i);v_d=$int(v_d);
if(($eq(v_d,0)&&(v_i>=m.w))){return $int((v_i-m.w));}
if(($eq(v_d,1)&&($mod(v_i,m.w)<(m.w-1)))){return $int((v_i+1));}
if(($eq(v_d,2)&&(v_i<(m.w*((m.h-1)))))){return $int((v_i+m.w));}
if(($eq(v_d,3)&&($mod(v_i,m.w)>0))){return $int((v_i-1));}
return $int((-1));};
$f.link=function(m,v_i,v_d){v_i=$int(v_i);v_d=$int(v_d);
$put($at(m.open,v_i),v_d,true);
$put($at(m.open,$f.beside(m,v_i,v_d)),$mod(((v_d+2)),4),true);
};
$f.ways=function(m,v_i){v_i=$int(v_i);let v_n,v_d;
v_n=0;
for(let _z10=(v_d=0,3),_s10=1;_s10<0?v_d>=_z10:v_d<=_z10;v_d+=_s10){if($at($at(m.open,v_i),v_d)){v_n=(v_n+1);
}
}
return $int(v_n);};
$f.cx=function(m,v_i){v_i=$int(v_i);
return ((60+(($mod(v_i,m.w))*m.cw))+(m.cw/2));};
$f.cy=function(m,v_i){v_i=$int(v_i);
return ((92+(($div(v_i,m.w))*m.ch))+(m.ch/2));};
$f.placeall=function(m,){let v_g;
$set(m.cat,"translation",[($f.cx(m,m.at)-54),($f.cy(m,m.at)-38)]);
for(const _e11 of $each(m.ghosts)){v_g=_e11;$set($get(v_g,"n"),"translation",[($f.cx(m,$get(v_g,"at"))-42),($f.cy(m,$get(v_g,"at"))-46)]);
}
};
$f.reach=function(m,){let v_o,v_i,v_q,v_k,v_d,v_j;
v_o=[];
for(let _z12=(v_i=0,((m.w*m.h)-1)),_s12=1;_s12<0?v_i>=_z12:v_i<=_z12;v_i+=_s12){$call(v_o,"push",999);
}
$put(v_o,m.at,0);
v_q=[m.at];
v_k=0;
while((v_k<$call(v_q,"count"))){v_i=$at(v_q,v_k);
v_k=(v_k+1);
for(let _z13=(v_d=0,3),_s13=1;_s13<0?v_d>=_z13:v_d<=_z13;v_d+=_s13){if($at($at(m.open,v_i),v_d)){v_j=$f.beside(m,v_i,v_d);
if($eq($at(v_o,v_j),999)){$put(v_o,v_j,($at(v_o,v_i)+1));
$call(v_q,"push",v_j);
}
}
}
}
return v_o;};
$f.press=function(m,v_k){let v_d;
if(m.busy){return;}
v_d=(-1);
if($eq(v_k,"up")){v_d=0;
}
if($eq(v_k,"right")){v_d=1;
}
if($eq(v_k,"down")){v_d=2;
}
if($eq(v_k,"left")){v_d=3;
}
if((v_d<0)){return;}
if(!$at($at(m.open,m.at),v_d)){$f.sfx(m,"tap");
return;}
m.dir=v_d;
m.busy=true;
$f.move(m);
};
$f.move=function(m,){let v_d,v_f,v_g,v_far,v_o,v_pick,v_score,v_e,v_j,v_v;
v_d=m.dir;
m.at=$f.beside(m,m.at,v_d);
if($eq(v_d,1)){m.face="r";
}
if($eq(v_d,3)){m.face="l";
}
$set(m.cat,"uri",$f.pic(m,(("cat_"+m.face)+$f.st(m,($f.rnd(m,8)-1)))));
$f.glide(m,m.cat,($f.cx(m,m.at)-54),($f.cy(m,m.at)-38),0.15);
if($f.met(m)){return;}
v_f=$at(m.food,m.at);
if(!$eq(v_f,null)){$call(m.all,"removechild",$get(v_f,"n"));
$put(m.food,m.at,null);
m.left=(m.left-1);
$f.setscore(m,(m.score+1));
if($get(v_f,"big")){m.wild=16;
$f.sfx(m,"slurp");
$f.say(m,"Catnip! Now they're the ones running.");
for(const _e14 of $each(m.ghosts)){v_g=_e14;$set($get(v_g,"n"),"uri",$f.pic(m,($f.lcase(m,$get(v_g,"name"))+"_surprised")));
}
}else{$f.sfx(m,"tap");
}
}
if($eq(m.left,0)){$f.sfx(m,"win");
$f.say(m,"Not a crumb left. He'd like supper now.");
$f.later(m,1.8,"next");
return;}
v_far=$f.reach(m);
m.count=0;
if($eq(m.turn,null)){m.turn=0;
}
m.turn=(m.turn+1);
if(($mod(m.turn,4)>0)){for(const _e16 of $each(m.ghosts)){v_g=_e16;v_o=[];
v_pick=(-1);
v_score=(-9999);
for(let _z15=(v_e=0,3),_s15=1;_s15<0?v_e>=_z15:v_e<=_z15;v_e+=_s15){if($at($at(m.open,$get(v_g,"at")),v_e)){v_j=$f.beside(m,$get(v_g,"at"),v_e);
if((!$eq(v_j,$get(v_g,"was"))||$eq($f.ways(m,$get(v_g,"at")),1))){v_v=(0-$at(v_far,v_j));
if((m.wild>0)){v_v=$at(v_far,v_j);
}
if((($f.rnd(m,100)>(55+(m.night*5)))&&(m.wild<=0))){v_v=($f.rnd(m,20)-20);
}
if((v_v>v_score)){v_score=v_v;
v_pick=v_j;
}
}
}
}
if((v_pick>=0)){$set(v_g,"was",$get(v_g,"at"));
$set(v_g,"at",v_pick);
$f.glide(m,$get(v_g,"n"),($f.cx(m,$get(v_g,"at"))-42),($f.cy(m,$get(v_g,"at"))-46),0.15);
}
}
}
if((m.wild>0)){m.wild=(m.wild-1);
if($eq(m.wild,0)){$f.say(m,"It's worn off.");
for(const _e17 of $each(m.ghosts)){v_g=_e17;$set($get(v_g,"n"),"uri",$f.pic(m,($f.lcase(m,$get(v_g,"name"))+"_happy")));
}
}
}
if($f.met(m)){return;}
$f.later(m,0.17,"on");
};
$f.met=function(m,){let v_g;
for(const _e18 of $each(m.ghosts)){v_g=_e18;if($eq($get(v_g,"at"),m.at)){if((m.wild>0)){$f.sfx(m,"bap");
$set(v_g,"at",$get(v_g,"home"));
$set(v_g,"was",(-1));
$f.glide(m,$get(v_g,"n"),($f.cx(m,$get(v_g,"at"))-42),($f.cy(m,$get(v_g,"at"))-46),0.5);
$f.setscore(m,(m.score+10));
$f.say(m,(("Bapped "+$get(v_g,"name"))+" all the way home."));
}else{$f.sfx(m,"hit");
if($f.hurt(m,($get(v_g,"name")+" has him. He's being cuddled. He hates it."))){$f.later(m,1.6,"end");
}else{$f.later(m,1.8,"again");
}
return true;}
}
}
return false;};
$f.cue=function(m,v_what,v_arg){let v_back,v_n,v_go,v_d,v_near,v_far,v_g;
if($eq(v_what,"on")){v_back=$mod(((m.dir+2)),4);
v_n=0;
v_go=(-1);
for(let _z19=(v_d=0,3),_s19=1;_s19<0?v_d>=_z19:v_d<=_z19;v_d+=_s19){if(($at($at(m.open,m.at),v_d)&&!$eq(v_d,v_back))){v_n=(v_n+1);
v_go=v_d;
}
}
v_near=false;
if((m.wild<=0)){v_far=$f.reach(m);
for(const _e20 of $each(m.ghosts)){v_g=_e20;if(($at(v_far,$get(v_g,"at"))<=2)){v_near=true;
}
}
}
if(($eq(v_n,1)&&!v_near)){m.dir=v_go;
$f.move(m);
}else{$set(m.cat,"uri",$f.pic(m,(("cat_sit_"+m.face)+"0")));
m.busy=false;
}
}else{if($eq(v_what,"again")){m.at=$div(((m.w*m.h)),2);
for(const _e21 of $each(m.ghosts)){v_g=_e21;$set(v_g,"at",$get(v_g,"home"));
$set(v_g,"was",(-1));
}
$f.placeall(m);
m.busy=false;
$f.say(m,"He's wriggled out. Carry on.");
}else{if($eq(v_what,"end")){$f.over(m,"Thoroughly cuddled",(("He got "+$f.st(m,m.score))+" crumbs, and a bow on his tail."));
}else{if($eq(v_what,"next")){$f.dig(m);
$f.setlives(m,m.lives);
}
}
}
}
};
$f.frame=function(m,v_dt){
};
};
Roku.code["night.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"id":"night","name":"The Night Shift","unit":"Nights","back":"bg_shelf.jpg","how":(("You're minding the collection. Learn the shelves. When the lights go out, a ghost will move one thing."+$f.chr(m,10))+"Arrows to the place that's different, then OK. If you've looked long enough, OK puts the lights out.")};};
$f.begin=function(m,){
m.pool=[["s_heart",110,110],["s_brain",116,116],["s_skull",116,116],["p_heart-jar",86,158],["p_eyeball-jar",86,158],["p_hand-bones",98,158],["p_raven-perched",150,154],["p_tea",140,118],["p_candle",126,149],["p_cake",140,121],["p_case",150,110],["g_vase",122,158],["g_clock",132,156],["g_books",170,130],["p_nipjar",118,150],["g_ball",140,153],["g_hat",150,99],["g_bottle0",96,147],["g_bottle1",96,147],["g_bottle3",96,147],["p_scope",170,98],["p_yarn",84,84]];
$f.setlives(m,3);
$f.shelf(m);
};
$f.shelf=function(m,){let v_r,v_c,v_bag,v_order,v_n,v_i;
$f.wipe(m);
m.slots=[];
for(let _z1=(v_r=0,2),_s1=1;_s1<0?v_r>=_z1:v_r<=_z1;v_r+=_s1){for(let _z2=(v_c=0,5),_s2=1;_s2<0?v_c>=_z2:v_c<=_z2;v_c+=_s2){$call(m.slots,"push",{"x":(260+(v_c*280)),"y":((368+(v_r*260))-70),"base":(370+(v_r*260)),"k":(-1),"node":null});
}
}
v_bag=$f.range(m,$call(m.pool,"count"));
$f.shuffle(m,v_bag);
v_order=$f.range(m,18);
$f.shuffle(m,v_order);
v_n=(5+m.score);
if((v_n>15)){v_n=15;
}
for(let _z3=(v_i=0,(v_n-1)),_s3=1;_s3<0?v_i>=_z3:v_i<=_z3;v_i+=_s3){$f.stand(m,$at(v_order,v_i),$at(v_bag,v_i));
}
m.spare=$at(v_bag,v_n);
m.full=$at(v_order,($f.rnd(m,v_n)-1));
m.empty=$at(v_order,((v_n+$f.rnd(m,(18-v_n)))-1));
m.ring=$f.spr(m,"g_sel",230,220,0,0);
$set(m.ring,"visible",false);
m.ghost=$f.spr(m,"petunia_happy",190,200,865,480);
$set(m.ghost,"visible",false);
m.black=$f.slab(m,m.field,0,0,1920,1080,"0x050408FF");
$set(m.black,"visible",false);
m.cur=7;
m.state="look";
m.t=(5.0+(v_n*0.6));
$f.say(m,"Learn the shelves.");
};
$f.stand=function(m,v_i,v_k){v_i=$int(v_i);v_k=$int(v_k);let v_s,v_p;
v_s=$at(m.slots,v_i);
v_p=$at(m.pool,v_k);
if($eq($get(v_s,"node"),null)){$set(v_s,"node",$f.spr(m,$at(v_p,0),$at(v_p,1),$at(v_p,2),0,0));
}
$set(v_s,"k",v_k);
$set($get(v_s,"node"),"uri",$f.pic(m,$at(v_p,0)));
$set($get(v_s,"node"),"width",$at(v_p,1));
$set($get(v_s,"node"),"height",$at(v_p,2));
$set($get(v_s,"node"),"visible",true);
$set($get(v_s,"node"),"translation",[($get(v_s,"x")-($at(v_p,1)/2)),($get(v_s,"base")-$at(v_p,2))]);
};
$f.lightsout=function(m,){
m.state="dark";
$set(m.black,"visible",true);
$f.sfx(m,"no");
$f.say(m,"Something giggles.");
$f.later(m,0.8,"move");
$f.later(m,1.5,"on");
};
$f.cue=function(m,v_what,v_arg){let v_a,v_n,v_k,v_n2;
if($eq(v_what,"move")){v_a=$at(m.slots,m.full);
m.alt=(-1);
v_n=$f.rnd(m,4);
if($eq(v_n,1)){$set($get(v_a,"node"),"visible",false);
m.spot=m.full;
m.truth="It's gone. Petunia's wearing it.";
}else{if($eq(v_n,2)){v_k=m.spare;
$f.stand(m,m.full,v_k);
m.spot=m.full;
m.truth="That wasn't there before.";
}else{if($eq(v_n,3)){$f.stand(m,m.empty,m.spare);
m.spot=m.empty;
m.truth="One more than there was.";
}else{$f.stand(m,m.empty,$get(v_a,"k"));
$set($get(v_a,"node"),"visible",false);
m.spot=m.empty;
m.alt=m.full;
m.truth="It moved. They always move.";
}
}
}
for(const _e4 of $each([m.ring,m.ghost,m.black])){v_n2=_e4;$call(m.field,"removechild",v_n2);
$call(m.field,"appendchild",v_n2);
}
}else{if($eq(v_what,"on")){$set(m.black,"visible",false);
$set(m.ring,"visible",true);
m.state="pick";
$f.aim(m);
$f.say(m,"What's different?");
}else{if($eq(v_what,"next")){$f.shelf(m);
}
}
}
};
$f.aim=function(m,){let v_s;
v_s=$at(m.slots,m.cur);
$set(m.ring,"translation",[($get(v_s,"x")-115),($get(v_s,"base")-196)]);
};
$f.press=function(m,v_k){let v_ok,v_s;
if($eq(m.state,"look")){if($eq(v_k,"OK")){$f.lightsout(m);
}
return;}
if(!$eq(m.state,"pick")){return;}
if(($eq(v_k,"left")&&($mod(m.cur,6)>0))){m.cur=(m.cur-1);
}
if(($eq(v_k,"right")&&($mod(m.cur,6)<5))){m.cur=(m.cur+1);
}
if(($eq(v_k,"up")&&(m.cur>5))){m.cur=(m.cur-6);
}
if(($eq(v_k,"down")&&(m.cur<12))){m.cur=(m.cur+6);
}
$f.aim(m);
if(!$eq(v_k,"OK")){return;}
m.state="told";
v_ok=(($eq(m.cur,m.spot)||$eq(m.cur,m.alt)));
m.cur=m.spot;
$f.aim(m);
v_s=$at(m.slots,m.spot);
$set(m.ghost,"visible",true);
$set(m.ghost,"translation",[($get(v_s,"x")-95),($get(v_s,"base")-330)]);
$f.glide(m,m.ghost,($get(v_s,"x")-95),($get(v_s,"base")-400),0.8);
if(v_ok){$f.setscore(m,(m.score+1));
$f.sfx(m,"win");
$f.say(m,("Yes. "+m.truth));
}else{if($f.hurt(m,("No, over here. "+m.truth))){$f.over(m,"You're let go",(("You lasted "+$f.st(m,m.score))+" nights. The ghosts gave you a reference."));
return;}
}
$f.later(m,2.6,"next");
};
$f.frame=function(m,v_dt){
if($eq(m.state,"look")){m.t=(m.t-v_dt);
if((m.t<=0)){$f.lightsout(m);
}
}
};
};
Roku.code["trivia.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.begin=function(m,){let v_all,v_w,v_i;
$f.tablestart(m);
v_all=$at($f.parsejson(m,$f.readasciifile(m,"pkg:/components/arcade/trivia.json")),$get(m.game,"id"));
v_w=$f.range(m,$call(v_all,"count"));
$f.shuffle(m,v_w);
m.q=[];
for(let _z1=(v_i=0,9),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){$call(m.q,"push",$at(v_all,$at(v_w,v_i)));
}
m.s={"i":0,"n":0,"said":(-1),"o":[0,1,2,3]};
$f.shuffle(m,$get(m.s,"o"));
$f.say(m,"No clock. Ten questions.");
$f.show(m);
};
$f.show=function(m,){let v_q,v_i,v_a,v_y,v_c,v_h,v_t,v_face;
$f.fresh(m);
v_q=$at(m.q,$get(m.s,"i"));
$f.im(m,"k_paper",1380,940,40,30);
$f.tx(m,(("Question "+$f.st(m,($get(m.s,"i")+1)))+" of 10"),90,66,1280,38,"center","0xA3742EFF");
$f.para(m,$get(v_q,"q"),110,110,1240,230,54,"center","0x2A1408FF");
for(let _z2=(v_i=0,3),_s2=1;_s2<0?v_i>=_z2:v_i<=_z2;v_i+=_s2){v_a=$at($get(m.s,"o"),v_i);
v_y=(360+(v_i*104));
if(($get(m.s,"said")>=0)){v_y=(350+(v_i*76));
}
v_c="0x6A3FB0FF";
if(($get(m.s,"said")>=0)){v_c="0x8A8294FF";
if($eq(v_a,0)){v_c="0x2F7A4FFF";
}
if(($eq(v_a,$get(m.s,"said"))&&!$eq(v_a,0))){v_c="0xA3313FFF";
}
}
v_h=90;
if(($get(m.s,"said")>=0)){v_h=66;
}
$f.slab(m,m.lay,130,v_y,1200,v_h,v_c);
v_t=$at($get(v_q,"a"),v_a);
$f.tx(m,v_t,130,(v_y+$div(((v_h-52)),2)),1200,42,"center","0xFFFFFFFF");
if(($get(m.s,"said")<0)){$f.opt(m,("a"+$f.st(m,v_a)),v_t,130,v_y,1200,v_h);
}
}
v_face="petunia_normal";
if(($get(m.s,"said")>=0)){if($eq($get(m.s,"said"),0)){v_face="petunia_happy";
}else{v_face="petunia_surprised";
}
$f.para(m,$get(v_q,"w"),110,664,1240,200,40,"center","0x2A1408FF");
v_t="Next question";
if($eq($get(m.s,"i"),9)){v_t="How did I do?";
}
$f.btn(m,"next",v_t,490,870,480,"main");
}
$f.im(m,v_face,380,400,1480,300);
$f.bold(m,($f.st(m,$get(m.s,"n"))+" right"),1440,740,460,60,"center","0xF2C35AFF");
$f.setscore(m,$get(m.s,"n"));
$f.ready(m);
};
$f.choose=function(m,v_id){let v_n,v_t;
if($eq(v_id,"next")){if($eq($get(m.s,"i"),9)){v_n=$get(m.s,"n");
v_t="Petunia will lend you a book.";
if((v_n>3)){v_t="Petunia says you may hold the lamp.";
}
if((v_n>6)){v_t="Petunia says you may hold the scalpel.";
}
if($eq(v_n,10)){v_t="Petunia has resigned. It's your laboratory now.";
}
$f.over(m,($f.st(m,v_n)+" out of 10"),v_t);
return;}
$set(m.s,"i",($get(m.s,"i")+1));
$set(m.s,"said",(-1));
$f.shuffle(m,$get(m.s,"o"));
$f.say(m,"");
}else{$set(m.s,"said",$f.int(m,$f.val(m,$call(v_id,"mid",1))));
if($eq($get(m.s,"said"),0)){$set(m.s,"n",($get(m.s,"n")+1));
$f.sfx(m,"win");
$f.say(m,$at(["Quite right.","Correct.","She's delighted.","Exactly so."],($f.rnd(m,4)-1)));
}else{$f.sfx(m,"no");
$f.say(m,"Not that one. It's the green one.");
}
}
$f.show(m);
};
$f.cue=function(m,v_what,v_arg){
};
};
Roku.code["parts.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"calm":true,"id":"parts","name":"Name That Part","unit":"Right","back":"bg_lab.jpg","how":(("Peculiar facts about the thing you're sitting there wearing."+$f.chr(m,10))+"Ten questions, four answers, no clock. Petunia explains each one afterward.")};};
};
Roku.code["party.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"id":"party","name":"Who's the Ghost?","unit":"Found","back":"bg_party.jpg","how":(("It's a costume party, and everyone came in a sheet. One of them isn't wearing a costume."+$f.chr(m,10))+"The mirror opens for a moment. Somebody has no reflection. Keep your eye on them.")};};
$f.begin=function(m,){
$f.setlives(m,3);
$f.guests(m);
};
$f.guests=function(m,){let v_n,v_i,v_x,v_k,v_look;
$f.wipe(m);
v_n=(3+$div(m.score,2));
if((v_n>6)){v_n=6;
}
m.count=v_n;
m.g=[];
m.mirror=[];
for(let _z1=(v_i=0,(v_n-1)),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){v_x=$f.spot(m,v_i);
$call(m.mirror,"push",$f.spr(m,"g_sheet",152,163,(v_x-76),285));
$set($at(m.mirror,v_i),"opacity",0.75);
$call(m.g,"push",{"at":v_i,"real":false,"node":$f.spr(m,"g_sheet",190,204,(v_x-95),660)});
}
v_k=($f.rnd(m,v_n)-1);
$set($at(m.g,v_k),"real",true);
$set($at(m.mirror,v_k),"visible",false);
m.drape=$f.spr(m,"g_drape",1352,400,284,78);
m.arrow=$f.spr(m,"g_arrow",90,90,0,0);
$set(m.arrow,"visible",false);
m.cur=0;
m.busy=true;
v_look=(2.4-(m.score*0.08));
if((v_look<1.1)){v_look=1.1;
}
$f.later(m,0.9,"open");
$f.later(m,(0.9+v_look),"close");
m.swaps=(3+m.score);
if((m.swaps>14)){m.swaps=14;
}
m.pace=(0.62-(m.score*0.03));
if((m.pace<0.26)){m.pace=0.26;
}
$f.later(m,(1.6+v_look),"swap");
$f.say(m,"Look in the mirror.");
};
$f.spot=function(m,v_i){v_i=$int(v_i);
return $int((960+$f.int(m,(((v_i-(((m.count-1))/2)))*270))));};
$f.cue=function(m,v_what,v_arg){let v_a,v_b,v_t;
if($eq(v_what,"open")){$f.glide(m,m.drape,284,(-400),0.35);
$f.sfx(m,"fizz");
}else{if($eq(v_what,"close")){$f.glide(m,m.drape,284,78,0.25);
}else{if($eq(v_what,"swap")){if((m.swaps<=0)){m.busy=false;
$set(m.arrow,"visible",true);
$f.aim(m);
$f.say(m,"Which one? Tap them.");
return;}
m.swaps=(m.swaps-1);
v_a=($f.rnd(m,m.count)-1);
v_b=v_a;
while($eq(v_b,v_a)){v_b=($f.rnd(m,m.count)-1);
}
v_t=$get($at(m.g,v_a),"at");
$set($at(m.g,v_a),"at",$get($at(m.g,v_b),"at"));
$set($at(m.g,v_b),"at",v_t);
$f.arc(m,$get($at(m.g,v_a),"node"),($f.spot(m,$get($at(m.g,v_a),"at"))-95),660,m.pace,60);
$f.arc(m,$get($at(m.g,v_b),"node"),($f.spot(m,$get($at(m.g,v_b),"at"))-95),660,m.pace,(-60));
$f.sfx(m,"tap");
$f.later(m,(m.pace+0.08),"swap");
}else{if($eq(v_what,"next")){$f.guests(m);
}
}
}
}
};
$f.aim=function(m,){
$set(m.arrow,"translation",[($f.spot(m,m.cur)-45),555]);
};
$f.press=function(m,v_k){let v_who,v_names,v_right,v_g;
if(m.busy){return;}
if(($eq(v_k,"left")&&(m.cur>0))){m.cur=(m.cur-1);
}
if(($eq(v_k,"right")&&(m.cur<(m.count-1)))){m.cur=(m.cur+1);
}
$f.aim(m);
if(!$eq(v_k,"OK")){return;}
m.busy=true;
$set(m.arrow,"visible",false);
v_who=$at(["petunia","atticus","celandine"],($f.rnd(m,3)-1));
v_names={"petunia":"Petunia","atticus":"Atticus","celandine":"Celandine"};
v_right=false;
for(const _e2 of $each(m.g)){v_g=_e2;if($get(v_g,"real")){$set($get(v_g,"node"),"uri",$f.pic(m,(v_who+"_happy")));
$f.glide(m,$get(v_g,"node"),($f.spot(m,$get(v_g,"at"))-95),560,0.8);
if($eq($get(v_g,"at"),m.cur)){v_right=true;
}
}
}
if(v_right){$f.setscore(m,(m.score+1));
$f.sfx(m,"win");
$f.say(m,(("It was "+$at(v_names,v_who))+" all along."));
}else{if($f.hurt(m,(("That was somebody's uncle. "+$at(v_names,v_who))+" is over there."))){$f.over(m,"The party's over",(("You found "+$f.st(m,m.score))+" ghosts."));
return;}
}
$f.later(m,2.4,"next");
};
$f.frame=function(m,v_dt){
};
};
Roku.code["patience.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"calm":true,"id":"patience","name":"Patience","unit":"Home","back":"bg_cloth.jpg","how":(("The solitaire you know. Build down in red and black, and send each suit home from ace to king."+$f.chr(m,10))+"Your phone lists every move you can make, so there's nothing to drag. Turn one card at a time, as many times through as you like.")};};
$f.begin=function(m,){
$f.tablestart(m);
$f.newdeal(m);
};
$f.newdeal=function(m,){let v_d,v_t,v_i,v_a,v_j;
v_d=$f.deck52(m);
v_t=[];
for(let _z1=(v_i=0,6),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){v_a=[];
for(let _z2=(v_j=1,v_i),_s2=1;_s2<0?v_j>=_z2:v_j<=_z2;v_j+=_s2){$call(v_a,"push",$call(v_d,"pop"));
}
$call(v_t,"push",{"d":v_a,"u":[$call(v_d,"pop")]});
}
m.s={"t":v_t,"f":[0,0,0,0],"k":v_d,"w":[]};
$f.say(m,"Fresh deal.");
$f.show(m);
};
$f.colx=function(m,v_i){v_i=$int(v_i);
return $int((129+(v_i*252)));};
$f.homex=function(m,v_s){v_s=$int(v_s);
return $int($f.colx(m,(3+v_s)));};
$f.lays=function(m,v_c,v_i){v_c=$int(v_c);v_i=$int(v_i);let v_u,v_z;
v_u=$get($at($get(m.s,"t"),v_i),"u");
if($eq($call(v_u,"count"),0)){return $eq($f.rankof(m,v_c),12);}
v_z=$at(v_u,($call(v_u,"count")-1));
return ($eq($f.rankof(m,v_z),($f.rankof(m,v_c)+1))&&!$eq($f.isred(m,v_z),$f.isred(m,v_c)));};
$f.moves=function(m,){let v_o,v_w,v_c,v_open,v_i,v_u,v_n,v_j,v_useful,v_k,v_bare,v_silly;
v_o=[];
v_w=$get(m.s,"w");
if(($call(v_w,"count")>0)){v_c=$at(v_w,($call(v_w,"count")-1));
if($eq($at($get(m.s,"f"),$f.suitof(m,v_c)),$f.rankof(m,v_c))){$call(v_o,"push",{"id":"wh","c":v_c,"t":($f.cardname(m,v_c)+" goes home"),"x":$f.colx(m,1),"y":40});
}
v_open=false;
for(let _z3=(v_i=0,6),_s3=1;_s3<0?v_i>=_z3:v_i<=_z3;v_i+=_s3){if(($f.lays(m,v_c,v_i)&&!((v_open&&$eq($call($get($at($get(m.s,"t"),v_i),"u"),"count"),0))))){if($eq($call($get($at($get(m.s,"t"),v_i),"u"),"count"),0)){v_open=true;
}
$call(v_o,"push",{"id":("wt"+$f.st(m,v_i)),"c":v_c,"t":($f.cardname(m,v_c)+$f.ontowhat(m,v_i)),"x":$f.colx(m,1),"y":40});
}
}
}
for(let _z4=(v_i=0,6),_s4=1;_s4<0?v_i>=_z4:v_i<=_z4;v_i+=_s4){v_u=$get($at($get(m.s,"t"),v_i),"u");
v_n=$call(v_u,"count");
if((v_n>0)){v_c=$at(v_u,(v_n-1));
if($eq($at($get(m.s,"f"),$f.suitof(m,v_c)),$f.rankof(m,v_c))){$call(v_o,"push",{"id":("h"+$f.st(m,v_i)),"c":v_c,"t":($f.cardname(m,v_c)+" goes home"),"x":$f.colx(m,v_i),"y":$f.upy(m,v_i,(v_n-1))});
}
for(let _z5=(v_j=0,(v_n-1)),_s5=1;_s5<0?v_j>=_z5:v_j<=_z5;v_j+=_s5){v_useful=($eq(v_j,0));
if((v_j>0)){v_useful=($eq($at($get(m.s,"f"),$f.suitof(m,$at(v_u,(v_j-1)))),$f.rankof(m,$at(v_u,(v_j-1)))));
}
if(v_useful){v_open=false;
for(let _z6=(v_k=0,6),_s6=1;_s6<0?v_k>=_z6:v_k<=_z6;v_k+=_s6){if((!$eq(v_k,v_i)&&$f.lays(m,$at(v_u,v_j),v_k))){v_bare=($eq($call($get($at($get(m.s,"t"),v_k),"u"),"count"),0));
v_silly=(v_bare&&((v_open||(($eq(v_j,0)&&$eq($call($get($at($get(m.s,"t"),v_i),"d"),"count"),0))))));
if(v_bare){v_open=true;
}
if(!v_silly){$call(v_o,"push",{"id":((((("t"+$f.st(m,v_i))+".")+$f.st(m,v_j))+".")+$f.st(m,v_k)),"c":$at(v_u,v_j),"t":($f.cardname(m,$at(v_u,v_j))+$f.ontowhat(m,v_k)),"x":$f.colx(m,v_i),"y":$f.upy(m,v_i,v_j)});
}
}
}
}
}
}
}
return v_o;};
$f.ontowhat=function(m,v_i){v_i=$int(v_i);let v_u;
v_u=$get($at($get(m.s,"t"),v_i),"u");
if($eq($call(v_u,"count"),0)){return " to the empty space";}
return (" onto "+$f.cardname(m,$at(v_u,($call(v_u,"count")-1))));};
$f.upy=function(m,v_i,v_j){v_i=$int(v_i);v_j=$int(v_j);let v_a,v_y,v_gap,v_n,v_most;
v_a=$at($get(m.s,"t"),v_i);
v_y=(290+($call($get(v_a,"d"),"count")*26));
v_gap=66;
v_n=$call($get(v_a,"u"),"count");
if((v_n>1)){v_most=$div((((990-210)-v_y)),((v_n-1)));
if((v_most<v_gap)){v_gap=v_most;
}
}
return $int((v_y+(v_j*v_gap)));};
$f.show=function(m,){let v_home,v_s,v_e,v_w,v_hidden,v_i,v_a,v_j,v_q;
$f.fresh(m);
v_home=0;
for(let _z7=(v_s=0,3),_s7=1;_s7<0?v_s>=_z7:v_s<=_z7;v_s+=_s7){v_home=(v_home+$at($get(m.s,"f"),v_s));
if(($at($get(m.s,"f"),v_s)>0)){$f.cardat(m,(((v_s*13)+$at($get(m.s,"f"),v_s))-1),$f.homex(m,v_s),40);
}else{$f.slab(m,m.lay,$f.homex(m,v_s),40,150,210,"0x00000044");
v_e=$f.im(m,("k_su_"+$f.st(m,v_s)),80,80,($f.homex(m,v_s)+35),105);
$set(v_e,"opacity",0.45);
}
}
if(($call($get(m.s,"k"),"count")>0)){$f.im(m,"k_pc_back",150,210,$f.colx(m,0),40);
}else{$f.slab(m,m.lay,$f.colx(m,0),40,150,210,"0x00000044");
}
v_w=$get(m.s,"w");
if(($call(v_w,"count")>0)){$f.cardat(m,$at(v_w,($call(v_w,"count")-1)),$f.colx(m,1),40);
}
v_hidden=0;
for(let _z8=(v_i=0,6),_s8=1;_s8<0?v_i>=_z8:v_i<=_z8;v_i+=_s8){v_a=$at($get(m.s,"t"),v_i);
v_hidden=(v_hidden+$call($get(v_a,"d"),"count"));
for(let _z9=(v_j=0,($call($get(v_a,"d"),"count")-1)),_s9=1;_s9<0?v_j>=_z9:v_j<=_z9;v_j+=_s9){$f.im(m,"k_pc_back",150,210,$f.colx(m,v_i),(290+(v_j*26)));
}
for(let _z10=(v_j=0,($call($get(v_a,"u"),"count")-1)),_s10=1;_s10<0?v_j>=_z10:v_j<=_z10;v_j+=_s10){$f.cardat(m,$at($get(v_a,"u"),v_j),$f.colx(m,v_i),$f.upy(m,v_i,v_j));
}
if($eq(($call($get(v_a,"d"),"count")+$call($get(v_a,"u"),"count")),0)){$f.slab(m,m.lay,$f.colx(m,v_i),290,150,210,"0x00000033");
}
}
for(const _e11 of $each($f.moves(m))){v_q=_e11;$f.opt(m,$get(v_q,"id"),$get(v_q,"t"),$get(v_q,"x"),$get(v_q,"y"),150,210);
}
if(($call($get(m.s,"k"),"count")>0)){$f.opt(m,"turn",(("Turn a card ("+$f.st(m,$call($get(m.s,"k"),"count")))+" left)"),$f.colx(m,0),40,150,210,"draw");
}else{if(($call(v_w,"count")>0)){$f.opt(m,"again","Turn the pile over",$f.colx(m,0),40,150,210,"draw");
$f.tx(m,"again",$f.colx(m,0),120,150,38,"center","0xF0E2C0FF");
}
}
$f.setscore(m,v_home);
if((($eq(v_hidden,0)&&$eq(($call($get(m.s,"k"),"count")+$call(v_w,"count")),0))&&(v_home<52))){$f.opt(m,"finish","Send them all home",$f.homex(m,0),40,906,210,"main");
}
if(($call(m.past,"count")>0)){$f.opt(m,"undo","Undo",($f.colx(m,2)-30),60,200,80,"tools");
}
if(($call(m.past,"count")>0)){$f.slab(m,m.lay,($f.colx(m,2)-30),60,200,80,"0x6A3FB0FF");
}
$f.slab(m,m.lay,($f.colx(m,2)-30),160,200,80,"0x6A3FB0FF");
if(($call(m.past,"count")>0)){$f.tx(m,"Undo",($f.colx(m,2)-30),76,200,42,"center","0xF0E2C0FF");
}
$f.opt(m,"new","New deal",($f.colx(m,2)-30),160,200,80,"tools");
$f.tx(m,"New deal",($f.colx(m,2)-30),176,200,42,"center","0xF0E2C0FF");
$f.ready(m);
};
$f.turnup=function(m,v_i){v_i=$int(v_i);let v_a;
v_a=$at($get(m.s,"t"),v_i);
if(($eq($call($get(v_a,"u"),"count"),0)&&($call($get(v_a,"d"),"count")>0))){$call($get(v_a,"u"),"push",$call($get(v_a,"d"),"pop"));
}
};
$f.choose=function(m,v_id){let v_i,v_c,v_a,v_j,v_k,v_chain;
$f.keep(m);
$f.say(m,"");
if($eq(v_id,"turn")){$call($get(m.s,"w"),"push",$call($get(m.s,"k"),"pop"));
$f.sfx(m,"tap");
}else{if($eq(v_id,"again")){while(($call($get(m.s,"w"),"count")>0)){$call($get(m.s,"k"),"push",$call($get(m.s,"w"),"pop"));
}
$f.sfx(m,"tap");
}else{if($eq(v_id,"new")){$f.newdeal(m);
$f.say(m,"New cards. Undo brings the old ones back.");
return;}else{if($eq(v_id,"finish")){$set(m.s,"f",[13,13,13,13]);
for(let _z12=(v_i=0,6),_s12=1;_s12<0?v_i>=_z12:v_i<=_z12;v_i+=_s12){$set($at($get(m.s,"t"),v_i),"u",[]);
}
}else{if($eq(v_id,"wh")){v_c=$call($get(m.s,"w"),"pop");
$put($get(m.s,"f"),$f.suitof(m,v_c),($at($get(m.s,"f"),$f.suitof(m,v_c))+1));
$f.sfx(m,("n"+$f.st(m,$f.suitof(m,v_c))));
}else{if($eq($call(v_id,"left",2),"wt")){$call($get($at($get(m.s,"t"),$f.int(m,$f.val(m,$call(v_id,"mid",2)))),"u"),"push",$call($get(m.s,"w"),"pop"));
$f.sfx(m,"tap");
}else{if($eq($call(v_id,"left",1),"h")){v_i=$f.int(m,$f.val(m,$call(v_id,"mid",1)));
v_c=$call($get($at($get(m.s,"t"),v_i),"u"),"pop");
$put($get(m.s,"f"),$f.suitof(m,v_c),($at($get(m.s,"f"),$f.suitof(m,v_c))+1));
$f.turnup(m,v_i);
$f.sfx(m,("n"+$f.st(m,$f.suitof(m,v_c))));
}else{v_a=$call($call(v_id,"mid",1),"split",".");
v_i=$f.int(m,$f.val(m,$at(v_a,0)));
v_j=$f.int(m,$f.val(m,$at(v_a,1)));
v_k=$f.int(m,$f.val(m,$at(v_a,2)));
v_chain=[];
while(($call($get($at($get(m.s,"t"),v_i),"u"),"count")>v_j)){$call(v_chain,"unshift",$call($get($at($get(m.s,"t"),v_i),"u"),"pop"));
}
for(const _e13 of $each(v_chain)){v_c=_e13;$call($get($at($get(m.s,"t"),v_k),"u"),"push",v_c);
}
$f.turnup(m,v_i);
$f.sfx(m,"tap");
}
}
}
}
}
}
}
$f.show(m);
if($eq(((($at($get(m.s,"f"),0)+$at($get(m.s,"f"),1))+$at($get(m.s,"f"),2))+$at($get(m.s,"f"),3)),52)){$f.sfx(m,"win");
$f.over(m,"Everyone's home","All four suits, ace to king. Petunia stood up and clapped.");
}
};
$f.cue=function(m,v_what,v_arg){
};
};
Roku.code["pictures.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"calm":true,"id":"pictures","name":"Mixed-Up Pictures","unit":"Pictures","back":"bg_cloth.jpg","how":(("One of Madame Verdigris's cards has been cut up and put back wrong. Pick two pieces and they change places."+$f.chr(m,10))+"A piece in the right spot stays there. Twelve pictures, and they get cut smaller as you go.")};};
$f.begin=function(m,){let v_w;
$f.tablestart(m);
v_w=$f.range(m,12);
$f.shuffle(m,v_w);
m.list=v_w;
$f.cut(m,0);
};
$f.cut=function(m,v_n){v_n=$int(v_n);let v_cols,v_rows,v_o;
v_cols=3;
v_rows=3;
if((v_n>1)){v_rows=4;
}
if((v_n>4)){v_cols=4;
}
if((v_n>7)){v_rows=5;
}
v_o=$f.range(m,(v_cols*v_rows));
while(($f.inplace(m,v_o)>0)){$f.shuffle(m,v_o);
}
m.s={"o":v_o,"a":(-1),"i":v_n,"n":v_n,"c":v_cols,"r":v_rows,"done":false,"peek":false};
m.past=[];
$f.say(m,"Pick a piece, then the piece to swap it with.");
$f.show(m);
};
$f.inplace=function(m,v_o){let v_n,v_i;
v_n=0;
for(let _z1=(v_i=0,($call(v_o,"count")-1)),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){if($eq($at(v_o,v_i),v_i)){v_n=(v_n+1);
}
}
return $int(v_n);};
$f.picture=function(m,){
return (("https://faemayhem.github.io/roku-link/puzzles/p"+$f.st(m,$at(m.list,$mod($get(m.s,"i"),12))))+".jpg");};
$f.show=function(m,){let v_w,v_h,v_pw,v_ph,v_x0,v_y0,v_gap,v_i,v_k,v_x,v_y,v_g,v_p,v_e,v_q,v_t;
$f.fresh(m);
v_w=636;
v_h=940;
v_pw=$div(v_w,$get(m.s,"c"));
v_ph=$div(v_h,$get(m.s,"r"));
v_x0=642;
v_y0=30;
$f.slab(m,m.lay,(v_x0-12),(v_y0-12),((v_pw*$get(m.s,"c"))+24),((v_ph*$get(m.s,"r"))+24),"0x15100DFF");
v_gap=6;
if($get(m.s,"done")){v_gap=0;
}
for(let _z2=(v_i=0,($call($get(m.s,"o"),"count")-1)),_s2=1;_s2<0?v_i>=_z2:v_i<=_z2;v_i+=_s2){v_k=$at($get(m.s,"o"),v_i);
v_x=(v_x0+(($mod(v_i,$get(m.s,"c")))*v_pw));
v_y=(v_y0+(($div(v_i,$get(m.s,"c")))*v_ph));
v_g=$call(m.lay,"createchild","Group");
$set(v_g,"translation",[v_x,v_y]);
$set(v_g,"clippingrect",[0,0,(v_pw-v_gap),(v_ph-v_gap)]);
v_p=$f.put(m,v_g,"",(v_pw*$get(m.s,"c")),(v_ph*$get(m.s,"r")),(0-(($mod(v_k,$get(m.s,"c")))*v_pw)),(0-(($div(v_k,$get(m.s,"c")))*v_ph)));
$set(v_p,"loadsync",false);
$set(v_p,"uri",$f.picture(m));
if(!$get(m.s,"done")){if(!$eq(v_k,v_i)){$f.slab(m,m.lay,(v_x+6),(v_y+6),56,50,"0x15100DCC");
$f.bold(m,$f.st(m,(v_i+1)),(v_x+6),(v_y+10),56,36,"center","0xFFFFFFFF");
$f.opt(m,("s"+$f.st(m,v_i)),$f.st(m,(v_i+1)),v_x,v_y,(v_pw-v_gap),(v_ph-v_gap),("cut"+$f.st(m,$get(m.s,"c"))),((((((((((("cut|p"+$f.st(m,$at(m.list,$mod($get(m.s,"i"),12))))+"|")+$f.st(m,$mod(v_k,$get(m.s,"c"))))+"|")+$f.st(m,$div(v_k,$get(m.s,"c"))))+"|")+$f.st(m,$get(m.s,"c")))+"|")+$f.st(m,$get(m.s,"r")))+"|")+$f.st(m,v_i)));
}
if($eq(v_i,$get(m.s,"a"))){v_e=$f.slab(m,m.lay,v_x,v_y,(v_pw-v_gap),(v_ph-v_gap),"0xF2C35A77");
}
}
}
$f.im(m,"atticus_normal",250,264,120,620);
$f.tx(m,("Picture "+$f.st(m,($get(m.s,"i")+1))),60,80,520,64,"center","0xF2C35AFF");
$f.tx(m,((($f.st(m,$f.inplace(m,$get(m.s,"o")))+" of ")+$f.st(m,$call($get(m.s,"o"),"count")))+" in place"),60,170,520,44,"center","0xF0E2C0FF");
if($get(m.s,"peek")){v_q=$f.put(m,m.lay,"",300,444,1440,60);
$set(v_q,"loadsync",false);
$set(v_q,"uri",$f.picture(m));
}
if($get(m.s,"done")){$f.btn(m,"next","Next picture",1400,620,400,"main");
$f.btn(m,"stop","Put them away",1400,740,400);
}else{v_t="Show me the picture";
if($get(m.s,"peek")){v_t="Hide the picture";
}
$f.btn(m,"peek",v_t,1390,620,420);
if(($call(m.past,"count")>0)){$f.btn(m,"undo","Undo",1390,740,420);
}
}
$f.setscore(m,$get(m.s,"n"));
$f.ready(m);
};
$f.choose=function(m,v_id){let v_i,v_b,v_t;
if($eq(v_id,"peek")){$set(m.s,"peek",!$get(m.s,"peek"));
}else{if($eq(v_id,"stop")){$f.over(m,"Back in the box",(("You put "+$f.st(m,$get(m.s,"n")))+" pictures right."));
return;}else{if($eq(v_id,"next")){$f.cut(m,$get(m.s,"n"));
return;}else{v_i=$f.int(m,$f.val(m,$call(v_id,"mid",1)));
if($eq($get(m.s,"a"),v_i)){$set(m.s,"a",(-1));
$f.sfx(m,"tap");
$f.say(m,"Put down.");
}else{if(($get(m.s,"a")<0)){$set(m.s,"a",v_i);
$f.sfx(m,"tap");
$f.say(m,(("Piece "+$f.st(m,(v_i+1)))+". Swap it with?"));
}else{v_b=$get(m.s,"a");
$set(m.s,"a",(-1));
$f.keep(m);
v_t=$at($get(m.s,"o"),v_i);
$put($get(m.s,"o"),v_i,$at($get(m.s,"o"),v_b));
$put($get(m.s,"o"),v_b,v_t);
if(($eq($at($get(m.s,"o"),v_i),v_i)||$eq($at($get(m.s,"o"),v_b),v_b))){$f.sfx(m,"catch");
$f.say(m,"That's where that goes.");
}else{$f.sfx(m,"tap");
$f.say(m,"Swapped.");
}
if($eq($f.inplace(m,$get(m.s,"o")),$call($get(m.s,"o"),"count"))){$set(m.s,"done",true);
$set(m.s,"n",($get(m.s,"n")+1));
$f.sfx(m,"win");
$f.say(m,"There. Good as new.");
}
}
}
}
}
}
$f.show(m);
};
$f.cue=function(m,v_what,v_arg){
};
};
Roku.code["potion.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"id":"potion","name":"Potion Shelf","unit":"Recipes","back":"bg_bench.jpg","how":(("Petunia has lost the recipe. It's four bottles, in order. Left and right to choose one, OK to pour, up to take it back."+$f.chr(m,10))+"A gold bubble is the right bottle in the right place. Silver is right bottle, wrong place. She'll try whatever you make.")};};
$f.begin=function(m,){let v_i;
m.tone=["rose","sky","fern","honey","plum","salt"];
m.ring=$f.spr(m,"g_sel",160,220,0,0);
for(let _z1=(v_i=0,5),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){$f.spr(m,("g_bottle"+$f.st(m,v_i)),120,184,(330+(v_i*228)),148);
}
$f.spr(m,"g_cauldron",440,314,740,600);
m.her=$f.spr(m,"petunia_normal",260,274,1380,480);
$set(m.her,"scalerotatecenter",[130,137]);
m.at=0;
m.round=0;
$f.aim(m);
$f.setlives(m,0);
$f.recipe(m);
};
$f.aim=function(m,){
$set(m.ring,"translation",[(310+(m.at*228)),130]);
};
$f.recipe=function(m,){let v_n,v_bag,v_i;
if(!$eq(m.rows,null)){for(const _e2 of $each(m.rows)){v_n=_e2;$call(m.field,"removechild",v_n);
}
}
m.rows=[];
m.round=(m.round+1);
m.want=[];
v_bag=$f.range(m,6);
$f.shuffle(m,v_bag);
for(let _z3=(v_i=0,3),_s3=1;_s3<0?v_i>=_z3:v_i<=_z3;v_i+=_s3){if((m.round>2)){$call(m.want,"push",($f.rnd(m,6)-1));
}else{$call(m.want,"push",$at(v_bag,v_i));
}
}
m.pour=[];
m.tries=0;
m.busy=false;
$f.well(m);
if((m.round>2)){$f.say(m,"A new recipe. This one might use the same bottle twice.");
}else{$f.say(m,"Four bottles. Eight tries.");
}
};
$f.well=function(m,){
$set(m.her,"uri",$f.pic(m,"petunia_normal"));
$set(m.her,"blendcolor","0xFFFFFFFF");
$set(m.her,"rotation",0);
$set(m.her,"opacity",1);
$set(m.her,"scale",[1,1]);
};
$f.press=function(m,v_k){let v_p,v_i,v_n;
if(m.busy){return;}
if($eq(v_k,"left")){m.at=$mod(((m.at+5)),6);
}
if($eq(v_k,"right")){m.at=$mod(((m.at+1)),6);
}
$f.aim(m);
if(((($eq(v_k,"up")||$eq(v_k,"down")))&&($call(m.pour,"count")>0))){v_p=$call(m.pour,"pop");
$call(m.field,"removechild",$get(v_p,"n"));
$f.sfx(m,"tap");
}
if($eq(v_k,"OK")){v_i=$call(m.pour,"count");
v_n=$f.spr(m,("g_bottle"+$f.st(m,m.at)),84,129,(330+(m.at*228)),160);
$f.glide(m,v_n,(762+(v_i*104)),430,0.22);
$call(m.pour,"push",{"k":m.at,"n":v_n});
$f.sfx(m,("n"+$f.st(m,v_i)));
if($eq($call(m.pour,"count"),4)){m.busy=true;
$f.later(m,0.7,"stir");
}
}
};
$f.cue=function(m,v_what,v_arg){let v_gold,v_silver,v_a,v_b,v_y,v_i,v_k,v_j,v_n,v_names;
if($eq(v_what,"stir")){v_gold=0;
v_silver=0;
v_a=[];
v_b=[];
v_y=(420+(m.tries*70));
for(let _z4=(v_i=0,3),_s4=1;_s4<0?v_i>=_z4:v_i<=_z4;v_i+=_s4){v_k=$get($at(m.pour,v_i),"k");
$call(m.field,"removechild",$get($at(m.pour,v_i),"n"));
$call(m.rows,"push",$f.spr(m,("g_bottle"+$f.st(m,v_k)),42,64,(70+(v_i*52)),v_y));
if($eq(v_k,$at(m.want,v_i))){v_gold=(v_gold+1);
}else{$call(v_a,"push",v_k);
$call(v_b,"push",$at(m.want,v_i));
}
}
for(const _e6 of $each(v_a)){v_k=_e6;for(let _z5=(v_j=0,($call(v_b,"count")-1)),_s5=1;_s5<0?v_j>=_z5:v_j<=_z5;v_j+=_s5){if($eq($at(v_b,v_j),v_k)){v_silver=(v_silver+1);
$call(v_b,"delete",v_j);
break;}
}
}
for(let _z7=(v_i=0,3),_s7=1;_s7<0?v_i>=_z7:v_i<=_z7;v_i+=_s7){v_n="none";
if((v_i<v_gold)){v_n="gold";
}else{if((v_i<(v_gold+v_silver))){v_n="silver";
}
}
$call(m.rows,"push",$f.spr(m,("g_bub_"+v_n),42,42,(300+(v_i*46)),(v_y+14)));
}
m.pour=[];
m.tries=(m.tries+1);
$f.pop(m,"p_smoke",960,640,200);
if($eq(v_gold,4)){$f.well(m);
$set(m.her,"uri",$f.pic(m,"petunia_happy"));
$f.sfx(m,"win");
$f.setscore(m,(m.score+1));
$f.say(m,"That's the one! She feels marvelous.");
$f.later(m,2.6,"next");
return;}
$f.effect(m);
if((m.tries>=8)){v_names="";
for(let _z8=(v_i=0,3),_s8=1;_s8<0?v_i>=_z8:v_i<=_z8;v_i+=_s8){if((v_i>0)){v_names=(v_names+", ");
}
v_names=(v_names+$at(m.tone,$at(m.want,v_i)));
}
$f.later(m,1.8,"lost",v_names);
return;}
m.busy=false;
}else{if($eq(v_what,"next")){$f.recipe(m);
}else{if($eq(v_what,"lost")){$f.over(m,"That was the last of it",(((("It was "+v_arg)+". You found ")+$f.st(m,m.score))+" recipes."));
}
}
}
};
$f.effect=function(m,){let v_n;
$f.well(m);
$set(m.her,"uri",$f.pic(m,"petunia_surprised"));
$f.sfx(m,"fizz");
v_n=$f.rnd(m,8);
if($eq(v_n,1)){$set(m.her,"blendcolor","0x7CE08AFF");
$f.say(m,"She's gone green.");
}else{if($eq(v_n,2)){$set(m.her,"rotation",3.1416);
$f.say(m,"She's upside down. She says it's quite restful.");
}else{if($eq(v_n,3)){$set(m.her,"scale",[0.4,0.4]);
$f.say(m,"She's very small now.");
}else{if($eq(v_n,4)){$set(m.her,"scale",[1.45,1.45]);
$f.say(m,"Rather a lot of Petunia.");
}else{if($eq(v_n,5)){$set(m.her,"opacity",0.18);
$f.say(m,"Has anyone seen Petunia?");
}else{if($eq(v_n,6)){$set(m.her,"blendcolor","0xFF8FC8FF");
$f.say(m,"Pink. With the hat. She's furious.");
}else{if($eq(v_n,7)){$set(m.her,"uri",$f.pic(m,"atticus_surprised"));
$f.say(m,"That's Atticus. Where did he come from?");
}else{$set(m.her,"uri",$f.pic(m,"petunia_blissed"));
$f.say(m,"No idea what's in that one, but she'd like it again.");
}
}
}
}
}
}
}
};
$f.frame=function(m,v_dt){
};
};
Roku.code["quack.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"calm":true,"id":"quack","name":"Cure or Quackery?","unit":"Right","back":"bg_lab.jpg","how":(("Victorian medicine, and a bit either side of it. All of it really happened, which is the worrying part."+$f.chr(m,10))+"Ten questions, four answers, no clock. Petunia explains each one afterward.")};};
};
Roku.code["quest.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"calm":true,"id":"quest","name":"The Moth Market","unit":"Candles","back":"bg_dark.jpg","how":(("A story for a winter night. Boston, 1889. A ghost has lost his hat, and you have until sunup."+$f.chr(m,10))+"Choose who you are, then choose what you do. Risky things take two dice plus what you're good at. It remembers your place, so stop whenever you like.")};};
$f.begin=function(m,){
$f.tablestart(m);
m.book=$f.parsejson(m,$f.readasciifile(m,"pkg:/components/arcade/quest.json"));
m.s={"at":"","who":(-1),"w":6,"have":{},"roll":null,"seen":0};
m.saved=null;
if($call(m.prefs,"exists","quest")){m.saved=$f.parsejson(m,$call(m.prefs,"read","quest"));
}
if(!$eq(m.saved,null)){$set(m.s,"at","?");
}
$f.show(m);
};
$f.stats=function(m,){
return ["Nerve","Wits","Charm","Hands"];};
$f.statof=function(m,v_n){
return $int($at({"nerve":0,"wits":1,"charm":2,"hands":3},v_n));};
$f.show=function(m,){let v_i,v_c,v_x,v_j,v_me,v_d,v_b,v_n,v_size,v_k,v_w,v_h,v_y,v_q,v_got,v_r,v_ink,v_t,v_o,v_gap;
$f.fresh(m);
if($eq($get(m.s,"at"),"?")){$f.im(m,"k_paper",1240,700,340,150);
$f.para(m,"There's a bookmark in this. Carry on from where you stopped?",420,200,1080,240,60,"center","0x2A1408FF");
$f.btn(m,"resume","Carry on",660,500,600,"main");
$f.btn(m,"anew","Start from the beginning",660,630,600,"main");
$f.setscore(m,0);
$f.ready(m);
return;}
if(($get(m.s,"who")<0)){$f.tx(m,"Who are you tonight?",0,50,1920,84,"center","0xF2C35AFF");
for(let _z1=(v_i=0,3),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){v_c=$at($get(m.book,"call"),v_i);
v_x=(70+(v_i*450));
$f.im(m,"k_paper",430,780,v_x,180);
$f.im(m,$get(v_c,"i"),230,240,(v_x+100),210);
$f.tx(m,$get(v_c,"n"),v_x,470,430,60,"center","0x8D2434FF");
$f.para(m,$get(v_c,"d"),(v_x+40),545,350,130,36,"center","0x2A1408FF");
for(let _z2=(v_j=0,3),_s2=1;_s2<0?v_j>=_z2:v_j<=_z2;v_j+=_s2){$f.tx(m,$at($f.stats(m),v_j),(v_x+90),(690+(v_j*58)),180,40,"left","0x2A1408FF");
$f.bold(m,("+"+$f.st(m,$at($get(v_c,"s"),v_j))),(v_x+250),(690+(v_j*58)),90,40,"right","0x8D2434FF");
}
$f.opt(m,("c"+$f.st(m,v_i)),(($get(v_c,"n")+": ")+$get(v_c,"d")),v_x,180,430,780);
}
$f.setscore(m,6);
$f.ready(m);
return;}
v_me=$at($get(m.book,"call"),$get(m.s,"who"));
v_d=$at($get(m.book,"n"),$get(m.s,"at"));
v_b=$call(m.lay,"createchild","Poster");
$set(v_b,"loadsync",true);
$set(v_b,"width",1920);
$set(v_b,"height",1080);
$set(v_b,"uri",("pkg:/images/"+$get(v_d,"b")));
$f.slab(m,m.lay,0,0,640,1080,"0x0D0B1088");
v_n=$call($get(v_d,"p"),"count");
for(let _z3=(v_i=0,(v_n-1)),_s3=1;_s3<0?v_i>=_z3:v_i<=_z3;v_i+=_s3){v_size=420;
if((v_n>1)){v_size=290;
}
v_k=$at($get(v_d,"p"),v_i);
v_w=v_size;
v_h=v_size;
if(($eq($call(v_k,"left",3),"ves")||$eq(v_k,"g_hat"))){v_h=$f.int(m,(v_size*0.64));
}
if((($eq(v_k,"ves_run_l2")||$eq(v_k,"ves_run_r2"))||$eq(v_k,"ves_up1"))){v_h=$f.int(m,(v_size*0.5));
}
if($eq(v_k,"k_queen")){v_h=$f.int(m,(v_size*1.25));
}
if($eq(v_k,"k_stone")){v_w=560;
v_h=360;
if((v_n>1)){v_w=330;
v_h=212;
}
}
if($eq(v_k,"g_candle0")){v_w=$f.int(m,(v_size*0.66));
}
v_x=(320-(v_w/2));
v_y=(290-(v_h/2));
if((v_n>1)){v_x=((170+(v_i*300))-(v_w/2));
v_y=((250+(v_i*60))-(v_h/2));
}
v_q=$f.im(m,v_k,v_w,v_h,v_x,v_y);
if($eq(v_k,"g_bald")){$set(v_q,"opacity",0.9);
}
if(($eq(v_k,"g_bald")&&(($eq($get(m.s,"at"),"q3")||$eq($get(m.s,"at"),"q1"))))){$set(v_q,"opacity",0.4);
}
}
$f.tx(m,$get(v_me,"n"),40,600,560,50,"center","0xF2C35AFF");
for(let _z4=(v_j=0,3),_s4=1;_s4<0?v_j>=_z4:v_j<=_z4;v_j+=_s4){$f.tx(m,(($at($f.stats(m),v_j)+" +")+$f.st(m,$at($get(v_me,"s"),v_j))),(70+(($mod(v_j,2))*270)),(668+(($div(v_j,2))*50)),250,38,"left","0xF0E2C0FF");
}
for(let _z5=(v_i=0,7),_s5=1;_s5<0?v_i>=_z5:v_i<=_z5;v_i+=_s5){if((v_i<$get(m.s,"w"))){$f.im(m,"g_candle1",52,78,(90+(v_i*60)),778);
}
}
v_got="";
for(const _e6 of $each(["dust","matches","scalpel","breath","rowan","folded"])){v_k=_e6;if(!$eq($at($get(m.s,"have"),v_k),null)){if(!$eq(v_got,"")){v_got=(v_got+", ");
}
v_got=(v_got+$at($get(m.book,"thing"),v_k));
}
}
if(!$eq(v_got,"")){$f.para(m,("You have: "+v_got),40,866,560,110,34,"center","0xC9BCA0FF");
}
$f.im(m,"k_paper",1240,960,650,24);
if(!$eq($get(m.s,"roll"),null)){v_r=$get(m.s,"roll");
$f.tx(m,$get(v_r,"head"),690,110,1160,52,"center","0x2A1408FF");
$f.im(m,("k_die_"+$f.st(m,$get(v_r,"a"))),190,190,1010,220);
$f.im(m,("k_die_"+$f.st(m,$get(v_r,"b"))),190,190,1250,220);
$f.tx(m,((((((($f.st(m,$get(v_r,"a"))+" and ")+$f.st(m,$get(v_r,"b")))+", and ")+$f.st(m,$get(v_r,"s")))+" for your ")+$f.lcase(m,$get(v_r,"n")))+", makes"),690,460,1160,50,"center","0x2A1408FF");
v_ink="0xA3313FFF";
v_t="Not enough";
if($get(v_r,"ok")){v_ink="0x2F7A4FFF";
v_t="You did it";
}
$f.bold(m,$f.st(m,(($get(v_r,"a")+$get(v_r,"b"))+$get(v_r,"s"))),690,530,1160,110,"center",v_ink);
$f.tx(m,(((v_t+". You needed ")+$f.st(m,$get(v_r,"t")))+"."),690,670,1160,54,"center",v_ink);
$f.btn(m,"on","Go on",1060,800,420,"main");
$f.ready(m);
return;}
v_size=46;
if(($call($get(v_d,"t"),"len")>300)){v_size=42;
}
$f.para(m,$get(v_d,"t"),700,50,1140,440,v_size,"left","0x2A1408FF");
v_o=[];
for(let _z7=(v_i=0,($call($get(v_d,"c"),"count")-1)),_s7=1;_s7<0?v_i>=_z7:v_i<=_z7;v_i+=_s7){if($f.allowed(m,$at($get(v_d,"c"),v_i))){$call(v_o,"push",v_i);
}
}
v_gap=110;
if(($call(v_o,"count")<4)){v_gap=124;
}
for(let _z8=(v_j=0,($call(v_o,"count")-1)),_s8=1;_s8<0?v_j>=_z8:v_j<=_z8;v_j+=_s8){v_c=$at($get(v_d,"c"),$at(v_o,v_j));
v_y=(500+(v_j*v_gap));
if(($call(v_o,"count")>4)){v_y=(496+(v_j*90));
}
v_t=$get(v_c,"l");
if(!$eq($get(v_c,"roll"),null)){v_t=(((v_t+"  (")+$at($f.stats(m),$f.statof(m,$at($get(v_c,"roll"),0))))+")");
}
v_h=92;
if(($call(v_o,"count")>4)){v_h=78;
}
$f.slab(m,m.lay,700,v_y,1140,v_h,"0x15100DFF");
$f.slab(m,m.lay,704,(v_y+4),1132,(v_h-8),"0x6A3FB0FF");
$f.tx(m,v_t,700,(v_y+$div(((v_h-52)),2)),1140,42,"center","0xFFFFFFFF");
$f.opt(m,("o"+$f.st(m,$at(v_o,v_j))),v_t,700,v_y,1140,v_h);
}
m.score=$get(m.s,"w");
$set(m.right,"text","");
$f.ready(m);
};
$f.allowed=function(m,v_c){
if((!$eq($get(v_c,"need"),null)&&$eq($at($get(m.s,"have"),$get(v_c,"need")),null))){return false;}
if((!$eq($get(v_c,"no"),null)&&!$eq($at($get(m.s,"have"),$get(v_c,"no")),null))){return false;}
if((!$eq($get(v_c,"lacks"),null)&&!$eq($at($get(m.s,"have"),$get(v_c,"lacks")),null))){return false;}
if(($eq($get(v_c,"no"),"shadow")&&!$eq($get($get(m.s,"have"),"sold"),null))){return false;}
return true;};
$f.choose=function(m,v_id){let v_r,v_c,v_a,v_b,v_i,v_s,v_ok;
$f.sfx(m,"tap");
if($eq(v_id,"resume")){m.s=m.saved;
}else{if($eq(v_id,"anew")){$set(m.s,"at","");
}else{if($eq($call(v_id,"left",1),"c")){$set(m.s,"who",$f.int(m,$f.val(m,$call(v_id,"mid",1))));
$set(m.s,"at","a1");
}else{if($eq(v_id,"on")){v_r=$get(m.s,"roll");
$set(m.s,"roll",null);
$f.arrive(m,$get(v_r,"to"));
}else{v_c=$at($get($at($get(m.book,"n"),$get(m.s,"at")),"c"),$f.int(m,$f.val(m,$call(v_id,"mid",1))));
if(!$eq($get(v_c,"give"),null)){$put($get(m.s,"have"),$get(v_c,"give"),true);
}
if(!$eq($get(v_c,"take"),null)){$call($get(m.s,"have"),"delete",$get(v_c,"take"));
}
if(!$eq($get(v_c,"wick"),null)){$set(m.s,"w",($get(m.s,"w")+$get(v_c,"wick")));
if(($get(m.s,"w")>8)){$set(m.s,"w",8);
}
}
if(!$eq($get(v_c,"roll"),null)){v_a=$f.rnd(m,6);
v_b=$f.rnd(m,6);
v_i=$f.statof(m,$at($get(v_c,"roll"),0));
v_s=$at($get($at($get(m.book,"call"),$get(m.s,"who")),"s"),v_i);
v_ok=((((v_a+v_b)+v_s)>=$at($get(v_c,"roll"),1)));
$set(m.s,"roll",{"a":v_a,"b":v_b,"s":v_s,"t":$at($get(v_c,"roll"),1),"n":$at($f.stats(m),v_i),"ok":v_ok,"to":$get(v_c,"to"),"head":($get(v_c,"l")+"...")});
if(v_ok){$f.sfx(m,"win");
}else{$set($get(m.s,"roll"),"to",$at($get(v_c,"roll"),2));
if($eq($get(v_c,"give"),"dust")){$call($get(m.s,"have"),"delete","dust");
}
if($eq($get(v_c,"give"),"shadow")){$call($get(m.s,"have"),"delete","shadow");
}
$f.sfx(m,"no");
}
m.selid="on";
}else{$f.arrive(m,$get(v_c,"to"));
}
}
}
}
}
if(!$eq(m.phase,"play")){return;}
$f.save(m);
$f.show(m);
};
$f.arrive=function(m,v_k){
if($eq($call(v_k,"left",1),"*")){$call(m.prefs,"delete","quest");
$call(m.prefs,"flush");
m.score=0;
$f.over(m,"The end",($call(v_k,"mid",1)+". Play it again as somebody else and it goes differently."));
return;}
if(($get(m.s,"w")<=0)){$set(m.s,"w",0);
v_k="dark";
}
$set(m.s,"at",v_k);
m.selid="o0";
};
$f.save=function(m,){
if((($get(m.s,"who")<0)||$eq($get(m.s,"at"),"?"))){return;}
$call(m.prefs,"write","quest",$f.formatjson(m,m.s));
$call(m.prefs,"flush");
};
$f.cue=function(m,v_what,v_arg){
};
};
Roku.code["race.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"quick":true,"id":"race","name":"Zoomies Race","unit":"Wins in a row","back":"bg_track.jpg","how":(("Tommy against Vesalius, three laps. Tap left, right, left, right to run, and OK when it says POUNCE."+$f.chr(m,10))+"For two: one on the phone, one on the Roku remote. Whoever starts is Tommy.")};};
$f.begin=function(m,){
if($eq(m.streak,null)){m.streak=0;
}
m.score=m.streak;
m.two=false;
m.run=[$f.lane(m,"cat",547),$f.lane(m,"ves",757)];
m.big=$f.words(m,m.field,"",0,330,1920,130,"center");
$set(m.big,"color","0xFFCF4AFF");
m.state="set";
m.pounce=0.0;
m.wait=3.5;
m.brain=0.0;
$f.setlives(m,0);
$f.later(m,0.3,"say","Ready");
$f.later(m,1.2,"say","Steady");
$f.later(m,2.2,"go");
};
$f.lane=function(m,v_n,v_y){v_y=$int(v_y);
return {"n":v_n,"y":v_y,"pics":$f.reel(m,$f.frames(m,(v_n+"_run_r"),6),374,240),"x":(-20.0),"v":0.0,"f":0.0,"lap":1,"last":"","sign":$f.words(m,m.field,"Lap 1",40,(v_y+20),200,40,"left")};};
$f.cue=function(m,v_what,v_arg){
if($eq(v_what,"say")){$set(m.big,"text",v_arg);
}
if($eq(v_what,"go")){m.state="run";
$set(m.big,"text","Run!");
$f.sfx(m,"win");
$f.later(m,0.9,"say","");
}else{if($eq(v_what,"end")){$f.finish(m);
}
}
};
$f.press=function(m,v_k){let v_who;
v_who=0;
if(!$eq($get(m.top,"from"),m.starter)){v_who=1;
if(!m.two){m.two=true;
$f.say(m,"Vesalius is being played by somebody else now.");
}
}
$f.tap(m,$at(m.run,v_who),v_k);
};
$f.tap=function(m,v_r,v_k){
if(!$eq(m.state,"run")){return;}
if($eq(v_k,"OK")){if((m.pounce>0)){m.pounce=0;
$set(v_r,"v",($get(v_r,"v")+420));
$set(m.big,"text","");
$f.sfx(m,"hop");
if($eq($get(v_r,"n"),"cat")){$f.say(m,"Tommy pounces!");
}else{$f.say(m,"Vesalius pounces!");
}
}else{$set(v_r,"v",($get(v_r,"v")*0.6));
}
}else{if(($eq(v_k,"left")||$eq(v_k,"right"))){if($eq(v_k,$get(v_r,"last"))){$set(v_r,"v",($get(v_r,"v")*0.75));
}else{$set(v_r,"v",($get(v_r,"v")+92));
}
$set(v_r,"last",v_k);
}
}
};
$f.frame=function(m,v_dt){let v_v,v_k,v_i,v_r,v_n;
if($eq(m.state,"run")){if(!m.two){m.brain=(m.brain-v_dt);
if((m.brain<=0)){v_v=$at(m.run,1);
m.brain=((0.23-(m.streak*0.012))+($f.rnd(m,6)/100));
if((m.brain<0.1)){m.brain=0.1;
}
v_k="left";
if($eq($get(v_v,"last"),"left")){v_k="right";
}
if((((m.pounce>0)&&(m.pounce<0.75))&&$eq($f.rnd(m,5),1))){v_k="OK";
}
$f.tap(m,v_v,v_k);
}
}
m.wait=(m.wait-v_dt);
if((m.wait<=0)){m.wait=(3.2+($f.rnd(m,30)/10));
m.pounce=1.5;
$set(m.big,"text","POUNCE!");
}
if((m.pounce>0)){m.pounce=(m.pounce-v_dt);
if((m.pounce<=0)){$set(m.big,"text","");
}
}
}
for(let _z1=(v_i=0,1),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){v_r=$at(m.run,v_i);
$set(v_r,"v",($get(v_r,"v")-(($get(v_r,"v")*1.5)*v_dt)));
$set(v_r,"x",($get(v_r,"x")+($get(v_r,"v")*v_dt)));
$set(v_r,"f",($get(v_r,"f")+(v_dt*(($get(v_r,"v")/42)))));
v_n=$mod($f.int(m,$get(v_r,"f")),6);
if($eq(m.state,"set")){v_n=2;
}
if((($get(v_r,"x")>1380)&&$eq(m.state,"run"))){if($eq($get(v_r,"lap"),3)){m.state="won";
m.winner=v_i;
$f.sfx(m,"win");
$set(m.big,"text","Tommy wins!");
if($eq(v_i,1)){$set(m.big,"text","Vesalius wins!");
}
$f.later(m,2.2,"end");
}else{$set(v_r,"lap",($get(v_r,"lap")+1));
$set($get(v_r,"sign"),"text",("Lap "+$f.st(m,$get(v_r,"lap"))));
$set(v_r,"x",(-380));
}
}
$f.flip(m,$get(v_r,"pics"),v_n,$get(v_r,"x"),$get(v_r,"y"));
}
};
$f.finish=function(m,){let v_n;
if(m.two){if($eq(m.winner,0)){$f.over(m,"Tommy wins","He'll be insufferable. Again?");
}else{$f.over(m,"Vesalius wins","He was never in doubt. Again?");
}
}else{if($eq(m.winner,0)){m.streak=(m.streak+1);
m.score=m.streak;
$f.over(m,"Tommy wins",(("That's "+$f.st(m,m.streak))+" in a row."));
}else{v_n=m.streak;
m.streak=0;
m.score=v_n;
$f.over(m,"Vesalius wins",(("Your run of wins ends at "+$f.st(m,v_n))+"."));
}
}
};
};
Roku.code["seance.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"id":"seance","name":"Séance","unit":"Round","back":"bg_seance.jpg","how":(("The candles light themselves, one after another. Light them again in the same order, with the arrows."+$f.chr(m,10))+"OK if you need to see it once more.")};};
$f.begin=function(m,){let v_p,v_dark,v_lit;
m.c=[];
for(const _e1 of $each([["left",460,470],["up",880,250],["right",1300,470],["down",880,660]])){v_p=_e1;v_dark=$f.spr(m,"g_candle0",160,260,$at(v_p,1),$at(v_p,2));
v_lit=$f.spr(m,"g_candle1",160,260,$at(v_p,1),$at(v_p,2));
$set(v_lit,"visible",false);
$call(m.c,"push",{"k":$at(v_p,0),"dark":v_dark,"lit":v_lit});
}
m.ghost=$f.spr(m,"petunia_normal",190,200,865,300);
$set(m.ghost,"visible",false);
$f.spr(m,"g_ball",200,218,860,470);
m.seq=[];
m.peeks=1;
$f.setlives(m,3);
m.busy=true;
$f.later(m,0.8,"more");
};
$f.show=function(m,){let v_gap,v_t,v_i;
m.busy=true;
m.at=0;
v_gap=(0.72-($call(m.seq,"count")*0.03));
if((v_gap<0.38)){v_gap=0.38;
}
v_t=0.3;
for(const _e2 of $each(m.seq)){v_i=_e2;$f.later(m,v_t,"lit",v_i);
$f.later(m,(v_t+(v_gap*0.7)),"dark",v_i);
v_t=(v_t+v_gap);
}
$f.later(m,(v_t+0.1),"listen");
$f.say(m,"Watch the candles.");
};
$f.light=function(m,v_i,v_on){v_i=$int(v_i);
$set($get($at(m.c,v_i),"lit"),"visible",v_on);
$set($get($at(m.c,v_i),"dark"),"visible",!v_on);
if(v_on){$f.sfx(m,("n"+$f.st(m,v_i)));
}
};
$f.cue=function(m,v_what,v_arg){
if($eq(v_what,"more")){$call(m.seq,"push",($f.rnd(m,4)-1));
$f.show(m);
}else{if($eq(v_what,"lit")){$f.light(m,v_arg,true);
}else{if($eq(v_what,"dark")){$f.light(m,v_arg,false);
}else{if($eq(v_what,"listen")){m.busy=false;
$f.say(m,"Now you.");
}else{if($eq(v_what,"again")){$f.show(m);
}else{if($eq(v_what,"fade")){$set(m.ghost,"visible",false);
}
}
}
}
}
}
};
$f.press=function(m,v_k){let v_i,v_j;
if(m.busy){return;}
if($eq(v_k,"OK")){if((m.peeks>0)){m.peeks=(m.peeks-1);
$f.show(m);
}else{$f.say(m,"No more peeking this round.");
}
return;}
for(let _z3=(v_i=0,3),_s3=1;_s3<0?v_i>=_z3:v_i<=_z3;v_i+=_s3){if($eq($get($at(m.c,v_i),"k"),v_k)){$f.light(m,v_i,true);
$f.later(m,0.25,"dark",v_i);
if($eq($at(m.seq,m.at),v_i)){m.at=(m.at+1);
if($eq(m.at,$call(m.seq,"count"))){$f.finish(m);
}
}else{m.busy=true;
for(let _z4=(v_j=0,3),_s4=1;_s4<0?v_j>=_z4:v_j<=_z4;v_j+=_s4){$f.light(m,v_j,false);
}
if($f.hurt(m,"The candles blow out.")){$f.over(m,"The line goes dead",(("You held the circle for "+$f.st(m,m.score))+" rounds."));
}else{$f.later(m,1.4,"again");
}
}
return;}
}
};
$f.finish=function(m,){let v_wait,v_who;
m.busy=true;
m.peeks=1;
$f.setscore(m,(m.score+1));
v_wait=1.1;
if($eq($mod(m.score,4),0)){v_who=$at(["petunia","atticus","celandine"],$mod((($div(m.score,4)-1)),3));
$set(m.ghost,"uri",$f.pic(m,(v_who+"_happy")));
$set(m.ghost,"visible",true);
$set(m.ghost,"translation",[865,330]);
$f.glide(m,m.ghost,865,130,1.4);
$f.sfx(m,"win");
$f.say(m,$at(["Somebody came through. Petunia says hello.","Atticus is here. He wants to know who moved his hat.","Celandine says it's going to be a clear night."],$mod((($div(m.score,4)-1)),3)));
$f.later(m,2.8,"fade");
v_wait=3.0;
}else{$f.say(m,"The table hums.");
}
$f.later(m,v_wait,"more");
};
$f.frame=function(m,v_dt){
};
};
Roku.code["shelves.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"id":"shelves","name":"Specimen Shelves","unit":"Jars","back":"bg_shelf.jpg","how":(("Line up three jars of a kind. Arrows to choose a jar, OK to pick it up, then an arrow to swap it with its neighbor."+$f.chr(m,10))+"Thirty moves. No clock. Take your time.")};};
$f.begin=function(m,){let v_r,v_g,v_n,v_c,v_k;
$f.slab(m,m.field,112,132,1696,846,"0x1A1012FF");
m.g=[];
m.n=[];
for(let _z1=(v_r=0,5),_s1=1;_s1<0?v_r>=_z1:v_r<=_z1;v_r+=_s1){v_g=[];
v_n=[];
for(let _z2=(v_c=0,7),_s2=1;_s2<0?v_c>=_z2:v_c<=_z2;v_c+=_s2){v_k=($f.rnd(m,6)-1);
while((((((v_c>1)&&$eq($at(v_g,(v_c-1)),v_k))&&$eq($at(v_g,(v_c-2)),v_k)))||((((v_r>1)&&$eq($at($at(m.g,(v_r-1)),v_c),v_k))&&$eq($at($at(m.g,(v_r-2)),v_c),v_k))))){v_k=($f.rnd(m,6)-1);
}
$call(v_g,"push",v_k);
$call(v_n,"push",$f.spr(m,("g_jar"+$f.st(m,v_k)),112,118,$f.sx(m,v_c),$f.sy(m,v_r)));
}
$call(m.g,"push",v_g);
$call(m.n,"push",v_n);
}
m.ring=$f.spr(m,"g_sel",142,142,0,0);
m.c=3;
m.r=2;
m.held=false;
m.busy=false;
m.moves=30;
m.chain=0;
m.count=$f.words(m,m.field,"30 moves",112,490,300,54,"center");
$f.setlives(m,0);
$f.aim(m);
$f.say(m,"Pick one up.");
};
$f.sx=function(m,v_c){v_c=$int(v_c);
return $int((424+(v_c*134)));};
$f.sy=function(m,v_r){v_r=$int(v_r);
return $int((152+(v_r*136)));};
$f.aim=function(m,){
$set(m.ring,"translation",[($f.sx(m,m.c)-15),($f.sy(m,m.r)-12)]);
$set(m.ring,"blendcolor","0xFFFFFFFF");
if(m.held){$set(m.ring,"blendcolor","0x80FFB0FF");
}
};
$f.press=function(m,v_k){let v_c,v_r,v_was;
if(m.busy){return;}
if($eq(v_k,"OK")){m.held=!m.held;
$f.sfx(m,"tap");
$f.aim(m);
return;}
v_c=m.c;
v_r=m.r;
if($eq(v_k,"left")){v_c=(v_c-1);
}
if($eq(v_k,"right")){v_c=(v_c+1);
}
if($eq(v_k,"up")){v_r=(v_r-1);
}
if($eq(v_k,"down")){v_r=(v_r+1);
}
if(((((v_c<0)||(v_c>7))||(v_r<0))||(v_r>5))){return;}
if(!m.held){m.c=v_c;
m.r=v_r;
$f.aim(m);
return;}
m.held=false;
m.busy=true;
$f.swap(m,m.r,m.c,v_r,v_c);
v_was=[m.r,m.c,v_r,v_c];
m.c=v_c;
m.r=v_r;
$f.aim(m);
m.chain=0;
if($eq($call($f.found(m),"count"),0)){$f.later(m,0.25,"undo",v_was);
}else{m.moves=(m.moves-1);
$set(m.count,"text",($f.st(m,m.moves)+" moves"));
if($eq(m.moves,1)){$set(m.count,"text","1 move");
}
$f.later(m,0.2,"clear");
}
};
$f.swap=function(m,v_r0,v_c0,v_r1,v_c1){v_r0=$int(v_r0);v_c0=$int(v_c0);v_r1=$int(v_r1);v_c1=$int(v_c1);let v_k,v_n;
v_k=$at($at(m.g,v_r0),v_c0);
$put($at(m.g,v_r0),v_c0,$at($at(m.g,v_r1),v_c1));
$put($at(m.g,v_r1),v_c1,v_k);
v_n=$at($at(m.n,v_r0),v_c0);
$put($at(m.n,v_r0),v_c0,$at($at(m.n,v_r1),v_c1));
$put($at(m.n,v_r1),v_c1,v_n);
$f.glide(m,$at($at(m.n,v_r0),v_c0),$f.sx(m,v_c0),$f.sy(m,v_r0),0.16);
$f.glide(m,$at($at(m.n,v_r1),v_c1),$f.sx(m,v_c1),$f.sy(m,v_r1),0.16);
};
$f.found=function(m,){let v_hit,v_r,v_c,v_k,v_i;
v_hit={};
for(let _z3=(v_r=0,5),_s3=1;_s3<0?v_r>=_z3:v_r<=_z3;v_r+=_s3){for(let _z4=(v_c=0,7),_s4=1;_s4<0?v_c>=_z4:v_c<=_z4;v_c+=_s4){v_k=$at($at(m.g,v_r),v_c);
if((((v_c<6)&&$eq($at($at(m.g,v_r),(v_c+1)),v_k))&&$eq($at($at(m.g,v_r),(v_c+2)),v_k))){for(let _z5=(v_i=0,2),_s5=1;_s5<0?v_i>=_z5:v_i<=_z5;v_i+=_s5){$put(v_hit,$f.st(m,(((v_r*8)+v_c)+v_i)),true);
}
}
if((((v_r<4)&&$eq($at($at(m.g,(v_r+1)),v_c),v_k))&&$eq($at($at(m.g,(v_r+2)),v_c),v_k))){for(let _z6=(v_i=0,2),_s6=1;_s6<0?v_i>=_z6:v_i<=_z6;v_i+=_s6){$put(v_hit,$f.st(m,((((v_r+v_i))*8)+v_c)),true);
}
}
}
}
return $call(v_hit,"keys");};
$f.stuck=function(m,){let v_r,v_c,v_d,v_a,v_b,v_k,v_ok;
for(let _z7=(v_r=0,5),_s7=1;_s7<0?v_r>=_z7:v_r<=_z7;v_r+=_s7){for(let _z8=(v_c=0,7),_s8=1;_s8<0?v_c>=_z8:v_c<=_z8;v_c+=_s8){for(const _e9 of $each([[0,1],[1,0]])){v_d=_e9;v_a=(v_r+$at(v_d,0));
v_b=(v_c+$at(v_d,1));
if(((v_a<6)&&(v_b<8))){v_k=$at($at(m.g,v_r),v_c);
$put($at(m.g,v_r),v_c,$at($at(m.g,v_a),v_b));
$put($at(m.g,v_a),v_b,v_k);
v_ok=(($call($f.found(m),"count")>0));
v_k=$at($at(m.g,v_r),v_c);
$put($at(m.g,v_r),v_c,$at($at(m.g,v_a),v_b));
$put($at(m.g,v_a),v_b,v_k);
if(v_ok){return false;}
}
}
}
}
return true;};
$f.cue=function(m,v_what,v_arg){let v_list,v_r,v_c,v_k,v_i,v_gap,v_n;
if($eq(v_what,"undo")){$f.swap(m,$at(v_arg,0),$at(v_arg,1),$at(v_arg,2),$at(v_arg,3));
m.c=$at(v_arg,1);
m.r=$at(v_arg,0);
$f.aim(m);
$f.sfx(m,"no");
$f.later(m,0.18,"ready");
}else{if($eq(v_what,"ready")){m.busy=false;
}else{if($eq(v_what,"clear")){v_list=$f.found(m);
if($eq($call(v_list,"count"),0)){if((m.moves<=0)){$f.over(m,"All shelved",(("You put away "+$f.st(m,m.score))+" jars."));
return;}
if($f.stuck(m)){$f.say(m,"Nothing left to match. Petunia rearranges the shelves.");
for(let _z10=(v_r=0,5),_s10=1;_s10<0?v_r>=_z10:v_r<=_z10;v_r+=_s10){for(let _z11=(v_c=0,7),_s11=1;_s11<0?v_c>=_z11:v_c<=_z11;v_c+=_s11){$put($at(m.g,v_r),v_c,($f.rnd(m,6)-1));
$set($at($at(m.n,v_r),v_c),"uri",$f.pic(m,("g_jar"+$f.st(m,$at($at(m.g,v_r),v_c)))));
}
}
$f.later(m,0.4,"clear");
return;}
m.busy=false;
return;}
m.chain=(m.chain+1);
$f.sfx(m,("n"+$f.st(m,$mod(((m.chain-1)),4))));
for(const _e12 of $each(v_list)){v_k=_e12;v_i=$f.int(m,$f.val(m,v_k));
v_r=$div(v_i,8);
v_c=$mod(v_i,8);
$put($at(m.g,v_r),v_c,(-1));
$set($at($at(m.n,v_r),v_c),"visible",false);
}
$f.setscore(m,(m.score+($call(v_list,"count")*m.chain)));
if(($call(v_list,"count")>3)){m.moves=(m.moves+1);
$set(m.count,"text",($f.st(m,m.moves)+" moves"));
$f.say(m,"Four or more. Have another move.");
}else{if((m.chain>1)){$f.say(m,"And again!");
}
}
$f.later(m,0.16,"drop");
}else{if($eq(v_what,"drop")){for(let _z13=(v_c=0,7),_s13=1;_s13<0?v_c>=_z13:v_c<=_z13;v_c+=_s13){v_gap=0;
for(let _z14=(v_r=5,0),_s14=(-1);_s14<0?v_r>=_z14:v_r<=_z14;v_r+=_s14){if($eq($at($at(m.g,v_r),v_c),(-1))){v_gap=(v_gap+1);
}else{if((v_gap>0)){$put($at(m.g,(v_r+v_gap)),v_c,$at($at(m.g,v_r),v_c));
$put($at(m.g,v_r),v_c,(-1));
v_n=$at($at(m.n,(v_r+v_gap)),v_c);
$put($at(m.n,(v_r+v_gap)),v_c,$at($at(m.n,v_r),v_c));
$put($at(m.n,v_r),v_c,v_n);
$f.glide(m,$at($at(m.n,(v_r+v_gap)),v_c),$f.sx(m,v_c),$f.sy(m,(v_r+v_gap)),0.22);
}
}
}
for(let _z15=(v_r=(v_gap-1),0),_s15=(-1);_s15<0?v_r>=_z15:v_r<=_z15;v_r+=_s15){$put($at(m.g,v_r),v_c,($f.rnd(m,6)-1));
v_n=$at($at(m.n,v_r),v_c);
$set(v_n,"uri",$f.pic(m,("g_jar"+$f.st(m,$at($at(m.g,v_r),v_c)))));
$set(v_n,"translation",[$f.sx(m,v_c),($f.sy(m,(v_r-v_gap))+30)]);
$set(v_n,"visible",true);
$f.glide(m,v_n,$f.sx(m,v_c),$f.sy(m,v_r),0.22);
}
}
$f.later(m,0.28,"clear");
}
}
}
}
};
$f.frame=function(m,v_dt){
};
};
Roku.code["stars.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"id":"stars","name":"Celandine's Stars","unit":"Drawn","back":"bg_sky.jpg","how":(("Celandine shows you a constellation. When it fades, draw it again: arrows go from star to star, OK joins them."+$f.chr(m,10))+"No hurry. Some of these she made up herself.")};};
$f.charts=function(m,){
return [{"n":"The Plough","s":"Or the Big Dipper. She says both are fine.","p":[[420,330],[600,300],[740,380],[870,450],[900,640],[1180,650],[1230,450]],"l":[0,1,2,3,4,5,6,3]},{"n":"Cassiopeia","s":"A queen who went on about her looks.","p":[[480,300],[700,560],[940,360],[1180,620],[1420,340]],"l":[0,1,2,3,4]},{"n":"The Top Hat","s":"Atticus asked for this one.","p":[[520,720],[720,720],[720,320],[1160,320],[1160,720],[1360,720]],"l":[0,1,2,3,4,5,0]},{"n":"Tommy's Tail","s":"Best seen just after he's knocked something over.","p":[[500,760],[680,700],[820,560],[800,380],[940,260],[1120,300],[1160,440]],"l":[0,1,2,3,4,5,6]},{"n":"Orion","s":"He's been looking for that belt for years.","p":[[660,240],[1160,260],[1000,500],[920,530],[840,560],[700,820],[1180,800]],"l":[0,1,2,3,4,0,4,5,6,2]},{"n":"The Teacup","s":"It turns up at about four o'clock.","p":[[600,340],[1100,340],[1040,680],[660,680],[1320,420],[1240,600]],"l":[0,1,2,3,0,1,4,5,2]},{"n":"The Coffin","s":"Low in the west. Nobody's in it. She checked.","p":[[860,200],[1060,200],[1180,400],[1060,840],[860,840],[740,400]],"l":[0,1,2,3,4,5,0]},{"n":"The Bathtub","s":"Six hundred light years, and still warm.","p":[[460,400],[1400,400],[1300,660],[580,660],[520,800],[1360,800]],"l":[4,3,0,1,2,5,2,3]},{"n":"The Moth","s":"It only comes out if you leave the lamp on.","p":[[940,320],[940,700],[600,240],[480,480],[700,620],[1280,240],[1400,480],[1180,620]],"l":[0,2,3,4,1,7,6,5,0,1]},{"n":"Princess Pretty Paws","s":"Brightest when she's asleep.","p":[[700,260],[780,420],[1100,420],[1180,260],[1260,600],[940,820],[620,600]],"l":[0,1,2,3,4,5,6,0]}];};
$f.begin=function(m,){
m.charts=$f.charts(m);
m.n=0;
$f.setlives(m,0);
$f.chart(m);
};
$f.chart=function(m,){let v_i,v_a,v_b,v_p;
$f.wipe(m);
m.g=$at(m.charts,m.n);
m.lines=[];
m.ghosts=[];
for(let _z1=(v_i=1,($call($get(m.g,"l"),"count")-1)),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){v_a=$at($get(m.g,"p"),$at($get(m.g,"l"),(v_i-1)));
v_b=$at($get(m.g,"p"),$at($get(m.g,"l"),v_i));
$call(m.ghosts,"push",$f.stroke(m,$at(v_a,0),$at(v_a,1),$at(v_b,0),$at(v_b,1),7,"0xB9A8F0C0"));
}
m.stars=[];
for(const _e2 of $each($get(m.g,"p"))){v_p=_e2;$call(m.stars,"push",{"x":$at(v_p,0),"y":$at(v_p,1),"node":$f.spr(m,"g_star",80,80,($at(v_p,0)-40),($at(v_p,1)-40))});
}
m.ring=$f.spr(m,"g_ring",110,110,0,0);
$set(m.ring,"visible",false);
m.her=$f.spr(m,"celandine_normal",190,200,80,800);
m.leg=1;
m.slips=0;
m.cur=$at($get(m.g,"l"),0);
m.busy=true;
m.done=false;
$f.later(m,(2.6+($call($get(m.g,"l"),"count")*0.25)),"hide");
$f.say(m,"Look carefully.");
};
$f.cue=function(m,v_what,v_arg){let v_g;
if($eq(v_what,"hide")){for(const _e3 of $each(m.ghosts)){v_g=_e3;$set(v_g,"visible",false);
}
m.busy=false;
$set($get($at(m.stars,$at($get(m.g,"l"),(m.leg-1))),"node"),"uri",$f.pic(m,"g_star1"));
$set(m.ring,"visible",true);
$f.ring(m);
$f.say(m,"Start from the bright one. Tap the next star.");
}else{if($eq(v_what,"wink")){$set(m.her,"uri",$f.pic(m,"celandine_normal"));
}
}
};
$f.ring=function(m,){let v_s;
v_s=$at(m.stars,m.cur);
$set(m.ring,"translation",[($get(v_s,"x")-55),($get(v_s,"y")-55)]);
};
$f.press=function(m,v_k){let v_i,v_from,v_want,v_g,v_a,v_b,v_s;
if(m.done){if($eq(v_k,"OK")){m.n=(m.n+1);
if((m.n>=$call(m.charts,"count"))){$f.over(m,"The whole sky","You've drawn every constellation she knows.");
}else{$f.chart(m);
}
}
return;}
if(m.busy){return;}
if(!$eq(v_k,"OK")){v_i=$f.toward(m,m.stars,$get($at(m.stars,m.cur),"x"),$get($at(m.stars,m.cur),"y"),v_k);
if((v_i>=0)){m.cur=v_i;
$f.sfx(m,"tap");
}
$f.ring(m);
return;}
v_from=$at($get(m.g,"l"),(m.leg-1));
v_want=$at($get(m.g,"l"),m.leg);
if($eq(m.cur,v_from)){m.busy=true;
for(const _e4 of $each(m.ghosts)){v_g=_e4;$set(v_g,"visible",true);
}
$set(m.ring,"visible",false);
$f.later(m,1.5,"hide");
$f.say(m,"Like this.");
return;}
if(!$eq(m.cur,v_want)){m.slips=(m.slips+1);
$f.sfx(m,"no");
$set(m.her,"uri",$f.pic(m,"celandine_surprised"));
$f.later(m,0.9,"wink");
$f.say(m,"Not that one, dear. Tap the bright star to see it again.");
return;}
v_a=$at(m.stars,v_from);
v_b=$at(m.stars,v_want);
$f.stroke(m,$get(v_a,"x"),$get(v_a,"y"),$get(v_b,"x"),$get(v_b,"y"),8,"0xFFDF8AE0");
$set($get(v_a,"node"),"uri",$f.pic(m,"g_star"));
$set($get(v_b,"node"),"uri",$f.pic(m,"g_star1"));
$f.sfx(m,("n"+$f.st(m,$mod(m.leg,4))));
m.leg=(m.leg+1);
if((m.leg<$call($get(m.g,"l"),"count"))){return;}
m.done=true;
$set(m.ring,"visible",false);
for(const _e5 of $each(m.stars)){v_s=_e5;$set($get(v_s,"node"),"uri",$f.pic(m,"g_star1"));
}
$set(m.her,"uri",$f.pic(m,"celandine_happy"));
$f.sfx(m,"win");
$f.setscore(m,(m.score+1));
$f.words(m,m.field,$get(m.g,"n"),300,100,1320,80,"center");
$f.say(m,($get(m.g,"s")+"   Tap for the next."));
};
$f.frame=function(m,v_dt){
};
};
Roku.code["zoom.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.about=function(m,){
return {"quick":true,"id":"zoom","name":"Tommy's Zoomies","unit":"Yards","back":"bg_run.jpg","how":(("It's three in the morning and Tommy has to run. OK or up to jump."+$f.chr(m,10))+"Vesalius is right behind. Catnip gives you a bit more room.")};};
$f.begin=function(m,){let v_i,v_n,v_x,v_e,v_r,v_j;
m.wall=[];
v_i=0;
for(const _e1 of $each([["petunia_normal",150,158],["g_clock",110,130],["atticus_normal",150,158],["g_web",130,130],["celandine_normal",150,158]])){v_n=_e1;v_x=((v_i*480.0)+300);
v_e=$f.slab(m,m.field,0,0,218,228,"0xA3742EFF");
v_r=$f.slab(m,m.field,0,0,190,200,"0x2A1F30FF");
$call(m.wall,"push",{"x":v_x,"pic":$f.spr(m,$at(v_n,0),$at(v_n,1),$at(v_n,2),0,0),"r":v_r,"e":v_e,"w":$at(v_n,1),"h":$at(v_n,2)});
v_i=(v_i+1);
}
m.things=[];
for(let _z2=(v_j=0,3),_s2=1;_s2<0?v_j>=_z2:v_j<=_z2;v_j+=_s2){$call(m.things,"push",{"on":false,"x":0.0,"w":0,"h":0,"y":0,"good":false,"node":$f.spr(m,"g_stool",170,150,(-400),0)});
}
m.ves=$f.reel(m,$f.frames(m,"ves_run_r",6),374,240);
m.tom=$f.reel(m,$f.frames(m,"cat_run_r",6),374,240);
m.y=0.0;
m.v=0.0;
m.f=0.0;
m.far=0.0;
m.safe=0.0;
m.back2=(-330.0);
m.gap=1.2;
m.hold=0.0;
$f.setlives(m,3);
$f.say(m,"Go!");
};
$f.press=function(m,v_k){
if(($eq(v_k,"OK")||$eq(v_k,"up"))){m.hold=0.18;
}
};
$f.cue=function(m,v_what,v_arg){
};
$f.frame=function(m,v_dt){let v_pace,v_n,v_w,v_i,v_near,v_t,v_k;
v_pace=(640+(m.far*0.011));
if((v_pace>1250)){v_pace=1250;
}
m.far=(m.far+(v_pace*v_dt));
v_n=$f.int(m,(m.far/110));
if(!$eq(v_n,m.score)){m.score=v_n;
$set(m.right,"text",("Yards  "+$f.st(m,v_n)));
if($eq($mod(v_n,25),0)){$f.tell(m);
}
}
for(const _e3 of $each(m.wall)){v_w=_e3;$set(v_w,"x",($get(v_w,"x")-((v_pace*0.45)*v_dt)));
if(($get(v_w,"x")<(-260))){$set(v_w,"x",($get(v_w,"x")+2400));
}
$set($get(v_w,"r"),"translation",[($get(v_w,"x")-95),300]);
$set($get(v_w,"e"),"translation",[($get(v_w,"x")-109),286]);
$set($get(v_w,"pic"),"translation",[($get(v_w,"x")-($get(v_w,"w")/2)),(400-($get(v_w,"h")/2))]);
}
if((m.hold>0)){m.hold=(m.hold-v_dt);
if((m.y<=0)){m.v=1330;
m.y=1;
m.hold=0;
$f.sfx(m,"hop");
}
}
if((m.y>0)){m.v=(m.v-(3300*v_dt));
m.y=(m.y+(m.v*v_dt));
if((m.y<0)){m.y=0;
}
}
m.f=(m.f+(v_dt*((11+(v_pace/160)))));
v_i=$mod($f.int(m,m.f),6);
if((m.y>0)){v_i=0;
}
$f.flip(m,m.tom,v_i,480,(770-m.y));
$set($at($get(m.tom,"pics"),v_i),"opacity",1);
if((m.safe>0)){m.safe=(m.safe-v_dt);
if($eq($mod($f.int(m,(m.safe*10)),2),0)){$set($at($get(m.tom,"pics"),v_i),"opacity",0.45);
}
}
v_near=((-330)+(((3-m.lives))*150));
m.back2=(m.back2+((((v_near-m.back2))*2)*v_dt));
$f.flip(m,m.ves,$mod($f.int(m,(m.f*0.9)),6),m.back2,770);
m.gap=(m.gap-v_dt);
if((m.gap<=0)){m.gap=(((900+$f.rnd(m,700)))/v_pace);
for(const _e4 of $each(m.things)){v_t=_e4;if(!$get(v_t,"on")){$set(v_t,"on",true);
$set(v_t,"x",1960);
$set(v_t,"good",($eq($f.rnd(m,6),1)));
v_k=$at([["g_stool",170,150,993],["g_books",170,130,993],["yin_loaf0",250,125,985],["gerald_ok0",216,101,993],["dish",150,66,995]],($f.rnd(m,5)-1));
if($get(v_t,"good")){v_k=["p_sprig",140,80,720];
}
$set($get(v_t,"node"),"uri",$f.pic(m,$at(v_k,0)));
$set(v_t,"w",$at(v_k,1));
$set(v_t,"h",$at(v_k,2));
$set(v_t,"y",($at(v_k,3)-$at(v_k,2)));
$set($get(v_t,"node"),"width",$get(v_t,"w"));
$set($get(v_t,"node"),"height",$get(v_t,"h"));
$set($get(v_t,"node"),"visible",true);
break;}
}
}
for(const _e5 of $each(m.things)){v_t=_e5;if($get(v_t,"on")){$set(v_t,"x",($get(v_t,"x")-(v_pace*v_dt)));
$set($get(v_t,"node"),"translation",[$get(v_t,"x"),$get(v_t,"y")]);
if(($get(v_t,"x")<(-300))){$set(v_t,"on",false);
}
if((($get(v_t,"x")<740)&&(($get(v_t,"x")+$get(v_t,"w"))>590))){if($get(v_t,"good")){if((m.y>90)){$set(v_t,"on",false);
$set($get(v_t,"node"),"visible",false);
$f.sfx(m,"catch");
if((m.lives<3)){$f.setlives(m,(m.lives+1));
}
$f.say(m,"Catnip! Oh, he's gone.");
}
}else{if(((m.safe<=0)&&(m.y<($get(v_t,"h")-46)))){m.safe=1.3;
$f.sfx(m,"hit");
if($f.hurt(m,$at(["Into the furniture!","Smooth.","He meant to do that."],($f.rnd(m,3)-1)))){$f.over(m,"Vesalius has him",(("Tommy ran "+$f.st(m,m.score))+" yards. They're both going round again."));
return;}
}
}
}
}
}
};
};
Roku.code["sky.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.wrap=function(m,v_x){
return (v_x-(360*$f.floord(m,(v_x/360))));};
$f.floord=function(m,v_x){let v_n;
v_n=$f.fix(m,v_x);
if((v_n>v_x)){v_n=(v_n-1);
}
return v_n;};
$f.dsin=function(m,v_x){
return $f.sin(m,($f.wrap(m,v_x)*0.017453292519943295));};
$f.dcos=function(m,v_x){
return $f.cos(m,($f.wrap(m,v_x)*0.017453292519943295));};
$f.orbits=function(m,){
return {"mercury":[0.38709927,0.20563593,7.00497902,252.2503235,77.45779628,48.33076593,149472.67411175,0.16047689,(-0.12534081)],"venus":[0.72333566,0.00677672,3.39467605,181.9790995,131.60246718,76.67984255,58517.81538729,0.00268329,(-0.27769418)],"earth":[1.00000261,0.01671123,0.0,100.46457166,102.93768193,0.0,35999.37244981,0.32327364,0.0],"mars":[1.52371034,0.0933941,1.84969142,(-4.55343205),(-23.94362959),49.55953891,19140.30268499,0.44441088,(-0.29257343)],"jupiter":[5.202887,0.04838624,1.30439695,34.39644051,14.72847983,100.47390909,3034.74612775,0.21252668,0.20469106],"saturn":[9.53667594,0.05386179,2.48599187,49.95424423,92.59887831,113.66242448,1222.49362201,(-0.41897216),(-0.28867794)],"uranus":[19.18916464,0.04725744,0.77263783,313.23810451,170.9542763,74.01692503,428.48202785,0.40805281,0.04240589],"neptune":[30.06992276,0.00859048,1.77004347,(-55.12002969),44.96476227,131.78422574,218.45945325,(-0.32241464),(-0.00508664)],"pluto":[39.48211675,0.2488273,17.14001206,238.92903833,224.06891629,110.30393684,145.20780515,(-0.04062942),(-0.01183482)]};};
$f.place=function(m,v_o,v_t){let v_e,v_w,v_nd,v_mm,v_ec,v_i,v_x,v_y,v_p,v_a,v_b;
v_e=$at(v_o,1);
v_w=($at(v_o,4)+($at(v_o,7)*v_t));
v_nd=($at(v_o,5)+($at(v_o,8)*v_t));
v_mm=$f.wrap(m,(($at(v_o,3)+($at(v_o,6)*v_t))-v_w));
v_ec=(v_mm+((57.29577951308232*v_e)*$f.dsin(m,v_mm)));
for(let _z1=(v_i=1,8),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){v_ec=(v_ec-((((v_ec-((57.29577951308232*v_e)*$f.dsin(m,v_ec)))-v_mm))/((1-(v_e*$f.dcos(m,v_ec))))));
}
v_x=($at(v_o,0)*(($f.dcos(m,v_ec)-v_e)));
v_y=(($at(v_o,0)*$f.sqr(m,(1-(v_e*v_e))))*$f.dsin(m,v_ec));
v_p=(v_w-v_nd);
v_a=((v_x*$f.dcos(m,v_p))-(v_y*$f.dsin(m,v_p)));
v_b=((v_x*$f.dsin(m,v_p))+(v_y*$f.dcos(m,v_p)));
return {"x":((v_a*$f.dcos(m,v_nd))-((v_b*$f.dsin(m,v_nd))*$f.dcos(m,$at(v_o,2)))),"y":((v_a*$f.dsin(m,v_nd))+((v_b*$f.dcos(m,v_nd))*$f.dcos(m,$at(v_o,2))))};};
$f.bearing=function(m,v_y,v_x){let v_a;
if($eq(v_x,0)){if((v_y>0)){return 90;}
return 270;}
v_a=($f.atn(m,(v_y/v_x))*57.29577951308232);
if((v_x<0)){v_a=(v_a+180);
}
return $f.wrap(m,v_a);};
$f.longitudes=function(m,v_d){let v_t,v_o,v_e,v_drift,v_sky,v_n,v_p,v_l,v_dd,v_sm,v_mp,v_f;
v_t=(v_d/36525);
v_o=$f.orbits(m);
v_e=$f.place(m,$get(v_o,"earth"),v_t);
v_drift=(1.396971*v_t);
v_sky={"sun":$f.wrap(m,($f.bearing(m,(-$get(v_e,"y")),(-$get(v_e,"x")))+v_drift))};
for(const _e2 of $each(["mercury","venus","mars","jupiter","saturn","uranus","neptune","pluto"])){v_n=_e2;v_p=$f.place(m,$at(v_o,v_n),v_t);
$put(v_sky,v_n,$f.wrap(m,($f.bearing(m,($get(v_p,"y")-$get(v_e,"y")),($get(v_p,"x")-$get(v_e,"x")))+v_drift)));
}
v_l=(218.3164477+(481267.88123421*v_t));
v_dd=(297.8501921+(445267.1114034*v_t));
v_sm=(357.5291092+(35999.0502909*v_t));
v_mp=(134.9633964+(477198.8675055*v_t));
v_f=(93.272095+(483202.0175233*v_t));
v_l=(((((v_l+(6.288774*$f.dsin(m,v_mp)))+(1.274027*$f.dsin(m,((2*v_dd)-v_mp))))+(0.658314*$f.dsin(m,(2*v_dd))))+(0.213618*$f.dsin(m,(2*v_mp))))-(0.185116*$f.dsin(m,v_sm)));
v_l=(((((v_l-(0.114332*$f.dsin(m,(2*v_f))))+(0.058793*$f.dsin(m,((2*v_dd)-(2*v_mp)))))+(0.057066*$f.dsin(m,(((2*v_dd)-v_sm)-v_mp))))+(0.053322*$f.dsin(m,((2*v_dd)+v_mp))))+(0.045758*$f.dsin(m,((2*v_dd)-v_sm))));
$set(v_sky,"moon",$f.wrap(m,v_l));
return v_sky;};
$f.skyat=function(m,v_seconds){let v_d,v_now,v_soon,v_r,v_n;
v_d=((v_seconds/86400)-10957.5);
v_now=$f.longitudes(m,v_d);
v_soon=$f.longitudes(m,(v_d+0.5));
v_r={"at":v_now,"sign":{},"back":{}};
for(const _e3 of $each(v_now)){v_n=_e3;$put($get(v_r,"sign"),v_n,$f.int(m,($at(v_now,v_n)/30)));
$put($get(v_r,"back"),v_n,(($f.dsin(m,($at(v_soon,v_n)-$at(v_now,v_n)))<0)));
}
$set(v_r,"phase",$f.wrap(m,($get(v_now,"moon")-$get(v_now,"sun"))));
return v_r;};
$f.phasename=function(m,v_p){
if(((v_p<8)||(v_p>352))){return "new";}
if((v_p<82)){return "a waxing crescent";}
if((v_p<98)){return "at first quarter";}
if((v_p<172)){return "waxing, nearly full";}
if((v_p<188)){return "full";}
if((v_p<262)){return "waning, past full";}
if((v_p<278)){return "at last quarter";}
return "a waning crescent";};
$f.signs=function(m,){
return ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];};
$f.rising=function(m,v_d,v_lat,v_lon){let v_ramc,v_eps;
v_ramc=$f.wrap(m,((280.46061837+(360.98564736629*v_d))+v_lon));
v_eps=(23.4393-(0.00000035626*v_d));
return $f.bearing(m,$f.dcos(m,v_ramc),(0-((($f.dsin(m,v_ramc)*$f.dcos(m,v_eps))+(($f.dsin(m,v_lat)/$f.dcos(m,v_lat))*$f.dsin(m,v_eps))))));};
$f.chartof=function(m,v_b){let v_d,v_c;
v_d=(($at(v_b,0)-10957.5)+($at(v_b,1)/86400));
v_c={"at":$f.longitudes(m,v_d),"timed":($eq($at(v_b,4),1))};
if($get(v_c,"timed")){$set($get(v_c,"at"),"rising",$f.rising(m,v_d,$at(v_b,2),$at(v_b,3)));
}
return v_c;};
$f.aspect=function(m,v_a,v_b,v_orb){let v_g,v_k,v_off;
v_g=$f.wrap(m,(v_a-v_b));
if((v_g>180)){v_g=(360-v_g);
}
for(const _e4 of $each([[0,"conjunct",0],[60,"sextile",1],[90,"square",2],[120,"trine",1],[180,"opposite",2]])){v_k=_e4;v_off=$f.abs(m,(v_g-$at(v_k,0)));
if((v_off<=v_orb)){return [$at(v_k,1),v_off,$at(v_k,2)];}
}
return null;};
$f.transits=function(m,v_now,v_c){let v_weight,v_wide,v_near,v_o,v_t,v_n,v_skip,v_a,v_s,v_i,v_j,v_q;
v_weight={"pluto":10,"neptune":9,"uranus":9,"saturn":10,"jupiter":7,"mars":5,"sun":2,"venus":2,"mercury":2};
v_wide={"pluto":2,"neptune":2,"uranus":2,"saturn":2.5,"jupiter":2,"mars":1.5,"sun":1,"venus":1,"mercury":1};
v_near={"sun":10,"moon":10,"rising":10,"mercury":6,"venus":7,"mars":7,"jupiter":3,"saturn":4};
v_o=[];
for(const _e6 of $each(v_weight)){v_t=_e6;for(const _e5 of $each(v_near)){v_n=_e5;if(!$eq($at($get(v_c,"at"),v_n),null)){v_skip=(($eq(v_n,"moon")&&!$get(v_c,"timed")));
if(!v_skip){v_a=$f.aspect(m,$at($get(v_now,"at"),v_t),$at($get(v_c,"at"),v_n),$at(v_wide,v_t));
if(!$eq(v_a,null)){v_s=(($at(v_weight,v_t)+$at(v_near,v_n))-($at(v_a,1)*3));
if((($eq(v_t,v_n)&&$eq($at(v_a,0),"conjunct"))&&(($eq(v_t,"saturn")||$eq(v_t,"jupiter"))))){v_s=(v_s+12);
}
$call(v_o,"push",{"t":v_t,"n":v_n,"a":$at(v_a,0),"off":$at(v_a,1),"k":$at(v_a,2),"s":v_s});
}
}
}
}
}
for(let _z7=(v_i=0,($call(v_o,"count")-2)),_s7=1;_s7<0?v_i>=_z7:v_i<=_z7;v_i+=_s7){for(let _z8=(v_j=(v_i+1),($call(v_o,"count")-1)),_s8=1;_s8<0?v_j>=_z8:v_j<=_z8;v_j+=_s8){if(($get($at(v_o,v_j),"s")>$get($at(v_o,v_i),"s"))){v_q=$at(v_o,v_i);
$put(v_o,v_i,$at(v_o,v_j));
$put(v_o,v_j,v_q);
}
}
}
return v_o;};
};
Roku.code["oracle.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.init=function(m,){
m.words=$f.parsejson(m,$f.readasciifile(m,"pkg:/components/arcade/oracle.json"));
m.prefs=$f.createobject(m,"roRegistrySection","prefs");
m.sign=(-1);
if($call(m.prefs,"exists","sign")){m.sign=$f.int(m,$f.val(m,$call(m.prefs,"read","sign")));
}
m.chart=null;
if($call(m.prefs,"exists","born")){$f.readbirth(m,$call(m.prefs,"read","born"));
}
m.loud=true;
if($call(m.prefs,"exists","voice")){m.loud=(!$eq($call(m.prefs,"read","voice"),"off"));
}
m.back=$f.pict(m,m.top,"",1920,1080,0,0);
$set(m.back,"uri","pkg:/images/bg_oracle.jpg");
m.bust=$f.pict(m,m.top,"o_bust",400,290,275,512);
$set(m.bust,"scalerotatecenter",[200,290]);
m.skull=$call(m.top,"createchild","Group");
$set(m.skull,"translation",[305,158]);
$set(m.skull,"scalerotatecenter",[170,350]);
$f.pict(m,m.skull,"o_hair",340,420,0,0);
$f.pict(m,m.skull,"o_mouth",340,420,0,0);
m.eyes=$f.pict(m,m.skull,"o_eyes",340,420,0,0);
m.look=0;
m.jaw=$f.pict(m,m.skull,"o_jaw",340,420,0,0);
$f.pict(m,m.skull,"o_head",340,420,0,0);
m.lids=$f.pict(m,m.skull,"o_lids",340,420,0,0);
$set(m.lids,"visible",false);
m.glow=$f.pict(m,m.top,"o_glow",420,420,265,490);
$set(m.glow,"opacity",0);
m.ball=$f.pict(m,m.top,"g_ball",180,196,385,606);
$f.pict(m,m.top,"o_hands",960,1080,0,0);
$f.pict(m,m.top,"o_front",960,1080,0,0);
m.bulbs=[$f.pict(m,m.top,"o_bulbs0",960,1080,0,0),$f.pict(m,m.top,"o_bulbs1",960,1080,0,0)];
$set($at(m.bulbs,1),"visible",false);
$f.pict(m,m.top,"o_panel",900,920,960,50);
m.table=$call(m.top,"createchild","Group");
m.body=$f.writing(m,m.top,"",1020,300,780,46,"center","0x2A1408FF");
$set(m.body,"wrap",true);
m.foot=$f.writing(m,m.top,"",960,994,900,27,"center","0xC9BCA0FF");
m.foot2=$f.writing(m,m.top,"",960,1030,900,27,"center","0x8A7C66FF");
m.cards=[];
m.drawn=[];
m.lay=null;
m.kind="";
m.full="";
m.shown=0.0;
m.serial=0;
m.mode="idle";
m.pick=false;
m.t=0;
m.hold=0;
m.wait=0;
m.after="";
m.arg="";
m.sounds={};
m.voice=$call(m.top,"createchild","Voice");
$call(m.voice,"observefield","voices","onVoices");
$set(m.voice,"control","RUN");
m.idle=$f.createobject(m,"roTimespan");
m.ticker=$call(m.top,"createchild","Timer");
$set(m.ticker,"duration",0.05);
$set(m.ticker,"repeat",true);
$call(m.ticker,"observefield","fire","onTick");
$set(m.ticker,"control","start");
m.nap=$call(m.top,"createchild","Timer");
$set(m.nap,"duration",420);
$call(m.nap,"observefield","fire","onNap");
$f.hints(m);
$f.speak(m,$f.one(m,$get(m.words,"greet")),"talk");
};
$f.pict=function(m,v_parent,v_name,v_w,v_h,v_x,v_y){let v_p;
v_p=$call(v_parent,"createchild","Poster");
$set(v_p,"loadsync",true);
$set(v_p,"width",v_w);
$set(v_p,"height",v_h);
$set(v_p,"translation",[v_x,v_y]);
if(!$eq(v_name,"")){$set(v_p,"uri",(("pkg:/images/"+v_name)+".png"));
}
return v_p;};
$f.writing=function(m,v_parent,v_t,v_x,v_y,v_w,v_size,v_align,v_c){v_size=$int(v_size);let v_l;
v_l=$call(v_parent,"createchild","Label");
$set(v_l,"font",$f.face(m,v_size));
$set(v_l,"text",v_t);
$set(v_l,"width",v_w);
$set(v_l,"translation",[v_x,v_y]);
$set(v_l,"horizalign",v_align);
$set(v_l,"color",v_c);
return v_l;};
$f.face=function(m,v_size){v_size=$int(v_size);let v_f;
v_f=$f.createobject(m,"roSGNode","Font");
$set(v_f,"uri","pkg:/fonts/fell.ttf");
$set(v_f,"size",v_size);
return v_f;};
$f.one=function(m,v_a){
return $at(v_a,($f.rnd(m,$call(v_a,"count"))-1));};
$f.num=function(m,v_n){
return $call($f.str(m,$f.int(m,v_n)),"trim");};
$f.sfx=function(m,v_n){let v_a;
if($eq($at(m.sounds,v_n),null)){v_a=$call(m.top,"createchild","SoundEffect");
$set(v_a,"uri",(("pkg:/sounds/"+v_n)+".wav"));
$put(m.sounds,v_n,v_a);
}
$set($at(m.sounds,v_n),"control","play");
};
$f.hints=function(m,){
if(!$eq(m.lay,null)){$set(m.foot,"text","");
$set(m.foot2,"text","");
}else{if(m.pick){$set(m.foot,"text","");
$set(m.foot2,"text","");
}else{$set(m.foot,"text","");
$set(m.foot2,"text","");
if((m.sign>=0)){$set(m.foot2,"text","");
}
}
}
};
$f.speak=function(m,v_t,v_kind){let v_top,v_size,v_tall,v_i,v_x;
if(($call(v_t,"len")>640)){v_t=($call(v_t,"left",637)+"...");
}
m.kind=v_kind;
m.full=v_t;
m.shown=0.0;
m.mode="talk";
m.serial=(m.serial+1);
v_top=120;
v_size=50;
v_tall=760;
if(($call(v_t,"len")>190)){v_size=44;
}
if(($call(v_t,"len")>340)){v_size=38;
}
if($eq(v_kind,"cards")){v_top=530;
v_tall=400;
v_size=40;
if(($call(v_t,"len")>170)){v_size=36;
}
if(($call(v_t,"len")>300)){v_size=31;
}
if(($call(v_t,"len")>420)){v_size=27;
}
}else{if($eq(v_kind,"lay")){v_top=650;
v_tall=280;
v_size=50;
if(($call(v_t,"len")>90)){v_size=44;
}
if(($call(v_t,"len")>130)){v_size=40;
}
if(($call(v_t,"len")>175)){v_size=36;
}
}else{if($eq(v_kind,"all")){v_top=800;
v_tall=140;
v_size=34;
}else{if($eq(v_kind,"sky")){v_top=462;
v_tall=480;
v_size=40;
if(($call(v_t,"len")>300)){v_size=36;
}
if(($call(v_t,"len")>430)){v_size=32;
}
if(($call(v_t,"len")>560)){v_size=29;
}
}else{if($eq(v_kind,"ticket")){v_top=400;
v_tall=210;
v_size=42;
if(($call(v_t,"len")>80)){v_size=36;
}
}
}
}
}
}
if(($call(m.prefs,"exists","big")&&$eq($call(m.prefs,"read","big"),"on"))){for(let _z1=(v_i=1,5),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){if(((((($div(((($call(v_t,"len")*((v_size+4)))*0.46)),760)+2))*((v_size+4)))*1.42)<v_tall)){v_size=(v_size+4);
}
}
}
$set(m.body,"font",$f.face(m,v_size));
$set(m.body,"linespacing",$div(v_size,5));
$set(m.body,"width",780);
v_x=1020;
if($eq(v_kind,"ticket")){$set(m.body,"width",450);
v_x=1185;
}
$set(m.body,"height",v_tall);
$set(m.body,"vertalign","center");
$set(m.body,"translation",[v_x,v_top]);
$set(m.body,"text","");
if(m.loud){$set(m.voice,"say",v_t);
}else{$set(m.voice,"say","");
}
$f.tellphone(m);
};
$f.tellphone=function(m,){let v_c,v_d,v_x,v_o;
v_c=[];
for(const _e2 of $each(m.drawn)){v_d=_e2;v_x={"name":$get(v_d,"name"),"rev":$get(v_d,"rev"),"id":$get(v_d,"id")};
if(!$eq($get(v_d,"place"),null)){$set(v_x,"place",$get(v_d,"place"));
$set(v_x,"what",$get(v_d,"what"));
$set(v_x,"text",$f.meaning(m,v_d));
if((!$eq(m.lay,null)&&!$eq($f.placed(m,$call(v_c,"count")),""))){$set(v_x,"text",(($get(v_x,"text")+" ")+$f.placed(m,$call(v_c,"count"))));
}
}
$call(v_c,"push",v_x);
}
v_o={"id":"oracle","name":"Madame Verdigris","phase":m.mode,"score":0,"best":0,"lives":0,"line":m.full,"n":m.serial,"kind":m.kind,"cards":v_c,"voice":m.loud,"sign":m.sign,"born":(!$eq(m.chart,null)),"voices":$get(m.voice,"voices"),"voicename":$f.setting(m,"voicename",""),"speed":$f.setting(m,"speed","slow")};
$set(v_o,"revs",$f.setting(m,"revs","on"));
$set(v_o,"turns",$f.setting(m,"turns","off"));
if(!$eq(m.lay,null)){$set(v_o,"lay",{"key":$get(m.lay,"key"),"title":$get(m.lay,"title"),"i":$get(m.lay,"i")});
}
if(($eq(m.mode,"wait")||$eq(m.kind,"sky"))){$set(v_o,"sky",$f.skywords(m));
}
$set(m.top,"info",$f.formatjson(m,v_o));
$set(m.nap,"control","stop");
$set(m.nap,"control","start");
$call(m.idle,"mark");
};
$f.setting=function(m,v_k,v_d){
if($call(m.prefs,"exists",v_k)){return $call(m.prefs,"read",v_k);}
return v_d;};
$f.ponder=function(m,v_what,v_arg){
if($eq(m.mode,"wait")){m.wait=0;
}
$set(m.voice,"say","");
$f.cleartable(m);
$set(m.body,"text","");
m.full="";
m.pick=false;
$f.hints(m);
m.mode="think";
m.hold=26;
m.after=v_what;
m.arg=v_arg;
$f.sfx(m,("n"+$f.num(m,($f.rnd(m,4)-1))));
};
$f.cleartable=function(m,){
$f.wipe(m);
m.cards=[];
m.drawn=[];
if(!$eq(m.lay,null)){m.lay=null;
$set(m.nap,"duration",420);
$f.hints(m);
}
};
$f.wipe=function(m,){
while(($call(m.table,"getchildcount")>0)){$call(m.table,"removechild",$call(m.table,"getchild",0));
}
};
$f.readbirth=function(m,v_t){let v_a,v_b,v_x;
m.chart=null;
v_a=$call(v_t,"split",",");
if(($call(v_a,"count")<5)){return;}
v_b=[];
for(const _e3 of $each(v_a)){v_x=_e3;$call(v_b,"push",$f.val(m,v_x));
}
m.chart=$f.chartof(m,v_b);
m.sign=$f.int(m,($get($get(m.chart,"at"),"sun")/30));
};
$f.onask=function(m,){let v_a,v_t,v_k;
v_a=$get(m.top,"ask");
if((((($eq(v_a,"fortune")||$eq(v_a,"one"))||$eq(v_a,"three"))||$eq(v_a,"deal3"))||$eq(v_a,"stars"))){$f.ponder(m,v_a,"");
}else{if($eq($call(v_a,"left",4),"lay:")){$f.ponder(m,"lay",$call(v_a,"mid",4));
}else{if(((($eq(v_a,"next")||$eq(v_a,"back"))||$eq(v_a,"all"))||$eq(v_a,"away"))){$f.turn(m,v_a);
}else{if($eq($call(v_a,"left",5),"card:")){if(!$eq(m.lay,null)){$f.turnto(m,$f.int(m,$f.val(m,$call(v_a,"mid",5))));
}
}else{if(($eq($call(v_a,"left",5),"revs:")||$eq($call(v_a,"left",6),"turns:"))){$call(m.prefs,"write",$call(v_a,"left",$call(v_a,"instr",":")),$call(v_a,"mid",($call(v_a,"instr",":")+1)));
$call(m.prefs,"flush");
$f.tellphone(m);
}else{if($eq($call(v_a,"left",4),"ask:")){$f.ponder(m,"ask",$call(v_a,"mid",4));
}else{if($eq($call(v_a,"left",4),"say:")){v_t=$call($call(v_a,"mid",4),"trim");
if(!$eq(v_t,"")){v_k="talk";
if((($call(m.cards,"count")>0)&&$eq(m.mode,"wait"))){v_k="cards";
}
if($eq(v_k,"talk")){$f.cleartable(m);
}
m.pick=false;
$f.hints(m);
$f.speak(m,v_t,v_k);
}
}else{if($eq(v_a,"wait")){$f.cleartable(m);
$set(m.body,"text","");
$set(m.voice,"say","");
m.full="";
m.mode="wait";
m.wait=600;
$f.tellphone(m);
}else{if($eq($call(v_a,"left",5),"born:")){v_t=$call(v_a,"mid",5);
if($eq(v_t,"")){$call(m.prefs,"delete","born");
m.chart=null;
}else{$call(m.prefs,"write","born",v_t);
$f.readbirth(m,v_t);
$call(m.prefs,"write","sign",$f.num(m,m.sign));
}
$call(m.prefs,"flush");
$f.hints(m);
$f.tellphone(m);
}else{if($eq($call(v_a,"left",5),"sign:")){m.sign=$f.int(m,$f.val(m,$call(v_a,"mid",5)));
$call(m.prefs,"write","sign",$f.num(m,m.sign));
$call(m.prefs,"flush");
$f.hints(m);
$f.tellphone(m);
}else{if(($eq($call(v_a,"left",3),"as:")||$eq($call(v_a,"left",6),"speed:"))){v_k="speed";
if($eq($call(v_a,"left",3),"as:")){v_k="voicename";
}
$call(m.prefs,"write",v_k,$call(v_a,"mid",($call(v_a,"instr",":")+1)));
$call(m.prefs,"write","voice","on");
$call(m.prefs,"flush");
m.loud=true;
$set(m.voice,"tune","go");
$f.cleartable(m);
m.pick=false;
$f.hints(m);
$f.speak(m,$f.fresh(m,["How's this? I can be somebody else if you'd rather.","Testing. One, two, kidneys.","Is that clearer, dear? I've had my gears oiled."]),"talk");
}else{if($eq($call(v_a,"left",6),"voice:")){m.loud=($eq($call(v_a,"mid",6),"on"));
$call(m.prefs,"write","voice",$call(v_a,"mid",6));
$call(m.prefs,"flush");
if(!m.loud){$set(m.voice,"say","");
}
$f.tellphone(m);
}
}
}
}
}
}
}
}
}
}
}
}
};
$f.onvoices=function(m,){
$f.tellphone(m);
};
$f.onhush=function(m,){
$set(m.voice,"say","(off)");
$set(m.ticker,"control","stop");
};
$f.onnap=function(m,){
$set(m.top,"done",true);
};
$f.onkey=function(m,){let v_k;
v_k=$get(m.top,"key");
if(m.pick){if($eq(v_k,"left")){m.sign=$mod(((m.sign+11)),12);
}
if($eq(v_k,"right")){m.sign=$mod(((m.sign+1)),12);
}
if(($eq(v_k,"OK")||$eq(v_k,"play"))){$call(m.prefs,"write","sign",$f.num(m,m.sign));
$call(m.prefs,"flush");
$f.ponder(m,"stars","");
}else{$f.sfx(m,"tap");
$f.showpick(m);
}
return;}
if(!$eq(m.lay,null)){if((($eq(v_k,"OK")||$eq(v_k,"play"))||$eq(v_k,"right"))){$f.turn(m,"next");
}
if($eq(v_k,"left")){$f.turn(m,"back");
}
if($eq(v_k,"up")){$f.turn(m,"all");
}
if($eq(v_k,"down")){$f.turn(m,"away");
}
return;}
if(($eq(v_k,"OK")||$eq(v_k,"play"))){$f.ponder(m,"fortune","");
}else{if($eq(v_k,"left")){$f.ponder(m,"one","");
}else{if($eq(v_k,"right")){$f.ponder(m,"three","");
}else{if($eq(v_k,"up")){$f.ponder(m,"stars","");
}else{if($eq(v_k,"down")){$f.asksign(m);
}
}
}
}
}
};
$f.asksign=function(m,){
$f.cleartable(m);
$set(m.voice,"say","");
m.mode="idle";
m.pick=true;
if((m.sign<0)){m.sign=0;
}
$f.hints(m);
$f.showpick(m);
};
$f.showpick=function(m,){let v_w,v_a;
$f.cleartable(m);
m.full="Which one are you?";
$set(m.body,"text","");
$f.writing(m,m.table,"Which one are you?",1020,130,780,48,"center","0x2A1408FF");
v_w=440;
$f.pict(m,m.table,"o_wheel",v_w,v_w,(1410-(v_w/2)),240);
v_a=((((m.sign*30)+15))*0.0174533);
$f.pict(m,m.table,"pl_mark",78,78,((1410-(186*$f.cos(m,v_a)))-39),((460+(186*$f.sin(m,v_a)))-39));
$f.writing(m,m.table,$at($f.signs(m),m.sign),1020,730,780,84,"center","0x8D2434FF");
$f.writing(m,m.table,$at($f.signdays(m),m.sign),1020,840,780,38,"center","0x2A1408FF");
$f.tellphone(m);
};
$f.signdays=function(m,){
return ["March 21 to April 19","April 20 to May 20","May 21 to June 20","June 21 to July 22","July 23 to August 22","August 23 to September 22","September 23 to October 22","October 23 to November 21","November 22 to December 21","December 22 to January 19","January 20 to February 18","February 19 to March 20"];};
$f.perform=function(m,v_what,v_arg){
if($eq(v_what,"fortune")){$f.pict(m,m.table,"o_ticket",560,250,1130,380);
$f.writing(m,m.table,"Your fortune",1020,250,780,58,"center","0x8D2434FF");
$f.writing(m,m.table,("No. "+$f.num(m,(1000+$f.rnd(m,8999)))),1020,670,780,32,"center","0x8A6428FF");
$f.sfx(m,"hop");
$f.speak(m,$f.fresh(m,$get(m.words,"fortunes")),"ticket");
}else{if($eq(v_what,"one")){$f.deal(m,1);
$f.speak(m,$f.cardwords(m,$at(m.drawn,0)),"cards");
}else{if($eq(v_what,"three")){$f.deal(m,3);
$f.speak(m,$f.threewords(m),"cards");
}else{if($eq(v_what,"lay")){$f.layout(m,v_arg);
}else{if($eq(v_what,"deal3")){$f.deal(m,3);
m.mode="wait";
m.wait=600;
m.serial=(m.serial+1);
$f.tellphone(m);
}else{if($eq(v_what,"stars")){if((m.sign<0)){$f.asksign(m);
}else{$f.speak(m,$f.stars(m),"sky");
}
}else{$f.answer(m,v_arg);
}
}
}
}
}
}
};
$f.fresh=function(m,v_a){let v_t,v_i,v_seen,v_u;
if($eq(m.used,null)){m.used=[];
}
v_t=$f.one(m,v_a);
for(let _z4=(v_i=1,12),_s4=1;_s4<0?v_i>=_z4:v_i<=_z4;v_i+=_s4){v_seen=false;
for(const _e5 of $each(m.used)){v_u=_e5;if($eq(v_u,v_t)){v_seen=true;
}
}
if(!v_seen){break;}
v_t=$f.one(m,v_a);
}
$call(m.used,"push",v_t);
if(($call(m.used,"count")>20)){$call(m.used,"shift");
}
return v_t;};
$f.draw=function(m,v_n){v_n=$int(v_n);let v_got,v_i,v_c,v_w,v_d;
v_got={};
for(let _z6=(v_i=0,(v_n-1)),_s6=1;_s6<0?v_i>=_z6:v_i<=_z6;v_i+=_s6){v_c=($f.rnd(m,78)-1);
while(!$eq($at(v_got,$f.num(m,v_c)),null)){v_c=($f.rnd(m,78)-1);
}
$put(v_got,$f.num(m,v_c),true);
v_w=$at($get(m.words,"cards"),v_c);
v_d={"id":v_c,"name":$at(v_w,0),"up":$at(v_w,1),"down":$at(v_w,2),"lean":$at(v_w,3),"rev":($eq($f.rnd(m,3),1))};
if($eq($f.setting(m,"revs","on"),"off")){$set(v_d,"rev",false);
}
$call(m.drawn,"push",v_d);
}
};
$f.deal=function(m,v_n){v_n=$int(v_n);let v_i,v_d,v_cx,v_g,v_b,v_f,v_tag,v_l;
$f.cleartable(m);
$f.draw(m,v_n);
for(let _z7=(v_i=0,(v_n-1)),_s7=1;_s7<0?v_i>=_z7:v_i<=_z7;v_i+=_s7){v_d=$at(m.drawn,v_i);
v_cx=1410;
if($eq(v_n,3)){v_cx=(1410+(((v_i-1))*262));
}
v_g=$call(m.table,"createchild","Group");
$set(v_g,"scalerotatecenter",[120,200]);
$set(v_g,"scale",[0.82,0.82]);
$set(v_g,"translation",[1290,1100]);
v_b=$f.pict(m,v_g,"o_cardback",240,400,0,0);
v_f=$f.cardface(m,v_g,v_d);
$set(v_f,"visible",false);
v_tag=$get(v_d,"name");
if($get(v_d,"rev")){v_tag=(v_tag+", upside down");
}
v_l=$f.writing(m,m.table,v_tag,(v_cx-128),476,256,27,"center","0x8D2434FF");
$set(v_l,"visible",false);
$set(v_l,"wrap",true);
$set(v_l,"height",66);
if($eq(v_n,3)){$f.writing(m,m.table,$at(["Behind you","Now","Ahead"],v_i),(v_cx-128),88,256,30,"center","0x2A1408FF");
}
$call(m.cards,"push",{"g":v_g,"b":v_b,"f":v_f,"l":v_l,"x":(v_cx-120),"y":96,"t":((-v_i)*9)});
}
$f.sfx(m,"tap");
};
$f.cardface=function(m,v_parent,v_d){let v_f,v_l,v_p;
v_f=$call(v_parent,"createchild","Group");
$set(v_f,"scalerotatecenter",[120,200]);
if($get(v_d,"rev")){$set(v_f,"rotation",3.14159);
}
$f.pict(m,v_f,"o_card",240,400,0,0);
v_l=$f.writing(m,v_f,$get(v_d,"name"),24,60,192,34,"center","0x15100DFF");
$set(v_l,"wrap",true);
$set(v_l,"height",280);
$set(v_l,"vertalign","center");
v_p=$f.pict(m,v_f,"",240,400,0,0);
$set(v_p,"loadsync",false);
$set(v_p,"loadwidth",300);
$set(v_p,"loadheight",500);
$set(v_p,"loaddisplaymode","scaleToFit");
$set(v_p,"uri",(("https://faemayhem.github.io/roku-link/tarot/"+$f.num(m,$get(v_d,"id")))+".jpg"));
return v_f;};
$f.meaning=function(m,v_d){
if($get(v_d,"rev")){return $get(v_d,"down");}
return $get(v_d,"up");};
$f.called=function(m,v_d){let v_n;
v_n=$get(v_d,"name");
if(($get(v_d,"id")>21)){v_n=("the "+v_n);
}
if((((($eq(v_n,"Death")||$eq(v_n,"Justice"))||$eq(v_n,"Strength"))||$eq(v_n,"Temperance"))||$eq(v_n,"Judgement"))){}else{if((($get(v_d,"id")<22)&&$eq($call(v_n,"left",4),"The "))){v_n=("the "+$call(v_n,"mid",4));
}else{if($eq(v_n,"Wheel of Fortune")){v_n="the Wheel of Fortune";
}
}
}
if($get(v_d,"rev")){v_n=(v_n+", upside down");
}
return v_n;};
$f.cardwords=function(m,v_d){
return ((($f.one(m,["You've drawn ","Here's ","It's ","Well now. You've got "])+$f.called(m,v_d))+". ")+$f.meaning(m,v_d));};
$f.threewords=function(m,){
return ((((((((((((("Behind you, "+$f.called(m,$at(m.drawn,0)))+". ")+$f.meaning(m,$at(m.drawn,0)))+$f.chr(m,10))+"Now, ")+$f.called(m,$at(m.drawn,1)))+". ")+$f.meaning(m,$at(m.drawn,1)))+$f.chr(m,10))+"And ahead, ")+$f.called(m,$at(m.drawn,2)))+". ")+$f.meaning(m,$at(m.drawn,2)));};
$f.layout=function(m,v_arg){let v_l,v_where,v_a,v_i,v_t,v_x,v_q,v_g;
$f.cleartable(m);
v_l={"key":v_arg,"title":"","at":[],"i":(-1),"rest":0,"down":0};
v_where=[];
if($eq($call(v_arg,"left",4),"own|")){v_a=$call(v_arg,"split","|");
$set(v_l,"key","own");
$set(v_l,"title",$call($at(v_a,1),"left",34));
if($eq($get(v_l,"title"),"")){$set(v_l,"title","Your own spread");
}
for(let _z8=(v_i=2,($call(v_a,"count")-1)),_s8=1;_s8<0?v_i>=_z8:v_i<=_z8;v_i+=_s8){v_t=$call($call($at(v_a,v_i),"trim"),"left",40);
if((!$eq(v_t,"")&&($call(v_where,"count")<12))){$call(v_where,"push",[v_t,""]);
}
}
if($eq($call(v_where,"count"),0)){$f.speak(m,"A spread needs at least one card, dear. Tell me what each one's for.","talk");
return;}
$set(v_l,"at",$f.rowsof(m,$call(v_where,"count")));
}else{for(const _e10 of $each($get(m.words,"spreads"))){v_x=_e10;if($eq($get(v_x,"key"),v_arg)){$set(v_l,"title",$get(v_x,"name"));
$set(v_l,"at",$get(v_x,"at"));
for(const _e9 of $each($get(v_x,"places"))){v_q=_e9;$call(v_where,"push",v_q);
}
}
}
if($eq($get(v_l,"title"),"")){$f.speak(m,$f.spreadlist(m),"talk");
return;}
if($eq(v_arg,"week")){v_where=$f.days(m);
}
if($eq(v_arg,"year")){v_where=$f.months(m);
}
}
$f.draw(m,$call(v_where,"count"));
for(let _z11=(v_i=0,($call(v_where,"count")-1)),_s11=1;_s11<0?v_i>=_z11:v_i<=_z11;v_i+=_s11){$set($at(m.drawn,v_i),"place",$at($at(v_where,v_i),0));
$set($at(m.drawn,v_i),"what",$at($at(v_where,v_i),1));
}
m.lay=v_l;
$set(m.nap,"duration",2400);
$f.hints(m);
$f.title(m,$get(v_l,"title"));
$set(v_l,"face",$f.spots(m,$get(v_l,"at"),1020,150,780,770,(-1)));
for(const _e12 of $each($get(v_l,"face"))){v_g=_e12;$set(v_g,"visible",false);
}
$set(m.body,"text","");
m.kind="lay";
m.mode="laying";
};
$f.rowsof=function(m,v_n){v_n=$int(v_n);let v_wide,v_a,v_i,v_y,v_k,v_q;
v_wide=4;
if((v_n<4)){v_wide=v_n;
}
if((($eq(v_n,5)||$eq(v_n,6))||$eq(v_n,9))){v_wide=3;
}
if($eq(v_n,4)){v_wide=2;
}
v_a=[];
v_i=0;
v_y=0.5;
while((v_i<v_n)){v_k=(v_n-v_i);
if((v_k>v_wide)){v_k=v_wide;
}
for(let _z13=(v_q=0,(v_k-1)),_s13=1;_s13<0?v_q>=_z13:v_q<=_z13;v_q+=_s13){$call(v_a,"push",[(((((v_wide-v_k))/2)+v_q)+0.5),v_y]);
}
v_i=(v_i+v_k);
v_y=(v_y+1);
}
return v_a;};
$f.days=function(m,){let v_d,v_w,v_n,v_a,v_i,v_t;
v_d=$f.createobject(m,"roDateTime");
$call(v_d,"tolocaltime");
v_w=$call(v_d,"getdayofweek");
v_n=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
v_a=[];
for(let _z14=(v_i=0,6),_s14=1;_s14<0?v_i>=_z14:v_i<=_z14;v_i+=_s14){v_t="";
if($eq(v_i,0)){v_t="today";
}
if($eq(v_i,1)){v_t="tomorrow";
}
$call(v_a,"push",[$at(v_n,$mod(((v_w+v_i)),7)),v_t]);
}
return v_a;};
$f.months=function(m,){let v_d,v_w,v_n,v_a,v_i,v_t;
v_d=$f.createobject(m,"roDateTime");
$call(v_d,"tolocaltime");
v_w=($call(v_d,"getmonth")-1);
v_n=["January","February","March","April","May","June","July","August","September","October","November","December"];
v_a=[];
for(let _z15=(v_i=0,11),_s15=1;_s15<0?v_i>=_z15:v_i<=_z15;v_i+=_s15){v_t="";
if($eq(v_i,0)){v_t="this month";
}
$call(v_a,"push",[$at(v_n,$mod(((v_w+v_i)),12)),v_t]);
}
return v_a;};
$f.spreadlist=function(m,){let v_t,v_x;
v_t="";
for(const _e16 of $each($get(m.words,"spreads"))){v_x=_e16;if(!$eq(v_t,"")){v_t=(v_t+", ");
}
v_t=(v_t+$get(v_x,"name"));
}
return (("I know these: "+v_t)+". Choose one on your phone, or make up your own.");};
$f.title=function(m,v_t){
$f.writing(m,m.table,v_t,1020,86,780,44,"center","0x8D2434FF");
};
$f.spots=function(m,v_at,v_x0,v_y0,v_w,v_h,v_seen){v_seen=$int(v_seen);let v_l,v_r,v_t,v_b,v_q,v_half,v_k,v_out,v_i,v_x,v_y,v_g,v_e,v_u,v_n;
v_l=99.0;
v_r=0.0;
v_t=99.0;
v_b=0.0;
for(const _e17 of $each(v_at)){v_q=_e17;v_half=0.5;
if(($call(v_q,"count")>2)){v_half=0.8;
}
if((($at(v_q,0)-v_half)<v_l)){v_l=($at(v_q,0)-v_half);
}
if((($at(v_q,0)+v_half)>v_r)){v_r=($at(v_q,0)+v_half);
}
if((($at(v_q,1)-0.5)<v_t)){v_t=($at(v_q,1)-0.5);
}
if((($at(v_q,1)+0.5)>v_b)){v_b=($at(v_q,1)+0.5);
}
}
v_k=(v_w/((((v_r-v_l))*272)));
if(((v_h/((((v_b-v_t))*430)))<v_k)){v_k=(v_h/((((v_b-v_t))*430)));
}
if((v_k>0.72)){v_k=0.72;
}
v_out=[];
for(let _z18=(v_i=0,($call(v_at,"count")-1)),_s18=1;_s18<0?v_i>=_z18:v_i<=_z18;v_i+=_s18){v_q=$at(v_at,v_i);
v_x=((v_x0+(v_w/2))+(((($at(v_q,0)-(((v_l+v_r))/2)))*272)*v_k));
v_y=((v_y0+(v_h/2))+(((($at(v_q,1)-(((v_t+v_b))/2)))*430)*v_k));
v_g=$call(m.table,"createchild","Group");
$set(v_g,"scalerotatecenter",[120,200]);
$set(v_g,"scale",[v_k,v_k]);
$set(v_g,"translation",[(v_x-120),(v_y-200)]);
if(($call(v_q,"count")>2)){$set(v_g,"rotation",1.5708);
}
if($eq(v_i,v_seen)){v_e=$call(v_g,"createchild","Rectangle");
$set(v_e,"translation",[(-16),(-16)]);
$set(v_e,"width",272);
$set(v_e,"height",432);
$set(v_e,"color","0xC2263AFF");
}
if((v_i<=v_seen)){$f.cardface(m,v_g,$at(m.drawn,v_i));
}else{$f.pict(m,v_g,"o_cardback",240,400,0,0);
}
v_e=$call(v_g,"createchild","Rectangle");
v_u=(30/v_k);
if((v_u>84)){v_u=84;
}
$set(v_e,"width",(v_u*1.15));
$set(v_e,"height",v_u);
$set(v_e,"color","0x2A1408FF");
v_n=$f.writing(m,v_g,$f.num(m,(v_i+1)),0,0,(v_u*1.15),30,"center","0xFFF3D0FF");
$set(v_n,"height",v_u);
$set(v_n,"vertalign","center");
v_q=$f.createobject(m,"roSGNode","Font");
$set(v_q,"uri","font:BoldSystemFontFile");
$set(v_q,"size",$f.int(m,(v_u*0.72)));
$set(v_n,"font",v_q);
$call(v_out,"push",v_g);
}
return v_out;};
$f.placed=function(m,v_i){v_i=$int(v_i);let v_p,v_k,v_r,v_b;
v_p=$at($get(m.words,"places"),$get(m.lay,"key"));
if($eq(v_p,null)){return "";}
v_k=$get($at(m.drawn,v_i),"id");
if((v_k>21)){v_r=$mod(((v_k-22)),14);
v_b=3;
if((v_r<10)){v_b=2;
}
if((v_r<7)){v_b=1;
}
if((v_r<3)){v_b=0;
}
v_k=((22+(($div(((v_k-22)),14))*4))+v_b);
}
return $at($at(v_p,v_i),v_k);};
$f.turnto=function(m,v_i){v_i=$int(v_i);let v_l,v_g,v_d,v_t,v_size,v_n,v_w;
v_l=m.lay;
if((v_i<0)){v_i=0;
}
if((v_i>=$call(m.drawn,"count"))){$f.showall(m);
return;}
$set(v_l,"i",v_i);
if((v_i>$get(v_l,"down"))){$set(v_l,"down",v_i);
}
$f.wipe(m);
$f.title(m,$get(v_l,"title"));
$f.spots(m,$get(v_l,"at"),1000,146,440,420,v_i);
v_g=$call(m.table,"createchild","Group");
$set(v_g,"scalerotatecenter",[0,0]);
$set(v_g,"scale",[1.05,1.05]);
$set(v_g,"translation",[1500,146]);
v_d=$at(m.drawn,v_i);
$f.cardface(m,v_g,v_d);
v_t=(($f.num(m,(v_i+1))+".  ")+$get(v_d,"place"));
if(!$eq($get(v_d,"what"),"")){v_t=((v_t+": ")+$get(v_d,"what"));
}
v_size=38;
if(($call(v_t,"len")>44)){v_size=32;
}
$f.writing(m,m.table,v_t,1010,586,800,v_size,"center","0x8D2434FF");
v_t=$get(v_d,"place");
if(!$eq($get(v_d,"what"),"")){v_t=((v_t+": ")+$get(v_d,"what"));
}
$f.sfx(m,"tap");
v_n=(($f.proper(m,$f.called(m,v_d))+". ")+$f.meaning(m,v_d));
v_w=$f.placed(m,v_i);
if(!$eq(v_w,"")){v_n=((v_n+$f.chr(m,10))+v_w);
}
$f.speak(m,v_n,"lay");
if(m.loud){$set(m.voice,"say",((v_t+". ")+v_n));
}
};
$f.showall=function(m,){let v_l;
v_l=m.lay;
$set(v_l,"i",$call(m.drawn,"count"));
$f.wipe(m);
$f.title(m,$get(v_l,"title"));
$f.spots(m,$get(v_l,"at"),1010,146,800,640,99);
$f.speak(m,$f.closing(m),"all");
};
$f.closing=function(m,){let v_n,v_c,v_r,v_d,v_k,v_w;
v_n=$call(m.drawn,"count");
v_c=[0,0,0,0,0];
v_r=0;
for(const _e19 of $each(m.drawn)){v_d=_e19;v_k=4;
if(($get(v_d,"id")>21)){v_k=$div((($get(v_d,"id")-22)),14);
}
$put(v_c,v_k,($at(v_c,v_k)+1));
if($get(v_d,"rev")){v_r=(v_r+1);
}
}
v_w=$get(m.words,"close");
if((v_n>2)){if((($at(v_c,4)*2)>=v_n)){return $get(v_w,"majors");}
for(let _z20=(v_k=0,3),_s20=1;_s20<0?v_k>=_z20:v_k<=_z20;v_k+=_s20){if((($at(v_c,v_k)*2)>=v_n)){return $at($get(v_w,"suit"),v_k);}
}
if(((v_r*5)>=(v_n*3))){return $get(v_w,"rev");}
}
return $f.fresh(m,$get(v_w,"mix"));};
$f.turn=function(m,v_a){let v_g;
if($eq(m.lay,null)){return;}
if($eq(v_a,"away")){$set(m.voice,"say","");
$f.cleartable(m);
m.drawn=[];
$f.speak(m,"All tidied away. Another, whenever you like.","talk");
}else{if($eq(m.mode,"laying")){for(const _e21 of $each($get(m.lay,"face"))){v_g=_e21;$set(v_g,"visible",true);
}
$f.turnto(m,0);
}else{if($eq(v_a,"next")){if(($get(m.lay,"i")<$call(m.drawn,"count"))){$f.turnto(m,($get(m.lay,"i")+1));
}
}else{if($eq(v_a,"back")){$f.turnto(m,($get(m.lay,"i")-1));
}else{if($eq(v_a,"all")){$f.showall(m);
}
}
}
}
}
};
$f.rightnow=function(m,){let v_d;
v_d=$f.createobject(m,"roDateTime");
return $f.skyat(m,$call(v_d,"asseconds"));};
$f.proper=function(m,v_n){
return ($f.ucase(m,$call(v_n,"left",1))+$call(v_n,"mid",1));};
$f.skywords=function(m,){let v_k,v_t,v_n;
v_k=$f.rightnow(m);
v_t=(((((("The Moon is "+$f.phasename(m,$get(v_k,"phase")))+" in ")+$at($f.signs(m),$get($get(v_k,"sign"),"moon")))+". The Sun is in ")+$at($f.signs(m),$get($get(v_k,"sign"),"sun")))+".");
for(const _e22 of $each(["mercury","venus","mars","jupiter","saturn","uranus","neptune","pluto"])){v_n=_e22;v_t=((((v_t+" ")+$f.proper(m,v_n))+" is in ")+$at($f.signs(m),$at($get(v_k,"sign"),v_n)));
if($at($get(v_k,"back"),v_n)){v_t=(v_t+", retrograde");
}
v_t=(v_t+".");
}
return v_t;};
$f.stars=function(m,){let v_k,v_w,v_f,v_cx,v_cy,v_a,v_put,v_n,v_q,v_ring,v_r,v_j,v_dx,v_dy,v_x,v_y,v_s,v_t,v_i,v_b;
v_k=$f.rightnow(m);
$f.cleartable(m);
v_w=376;
v_f=(v_w/440);
v_cx=1410;
v_cy=268;
$f.pict(m,m.table,"o_wheel",v_w,v_w,(v_cx-(v_w/2)),(v_cy-(v_w/2)));
v_a=((((m.sign*30)+15))*0.0174533);
$f.pict(m,m.table,"pl_mark",64,64,((v_cx-((186*v_f)*$f.cos(m,v_a)))-32),((v_cy+((186*v_f)*$f.sin(m,v_a)))-32));
v_put=[];
if(!$eq(m.chart,null)){for(const _e23 of $each(["sun","moon","mercury","venus","mars","jupiter","saturn"])){v_n=_e23;v_a=($at($get(m.chart,"at"),v_n)*0.0174533);
v_q=$f.pict(m,m.table,("pl_"+v_n),28,28,((v_cx-((150*v_f)*$f.cos(m,v_a)))-14),((v_cy+((150*v_f)*$f.sin(m,v_a)))-14));
$set(v_q,"opacity",0.55);
}
}
v_ring=102;
for(const _e26 of $each(["sun","moon","mercury","venus","mars","jupiter","saturn","uranus","neptune","pluto"])){v_n=_e26;v_a=($at($get(v_k,"at"),v_n)*0.0174533);
v_r=v_ring;
for(let _z24=(v_j=1,3),_s24=1;_s24<0?v_j>=_z24:v_j<=_z24;v_j+=_s24){for(const _e25 of $each(v_put)){v_q=_e25;v_dx=(((v_cx-(v_r*$f.cos(m,v_a))))-$at(v_q,0));
v_dy=(((v_cy+(v_r*$f.sin(m,v_a))))-$at(v_q,1));
if((((v_dx*v_dx)+(v_dy*v_dy))<1050)){v_r=(v_r-32);
}
}
}
if((v_r<34)){v_r=34;
}
v_x=(v_cx-(v_r*$f.cos(m,v_a)));
v_y=(v_cy+(v_r*$f.sin(m,v_a)));
$call(v_put,"push",[v_x,v_y]);
$f.pict(m,m.table,("pl_"+v_n),34,34,(v_x-17),(v_y-17));
}
if(!$eq(m.chart,null)){return $f.chartwords(m,v_k);}
v_s=$f.signs(m);
v_t=((((((((("The Moon is "+$f.phasename(m,$get(v_k,"phase")))+" in ")+$at(v_s,$get($get(v_k,"sign"),"moon")))+". For a ")+$at(v_s,m.sign))+" that's ")+$at($get(m.words,"houses"),$mod(((($get($get(v_k,"sign"),"moon")-m.sign)+12)),12)))+". ")+$at($get(m.words,"moonsign"),$get($get(v_k,"sign"),"moon")));
if(($eq(m.sign,0)||$eq(m.sign,10))){v_t=$call(v_t,"replace",("For a "+$at(v_s,m.sign)),("For an "+$at(v_s,m.sign)));
}
v_n=$f.one(m,["mercury","venus","mars","jupiter","saturn"]);
for(let _z27=(v_i=1,9),_s27=1;_s27<0?v_i>=_z27:v_i<=_z27;v_i+=_s27){if($eq($at($get(v_k,"sign"),v_n),$get($get(v_k,"sign"),"moon"))){v_n=$f.one(m,["mercury","venus","mars","jupiter","saturn"]);
}
}
v_b=0;
if($at($get(v_k,"back"),v_n)){v_b=1;
}
v_t=((((v_t+" ")+$f.proper(m,v_n))+" is in ")+$at(v_s,$at($get(v_k,"sign"),v_n)));
if($eq(v_b,1)){v_t=(v_t+", going backwards");
}
v_t=((((v_t+", over ")+$at($get(m.words,"houses"),$mod(((($at($get(v_k,"sign"),v_n)-m.sign)+12)),12)))+". ")+$at($at($get(m.words,"planets"),v_n),v_b));
return v_t;};
$f.chartwords=function(m,v_k){let v_s,v_c,v_t,v_insign,v_said,v_n,v_x,v_who,v_w,v_first,v_h;
v_s=$f.signs(m);
v_c=m.chart;
v_t=("You've the Sun in "+$at(v_s,$f.int(m,($get($get(v_c,"at"),"sun")/30))));
v_insign=($get($get(v_c,"at"),"moon")-($f.int(m,($get($get(v_c,"at"),"moon")/30))*30));
if($get(v_c,"timed")){v_t=(((((v_t+", the Moon in ")+$at(v_s,$f.int(m,($get($get(v_c,"at"),"moon")/30))))+", and ")+$at(v_s,$f.int(m,($get($get(v_c,"at"),"rising")/30))))+" rising. ");
}else{if(((v_insign>7)&&(v_insign<23))){v_t=(((v_t+" and the Moon in ")+$at(v_s,$f.int(m,($get($get(v_c,"at"),"moon")/30))))+". ");
}else{v_t=(v_t+". ");
}
}
v_said="";
v_n=0;
for(const _e28 of $each($f.transits(m,v_k,v_c))){v_x=_e28;if(((v_n<2)&&!$eq($get(v_x,"t"),v_said))){v_said=$get(v_x,"t");
v_n=(v_n+1);
v_t=(v_t+$f.proper(m,$get(v_x,"t")));
if($at($get(v_k,"back"),$get(v_x,"t"))){v_t=(v_t+", retrograde,");
}
v_who=$f.proper(m,$get(v_x,"n"));
if($eq($get(v_x,"n"),"rising")){v_who="Ascendant";
}
v_t=(((((v_t+" is ")+$get(v_x,"a"))+" your ")+v_who)+". ");
if((($eq($get(v_x,"t"),$get(v_x,"n"))&&$eq($get(v_x,"a"),"conjunct"))&&!$eq($at($get(m.words,"back"),$get(v_x,"t")),null))){v_t=((v_t+$at($get(m.words,"back"),$get(v_x,"t")))+" ");
}else{v_w=$at($at($get(m.words,"trans"),$get(v_x,"t")),$get(v_x,"k"));
v_t=((v_t+$call($call(v_w,"replace","{n}",$at($get(m.words,"natal"),$get(v_x,"n"))),"replace","{N}",$f.proper(m,$at($get(m.words,"natal"),$get(v_x,"n")))))+" ");
}
}
}
if($eq(v_n,0)){v_t=(v_t+"Nothing in the sky is leaning on you this week. Enjoy the quiet. ");
}
v_first=$f.int(m,($get($get(v_c,"at"),"sun")/30));
if($get(v_c,"timed")){v_first=$f.int(m,($get($get(v_c,"at"),"rising")/30));
}
v_h=$mod(((($get($get(v_k,"sign"),"moon")-v_first)+12)),12);
v_t=(((((((v_t+"The Moon's in ")+$at(v_s,$get($get(v_k,"sign"),"moon")))+" tonight, your ")+$at(["first","second","third","fourth","fifth","sixth","seventh","eighth","ninth","tenth","eleventh","twelfth"],v_h))+" house: ")+$at($get(m.words,"houses"),v_h))+".");
return v_t;};
$f.tidy=function(m,v_t){let v_c;
v_t=$f.lcase(m,v_t);
v_t=$call($call(v_t,"replace",$f.chr(m,8217),"'"),"replace",$f.chr(m,8216),"'");
for(const _e29 of $each(["?","!",".",",",";",":",$f.chr(m,34),"(",")","-",$f.chr(m,10)])){v_c=_e29;v_t=$call(v_t,"replace",v_c," ");
}
while(($call(v_t,"instr","  ")>=0)){v_t=$call(v_t,"replace","  "," ");
}
return ((" "+$call(v_t,"trim"))+" ");};
$f.hears=function(m,v_t,v_list){let v_w;
for(const _e30 of $each(v_list)){v_w=_e30;if(($call(v_t,"instr",(" "+v_w))>=0)){return true;}
}
return false;};
$f.answer=function(m,v_q){let v_t,v_h,v_e,v_told,v_w,v_lead,v_d,v_r,v_v;
v_t=$f.tidy(m,v_q);
if($f.hears(m,$call(v_t,"replace","self harm","self-harm"),$get(m.words,"grave"))){m.drawn=[];
$f.speak(m,$get(m.words,"care"),"care");
return;}
v_t=$call($call($call(v_t,"replace"," sick of "," done with "),"replace"," tired of "," done with "),"replace"," sick and "," ");
for(const _e31 of $each([" hello "," hi "," hey "," good evening "," good morning "," madame verdigris "," madame "," please "])){v_h=_e31;if(($eq($call(v_t,"left",$call(v_h,"len")),v_h)&&($call(v_t,"len")>($call(v_h,"len")+9)))){v_t=$call(v_t,"mid",($call(v_h,"len")-1));
}
}
for(const _e32 of $each($get(m.words,"talk"))){v_e=_e32;if(($at(v_e,2)&&$f.hears(m,v_t,$at(v_e,0)))){$f.speak(m,$f.fresh(m,$at(v_e,1)),"talk");
return;}
}
for(const _e33 of $each([["celtic","celtic"],["horseshoe","horseshoe"],["two roads","roads"],["crossroads","roads"],["anatomy","body"],["week ahead","week"],["my week","week"],["year ahead","year"],["my year","year"],["you and them","pair"]])){v_e=_e33;if($f.hears(m,v_t,[$at(v_e,0)])){$f.layout(m,$at(v_e,1));
return;}
}
if($f.hears(m,v_t,["spread"])){$f.speak(m,$f.spreadlist(m),"talk");
return;}
if($f.hears(m,v_t,["three cards","tarot","read my cards","card reading","a reading","my reading"])){$f.perform(m,"three","");
return;}else{if($f.hears(m,v_t,["a card","one card","pick a card","another card"])){$f.perform(m,"one","");
return;}else{if($f.hears(m,v_t,["fortune","my future"])){$f.perform(m,"fortune","");
return;}else{if($f.hears(m,v_t,["horoscope","my stars","astrolog","my sign","retrograde","the moon","the planets","zodiac"])){$f.perform(m,"stars","");
return;}
}
}
}
v_told=false;
for(const _e34 of $each([" will "," should "," am i "," can i "," could i "," would i "," do i "," shall "])){v_w=_e34;if($eq($call(v_t,"left",$call(v_w,"len")),v_w)){v_told=true;
}
}
if(!v_told){for(const _e35 of $each($get(m.words,"talk"))){v_e=_e35;if($f.hears(m,v_t,$at(v_e,0))){$f.speak(m,$f.fresh(m,$at(v_e,1)),"talk");
return;}
}
}
v_lead=$f.one(m,$get(m.words,"chat"));
for(const _e36 of $each($get(m.words,"topic"))){v_e=_e36;if($f.hears(m,v_t,$at(v_e,0))){v_lead=$at(v_e,1);
break;}
}
for(const _e37 of $each([" is "," are "," does "," do "," did "," has "," have "])){v_w=_e37;if($eq($call(v_t,"left",$call(v_w,"len")),v_w)){v_told=true;
}
}
$f.deal(m,1);
v_d=$at(m.drawn,0);
v_r=((((v_lead+" ")+$f.proper(m,$f.called(m,v_d)))+". ")+$f.meaning(m,v_d));
if(v_told){v_v=$get(v_d,"lean");
if($get(v_d,"rev")){v_v=(-v_v);
}
if((v_v>0)){v_r=((v_r+" ")+$f.one(m,$get(m.words,"yes")));
}else{if((v_v<0)){v_r=((v_r+" ")+$f.one(m,$get(m.words,"nope")));
}else{v_r=((v_r+" ")+$f.one(m,$get(m.words,"dunno")));
}
}
}
$f.speak(m,v_r,"cards");
};
$f.ontick=function(m,){let v_busy,v_beat,v_n,v_tilt,v_breath,v_g,v_drop,v_ready,v_c,v_ch;
m.t=(m.t+1);
v_busy=(($eq(m.mode,"think")||$eq(m.mode,"wait")));
v_beat=14;
if(v_busy){v_beat=4;
}
if((!$eq(m.kind,"care")&&$eq($mod(m.t,v_beat),0))){v_n=$mod(($div(m.t,v_beat)),2);
$set($at(m.bulbs,0),"visible",($eq(v_n,0)));
$set($at(m.bulbs,1),"visible",($eq(v_n,1)));
}
v_tilt=(0.022*$f.sin(m,(m.t*0.05)));
if($eq(m.mode,"talk")){v_tilt=(0.035*$f.sin(m,(m.t*0.09)));
}
if(v_busy){v_tilt=0.05;
}
$set(m.skull,"rotation",($get(m.skull,"rotation")+(((v_tilt-$get(m.skull,"rotation")))*0.2)));
$set(m.lids,"visible",((v_busy||($mod(m.t,90)<3))));
v_breath=$f.sin(m,(m.t*0.1));
$set(m.bust,"scale",[(1+(0.008*v_breath)),(1+(0.022*v_breath))]);
$set(m.skull,"translation",[305,(156-(3*v_breath))]);
if($eq($mod(m.t,47),0)){m.look=$at([0,(-8),0,8,0,6,(-6)],($f.rnd(m,7)-1));
}
if(($eq(m.mode,"talk")&&($mod(m.t,94)<60))){m.look=0;
}
$set(m.eyes,"translation",[m.look,0]);
if(v_busy){$set(m.glow,"opacity",(0.55+(0.35*$f.sin(m,(m.t*0.35)))));
}else{if(($get(m.glow,"opacity")>0)){v_g=($get(m.glow,"opacity")-0.04);
if((v_g<0)){v_g=0;
}
$set(m.glow,"opacity",v_g);
}
}
v_drop=0;
if($eq(m.mode,"talk")){v_ready=true;
for(const _e38 of $each(m.cards)){v_c=_e38;if(($get(v_c,"t")<26)){v_ready=false;
}
}
if(v_ready){m.shown=(m.shown+0.8);
v_n=$f.int(m,m.shown);
$set(m.body,"text",$call(m.full,"left",v_n));
v_ch=$call(m.full,"mid",v_n,1);
if(((!$eq(v_ch," ")&&!$eq(v_ch,"."))&&!$eq(v_ch,","))){v_drop=$at([3,14,8,17,1],$mod(($div(m.t,2)),5));
}
if((v_n>=$call(m.full,"len"))){$set(m.body,"text",m.full);
m.mode="idle";
$call(m.idle,"mark");
}
}
}else{if($eq(m.mode,"laying")){if($eq($mod(m.t,6),0)){v_n=$get(m.lay,"down");
if((v_n<$call($get(m.lay,"face"),"count"))){$set($at($get(m.lay,"face"),v_n),"visible",true);
$set(m.lay,"down",(v_n+1));
$f.sfx(m,"tap");
}else{$set(m.lay,"rest",($get(m.lay,"rest")+1));
if(($get(m.lay,"rest")>4)){$set(m.lay,"rest",0);
$set(m.lay,"down",0);
$f.turnto(m,0);
}
}
}
}else{if($eq(m.mode,"think")){m.hold=(m.hold-1);
if((m.hold<=0)){m.mode="idle";
$f.perform(m,m.after,m.arg);
}
}else{if($eq(m.mode,"wait")){m.wait=(m.wait-1);
if((m.wait<=0)){if($eq($call(m.cards,"count"),3)){$f.speak(m,$f.threewords(m),"cards");
}else{$f.speak(m,"I've lost my thread. Ask me again, dear.","talk");
}
}
}else{if(!$eq(m.lay,null)){if((($eq($f.setting(m,"turns","off"),"on")&&($get(m.lay,"i")<$call(m.drawn,"count")))&&($call(m.idle,"totalseconds")>(5+$div($call(m.full,"len"),22))))){$f.turn(m,"next");
}
}else{if((((!m.pick&&($call(m.idle,"totalseconds")>75))&&!$eq(m.kind,"care"))&&((!$eq(m.kind,"cards")||($call(m.idle,"totalseconds")>300))))){$f.cleartable(m);
$f.mutter(m,$f.fresh(m,$get(m.words,"idle")));
}
}
}
}
}
}
$set(m.jaw,"translation",[0,v_drop]);
for(const _e39 of $each(m.cards)){v_c=_e39;if(($get(v_c,"t")<27)){$f.flipcard(m,v_c);
}
}
};
$f.mutter=function(m,v_t){
m.kind="talk";
m.full=v_t;
m.shown=0.0;
m.mode="talk";
$set(m.body,"font",$f.face(m,50));
$set(m.body,"width",780);
$set(m.body,"height",760);
$set(m.body,"translation",[1020,120]);
$set(m.body,"text","");
m.drawn=[];
$call(m.idle,"mark");
};
$f.flipcard=function(m,v_c){let v_u,v_s,v_w;
$set(v_c,"t",($get(v_c,"t")+1));
if(($get(v_c,"t")<=0)){return;}
if(($get(v_c,"t")<=14)){v_u=($get(v_c,"t")/14);
v_u=(1-(((1-v_u))*((1-v_u))));
$set($get(v_c,"g"),"translation",[(1290+((($get(v_c,"x")-1290))*v_u)),(1100+((($get(v_c,"y")-1100))*v_u))]);
}else{v_s=0.82;
v_u=((($get(v_c,"t")-14))/12);
if((v_u>1)){v_u=1;
}
v_w=$f.abs(m,(1-(2*v_u)));
if(((v_u>=0.5)&&!$get($get(v_c,"f"),"visible"))){$set($get(v_c,"f"),"visible",true);
$set($get(v_c,"b"),"visible",false);
$f.sfx(m,"tap");
}
$set($get(v_c,"g"),"scale",[(v_s*v_w),v_s]);
if($eq(v_u,1)){$set($get(v_c,"l"),"visible",true);
}
}
};
};
Roku.code["Game.xml"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.init=function(m,){let v_i,v_t,v_faces,v_f,v_who,v_w,v_d,v_p,v_n,v_a;
m.prefs=$f.createobject(m,"roRegistrySection","prefs");
m.best=0;
if($call(m.prefs,"exists","gerald")){m.best=$f.int(m,$f.val(m,$call(m.prefs,"read","gerald")));
}
m.cast=["petunia","atticus","celandine"];
m.names=["Petunia","Atticus","Celandine"];
m.pick=0;
if($call(m.prefs,"exists","ghost")){m.pick=$mod($f.int(m,$f.val(m,$call(m.prefs,"read","ghost"))),3);
}
m.kinds=["heart","brain","eyeball","liver","kidneys","skull","lungs","stomach"];
m.says=["the heart","the brain","the eyeball","the liver","the kidneys","the skull","the lungs","the stomach"];
m.things=[];
for(let _z1=(v_i=0,5),_s1=1;_s1<0?v_i>=_z1:v_i<=_z1;v_i+=_s1){$call(m.things,"push",{"on":false,"node":$f.pic(m,"",96,96),"x":0,"y":0,"vx":0,"vy":0,"kind":0,"t":0});
}
for(const _e2 of $each(m.things)){v_t=_e2;$set($get(v_t,"node"),"scalerotatecenter",[48,48]);
}
m.vacs=[];
for(let _z3=(v_i=0,1),_s3=1;_s3<0?v_i>=_z3:v_i<=_z3;v_i+=_s3){v_faces={};
for(const _e4 of $each(["ok","mad","nap"])){v_f=_e4;$put(v_faces,v_f,[$f.pic(m,(("gerald_"+v_f)+"0.png"),216,101),$f.pic(m,(("gerald_"+v_f)+"1.png"),216,101)]);
}
$call(m.vacs,"push",{"on":false,"x":0,"dir":1,"nap":0,"faces":v_faces,"mood":"ok","t":0});
}
m.cat={"on":false,"x":0,"dir":1,"t":0,"ride":(-1),"wait":18};
m.both=[];
for(const _e7 of $each(["cat","ves","yin"])){v_who=_e7;v_w={"r":[],"l":[],"sit":null};
for(const _e6 of $each(["r","l"])){v_d=_e6;for(let _z5=(v_i=0,7),_s5=1;_s5<0?v_i>=_z5:v_i<=_z5;v_i+=_s5){$call($at(v_w,v_d),"push",$f.pic(m,((((v_who+"_")+v_d)+$call($f.str(m,v_i),"trim"))+".png"),281,180));
}
}
$set(v_w,"sit",$f.pic(m,(v_who+"_up1.png"),281,140));
$call(m.both,"push",v_w);
}
m.catwalk=$at(m.both,0);
m.catsit=$get($at(m.both,0),"sit");
m.catname="Tommy";
m.faces={};
m.me={"x":960,"y":500,"dx":0,"dy":0,"mood":"normal","moodt":0,"safe":0,"t":0};
m.lives=[];
for(let _z8=(v_i=0,5),_s8=1;_s8<0?v_i>=_z8:v_i<=_z8;v_i+=_s8){v_p=$f.pic(m,"life.png",52,52);
$set(v_p,"translation",[(60+(v_i*58)),36]);
$call(m.lives,"push",v_p);
}
m.score=$f.text(m,"",1380,30,480,44,"right");
m.line=$f.text(m,"",360,1010,1200,36,"center");
m.panel=$call(m.top,"createchild","Rectangle");
$set(m.panel,"width",1180);
$set(m.panel,"height",640);
$set(m.panel,"translation",[370,190]);
$set(m.panel,"color","0x120D17F0");
m.head=$f.text(m,"",370,225,1180,92,"center");
m.body=$f.text(m,"",430,350,1060,38,"center");
m.chooser=[];
for(let _z9=(v_i=0,2),_s9=1;_s9<0?v_i>=_z9:v_i<=_z9;v_i+=_s9){v_p=$f.pic(m,($at(m.cast,v_i)+"_normal.png"),190,200);
$set(v_p,"translation",[(570+(v_i*295)),460]);
v_n=$f.text(m,$at(m.names,v_i),(545+(v_i*295)),665,240,34,"center");
$call(m.chooser,"push",{"p":v_p,"n":v_n});
}
m.foot=$f.text(m,"",370,745,1180,34,"center");
m.snd={};
for(const _e10 of $each(["catch","hit","night","over","slurp"])){v_n=_e10;v_a=$call(m.top,"createchild","SoundEffect");
$set(v_a,"uri",(("pkg:/sounds/"+v_n)+".wav"));
$put(m.snd,v_n,v_a);
}
m.clock=$f.createobject(m,"roTimespan");
m.idle=$f.createobject(m,"roTimespan");
m.tick=$call(m.top,"createchild","Timer");
$set(m.tick,"duration",0.033);
$set(m.tick,"repeat",true);
$call(m.tick,"observefield","fire","onTick");
m.nap=$call(m.top,"createchild","Timer");
$set(m.nap,"duration",300);
$call(m.nap,"observefield","fire","onIdle");
$f.title(m);
};
$f.pic=function(m,v_name,v_w,v_h){v_w=$int(v_w);v_h=$int(v_h);let v_p;
v_p=$call(m.top,"createchild","Poster");
$set(v_p,"width",v_w);
$set(v_p,"height",v_h);
$set(v_p,"visible",false);
if(!$eq(v_name,"")){$set(v_p,"uri",("pkg:/images/"+v_name));
}
return v_p;};
$f.text=function(m,v_t,v_x,v_y,v_w,v_size,v_align){v_x=$int(v_x);v_y=$int(v_y);v_w=$int(v_w);v_size=$int(v_size);let v_l,v_f;
v_l=$call(m.top,"createchild","Label");
v_f=$f.createobject(m,"roSGNode","Font");
$set(v_f,"uri","pkg:/fonts/fell.ttf");
$set(v_f,"size",v_size);
$set(v_l,"font",v_f);
$set(v_l,"text",v_t);
$set(v_l,"width",v_w);
$set(v_l,"translation",[v_x,v_y]);
$set(v_l,"horizalign",v_align);
$set(v_l,"color","0xF0E2C0FF");
return v_l;};
$f.play=function(m,v_n){
$set($at(m.snd,v_n),"control","play");
};
$f.tell=function(m,){
$set(m.top,"info",$f.formatjson(m,{"id":"gerald","name":"Mind the Gerald","unit":"Saved","line":$get(m.line,"text"),"phase":m.phase,"score":m.saved,"best":m.best,"lives":m.hp,"night":m.night,"ghost":$at(m.names,m.pick)}));
};
$f.card=function(m,v_show){let v_c;
$set(m.panel,"visible",v_show);
$set(m.head,"visible",v_show);
$set(m.body,"visible",v_show);
$set(m.foot,"visible",v_show);
for(const _e11 of $each(m.chooser)){v_c=_e11;$set($get(v_c,"p"),"visible",v_show);
$set($get(v_c,"n"),"visible",v_show);
}
};
$f.title=function(m,){
m.phase="title";
m.saved=0;
m.hp=5;
m.night=1;
$set(m.tick,"control","stop");
$f.clearfield(m);
$f.card(m,true);
$set(m.head,"text","Mind the Gerald");
$set(m.body,"text","The specimens are loose. Catch them before Gerald eats them.");
$set(m.foot,"text","Tap a ghost to choose.");
$f.choose(m);
$f.rest(m);
$f.tell(m);
};
$f.choose=function(m,){let v_i,v_c,v_mood;
for(let _z12=(v_i=0,2),_s12=1;_s12<0?v_i>=_z12:v_i<=_z12;v_i+=_s12){v_c=$at(m.chooser,v_i);
v_mood="_normal.png";
$set($get(v_c,"p"),"opacity",0.45);
$set($get(v_c,"n"),"color","0x8A7C66FF");
if($eq(v_i,m.pick)){v_mood="_happy.png";
$set($get(v_c,"p"),"opacity",1);
$set($get(v_c,"n"),"color","0xF2C35AFF");
}
$set($get(v_c,"p"),"uri",(("pkg:/images/"+$at(m.cast,v_i))+v_mood));
}
};
$f.rest=function(m,){
$set(m.nap,"control","stop");
$set(m.nap,"control","start");
};
$f.onidle=function(m,){
if(!$eq(m.phase,"play")){$set(m.top,"done",true);
}
};
$f.gameover=function(m,){let v_fresh,v_s;
m.phase="over";
$set(m.tick,"control","stop");
$f.play(m,"over");
v_fresh=((m.saved>m.best));
if(v_fresh){m.best=m.saved;
$call(m.prefs,"write","gerald",$call($f.str(m,m.best),"trim"));
$call(m.prefs,"flush");
}
$f.clearfield(m);
$f.card(m,true);
$f.choose(m);
$set(m.head,"text","Gerald wins");
v_s=(((("You saved "+$call($f.str(m,m.saved),"trim"))+" specimens by night ")+$call($f.str(m,m.night),"trim"))+".");
if(v_fresh){v_s=(v_s+"  That's your best yet.");
}else{v_s=(((v_s+"  Your best is ")+$call($f.str(m,m.best),"trim"))+".");
}
$set(m.body,"text",v_s);
$set(m.foot,"text","");
$f.rest(m);
$f.tell(m);
};
$f.clearfield=function(m,){let v_t,v_v,v_f,v_p;
for(const _e13 of $each(m.things)){v_t=_e13;$set(v_t,"on",false);
$set($get(v_t,"node"),"visible",false);
}
for(const _e15 of $each(m.vacs)){v_v=_e15;$set(v_v,"on",false);
for(const _e14 of $each($get(v_v,"faces"))){v_f=_e14;$set($at($at($get(v_v,"faces"),v_f),0),"visible",false);
$set($at($at($get(v_v,"faces"),v_f),1),"visible",false);
}
}
for(const _e16 of $each(m.faces)){v_f=_e16;$set($at(m.faces,v_f),"visible",false);
}
$f.hidecat(m);
$set(m.cat,"on",false);
for(const _e17 of $each(m.lives)){v_p=_e17;$set(v_p,"visible",false);
}
$set(m.score,"visible",false);
$set(m.line,"visible",false);
};
$f.begin=function(m,){let v_f,v_mood;
$call(m.prefs,"write","ghost",$call($f.str(m,m.pick),"trim"));
$call(m.prefs,"flush");
for(const _e18 of $each(m.faces)){v_f=_e18;$call(m.top,"removechild",$at(m.faces,v_f));
}
m.faces={};
for(const _e19 of $each(["normal","happy","surprised"])){v_mood=_e19;$put(m.faces,v_mood,$f.pic(m,((($at(m.cast,m.pick)+"_")+v_mood)+".png"),190,200));
}
m.phase="play";
m.saved=0;
m.hp=5;
m.night=1;
m.tonight=0;
m.spawn=0.6;
$f.card(m,false);
$f.clearfield(m);
$set(m.me,"x",960);
$set(m.me,"y",520);
$set(m.me,"dx",0);
$set(m.me,"dy",0);
$set(m.me,"safe",2);
$set(m.me,"mood","normal");
$set(m.cat,"wait",14);
$set($at(m.vacs,0),"on",true);
$set($at(m.vacs,0),"x",200);
$set($at(m.vacs,0),"dir",1);
$set($at(m.vacs,0),"nap",0);
$set(m.score,"visible",true);
$set(m.line,"visible",true);
$set(m.nap,"control","stop");
$f.say(m,"Night 1. Hold your finger where you want to go.");
$f.showscore(m);
$f.play(m,"night");
$call(m.clock,"mark");
$call(m.idle,"mark");
$set(m.tick,"control","start");
};
$f.say=function(m,v_t){
$set(m.line,"text",v_t);
m.linet=3.5;
};
$f.showscore=function(m,){let v_i;
$set(m.score,"text",((("Night "+$call($f.str(m,m.night),"trim"))+"     Saved ")+$call($f.str(m,m.saved),"trim")));
for(let _z20=(v_i=0,5),_s20=1;_s20<0?v_i>=_z20:v_i<=_z20;v_i+=_s20){$set($at(m.lives,v_i),"visible",((v_i<m.hp)));
}
$f.tell(m);
};
$f.lose=function(m,v_why){
m.hp=(m.hp-1);
$f.say(m,v_why);
$set(m.me,"mood","surprised");
$set(m.me,"moodt",1);
$f.showscore(m);
if((m.hp<=0)){$f.gameover(m);
}
};
$f.onkey=function(m,){let v_k;
v_k=$get(m.top,"key");
if($eq(m.phase,"play")){$call(m.idle,"mark");
if((((($eq(v_k,"left")||$eq(v_k,"right"))||$eq(v_k,"up"))||$eq(v_k,"down"))||$eq(v_k,"OK"))){$set(m.me,"dx",0);
$set(m.me,"dy",0);
}
if($eq(v_k,"left")){$set(m.me,"dx",(-1));
}
if($eq(v_k,"right")){$set(m.me,"dx",1);
}
if($eq(v_k,"up")){$set(m.me,"dy",(-1));
}
if($eq(v_k,"down")){$set(m.me,"dy",1);
}
return;}
$f.rest(m);
if($eq(v_k,"left")){m.pick=$mod(((m.pick+2)),3);
$f.choose(m);
$f.tell(m);
}else{if($eq(v_k,"right")){m.pick=$mod(((m.pick+1)),3);
$f.choose(m);
$f.tell(m);
}else{if(($eq(v_k,"OK")||$eq(v_k,"play"))){$f.begin(m);
}
}
}
};
$f.ontick=function(m,){let v_dt;
if(!$eq(m.phase,"play")){return;}
v_dt=($call(m.clock,"totalmilliseconds")/1000);
$call(m.clock,"mark");
if((v_dt>0.12)){v_dt=0.12;
}
if(($call(m.idle,"totalseconds")>240)){$f.title(m);
return;}
if((m.linet>0)){m.linet=(m.linet-v_dt);
if((m.linet<=0)){$set(m.line,"text","");
}
}
$f.moveme(m,v_dt);
$f.movethings(m,v_dt);
if(!$eq(m.phase,"play")){return;}
$f.movevacs(m,v_dt);
if(!$eq(m.phase,"play")){return;}
$f.movecat(m,v_dt);
};
$f.moveme=function(m,v_dt){let v_me,v_pace,v_blink,v_f,v_n;
v_me=m.me;
$set(v_me,"t",($get(v_me,"t")+v_dt));
v_pace=460;
$set(v_me,"x",($get(v_me,"x")+(($get(v_me,"dx")*v_pace)*v_dt)));
$set(v_me,"y",($get(v_me,"y")+(($get(v_me,"dy")*v_pace)*v_dt)));
if(($get(v_me,"x")<90)){$set(v_me,"x",90);
}
if(($get(v_me,"x")>1830)){$set(v_me,"x",1830);
}
if(($get(v_me,"y")<370)){$set(v_me,"y",370);
}
if(($get(v_me,"y")>930)){$set(v_me,"y",930);
}
if(($get(v_me,"moodt")>0)){$set(v_me,"moodt",($get(v_me,"moodt")-v_dt));
if(($get(v_me,"moodt")<=0)){$set(v_me,"mood","normal");
}
}
if(($get(v_me,"safe")>0)){$set(v_me,"safe",($get(v_me,"safe")-v_dt));
}
v_blink=1;
if((($get(v_me,"safe")>0)&&$eq(($mod($f.int(m,($get(v_me,"t")*8)),2)),0))){v_blink=0.4;
}
for(const _e21 of $each(m.faces)){v_f=_e21;v_n=$at(m.faces,v_f);
$set(v_n,"visible",($eq(v_f,$get(v_me,"mood"))));
$set(v_n,"opacity",v_blink);
$set(v_n,"translation",[($get(v_me,"x")-95),(($get(v_me,"y")-115)+($f.sin(m,($get(v_me,"t")*3))*8))]);
}
};
$f.movethings=function(m,v_dt){let v_gap,v_t;
m.spawn=(m.spawn-v_dt);
if((m.spawn<=0)){v_gap=(2.7-(m.night*0.22));
if((v_gap<1.1)){v_gap=1.1;
}
m.spawn=v_gap;
for(const _e22 of $each(m.things)){v_t=_e22;if(!$get(v_t,"on")){$set(v_t,"on",true);
$set(v_t,"kind",($f.rnd(m,$call(m.kinds,"count"))-1));
$set($get(v_t,"node"),"uri",(("pkg:/images/s_"+$at(m.kinds,$get(v_t,"kind")))+".png"));
$set(v_t,"x",(440+$f.rnd(m,360)));
if($eq($f.rnd(m,2),1)){$set(v_t,"x",(1110+$f.rnd(m,370)));
}
$set(v_t,"y",150);
$set(v_t,"vx",($f.rnd(m,360)-180));
$set(v_t,"vy",((62+(m.night*11))+$f.rnd(m,30)));
$set(v_t,"t",($f.rnd(m,60)/10));
break;}
}
}
for(const _e23 of $each(m.things)){v_t=_e23;if($get(v_t,"on")){$set(v_t,"t",($get(v_t,"t")+v_dt));
if(($get(v_t,"y")<905)){$set(v_t,"y",($get(v_t,"y")+($get(v_t,"vy")*v_dt)));
$set(v_t,"x",($get(v_t,"x")+((($get(v_t,"vx")+($f.sin(m,($get(v_t,"t")*2))*60)))*v_dt)));
if(($get(v_t,"x")<70)){$set(v_t,"vx",$f.abs(m,$get(v_t,"vx")));
}
if(($get(v_t,"x")>1850)){$set(v_t,"vx",(-$f.abs(m,$get(v_t,"vx"))));
}
}
$set($get(v_t,"node"),"translation",[($get(v_t,"x")-48),($get(v_t,"y")-48)]);
$set($get(v_t,"node"),"rotation",($f.sin(m,($get(v_t,"t")*2.4))*0.18));
$set($get(v_t,"node"),"visible",true);
if(((($get(v_t,"y")>270)&&($f.abs(m,($get(v_t,"x")-$get(m.me,"x")))<100))&&($f.abs(m,($get(v_t,"y")-$get(m.me,"y")))<112))){$set(v_t,"on",false);
$set($get(v_t,"node"),"visible",false);
m.saved=(m.saved+1);
m.tonight=(m.tonight+1);
$set(m.me,"mood","happy");
$set(m.me,"moodt",0.7);
$f.play(m,"catch");
if((m.tonight>=10)){$f.nextnight(m);
}
$f.showscore(m);
}
}
}
};
$f.nextnight=function(m,){
m.night=(m.night+1);
m.tonight=0;
if((m.hp<6)){m.hp=(m.hp+1);
}
$f.play(m,"night");
if($eq(m.night,3)){$set($at(m.vacs,1),"on",true);
$set($at(m.vacs,1),"x",1750);
$set($at(m.vacs,1),"dir",(-1));
$set($at(m.vacs,1),"nap",0);
$f.say(m,"Night 3. Gerald has a friend.");
}else{$f.say(m,(("Night "+$call($f.str(m,m.night),"trim"))+"."));
}
};
$f.movevacs=function(m,v_dt){let v_v,v_pace,v_mood,v_near,v_t,v_d,v_f,v_i,v_n;
for(const _e28 of $each(m.vacs)){v_v=_e28;if($get(v_v,"on")){$set(v_v,"t",($get(v_v,"t")+v_dt));
v_pace=(150+(m.night*24));
v_mood="ok";
if(($get(v_v,"nap")>0)){$set(v_v,"nap",($get(v_v,"nap")-v_dt));
v_mood="nap";
v_pace=70;
}else{v_near=99999;
for(const _e24 of $each(m.things)){v_t=_e24;if(($get(v_t,"on")&&($get(v_t,"y")>880))){v_d=($get(v_t,"x")-$get(v_v,"x"));
if(($f.abs(m,v_d)<$f.abs(m,v_near))){v_near=v_d;
}
}
}
if(($f.abs(m,v_near)<99999)){v_mood="mad";
v_pace=(v_pace+90);
if((v_near>0)){$set(v_v,"dir",1);
}else{$set(v_v,"dir",(-1));
}
}
}
$set(v_v,"x",($get(v_v,"x")+(($get(v_v,"dir")*v_pace)*v_dt)));
if(($get(v_v,"x")<120)){$set(v_v,"dir",1);
}
if(($get(v_v,"x")>1800)){$set(v_v,"dir",(-1));
}
for(const _e26 of $each($get(v_v,"faces"))){v_f=_e26;for(let _z25=(v_i=0,1),_s25=1;_s25<0?v_i>=_z25:v_i<=_z25;v_i+=_s25){v_n=$at($at($get(v_v,"faces"),v_f),v_i);
$set(v_n,"visible",(($eq(v_f,v_mood)&&$eq(v_i,($mod($f.int(m,($get(v_v,"t")*9)),2))))));
$set(v_n,"translation",[($get(v_v,"x")-108),872]);
}
}
if(($get(v_v,"nap")<=0)){for(const _e27 of $each(m.things)){v_t=_e27;if((($get(v_t,"on")&&($get(v_t,"y")>870))&&($f.abs(m,($get(v_t,"x")-$get(v_v,"x")))<72))){$set(v_t,"on",false);
$set($get(v_t,"node"),"visible",false);
$f.play(m,"slurp");
$f.lose(m,(("Gerald ate "+$at(m.says,$get(v_t,"kind")))+"."));
if(!$eq(m.phase,"play")){return;}
}
}
if(((($get(m.me,"safe")<=0)&&($get(m.me,"y")>795))&&($f.abs(m,($get(m.me,"x")-$get(v_v,"x")))<125))){$set(m.me,"safe",2.2);
$set(m.me,"dy",0);
$set(m.me,"dx",0);
$set(m.me,"y",640);
$f.play(m,"hit");
$f.lose(m,"Gerald got some of your hem.");
if(!$eq(m.phase,"play")){return;}
}
}
}
}
};
$f.hidecat=function(m,){let v_d,v_p;
for(const _e30 of $each(["r","l"])){v_d=_e30;for(const _e29 of $each($at(m.catwalk,v_d))){v_p=_e29;$set(v_p,"visible",false);
}
}
$set(m.catsit,"visible",false);
};
$f.movecat=function(m,v_dt){let v_c,v_n,v_v,v_frame,v_d,v_i,v_p;
v_c=m.cat;
if(!$get(v_c,"on")){$set(v_c,"wait",($get(v_c,"wait")-v_dt));
if(($get(v_c,"wait")<=0)){$set(v_c,"on",true);
v_n=$f.rnd(m,3);
m.catwalk=$at(m.both,(v_n-1));
m.catsit=$get(m.catwalk,"sit");
m.catname="Tommy";
if($eq(v_n,2)){m.catname="Vesalius";
}
if($eq(v_n,3)){m.catname="Princess Pretty Paws";
}
$set(v_c,"ride",(-1));
$set(v_c,"rode",false);
$set(v_c,"t",0);
$set(v_c,"dir",1);
$set(v_c,"x",(-290));
if($eq($f.rnd(m,2),1)){$set(v_c,"dir",(-1));
$set(v_c,"x",1930);
}
}
return;}
$set(v_c,"t",($get(v_c,"t")+v_dt));
if(($get(v_c,"ride")>=0)){v_v=$at(m.vacs,$get(v_c,"ride"));
$set(m.catsit,"translation",[($get(v_v,"x")-140),758]);
$set(m.catsit,"visible",true);
$set(v_c,"x",($get(v_v,"x")-140));
if(($get(v_v,"nap")<=0)){$set(v_c,"ride",(-1));
$set(m.catsit,"visible",false);
}
return;}
$set(v_c,"x",($get(v_c,"x")+(($get(v_c,"dir")*130)*v_dt)));
v_frame=$mod($f.int(m,($get(v_c,"t")*11)),8);
v_d="r";
if(($get(v_c,"dir")<0)){v_d="l";
}
for(let _z31=(v_i=0,7),_s31=1;_s31<0?v_i>=_z31:v_i<=_z31;v_i+=_s31){v_p=$at($at(m.catwalk,v_d),v_i);
$set(v_p,"translation",[$get(v_c,"x"),800]);
$set(v_p,"visible",($eq(v_i,v_frame)));
}
if(!$get(v_c,"rode")){for(let _z32=(v_i=0,1),_s32=1;_s32<0?v_i>=_z32:v_i<=_z32;v_i+=_s32){v_v=$at(m.vacs,v_i);
if(($get(v_v,"on")&&($f.abs(m,(($get(v_c,"x")+140)-$get(v_v,"x")))<70))){$f.hidecat(m);
$set(v_c,"ride",v_i);
$set(v_c,"rode",true);
$set(v_v,"nap",8);
$f.say(m,(m.catname+" is riding Gerald. You're safe for now."));
break;}
}
}
if((($get(v_c,"x")<(-300))||($get(v_c,"x")>1940))){$f.hidecat(m);
$set(v_c,"on",false);
$set(v_c,"wait",(16+$f.rnd(m,16)));
}
};
};
Roku.code["catalog.brs"]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){
$f.catalog=function(m,){
return [{"id":"bap","kind":"Action","node":"GameBap","name":"Bap!","line":"Ghosts in the trunks. You're the paw."},{"id":"seance","kind":"Puzzles","node":"GameSeance","name":"Séance","line":"Repeat what the candles do."},{"id":"graves","kind":"Action","node":"GameGraves","name":"Grave Robbers","line":"Dig quietly. Mind the watchman."},{"id":"stars","kind":"Puzzles","node":"GameStars","name":"Celandine's Stars","line":"Draw the constellations. No hurry."},{"id":"gerald","kind":"Action","node":"Game","name":"Mind the Gerald","line":"Catch the organs before the vacuum does."},{"id":"zoom","kind":"Action","node":"GameZoom","name":"Tommy's Zoomies","line":"Three in the morning. Run."},{"id":"race","kind":"Action","node":"GameRace","name":"Zoomies Race","line":"Tommy against Vesalius. One or two players."},{"id":"bites","kind":"Action","node":"GameBites","name":"Two Bites","line":"Take the dish away at the right moment."},{"id":"mantel","kind":"Action","node":"GameMantel","name":"Cat on the Mantel","line":"He's knocking it all off. Catch it."},{"id":"hat","kind":"Action","node":"GameHat","name":"Hat Trick","line":"Chase Atticus's hat through the graveyard."},{"id":"dust","kind":"Action","node":"GameDust","name":"Dust the Parlor","line":"Clean up without waking the cats."},{"id":"night","kind":"Puzzles","node":"GameNight","name":"The Night Shift","line":"Something on the shelves has moved."},{"id":"shelves","kind":"Puzzles","node":"GameShelves","name":"Specimen Shelves","line":"Three jars of a kind. Slow and easy."},{"id":"potion","kind":"Puzzles","node":"GamePotion","name":"Potion Shelf","line":"Work out the recipe. Petunia drinks the mistakes."},{"id":"dial","kind":"Puzzles","node":"GameDial","name":"Tune the Radio","line":"Find the voices in the static."},{"id":"party","kind":"Puzzles","node":"GameParty","name":"Who's the Ghost?","line":"Somebody has no reflection."},{"id":"lantern","kind":"Action","node":"GameLantern","name":"The Lantern","line":"Find your way out before the oil goes."},{"id":"bones","kind":"Puzzles","node":"GameBones","name":"Put Him Back Together","line":"The doctor wants his skeleton."},{"id":"crypts","kind":"Cards","node":"GameCrypts","name":"Three Crypts","line":"Three card towers. One up or one down."},{"id":"patience","kind":"Cards","node":"GamePatience","name":"Patience","line":"The solitaire you know, with the moves listed for you."},{"id":"kidneys","kind":"Cards","node":"GameKidneys","name":"Got Any Kidneys?","line":"Go Fish for organs, with Petunia and Atticus."},{"id":"mahjong","kind":"Tabletop","node":"GameMahjong","name":"Petunia's Mahjong","line":"Match the loose tiles. She has opinions."},{"id":"dice","kind":"Tabletop","node":"GameDice","name":"Knucklebones","line":"Five bone dice against Atticus."},{"id":"quest","kind":"Tabletop","node":"GameQuest","name":"The Moth Market","line":"A story with choices and dice. Boston, 1889."},{"id":"quack","kind":"Trivia","node":"GameQuack","name":"Cure or Quackery?","line":"Victorian medicine. It all really happened."},{"id":"parts","kind":"Trivia","node":"GameParts","name":"Name That Part","line":"Peculiar facts about your own insides."},{"id":"maze","kind":"Puzzles","node":"GameMaze","name":"Tommy's Midnight Snack","line":"A maze where nothing moves until you do."},{"id":"epitaphs","kind":"Puzzles","node":"GameEpitaphs","name":"Epitaphs","line":"Scrape the moss off, letter by letter."},{"id":"inquest","kind":"Puzzles","node":"GameInquest","name":"Inquest","line":"Who did for the Baron this time?"},{"id":"pictures","kind":"Puzzles","node":"GamePictures","name":"Mixed-Up Pictures","line":"Tarot cards, cut up and put back wrong."},{"id":"oracle","kind":"Tabletop","node":"Oracle","name":"Madame Verdigris","line":"Fortunes, tarot and the stars. She's in the corner."}];};
};
