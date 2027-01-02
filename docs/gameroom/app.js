'use strict';
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const get = (k, d) => { const v = Roku.prefs.read('app.' + k); return v === '' ? d : v; }, put = (k, v) => Roku.prefs.write('app.' + k, String(v));
const cat = (() => { const f = {}; Roku.code['catalog.brs'](f); return f.catalog({}); })(), CALM = new Set('crypts patience kidneys mahjong dice quest quack parts maze epitaphs inquest pictures seance stars shelves potion night party oracle'.split(' ')), TABLES = new Set('crypts patience kidneys mahjong dice quack parts epitaphs inquest pictures'.split(' '));
let c = null, game = null, cardShown = '', wasOpts = '', fresh = 0;

// ---- the shelf ----
function shelf() {
  const kept = cat.filter(g => Roku.prefs.exists('kept.' + g.id) || g.id === 'quest' && Roku.prefs.exists('quest'));
  const tile = (g, more) => { const k = g.id === 'gerald' ? 'gerald' : 'best_' + g.id, best = !more && !['oracle', 'quest'].includes(g.id) && Roku.prefs.read(k); return `<button data-g="${g.id}"><img loading="lazy" alt="" src="images/t_${g.id}.jpg"><b>${esc(g.name)}</b><span>${esc(more || g.line)}${!more && CALM.has(g.id) && !/no hurry/i.test(g.line) ? '<i>No hurry.</i>' : ''}${best ? `<i>Best so far: ${esc(best)}</i>` : ''}</span></button>`; };
  $('kinds').innerHTML = (kept.length ? `<h2>Carry on</h2><div class="row">${kept.map(g => tile(g, 'Right where you left it.')).join('')}</div>` : '') + ['Cards', 'Tabletop', 'Puzzles', 'Trivia', 'Action'].map(k => `<h2>${k}</h2><div class="row">${cat.filter(g => g.kind === k).map(g => tile(g)).join('')}</div>`).join('');
}
$('kinds').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) start(b.dataset.g); });

// ---- sound ----
let ac = null; const bufs = {}, loud = () => get('sound', 'on') === 'on';
function ears() { if (!ac && loud()) { const A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); } if (ac && ac.state === 'suspended') ac.resume(); }
Roku.hooks.sound = async u => { if (!loud()) return; ears(); if (!ac) return; try { const b = await (bufs[u] = bufs[u] || fetch(Roku.path(u)).then(r => r.arrayBuffer()).then(a => ac.decodeAudioData(a))); if (!c) return; const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = .8; s.buffer = b; s.connect(g).connect(ac.destination); s.start(); } catch (e) { delete bufs[u]; } };
Roku.hooks.voice = (n, k, v) => { const s = window.speechSynthesis; if (!s || k !== 'say') return; s.cancel(); if (!v || v === '(off)' || !loud()) return; const u = new SpeechSynthesisUtterance(v), l = s.getVoices().filter(x => /^en/i.test(x.lang)), pick = l.find(x => x.localService && /GB/i.test(x.lang)) || l.find(x => x.localService) || l[0]; if (pick) { u.voice = pick; u.lang = pick.lang; } u.rate = .88; u.pitch = .95; s.speak(u); };
function muted() { const on = loud(); $('mute').textContent = on ? '🔊' : '🔇'; $('mute').setAttribute('aria-label', on ? 'Sound is on' : 'Sound is off'); $('mute').setAttribute('aria-pressed', !on); }
$('mute').onclick = () => { put('sound', loud() ? 'off' : 'on'); if (!loud() && window.speechSynthesis) speechSynthesis.cancel(); muted(); };
const buzz = () => { if (get('buzz', 'on') === 'on' && navigator.vibrate) navigator.vibrate(10); };

// ---- keeping your place ----
// A table's whole state is plain writing once nothing is moving: it goes on the phone after every move, and comes back when you do.
const ENGINE = new Set('top game prefs pace noclock big opts key best back field hud hearts right line card head body foot sounds clock idle ticker nap tweens todo linet phase lives serial starter lay selat selid sel edge'.split(' '));
const plain = v => { if (v instanceof Roku.Node || typeof v === 'function') return false; if (v && typeof v === 'object') { if (!Array.isArray(v) && Object.getPrototypeOf(v) !== Object.prototype) return false; return Object.values(v).every(plain); } return true; };
let keptAs = '';
function keep() {
  if (!c || c.m.phase !== 'play') return; const m = c.m; let o = null;
  if (TABLES.has(game.id)) { if (m.todo.length) return; o = { lives: m.lives }; for (const k in m) if (!ENGINE.has(k) && plain(m[k])) o[k] = k === 'past' ? m[k].slice(-40) : m[k]; o.line = m.line.f.text; }
  else if (game.id === 'maze') { if (m.busy || m.todo.length) return; o = { seed: m.seedwas, night: m.night, lives: m.lives, score: m.score, at: m.at, left: m.left, wild: m.wild, turn: m.turn, face: m.face, food: m.food.map(f => f ? 1 : 0), ghosts: m.ghosts.map(g => [g.at, g.was]) }; }
  if (!o) return; const t = JSON.stringify(o); if (t !== keptAs) { keptAs = t; Roku.prefs.write('kept.' + game.id, t); }
}
const forget = id => { keptAs = ''; Roku.prefs.delete('kept.' + id); };
function carryOn(o) {
  const m = c.m, f = c.$f; f.start(m);
  if (game.id === 'maze') {
    Roku.seed = o.seed; m.night = o.night - 1; m.field.kids.slice().forEach(k => m.field.removechild(k)); f.dig(m); m.seedwas = o.seed; o.food.forEach((x, i) => { if (!x && m.food[i]) { m.all.removechild(m.food[i].n); m.food[i] = null; } });
    Object.assign(m, { at: o.at, left: o.left, wild: o.wild, turn: o.turn, face: o.face }); m.ghosts.forEach((g, i) => { g.at = o.ghosts[i][0]; g.was = o.ghosts[i][1]; if (o.wild > 0) g.n.set('uri', f.pic(m, g.name.toLowerCase() + '_surprised')); }); f.placeall(m); f.setlives(m, o.lives); f.setscore(m, o.score); Roku.seed = Math.random() * 2 ** 32;
  } else { for (const k in o) if (!['lives', 'line'].includes(k)) m[k] = o[k]; f.setlives(m, o.lives); f.setscore(m, m.score || 0); f.show(m); if (o.line) f.say(m, o.line); }
}

// ---- playing ----
function start(id) {
  stop(); ears(); game = cat.find(g => g.id === id); $('shelf').hidden = true; $('play').hidden = false; $('play').classList.toggle('wide', id === 'oracle'); $('name').textContent = game.name; muted(); cardShown = wasOpts = ''; keptAs = ''; ['opts', 'pad', 'read', 'her'].forEach(k => { $(k).innerHTML = ''; }); $('her').hidden = id !== 'oracle'; $('line').textContent = ''; $('score').textContent = '';
  c = Roku.open(game.node);
  if (id === 'maze') { const dig = c.$f.dig; c.$f.dig = m => { m.seedwas = Roku.seed; dig(m); }; }
  if (id === 'oracle') herPanel(); pads();
  const t = Roku.prefs.read('kept.' + id); if (t) try { carryOn(JSON.parse(t)); } catch (e) { console.error(e); forget(id); Roku.close(c); c = Roku.open(game.node); }
  if (location.hash !== '#' + id) history.pushState({ g: id }, '', '#' + id); size(); loop(); wake();
}
function stop() { if (!c) return; keep(); Roku.close(c); c = null; if (window.speechSynthesis) speechSynthesis.cancel(); cancelAnimationFrame(raf); if (lock) { lock.release().catch(() => {}); lock = null; } }
function leave() { stop(); game = null; $('play').hidden = true; $('shelf').hidden = false; sideways(false); shelf(); }
$('back').onclick = () => { if (history.state && history.state.g) history.back(); else { history.replaceState(null, '', './'); leave(); } };
addEventListener('popstate', () => { const id = location.hash.slice(1); if (!id && c) leave(); else if (id && !c && cat.some(g => g.id === id)) start(id); });
let lock = null; async function wake() { try { lock = await navigator.wakeLock.request('screen'); } catch (e) {} }
document.addEventListener('visibilitychange', () => { const h = document.hidden; if (h) { keep(); if (window.speechSynthesis) speechSynthesis.cancel(); if (ac) ac.suspend(); } Roku.hold(h); if (!h && c) { loop(); wake(); } });
addEventListener('pagehide', keep);
const on = () => c && (c.m.phase || 'play');
async function sideways(yes) { try { if (yes) { if (!document.fullscreenElement) await document.documentElement.requestFullscreen().catch(() => {}); await screen.orientation.lock('landscape'); } else { screen.orientation.unlock(); if (document.fullscreenElement) await document.exitFullscreen(); } } catch (e) { if (yes) $('line').textContent = 'Turn your phone on its side, with auto-rotate on.'; } }
let side = false; $('side').onclick = () => { side = innerWidth < innerHeight; sideways(side); };

// ---- drawing: only when something has changed ----
const tv = $('tv'), g = tv.getContext('2d'); let raf = 0;
function size() { const r = tv.parentNode.getBoundingClientRect(), w = Math.min(r.width, r.height * 16 / 9) || r.width, d = Math.min(devicePixelRatio || 1, 3); tv.width = Math.round(Math.min(1920, w * d)); tv.height = Math.round(tv.width * 9 / 16); tv.style.width = w + 'px'; tv.style.height = w * 9 / 16 + 'px'; Roku.dirty = true; }
addEventListener('resize', () => { if (c) size(); });
function loop() {
  cancelAnimationFrame(raf); raf = requestAnimationFrame(function go() {
    if (!c || document.hidden) return; raf = requestAnimationFrame(go);
    try { if (finger && finger.hold) { const t = Touch.of(game.id); if (t.hold) t.hold(c, finger.x, finger.y); } Roku.beat(); } catch (e) { oops(e); return; }
    if (!c) return; if (Roku.dirty) { Roku.dirty = false; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, tv.width, tv.height); g.scale(tv.width / 1920, tv.width / 1920); Roku.paint(g, c.top, 1); around(); }
  });
}
function oops(e) { console.error(e); const id = game.id; forget(id); Roku.close(c); c = null; cancelAnimationFrame(raf); card('Something fell off a shelf', 'This game stopped by accident. Tell Claude this, word for word:\n' + game.name + ': ' + e.message, 'Start it again', () => start(id)); }

// ---- everything around the picture ----
function card(head, body, go, fn, again, fn2) { const k = $('card'); k.hidden = false; k.querySelector('h2').textContent = head; k.querySelector('p').textContent = body; $('go').textContent = go; $('go').onclick = () => { ears(); k.hidden = true; fn(); }; $('again').hidden = !again; $('again').textContent = again || ''; $('again').onclick = () => { k.hidden = true; fn2(); }; }
const press = k => { if (c) { try { Touch.key(c, k); keep(); } catch (e) { oops(e); } } };
let lastRead = '', lastLine = null;
function around() {
  const m = c.m, ph = m.phase || 'play', t = Touch.of(game.id);
  if (game.id !== 'oracle' && ph !== 'play') {
    const k = ph + m.head.f.text + m.body.f.text;
    if (k !== cardShown) { cardShown = k; $('opts').innerHTML = ''; wasOpts = ''; $('pad').innerHTML = ''; $('read').innerHTML = ''; lastRead = ''; $('line').textContent = ''; lastLine = null; $('score').textContent = ''; if (ph === 'over') forget(game.id);
      if (game.id === 'gerald') { $('card').hidden = true; $('line').textContent = ph === 'over' ? m.body.f.text : 'Tap a ghost to choose who you are. In the game, hold your finger where you want to float.'; $('pad').className = 'few'; $('pad').innerHTML = '<button data-k="OK">' + (ph === 'over' ? 'Play again' : 'Start') + '</button>'; }
      else card(m.head.f.text, ph === 'over' ? m.body.f.text : (t.how || m.game.how), ph === 'over' ? 'Play again' : 'Start', () => press('OK'), ph === 'over' ? 'Back to the games' : '', () => $('back').click()); }
    return;
  }
  if (cardShown) { cardShown = ''; $('card').hidden = true; pads(); }
  $('score').textContent = game.id === 'oracle' ? '' : game.id === 'gerald' ? `♥${m.hp}  Saved ${m.saved}` : (m.lives > 0 ? '♥' + m.lives + '  ' : '') + (game.id === 'quest' ? '' : m.game.unit + ' ' + Math.trunc(m.score || 0));
  const l = m.line && m.line.f ? m.line.f.text || '' : ''; if (l !== lastLine) { lastLine = l; $('line').textContent = l; }
  const r = Touch.read(game.id, c), rt = r.join('\u0001'); if (rt !== lastRead) { lastRead = rt; $('read').innerHTML = r.map(p => `<p>${esc(p)}</p>`).join(''); $('read').scrollTop = 0; }
  const o = m.opts && m.opts.length ? m.opts : []; options(o); if (t.pad) pads(); if (game.id === 'oracle') herButtons();
}
function options(l) {
  const k = JSON.stringify(l.map(o => [o.id, o.t, o.g, o.p])); if (k === wasOpts) return; if (wasOpts && wasOpts !== '[]') fresh = performance.now() + 220; wasOpts = k;
  const by = {}; for (const o of l) (by[o.g] = by[o.g] || []).push(o); const box = $('opts'); box.innerHTML = '';
  for (const q of Object.keys(by).sort((a, b) => ['tools', 'draw'].indexOf(b) - ['tools', 'draw'].indexOf(a) ? ['draw', 'tools'].indexOf(a) - ['draw', 'tools'].indexOf(b) : 0)) {
    const a = by[q], d = document.createElement('div'), long = Math.max(...a.map(o => o.t.length)), pics = a.some(o => o.p && !o.p.startsWith('cut')), faces = a.every(o => /^(10|[2-9AJQK])[♠♥♦♣]$/.test(o.t)); if (q.startsWith('cut')) continue;      // the cut-up picture is tapped where it is
    const cols = q === 'letters' ? 6 : q === 'lines' ? 2 : q === 'draw' ? 1 : q === 'tools' ? Math.min(a.length, long > 15 ? 2 : 3) : pics ? (a.length < 5 ? 2 : a.length < 10 ? 3 : a.length < 17 ? 4 : 5) : faces ? (a.length < 5 ? a.length : 4) : long > 16 ? (a.length > 7 ? 2 : 1) : a.length > 3 ? 2 : 1;
    d.className = q === 'tools' || q === 'draw' ? q : q === 'main' ? 'main' : 'other'; d.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`; if (d.className !== 'tools' && d.className !== 'draw') d.style.flex = `0 1 ${Math.ceil(a.length / cols) * (faces || pics ? 120 : 76)}px`;
    for (const o of a) { const b = document.createElement('button'); b.dataset.k = 'pick:' + o.id; b.innerHTML = '<span>' + esc(o.t) + '</span>'; if (faces) b.className = 'face' + (/[♥♦]/.test(o.t) ? ' red' : ''); else if (o.p && !o.p.startsWith('cut')) { b.className = 'pic'; const i = new Image(); i.alt = ''; i.src = 'images/' + o.p + '.png'; b.prepend(i); } else if (long > 24) b.className = 'text'; d.append(b); }
    box.append(d);
  }
}
let wasPad = '';
function pads() {
  const t = game ? Touch.of(game.id) : {}, p = (t.pad || []).filter(b => !b[3] || b[3](c.m)), k = game.id + (t.dpad ? 'x' : '') + p.map(b => b[0]); if (k === wasPad && $('pad').innerHTML) return; wasPad = k; const box = $('pad');
  const list = t.dpad ? Touch.ARROWS : p; box.className = t.dpad ? 'cross' : game.id === 'dial' ? 'dial' : p.length === 2 ? 'two' : 'few'; const big = !t.dpad && !p.length && !(t.pad || []).length && game.id !== 'oracle' && !TABLES.has(game.id) && game.id !== 'quest' || game.id === 'pictures'; box.innerHTML = (big ? '<button class="soft" data-k="side">Turn sideways for a bigger picture</button>' : '') + list.map(b => `<button data-k="${b[0]}"${b[2] ? ` aria-label="${b[2]}"` : ''}${t.dpad ? ` style="grid-area:${b[0]}"` : ''}>${b[1]}</button>`).join('');
}

// ---- fingers ----
let tapped = 0, tappedKey = '';
const nearest = (box, e) => { let b = null, d = 1e9; for (const q of box.querySelectorAll('button')) { const r = q.getBoundingClientRect(), z = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (z < d) { d = z; b = q; } } return d > 40 ? null : b; };
for (const id of ['opts', 'pad']) $(id).addEventListener('pointerdown', e => {
  const b = nearest($(id), e); if (!b) return; e.preventDefault(); const k = b.dataset.k; if (k === tappedKey && e.timeStamp - tapped < 90 || id === 'opts' && performance.now() < fresh) return; tapped = e.timeStamp; tappedKey = k; b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 180); buzz(); ears();
  if (k === 'side') { $('side').click(); return; } if (k === 'tap') { Touch.of(game.id).tap(c); return; } press(k);
});
// for a keyboard or a screen reader, which click without touching
for (const id of ['opts', 'pad']) $(id).addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('button'); if (b) { if (b.dataset.k === 'side') $('side').click(); else if (b.dataset.k === 'tap') Touch.of(game.id).tap(c); else press(b.dataset.k); } } });
let finger = null; const at = e => { const r = tv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1920, (e.clientY - r.top) / r.height * 1080]; };
tv.addEventListener('pointerdown', e => { if (!c) return; e.preventDefault(); ears(); const [x, y] = at(e), t = Touch.of(game.id); finger = { id: e.pointerId, x, y, x0: x, y0: y, cx: e.clientX, cy: e.clientY, hold: !!t.hold, moved: false }; try { tv.setPointerCapture(e.pointerId); } catch (q) {} if (!t.drag && !t.slide && !t.hold) touch(x, y, e); });
tv.addEventListener('pointermove', e => { if (!finger || e.pointerId !== finger.id) return; const [x, y] = at(e), t = Touch.of(game.id), dx = x - finger.x; finger.x = x; finger.y = y; if (!c || on() !== 'play') return; if (t.slide) { if (Math.hypot(e.clientX - finger.cx, e.clientY - finger.cy) > 6) finger.moved = true; t.slide(c, dx); } else if (t.drag && Math.hypot(e.clientX - finger.cx, e.clientY - finger.cy) > 22) { buzz(); run(() => t.drag(c, x - finger.x0, y - finger.y0, finger.x0, finger.y0)); finger.moved = true; if (t.dpad) { finger.x0 = x; finger.y0 = y; finger.cx = e.clientX; finger.cy = e.clientY; } else finger = null; } });
const up = e => { if (!finger || e.pointerId !== finger.id) return; const f = finger, t = Touch.of(game ? game.id : ''); finger = null; if (!c) return; if (t.drop) t.drop(c); if (e.type === 'pointerup' && !f.moved && (t.drag || t.slide || t.hold)) touch(f.x, f.y, e); };
tv.addEventListener('pointerup', up); tv.addEventListener('pointercancel', up);
const run = fn => { try { fn(); keep(); } catch (e) { oops(e); } };
function touch(x, y, e) {
  const m = c.m, t = Touch.of(game.id); if (game.id === 'oracle') return; if (on() !== 'play') { if (t.tap) run(() => t.tap(c, x, y)); return; }
  if (m.opts && m.opts.length) {      // a table: whatever is nearest your finger
    if (performance.now() < fresh) return; let b = null, d = 1e9; for (let i = m.opts.length - 1; i >= 0; i--) { const o = m.opts[i], z = Math.hypot(Math.max(o.bx - x, 0, x - o.bx - o.bw), Math.max(o.by - y, 0, y - o.by - o.bh)); if (z < d) { d = z; b = o; } }
    if (b && d < 46 * 1920 / tv.getBoundingClientRect().width * .6) { buzz(); press('pick:' + b.id); } return;
  }
  if (t.tap) { buzz(); run(() => t.tap(c, x, y)); }
}
document.addEventListener('keydown', e => { const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'OK', ' ': 'OK' }[e.key]; if (c && k && !/BUTTON|INPUT|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); press(k); } });
$('play').addEventListener('contextmenu', e => e.preventDefault());

// ---- Madame Verdigris ----
const SIGNS = 'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ');
const PAIN = /kill(ing)? my ?self|suicid|end(ing)? my life|take my (own )?life|wan(t to|na) die|wish i (was|were) dead|better off (dead|without me)|(hurt|harm|cut)(ing|ting)? my ?self|self.?harm|don.?t want to (be alive|live|be here any ?more)|no reason to live|end it all/i;
const ask = v => { ears(); if (c) run(() => c.top.set('ask', v)); };
function herPanel() {
  const w = JSON.parse(Roku.files['oracle.json']).spreads;
  $('her').innerHTML = `<div class="g" data-w="lay" hidden><button data-a="back">‹ Back</button><button data-a="next">Next card ›</button><button data-a="all">See them all</button><button data-a="away">Put them away</button></div><div class="g" data-w="free"><button data-a="fortune">A fortune</button><button data-a="one">One card</button><button data-a="three">Three cards</button><button data-a="stars">My stars</button></div><select data-w="free" id="sign" aria-label="Your sign"><option value="">Your sign, for the stars</option>${SIGNS.map((s, i) => `<option value="${i}">${s}</option>`).join('')}</select><select data-w="free" id="spread" aria-label="A bigger spread"><option value="">A bigger tarot spread…</option>${w.map(s => `<option value="${esc(s.key)}">${esc(s.name)}</option>`).join('')}</select><form data-w="free"><input id="q" maxlength="160" placeholder="Ask her something" aria-label="Ask her something" autocomplete="off"><button>Ask</button></form><div class="care" hidden></div>`;
  $('sign').value = Roku.prefs.read('sign'); $('sign').onchange = e => { if (e.target.value !== '') ask('sign:' + e.target.value); }; $('spread').onchange = e => { const v = e.target.value; e.target.value = ''; if (v) ask('lay:' + v); };
  $('her').querySelectorAll('[data-a]').forEach(b => b.onclick = () => { buzz(); if (b.dataset.a === 'stars' && $('sign').value === '') { $('sign').focus(); return; } ask(b.dataset.a); });
  $('her').querySelector('form').onsubmit = e => { e.preventDefault(); const t = $('q').value.trim(), k = $('her').querySelector('.care'); $('q').value = ''; $('q').blur(); if (!t) return; k.hidden = !PAIN.test(t); if (!k.hidden) { k.textContent = 'This is the app talking, not Madame Verdigris.\n\nWhat you wrote matters, and you deserve a real person with you right now. In the US you can call or text 988, day or night. If you might act on it, call 911 or get to somebody near you.'; return; } ask('ask:' + t); };
}
function herButtons() { const lay = !!c.m.lay; $('her').querySelectorAll('[data-w]').forEach(e => { e.hidden = (e.dataset.w === 'lay') !== lay; }); }

// ---- settings ----
const SET = [['pace', 'How fast the quick games go', [['1', 'Usual'], ['0.75', 'Slower'], ['0.5', 'Slowest']], '1'], ['noclock', 'Clocks that run down', [['off', 'On'], ['on', 'Off']], 'off'], ['app.size', 'Words and buttons', [['1', 'Usual'], ['1.15', 'Bigger'], ['1.3', 'Biggest']], '1'], ['app.sound', 'Sound', [['on', 'On'], ['off', 'Off']], 'on'], ['app.buzz', 'A little buzz when you tap', [['on', 'On'], ['off', 'Off']], 'on']];
function settings() { $('list').innerHTML = SET.map(([k, t, l, d]) => `<div><b>${t}</b><div class="g">${l.map(([v, n]) => `<button data-s="${k}" data-v="${v}" class="${(Roku.prefs.read(k) || d) === v ? 'on' : ''}" aria-pressed="${(Roku.prefs.read(k) || d) === v}">${n}</button>`).join('')}</div></div>`).join(''); document.documentElement.style.setProperty('--z', get('size', '1')); }
$('list').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { Roku.prefs.write(b.dataset.s, b.dataset.v); settings(); } }; $('set').onclick = () => { settings(); $('prefs').showModal(); }; $('done').onclick = () => $('prefs').close();

// ---- getting it onto the phone ----
let prompt = null; const own = matchMedia('(display-mode: standalone)').matches;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; $('install').hidden = own; });
$('install').onclick = async () => { if (!prompt) return; prompt.prompt(); await prompt.userChoice; prompt = null; $('install').hidden = true; };
addEventListener('appinstalled', () => { $('install').hidden = true; });
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const say = t => { $('off').textContent = t; }, had = !!navigator.serviceWorker.controller; if (!had) say('Putting the games on your phone…');
  navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.n) say(e.data.n < e.data.of ? `Putting the games on your phone… ${Math.round(e.data.n / e.data.of * 100)}%` : had ? '' : 'All the games are on your phone. They’ll play with no signal.'); });
  navigator.serviceWorker.register('sw.js').then(r => { if (r.active && !r.installing) say(''); }).catch(() => say(''));
}
settings(); shelf(); document.fonts.load('40px Fell').then(() => { Roku.dirty = true; });
{ const id = location.hash.slice(1); if (cat.some(g => g.id === id)) { history.replaceState(null, '', './'); start(id); } }
