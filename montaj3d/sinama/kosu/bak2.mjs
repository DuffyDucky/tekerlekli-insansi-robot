import fs from 'node:fs'; const r=JSON.parse(fs.readFileSync(process.argv[2]+'/rehber/veri/rehber-veri.json','utf8'));const ad=new Map(r.parcalar.map(x=>[x.id,x.ad]));
for(const a of r.adimlar)for(const x of [...a.parcalar,...a.baglantilar])for(const i of x.ids){const n=ad.get(i);if(/BTS7960 motor sürücü sol 0|XL4016 çevre 5 V 0/.test(n))console.log(a.kod,a.no,x.kod,n)}
for(const k of ['B3','B4','B5','C0'])for(const a of r.adimlar)if(a.kod.startsWith(k))console.log(a.kod,a.baslik,'|',a.baglanti_md)
