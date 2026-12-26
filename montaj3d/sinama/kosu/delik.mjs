import fs from 'node:fs'; import path from 'node:path'; const C=process.env.USERPROFILE.replaceAll('\\', '/') + '/Documents/Lale-film/kaynak/model'; const p=JSON.parse(fs.readFileSync(C+'/parts.json','utf8'));
console.log(p.filter(q=>/plaka, ara ray/.test(q.ad)).map(q=>q.ad+' '+q.bb.map(v=>v.toFixed(1))).join('\n'));
const oku=(f,T)=>{const b=fs.readFileSync(path.join(C,f));return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))},V=oku('v.bin',Float32Array),I=oku('i.bin',Uint32Array);
const q=p.find(x=>x.ad==='Alt plaka');
for(const Y of [91.5,94.5]){const e=new Map(),k=(i)=>V[(q.v0+i)*3].toFixed(2)+','+V[(q.v0+i)*3+2].toFixed(2);
for(let i=q.i0;i<q.i0+q.ni;i+=3){const t=[I[i],I[i+1],I[i+2]];if(!t.every(j=>Math.abs(V[(q.v0+j)*3+1]-Y)<0.01))continue;const s=t.map(k);for(const [a,b] of [[0,1],[1,2],[2,0]]){const x=s[a]+'|'+s[b],y=s[b]+'|'+s[a];if(e.has(y))e.delete(y);else e.set(x,1)}}
const n=new Map();for(const x of e.keys()){const [a,b]=x.split('|');n.set(a,b)}const L=[];while(n.size){let [a]=n.keys();const l=[];while(n.has(a)){l.push(a.split(',').map(Number));const b=n.get(a);n.delete(a);a=b}L.push(l)}
const o=L.map(l=>{const x=l.map(a=>a[0]),z=l.map(a=>a[1]),mx=(Math.min(...x)+Math.max(...x))/2,mz=(Math.min(...z)+Math.max(...z))/2;return{n:l.length,x:+mx.toFixed(2),z:+mz.toFixed(2),w:+(Math.max(...x)-Math.min(...x)).toFixed(2),h:+(Math.max(...z)-Math.min(...z)).toFixed(2)}}).sort((a,b)=>b.w-a.w||a.z-b.z||a.x-b.x);
console.log(Y,o.length);if(Y===91.5){for(const r of o)console.log(JSON.stringify(r));fs.writeFileSync('delik.json',JSON.stringify(o))}}
console.log(p.filter(q=>q.bb[1]<130&&q.bb[4]>91&&/taban/.test(q.modul)&&Math.max(...[0,1,2].map(c=>q.bb[c+3]-q.bb[c]))>30).map(q=>q.ad+' '+q.bb.map(v=>v.toFixed(0))).join('\n'));
