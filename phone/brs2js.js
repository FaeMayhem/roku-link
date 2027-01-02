// Turns the channel's BrightScript games into JavaScript, so the phone app plays exactly what the television does.
// It knows only as much BrightScript as the games use, and stops with the file and line when it meets anything else.
'use strict';
const KEY = new Set('and or not mod if then else elseif endif for to step each in while endwhile exit return sub function endsub endfunction as true false invalid end next print'.split(' '));
function lex(src, file) {
  const T = []; let i = 0, line = 1; const n = src.length;
  const push = (t, v) => T.push({ t, v, line });
  while (i < n) {
    const c = src[i];
    if (c === '\n') { push('nl', '\n'); line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (c === "'") { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '"') { let s = ''; i++; for (;;) { if (i >= n || src[i] === '\n') throw Error(`${file}:${line} open string`); if (src[i] === '"') { if (src[i + 1] === '"') { s += '"'; i += 2; continue; } i++; break; } s += src[i++]; } push('str', s); continue; }
    let m = /^(\d+\.?\d*([eE][-+]?\d+)?|\.\d+)/.exec(src.slice(i, i + 40));
    if (m) { push('num', m[0]); i += m[0].length; while (/[%&!#]/.test(src[i] || "")) i++; continue; }
    m = /^[A-Za-z_]\w*/.exec(src.slice(i, i + 80));
    if (m) { i += m[0].length; if (/[$%!#]/.test(src[i] || '')) i++; const w = m[0].toLowerCase(), dot = T.length && T[T.length - 1].v === '.' && T[T.length - 1].t === 'op'; push(!dot && KEY.has(w) ? 'key' : 'id', w); T[T.length - 1].raw = m[0]; continue; }
    m = /^(<>|<=|>=|[-+*\/\\^=<>()\[\]{},.:?])/.exec(src.slice(i, i + 2));
    if (!m) throw Error(`${file}:${line} what is ${JSON.stringify(c)}?`);
    push('op', m[0]); i += m[0].length;
  }
  push('nl', '\n'); push('eof', ''); return T;
}
function compile(src, file) {
  const T = lex(src, file); let p = 0, locals, uniq = 0;
  const bad = w => { throw Error(`${file}:${T[p].line} ${w}, at ${JSON.stringify(T[p].v)}`); };
  const is = (v, t) => T[p].v === v && T[p].t !== 'str' && (!t || T[p].t === t), eat = v => { if (!is(v)) bad('wanted ' + v); return T[p++]; }, may = v => is(v) && !!++p;
  const seps = () => { while (T[p].t === 'nl' || is(':')) p++; }, L = v => 'v_' + v;
  const type = () => may('as') ? T[p++].v : '';
  // ---- expressions ----
  const or = () => { let a = and(); while (may('or')) a = `(${a}||${and()})`; return a; };
  const and = () => { let a = not(); while (may('and')) a = `(${a}&&${not()})`; return a; };
  const not = () => may('not') ? `!${not()}` : cmp();
  const cmp = () => { let a = add(); for (;;) { const o = T[p].v; if (T[p].t !== 'op' || !/^(=|<>|<|>|<=|>=)$/.test(o)) return a; p++; const b = add(); a = o === '=' ? `$eq(${a},${b})` : o === '<>' ? `!$eq(${a},${b})` : `(${a}${o}${b})`; } };
  const add = () => { let a = mul(); while (is('+', 'op') || is('-', 'op')) { const o = T[p++].v; a = `(${a}${o}${mul()})`; } return a; };
  const mul = () => { let a = neg(); for (;;) { if (may('*')) a = `(${a}*${neg()})`; else if (may('/')) a = `(${a}/${neg()})`; else if (may('\\')) a = `$div(${a},${neg()})`; else if (may('mod')) a = `$mod(${a},${neg()})`; else return a; } };
  const neg = () => may('-') ? `(-${neg()})` : may('+') ? neg() : pow();
  const pow = () => { const a = post(prim()); return may('^') ? `Math.pow(${a},${neg()})` : a; };
  function args() { const a = []; eat('('); nls(); while (!is(')')) { a.push(or()); nls(); if (!may(',')) break; nls(); } eat(')'); return a; }
  const nls = () => { while (T[p].t === 'nl') p++; };
  function prim() {
    const k = T[p];
    if (k.t === 'num') { p++; return k.v; }
    if (k.t === 'str') { p++; return JSON.stringify(k.v); }
    if (may('(')) { nls(); const e = or(); nls(); eat(')'); return `(${e})`; }
    if (may('true')) return 'true'; if (may('false')) return 'false'; if (may('invalid')) return 'null';
    if (may('[')) { const a = []; for (;;) { while (T[p].t === 'nl' || is(',')) p++; if (may(']')) break; a.push(or()); } return `[${a}]`; }
    if (may('{')) { const a = []; for (;;) { while (T[p].t === 'nl' || is(',') || is(':')) p++; if (may('}')) break; const q = T[p++]; if (q.t !== 'str' && q.t !== 'id' && q.t !== 'key') { p--; bad('wanted a name'); } eat(':'); nls(); a.push(`${JSON.stringify(q.v.toLowerCase())}:${or()}`); } return `{${a}}`; }
    if (k.t === 'id') { p++; if (is('(')) return `$f.${k.v}(${['m', ...args()]})`; if (k.v === 'm') return 'm'; locals.add(k.v); return L(k.v); }
    bad('wanted a value');
  }
  function post(a) {
    for (;;) {
      if (is('.', 'op')) { p++; const n = T[p++]; if (n.t !== 'id') bad('wanted a name'); a = is('(') ? `$call(${[a, JSON.stringify(n.v), ...args()]})` : a === 'm' ? `m.${n.v}` : `$get(${a},${JSON.stringify(n.v)})`; }
      else if (may('[')) { nls(); const i = or(); nls(); eat(']'); a = `$at(${a},${i})`; }
      else return a;
    }
  }
  function assign(a, v) { let m;
    if (/^(v_\w+|m\.\w+)$/.test(a)) return `${a}=${v};`;
    if (a.startsWith('$get(')) return `$set(${a.slice(5, -1)},${v});`;
    if (a.startsWith('$at(')) return `$put(${a.slice(4, -1)},${v});`;
    bad('cannot assign to that');
  }
  // ---- statements ----
  const endOf = (...w) => w.some(x => x.includes(' ') ? is(x.split(' ')[0]) && T[p + 1].v === x.split(' ')[1] : is(x, 'key'));
  function block(...stop) { let o = ''; seps(); while (!endOf(...stop)) { if (T[p].t === 'eof') bad('ran out, wanting ' + stop); o += stmt(); if (T[p].t !== 'nl' && !is(':') && !endOf(...stop)) bad('wanted the end of the line'); seps(); } return o; }
  const close = (a, b) => { if (may(a + b)) return; eat(a); eat(b); };
  function stmt() {
    if (may('if')) return iff();
    if (may('for')) {
      if (may('each')) { const v = T[p++].v; locals.add(v); eat('in'); const e = or(), b = block('end for', 'next', 'endfor'); may('next') || close('end', 'for'); return `for(const _e${++uniq} of $each(${e})){${L(v)}=_e${uniq};${b}}\n`; }
      const v = T[p++].v, u = ++uniq; locals.add(v); eat('='); const a = or(); eat('to'); const z = or(), s = may('step') ? or() : '1', b = block('end for', 'next', 'endfor'); may('next') || close('end', 'for');
      const k = s === '1' ? null : s; return `for(let _z${u}=(${L(v)}=${a},${z}),_s${u}=${k || 1};_s${u}<0?${L(v)}>=_z${u}:${L(v)}<=_z${u};${L(v)}+=_s${u}){${b}}\n`;
    }
    if (may('while')) { const e = or(), b = block('end while', 'endwhile'); close('end', 'while'); return `while(${e}){${b}}\n`; }
    if (may('exit')) { if (!may('for')) eat('while'); return 'break;'; }
    if (may('return')) { if (T[p].t === 'nl' || is(':') || is('else')) return 'return;'; const e = or(); return `return ${ret === 'integer' ? `$int(${e})` : e};`; }
    if (may('print')) { or(); return ''; }
    if (T[p].t !== 'id') bad('what is this?');
    const a = post(prim()); if (may('=')) return assign(a, or()) + '\n';
    if (!/\)$/.test(a)) bad('that does nothing'); return a + ';\n';
  }
  function iff() {
    const e = or(); may('then');
    if (T[p].t !== 'nl') {                       // all on one line
      let a = stmt(); while (is(':') && T[p + 1].t !== 'nl' ) { p++; if (is('else')) break; a += stmt(); } let b = '';
      if (may('else')) { b = may('if') ? iff() : stmt(); } return `if(${e}){${a}}${b ? `else{${b}}` : ''}\n`;
    }
    const a = block('else', 'elseif', 'end if', 'endif');
    if (may('elseif')) return `if(${e}){${a}}else{${iff()}}\n`;
    if (may('else')) { if (may('if')) return `if(${e}){${a}}else{${iff()}}\n`; const b = block('end if', 'endif'); close('end', 'if'); return `if(${e}){${a}}else{${b}}\n`; }
    close('end', 'if'); return `if(${e}){${a}}\n`;
  }
  let ret, out = ''; const names = [];
  for (;;) {
    seps(); if (T[p].t === 'eof') break;
    const fn = may('function'); if (!fn) eat('sub'); const name = T[p++].v; names.push(name); locals = new Set(); const ps = []; eat('('); nls();
    while (!is(')')) { const v = T[p++].v, d = may('=') ? or() : ''; const t = type(); ps.push({ v, d, t }); nls(); if (!may(',')) break; nls(); } eat(')'); ret = type();
    const w = fn ? 'function' : 'sub', b = block('end ' + w, 'end' + w); close('end', w);
    const mine = [...locals].filter(x => !ps.some(q => q.v === x));
    out += `$f.${name}=function(m,${ps.map(q => L(q.v) + (q.d ? '=' + q.d : ''))}){${ps.filter(q => q.t === 'integer').map(q => `${L(q.v)}=$int(${L(q.v)});`).join('')}${mine.length ? 'let ' + mine.map(L) + ';' : ''}\n${b}};\n`;
  }
  return { js: out, names };
}
module.exports = { compile };
if (require.main === module) for (const f of process.argv.slice(2)) { const r = compile(require('fs').readFileSync(f, 'utf8'), f); new Function('$f,$eq,$div,$mod,$get,$set,$at,$put,$call,$each,$int', r.js); console.log(f.split('/').pop(), r.names.length); }
