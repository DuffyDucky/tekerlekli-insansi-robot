// Ders 17'nin adımlarını gerçek arayüzle gezer, seçilen işlerde ekran çeker.  arg: "WxH mod adım:iş[:satır] …"  (mod: robot | alistirma)
module.exports = async ({ ev, cek, bekle, boyut, arg }) => {
  const [boy, mod, ...yer] = arg.split(' '), [w, h] = boy.split('x').map(Number); await boyut(w, h); await ev('localStorage.clear();__sinama.arayuz.secimK?.classList.remove("acik");document.querySelectorAll(".secim").forEach(e=>e.classList.remove("acik"))'); await bekle(300);
  if (mod === 'mod') { await cek(`h-${boy}-mod`); } const s = (x) => ev(x);
  await s(`{const g=__sinama.guv;g.kayit.mod='${mod === 'robot' ? 'robot' : 'alistirma'}';g.seritYaz();g.orta.classList.remove('acik');g.ac()}`);
  const ids = JSON.parse(await s('JSON.stringify(__sinama.motor.adimlar.map(a=>a.id))'));
  for (const y of yer) { const [id, j = '0', r = '0', son] = y.split(':'), n = ids.indexOf(id); if (n < 0) { console.log('yok', id); continue; }
    await s(`{const g=__sinama.guv,m=__sinama.motor;__sinama.git(${n});for(let k=0;k<${+j};k++){const b=m.acik[0];m.dene({tur:b.tur,nesne:b.nesne,hedef:b.hedef})}g.acEkran()}`); await bekle(350);
    await s(`{const g=__sinama.guv;for(let i=0;i<${+r}&&g.acik;i++)g.cevap(g.ornek(g.acik.b.satir[g.acik.i]))}`); await bekle(1500);
    if (son === 'dur') { await s('__sinama.guv.dur()'); await bekle(200); } if (son && son !== 'dur') { await s(`__sinama.guv.cevap(${son})`); await bekle(300); }
    await cek(`h-${boy}-${id}-${j}-${r}${son ? '-x' : ''}`); if (son === 'dur') await s('__sinama.guv.durKapat()');
    console.log(id, j, r, await s('JSON.stringify({no:__sinama.motor.no,acik:__sinama.guv.acik?.b.satir[__sinama.guv.acik.i]?.k,ad:__sinama.motor.acik[0]?.nesne})'));
  } };
