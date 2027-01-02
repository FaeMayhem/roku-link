// Builds the phone app into docs/gameroom/: every game translated from the channel, and only the pictures and sounds they use.
//   node phone/build.js
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { compile } = require('./brs2js');
const R = path.join(__dirname, '..'), C = path.join(R, 'channel'), A = path.join(C, 'components/arcade'), OUT = path.join(R, 'docs/gameroom');
const read = f => fs.readFileSync(f, 'utf8'), seen = new Set(), parts = {}; let code = '';
function add(name, src, file) { if (seen.has(name)) return name; seen.add(name); code += `Roku.code[${JSON.stringify(name)}]=function($f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int){\n${compile(src, file).js}};\n`; return name; }
const attrs = s => Object.fromEntries([...s.matchAll(/(\w+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
const val = (t, v) => t === 'boolean' ? v === 'true' : t === 'integer' || t === 'float' ? +v || 0 : v || '';
for (const f of [...fs.readdirSync(A).filter(x => x.endsWith('.xml') && !/^(Voice|GameRoom)/.test(x)).map(x => path.join(A, x)), path.join(C, 'components/Game.xml')]) {
  const x = read(f), name = /component name="(\w+)"/.exec(x)[1], d = parts[name] = { fields: {}, watch: {}, scripts: [], kids: [] };
  for (const m of x.matchAll(/<field ([^>]*)\/>/g)) { const a = attrs(m[1]), k = a.id.toLowerCase(); d.fields[k] = val(a.type, a.value); if (a.onChange) d.watch[k] = a.onChange.toLowerCase(); }
  for (const m of x.matchAll(/<script [^>]*uri="pkg:\/components\/arcade\/([^"]+)"\/>/g)) d.scripts.push(add(m[1], read(path.join(A, m[1])), m[1]));
  const own = /<!\[CDATA\[([\s\S]*?)\]\]>/.exec(x); if (own) d.scripts.push(add(path.basename(f), own[1], f));
  const kids = /<children>([\s\S]*?)<\/children>/.exec(x); if (kids) for (const m of kids[1].matchAll(/<(\w+) ([^>]*)\/>/g)) { const a = attrs(m[2]); d.kids.push({ kind: m[1], f: Object.fromEntries(Object.entries(a).map(([k, v]) => [k.toLowerCase(), /^(width|height)$/.test(k) ? +v : v])) }); }
}
add('catalog.brs', read(path.join(A, 'catalog.brs')), 'catalog.brs');
// what the television says about its remote, said for a finger
const SAY = [['Down  put them away', ''], ['Or ask her anything, from the Fortune tab on your phone', ''], ['Down  change your sign      Ask her anything from your phone', ''], ['Left or right to choose a ghost.  OK to start.', 'Tap a ghost to choose.'], ['OK to play again.  Back to leave.', ''], ['Night 1. Arrows to float, OK to hover.', 'Night 1. Hold your finger where you want to go.'], ['OK or Right  next card      Left  back      Up  see them all', ''], ['Left and right to find yours, then OK', ''], ['OK  a fortune      Left  one card      Right  three cards      Up  your stars', ''], ['Which one?  Left, right, OK.', 'Which one? Tap them.'], ['Start from the bright one. Arrows, then OK.', 'Start from the bright one. Tap the next star.'], ['Not that one, dear. OK on the bright star shows you again.', 'Not that one, dear. Tap the bright star to see it again.'], ['   OK for the next.', '   Tap for the next.']];
for (const [a, b] of SAY) { if (!code.includes(JSON.stringify(a))) throw Error('no longer says: ' + a); code = code.split(JSON.stringify(a)).join(JSON.stringify(b)); }
const files = {}; for (const j of ['oracle', 'quest', 'trivia']) files[j + '.json'] = read(path.join(A, j + '.json'));
// pictures: anything whose name, less its number, turns up in the games' words
const all = Object.entries(files).map(e => e[1]).join('\n') + fs.readdirSync(A).filter(x => x.endsWith('.brs')).map(x => read(path.join(A, x))).join('\n') + read(path.join(C, 'components/Game.xml'));
const words = new Set(all.match(/[A-Za-z0-9_-]+/g)), stem = n => { const b = n.replace(/\.\w+$/, ''), o = [b]; let q = b; while (/\d$/.test(q)) { q = q.slice(0, -1); o.push(q); } if (/^(n_|pl_|g_bub_|pc_)/.test(b)) o.push(b.replace(/^(n_|pl_|g_bub_|pc_)/, ''), b.match(/^(n_|pl_|g_bub_|pc_)/)[0]); for (const m of ['normal', 'happy', 'surprised', 'wink', 'sleepy', 'blissed', 'ugly']) if (b.endsWith('_' + m)) o.push('_' + m); return o; };
const cats = /^(cat|ves|yin)_(run_[lr]|sit_[lr]|[lr]|eat|up|big|sleep|loaf)\d*\.png$/, pics = fs.readdirSync(path.join(C, 'images')).filter(n => /^t_/.test(n) || cats.test(n) || /^gerald_/.test(n) || stem(n).some(s => words.has(s)));
fs.rmSync(OUT, { recursive: true, force: true }); for (const d of ['images', 'sounds', 'fonts']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
for (const n of pics) fs.copyFileSync(path.join(C, 'images', n), path.join(OUT, 'images', n));
for (const [d, t] of [['tarot', /^\d+\.jpg$/], ['puzzles', /\.jpg$/]]) { fs.mkdirSync(path.join(OUT, d)); for (const n of fs.readdirSync(path.join(R, 'docs', d))) if (t.test(n)) fs.copyFileSync(path.join(R, 'docs', d, n), path.join(OUT, d, n)); }
const snd = fs.readdirSync(path.join(C, 'sounds')); for (const n of snd) fs.copyFileSync(path.join(C, 'sounds', n), path.join(OUT, 'sounds', n));
for (const n of fs.readdirSync(path.join(C, 'fonts'))) fs.copyFileSync(path.join(C, 'fonts', n), path.join(OUT, 'fonts', n));
fs.writeFileSync(path.join(OUT, 'games.js'), `${read(path.join(__dirname, 'runtime.js'))}\nRoku.parts=Object.assign(Roku.parts,${JSON.stringify(parts)});\nObject.assign(Roku.files,${JSON.stringify(files)});\n${code}`);
for (const n of ['index.html', 'app.js', 'app.css', 'touch.js', 'manifest.webmanifest']) if (fs.existsSync(path.join(__dirname, n))) fs.copyFileSync(path.join(__dirname, n), path.join(OUT, n));
for (const n of fs.existsSync(path.join(__dirname, 'icons')) ? fs.readdirSync(path.join(__dirname, 'icons')) : []) fs.copyFileSync(path.join(__dirname, 'icons', n), path.join(OUT, n));
const list = []; (function walk(d) { for (const n of fs.readdirSync(path.join(OUT, d))) { const q = path.posix.join(d, n); if (fs.statSync(path.join(OUT, q)).isDirectory()) walk(q); else if (n !== 'LICENSE.txt') list.push(q); } })('');
const h = crypto.createHash('sha1'); for (const f of list.sort()) h.update(f).update(fs.readFileSync(path.join(OUT, f))); const ver = h.digest('hex').slice(0, 10);
if (fs.existsSync(path.join(__dirname, 'sw.js'))) fs.writeFileSync(path.join(OUT, 'sw.js'), read(path.join(__dirname, 'sw.js')).replace('"VERSION"', JSON.stringify(ver)).replace('["FILES"]', JSON.stringify(['./', ...list])));
console.log(Object.keys(parts).length, 'games,', pics.length, 'pictures,', snd.length, 'sounds,', (list.reduce((s, f) => s + fs.statSync(path.join(OUT, f)).size, 0) / 1048576).toFixed(1), 'MB,', ver);
