// node regres.mjs <eski src> <yeni src> : ders 1 ve 2 iş iş aynı mı (durum, her uca ret sözü, bütün ölçüm çiftleri). Tek izinli fark: ders 2'de E1'in iki notu. Teknik denetçinin betiğinden.
import path from 'node:path'; import crypto from 'node:crypto'; import { pathToFileURL } from 'node:url';
const KOK=decodeURIComponent(new URL('../..',import.meta.url).pathname.slice(1)).replace(/\/$/,''), al=(s,f)=>import(pathToFileURL(path.join(s,f)));
const {veriKur,kaynaklariOku}=await import(pathToFileURL(KOK+'/uret.mjs')); const ham=veriKur(kaynaklariOku());
async function dok(s){const {DERSLER}=await al(s,'dersler/dizin.js'),{AdimMotoru}=await al(s,'motor.js'),dv=await al(s,'devre.js');const cik=[];
 for(const D of DERSLER.slice(0,4)){const v=D.veri?D.veri(ham):ham,m=new AdimMotoru(D,v),L=[];const hed=[...new Set(D.ADIMLAR.flatMap(a=>a.bekle).filter(b=>b.tur==='olc').map(b=>b.hedef))];
  let n=0;while(m.adim){const a=m.adim,b=m.acik[0];L.push(['adim',a.id,JSON.stringify(m.durum())]);
   const tur=b.tur,ne=b.nesne;for(const u of v.uclar||[]){let r;try{r=m.kontrol({tur,nesne:ne,hedef:tur==='sik'?'vida:'+u.id:u.id});}catch(e){r='!'+e.message;}L.push([a.id,ne,u.id,JSON.stringify(r)]);}
   if(tur==='olc'){const S=m.durum();for(const h of hed){for(const q of hed.slice(0,12)){let r;try{r=dv.olc(S,h,q);}catch(e){r='!'+e.message;}L.push([h,q,JSON.stringify(r)]);if(r&&typeof r==='object')L.push(dv.yanlisSoz(h,r,S.kadran,''));}}}
   const r=m.dene({tur:b.tur,nesne:b.nesne,hedef:b.hedef});L.push(JSON.stringify(r));if(++n>400||r.sonuc==='ret')break;}
  cik.push([D.kimlik,n,L]);}
 return cik;}
const E=await dok(process.argv[2]),Y=await dok(process.argv[3]),E1=/,\\*"bilgi\\*":\\*"Bu kez ses SÜRMELİ: kırmızı uç kaymamış demektir\.\\*"/g,duz=(x)=>JSON.stringify(x).replace(E1,'');let kotu=0;
E.forEach(([k,n,L],i)=>{const [,n2,M]=Y[i];let f=0,e1=0;const o=[];L.forEach((x,j)=>{if(JSON.stringify(x)!==JSON.stringify(M[j])&&duz(x)===duz(M[j]))e1++;else if(duz(x)!==duz(M[j])){f++;if(o.length<4)o.push([JSON.stringify(x).slice(0,260),JSON.stringify(M[j]).slice(0,260)]);}});console.log(k,'iş',n,n2,'kayıt',L.length,M.length,'yalnız E1 notuyla ayrılan',e1,'başka fark',f,o);kotu+=f+(n!==n2)+(L.length!==M.length);});console.log(kotu?'KALDI':'GEÇTİ');process.exit(kotu?1:0);
