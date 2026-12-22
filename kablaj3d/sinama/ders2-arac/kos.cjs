// node kos.cjs <html#hash> <betik.cjs> [arg]  : kilit + bellek eşiği + başsız Edge (tek profil), betik({ev,cek,bekle,boyut,sayfa,arg})
const fs=require('fs'),os=require('os'),{spawn}=require('child_process'),path=require('path');const [,,html,betik,arg]=process.argv,port=9417,KL=path.join(__dirname,'tarayici.kilit'),prof=path.join(__dirname,'profil-'+port);
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const mb=Math.round(os.freemem()/1048576);if(mb<2048){console.log('BELLEK '+mb+' MB < 2048: tarayıcı açılmadı');process.exit(2)}
 const t0=Date.now();for(;;){try{fs.mkdirSync(KL);break}catch{if(Date.now()-t0>+(process.env.BEKLE||80000)){console.log('KİLİT başkasında');process.exit(3)}await bekle(5000)}}
 let kod=0;try{fs.mkdirSync(prof,{recursive:true});const [dosya,hash='']=html.split('#');
 const exe='C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',fl=['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+prof,'--window-size=1280,720','--disable-extensions','--disable-sync','--disable-background-networking','--disable-component-update','--no-first-run','--mute-audio','--renderer-process-limit=1','--disable-features=msImplicitSignin,msEdgeImplicitSignin,SpareRendererForSitePerProcess'];
 const url='file:///'+encodeURI(path.resolve(dosya).replace(/\\/g,'/'))+(hash?'#'+hash:'');
 spawn('cmd.exe',['/c','start','""','/b','/belownormal','/affinity','FF',`"${exe}"`,...fl.map(f=>`"${f}"`),`"${url}"`],{windowsVerbatimArguments:true,stdio:'ignore'});
 const bag=async u=>{const w=new WebSocket(u);let id=0;const b={};w.onmessage=m=>{const d=JSON.parse(m.data);b[d.id]?.(d)};await new Promise(r=>w.onopen=r);return(method,params={})=>new Promise(r=>{b[++id]=r;w.send(JSON.stringify({id,method,params}))})};
 let t,v;for(let i=0;i<60;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page'&&x.url.startsWith('file:'));v=await(await fetch(`http://127.0.0.1:${port}/json/version`)).json();if(t)break}catch{}await bekle(500)}
 if(!t)throw new Error('sayfa yok');const g=await bag(t.webSocketDebuggerUrl),B=await bag(v.webSocketDebuggerUrl);
 try{const ev=async x=>{const y=(await g('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true})),r=y.result;return r?.exceptionDetails?('HATA '+(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails)).slice(0,500)):r?.result?.value};
 const boyut=(width,height,mobile=false)=>g('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile}),hazir=async()=>{for(let i=0;i<40&&!(await ev('!!window.__sinama'));i++)await bekle(300)};
 await boyut(1280,720);const cek=async(a,kal=70)=>{const s=await g('Page.captureScreenshot',{format:'jpeg',quality:kal});const d=path.join(__dirname,'ekran');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,a+'.jpg'),Buffer.from(s.result.data,'base64'))};
 const sayfa=async(h,once='')=>{await ev(`${once};location.hash=${JSON.stringify(h)};location.reload()`);await bekle(700);await hazir()};
 if(hash)await hazir();else await bekle(1500);await Promise.race([require(path.resolve(betik))({ev,cek,bekle,boyut,sayfa,hazir,g,arg}),bekle(+(process.env.SURE||100000)).then(()=>{throw new Error('SÜRE doldu')})]);const h=await ev('JSON.stringify(window.__sinama?.hatalar)');console.log('sayfa hatası',h);}catch(e){console.log('BETİK HATASI',e.stack);kod=1}
 await Promise.race([B('Browser.close'),bekle(3000)]);await bekle(800);}catch(e){console.log('HATA',e.message);kod=1}finally{try{fs.rmdirSync(KL)}catch{}}process.exit(kod)})();
