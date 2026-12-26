import fs from 'node:fs'; const f = process.argv[2] + '/src/bolumler/iskelet-olcu.js'; const l = fs.readFileSync(f, 'utf8').split('\n'), i = l.findIndex((x) => x.startsWith('export const KOSELER')); console.log(JSON.stringify(l[i - 1]), l[i].slice(-90));
l.splice(i - 1, 2, `/** Sekiz gizli köşe, öneri sırasıyla: hangi ara ray, hangi uzun ray, ara rayın hangi yüzü. sira: uzun rayın kanalında arkadan öne kaçıncı (uzun ayak rayın UCUNDAN girer, öbürünün üstünden geçemez) */`,
"const SIRA = ['arka:on', 'orta:arka', 'orta:on', 'on:arka'];",
"export const KOSELER = ['sag', 'sol'].flatMap((yan) => [['orta', 'arka'], ['orta', 'on'], ['arka', 'on'], ['on', 'arka']].map(([ray, yuz]) => ({ ray, yan, yuz, sira: SIRA.indexOf(ray + ':' + yuz), ad: `${ray}:${yan}:${yuz}` }))).map((k, i) => ({ i, ...k }));",
"/** Köşe k'nin gireceği uç: 1 ön, −1 arka; iki yanı da doluysa 0 (yol yok). var_: takılı mı */",
"export function girisUcu(k, var_) { const l = KOSELER.filter((q) => q.yan === k.yan && q.i !== k.i && var_(q.i)); return !l.some((q) => q.sira > k.sira) ? 1 : !l.some((q) => q.sira < k.sira) ? -1 : 0; }");
fs.writeFileSync(f, l.join('\n'));
