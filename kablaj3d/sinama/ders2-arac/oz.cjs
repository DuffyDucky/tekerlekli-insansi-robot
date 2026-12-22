// özel kareler: gevşetme oku, değer kutusu, bitiş kartı, ders seçimi
module.exports=async({ev,cek,bekle,boyut,sayfa})=>{await boyut(1870,861);await sayfa('sag-surucu','localStorage.clear()');await bekle(700);
const git=(id)=>ev(`(async()=>{const s=__sinama;s.hiz(3);s.git(s.adimlar.indexOf('${id}'));await new Promise(r=>setTimeout(r,500));s.hiz(1);return 1})()`);
await git('gevset-mp');await bekle(900);await ev(`(__sinama.etk.jest(),1)`);
for(let k=0;k<120;k++){const f=await ev(`String(__sinama.etk.faz||'')`);if(/cevir|don|dön/.test(f))break;await bekle(60)}console.log(await ev(`__sinama.etk.faz`));await bekle(250);await cek('oz-gevset');
await git('olc-is');await ev(`(async()=>{const s=__sinama,Z=t=>new Promise(r=>setTimeout(r,t));s.hiz(4);for(let k=0;k<5;k++)await s.yap();s.etk.jest();for(let k=0;k<200&&!document.querySelector('.soru.acik')&&!s.motor.biten.length>5;k++)await Z(25);await Z(1500);return 1})()`);
console.log(await ev(`[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/Devam/.test(b.textContent)).map(b=>(b.click(),b.textContent)).join()`));await bekle(900);await cek('oz-deger');console.log(await ev(`[...document.querySelectorAll('input')].map(i=>i.placeholder+'|'+(i.offsetParent!==null)).join()`));
await git('son2');await bekle(500);await ev(`(__sinama.etk.jest(),1)`);await bekle(2200);await cek('oz-son');await bekle(9000);await cek('oz-bitis');
await sayfa('','localStorage.clear()');await bekle(1500);await cek('oz-secim')};
