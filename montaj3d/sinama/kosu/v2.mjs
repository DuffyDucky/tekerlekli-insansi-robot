const P='file:///<ev>/<bulut>/Masa%C3%BCst%C3%BC/New%20folder/Robot/montaj3d/';
const {bolumVeri}=await import(P+'uret.mjs');const O=await import(P+'src/bolumler/alt-plaka-olcu.js');
const V=bolumVeri()['alt-plaka'];for(const d of V.delik)if(!['kart','m6'].includes(O.tur(d)))console.log(O.tur(d),d.x,d.z,d.w,d.h);console.log(O.hesap(), JSON.stringify(V.sigma['tv:0']), JSON.stringify(V.sigma['m6:0']))
