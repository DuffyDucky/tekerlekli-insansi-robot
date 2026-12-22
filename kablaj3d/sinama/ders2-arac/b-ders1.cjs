const fs=require('fs');module.exports=async({ev,cek,bekle,sayfa,boyut})=>{
 await cek('secim-1870');await boyut(1280,720);await bekle(300);await cek('secim-1280');
 console.log('seçim',await ev(`[...document.querySelectorAll('.dersler li')].map(x=>x.innerText.replace(/\\n+/g,' | ')).join(' || ')`));
 await ev(`document.querySelector('.dersler li button').click()`);for(let i=0;i<60&&!(await ev('!!window.__sinama'));i++)await bekle(300);
 console.log('ders',await ev('__sinama.ders+" "+__sinama.durum().id+" "+location.hash'));await bekle(1500);await cek('d1-ilk-1280');
 await boyut(1870,861);await ev('__sinama.hiz(4)');let r;for(let k=0;k<12;k++){r=await ev(`(async()=>{const n=Math.min(48,__sinama.motor.no+6);return JSON.stringify(await __sinama.hepsi(n))})()`);if(/TAKILDI|HATA|SON/.test(r))break;}console.log('48 adım',r,await ev('__sinama.motor.no'));await bekle(1200);await cek('d1-son');
 await ev(`localStorage.setItem('lale-kablaj3d-arka-sag',JSON.stringify({surum:4,teyit:{},id:'esle',no:20,biten:[0],secim:{}}))`);await sayfa('');await bekle(800);await cek('secim-kayitli');console.log('eski kayıt',await ev(`document.querySelector('.dersler li').innerText.replace(/\\n+/g,' | ')`));
};
