// Tanımsız ad taraması:  node --expose-internals sinama/tanimsiz.cjs src uret.mjs   (esbuild bunu söylemez, hata ancak o satır çalışınca çıkar)
const { Parser } = require('internal/deps/acorn/acorn/dist/acorn'), fs = require('fs'), path = require('path');
const G = new Set(['undefined','NaN','Infinity','arguments',...Object.getOwnPropertyNames(globalThis),'window','document','location','localStorage','addEventListener','innerWidth','innerHeight','devicePixelRatio','requestAnimationFrame','cancelAnimationFrame','matchMedia','AudioContext','Image','ResizeObserver','getComputedStyle','history','Path2D','OffscreenCanvas','atob','CSS','navigator','screen','removeEventListener','speechSynthesis','webkitAudioContext','sessionStorage','print','CAD_VERI','__SINAMA__']);
const dos = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? dos(path.join(d, e.name)) : /\.m?js$/.test(e.name) ? [path.join(d, e.name)] : []);
const adlar = (p, o = []) => { if (!p) return o; if (p.type === 'Identifier') o.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach((q) => adlar(q.type === 'RestElement' ? q.argument : q.value, o)); else if (p.type === 'ArrayPattern') p.elements.forEach((q) => adlar(q, o)); else if (p.type === 'AssignmentPattern') adlar(p.left, o); else if (p.type === 'RestElement') adlar(p.argument, o); return o; };
const cocuk = (n) => Object.entries(n).filter(([k]) => k !== 'type').flatMap(([, v]) => Array.isArray(v) ? v : [v]).filter((v) => v && typeof v.type === 'string');
const FN = /Function/;
function varlar(n, s) { if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach((d) => adlar(d.id).forEach((a) => s.add(a))); for (const c of cocuk(n)) if (!FN.test(c.type)) varlar(c, s); }
function blok(l, s) { for (let n of l) { if (/^Export/.test(n.type) && n.declaration) n = n.declaration; if (n.type === 'VariableDeclaration') n.declarations.forEach((d) => adlar(d.id).forEach((a) => s.add(a))); else if ((n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') && n.id) s.add(n.id.name); else if (n.type === 'ImportDeclaration') n.specifiers.forEach((q) => s.add(q.local.name)); } }
let say = 0;
function gez(n, z, f, src) {
  if (!n) return; const t = n.type, git = (c, y = z) => gez(c, y, f, src);
  if (t === 'Identifier') { if (!z.some((s) => s.has(n.name)) && !G.has(n.name)) { say++; console.log(path.basename(f), src.slice(0, n.start).split('\n').length, n.name); } return; }
  if (t === 'MemberExpression') { git(n.object); if (n.computed) git(n.property); return; } if (t === 'Property' || t === 'PropertyDefinition' || t === 'MethodDefinition') { if (n.computed) git(n.key); if (n.value) git(n.value); return; }
  if (/^Import|^ExportAll|MetaProperty|BreakStatement|ContinueStatement/.test(t) && t !== 'ImportExpression') return; if (t === 'ExportNamedDeclaration') { if (n.declaration) git(n.declaration); else if (!n.source) n.specifiers.forEach((s) => git(s.local)); return; } if (t === 'LabeledStatement') return git(n.body);
  if (FN.test(t)) { const s = new Set(); n.params.forEach((p) => adlar(p).forEach((a) => s.add(a))); if (n.id) s.add(n.id.name); if (n.body.type === 'BlockStatement') { varlar(n.body, s); blok(n.body.body, s); } const y = [s, ...z]; n.params.forEach((p) => git(p, y)); if (n.body.type === 'BlockStatement') n.body.body.forEach((c) => git(c, y)); else git(n.body, y); return; }
  if (/Class/.test(t) && t !== 'ClassBody') { const y = [new Set(n.id ? [n.id.name] : []), ...z]; git(n.superClass, y); git(n.body, y); return; }
  if (t === 'BlockStatement' || t === 'StaticBlock') { const s = new Set(); blok(n.body, s); return n.body.forEach((c) => git(c, [s, ...z])); } if (/^For/.test(t)) { const s = new Set(), d = n.init || n.left; if (d?.type === 'VariableDeclaration') blok([d], s); return cocuk(n).forEach((c) => git(c, [s, ...z])); }
  if (t === 'SwitchStatement') { const s = new Set(); n.cases.forEach((c) => blok(c.consequent, s)); return cocuk(n).forEach((c) => git(c, [s, ...z])); } if (t === 'CatchClause') { const s = new Set(adlar(n.param)); return git(n.body, [s, ...z]); }
  cocuk(n).forEach((c) => git(c));
}
for (const f of process.argv.slice(2).flatMap((d) => fs.statSync(d).isDirectory() ? dos(d) : [d])) { const src = fs.readFileSync(f, 'utf8'), a = Parser.parse(src, { ecmaVersion: 'latest', sourceType: 'module' }), s = new Set(); varlar(a, s); blok(a.body, s); a.body.forEach((n) => gez(n, [s], f, src)); }
console.log('tanımsız ad:', say);
