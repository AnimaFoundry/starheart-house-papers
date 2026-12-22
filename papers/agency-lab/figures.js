// Unit-test pure figure generators in isolation. No browser or page interaction.
const fs=require('node:fs'), assert=require('node:assert/strict'),L=require('./core.js');
const src=fs.readFileSync('ui.js','utf8'),slice=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const script=slice('const T=','function legend')+slice('const round=','function draw(');
const make=new Function('Lab','en','tab','p','trial','particles',script+'\nreturn {plot,flowPlot,range,opts}');
let N=0;
for(let en of [false,true])for(let scene of L.scenes){
 const p={...L.defaults,scene},t=L.trial(p),n=L.transport(p);
 for(let tab of [0,1,2]){
  const f=make(L,en,tab,p,t,n);
  for(let k in f.opts)assert(!/undefined|NaN/.test(f.range(k)));
  for(let width of [298,360,680,940])for(let ms of [0,150,500,2000]){
   const {z,H}=tab===2?f.flowPlot(ms,width):f.plot(ms,width);
   assert(H>0&&z.length>0&&!/NaN|Infinity|undefined/.test(z));N++;
  }
 }
}
console.log('PASS',N,'numeric SVG cases covering 2 languages, 3 scenes, 3 views, 4 widths, 4 times. No browser or pixel check.');
