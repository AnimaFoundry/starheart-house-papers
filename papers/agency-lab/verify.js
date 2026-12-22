// Run from the package directory with node verify.js
'use strict';
const L=require('./core'),fs=require('node:fs'),assert=require('node:assert/strict');
const p=L.defaults,checks=[];
function test(name,fn){fn();checks.push(name);console.log('PASS',name)}
const close=(a,b,t=1e-10)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<t,[a,b].join(' vs '));
const state=t=>t.rows.map(s=>[s.x,s.v,s.q,s.m]);
const statuses=a=>a.tests.map(t=>t.status);
const times=[.005,.0025,.00125],base=L.trial(p);
const counts=r=>[r.hit,r.off,r.out,r.pending];
const summaries=t=>t.tests.map(x=>({mode:x.mode,status:x.status,minMarginMm:x.min*1000,exitS:x.exit,
  last100msPeakSpeedMmS:x.exit===null?Math.max(...x.rows.filter(a=>a.t>=1.9-1e-10).map(a=>Math.abs(a.v)*1000)):null}));
test('I1 known-negative intent never opens without noise or artifact',()=>{
 let a=L.intent({...p,scene:'push',noise:0,artifact:0});assert.equal(a.gates,0);assert.equal(a.falseMs,0);
});
test('I2 injected artifact opens gate and is counted as false',()=>{
 let a=L.intent({...p,scene:'push',noise:0,artifact:1});assert(a.falseMs>0&&a.gates>0);
});
test('I3 delayed causal signal reproduces and reacts to seed',()=>{
 let a=L.intent(p),b=L.intent({...p,seed:p.seed+1});
 assert.deepEqual(a,base.cue);assert.notDeepEqual(a.rows,b.rows);
 assert.equal(a.afterMs,115);assert.equal(L.intent({...p,lag:0}).afterMs,25);
 let c=L.intent({...p,noise:0});assert(c.rows.every(r=>r.ms>=-240+p.lag||r.s===0));
});
test('M1 closed form compared with divergent and convergent coordinates',()=>{
 for(let x of [-.08,0,.04])for(let v of [-.14,0,.20])for(let q of [-.04,0,.022]){
  const [X,V]=L.advance(x,v,q,.45);
  for(let k of [-1,1])close(X+k*V/L.w-q,(x+k*v/L.w-q)*Math.exp(k*L.w*.45));
 }
});
test('M2 no cue leaks into unaided or mechanical control',()=>{
 let a=L.trial({...p,seed:118,lag:0,noise:1,threshold:.23});
 for(let i of [0,1])assert.deepEqual(state(a.tests[i]),state(base.tests[i]));
});
test('M3 identical motion prefix up to and including 120 ms',()=>{
 const a=L.trial({...p,scene:'reach'}),b=L.trial({...p,scene:'push'});
 for(let i of [0,1])for(let j=0;j<=24;j++)for(let k of ['x','v'])assert.equal(a.tests[i].rows[j][k],b.tests[i].rows[j][k]);
 const first=a.tests[1].rows.findIndex((r,i)=>r.v!==b.tests[1].rows[i].v);assert(first>24&&first<400);
});
test('M4 gain zero reproduces unaided trajectories exactly',()=>{
 let a=L.trial({...p,gain:0});for(let i of [1,2])assert.deepEqual(state(a.tests[0]),state(a.tests[i]));
});
test('M5 never give credit for an immediate exit or a constrained reach',()=>{
 assert(L.trial({...p,speed:.4}).tests.every(r=>r.exit===0&&!r.ok));
 const a=L.trial({...p,speed:.13,trigger:.025,scene:'reach'});assert.deepEqual(statuses(a),['ok','miss','ok']);
 assert(a.tests[1].min>0&&!a.tests[1].ok);
});
test('M6 stale cue loses a cancellation despite an in-band final position',()=>{
 assert.deepEqual(statuses(base),['exit','ok','miss']);assert(Math.abs(base.tests[2].rows.at(-1).x)<.012);
 assert(Math.abs(base.tests[2].rows.at(-1).v)<.025);assert(summaries(base)[2].last100msPeakSpeedMmS>25);
 assert.equal(L.trial({...p,lag:0}).tests[2].status,'ok');
});
test('M7 uniform bounded pressure and finite trajectories at slider corners',()=>{
 for(let scene of L.scenes)for(let speed of [.09,.29])for(let delay of [0,220])for(let gain of [0,2]){
   const t=L.trial({...p,speed,scene,delay,gain,noise:1.2});
   for(let a of t.tests)for(let s of a.rows)assert(Math.abs(s.q)<=.1&&Number.isFinite(s.m));
 }
});
const runs=[L.sweep(p),L.sweep({...p,guard:.07}),L.sweep({...p,trigger:.025}),L.sweep({...p,trigger:.025,guard:.07})];
test('M8 grid outcomes conserved and paired by speed, scenario and seed',()=>{
 for(let r of runs){
  assert.equal(new Set(r.all.map(a=>[a.scene,a.speed,a.seed].join('|'))).size,396);
  for(let s of r.stats)assert.equal(s.ok+s.miss+s.exit,396);
 }
 assert.deepEqual(runs[0].stats.map(a=>a.ok),[144,288,204]);assert.equal(runs[0].stats[2].newExits,48);
 assert.equal(runs[1].stats[2].ok,288);assert.equal(runs[1].stats[2].gains,0);assert.equal(runs[1].stats[2].losses,0);
});
test('M9 nested time steps preserve the default single-case outcomes',()=>{
 for(let d of times)assert.deepEqual(statuses(L.trial(p,d)),statuses(base));
});
test('N1 geometry uses first intersection even when a step traverses two disks',()=>{
 assert.equal(L.contact(.22,.73,.97,.114)[2],'off');
 const a=L.contact(.2,.27,.99,.27);assert.equal(a[2],'hit');close(a[0],.684);
 assert.equal(L.contact(.1,.2,-.1,.6)[2],'out');assert.equal(L.contact(.12,.8,.12,.8)[2],'pending');
});
test('N2 no steering gives pathwise equality',()=>{
 const [a,b]=L.transport({...p,steer:0},40);assert.deepEqual(a,b);
});
test('N3 deterministic motion when diffusion and steering vanish',()=>{
 const a=L.transport({...p,flow:.1,D:0,steer:0},10)[0];assert.equal(a.pending,10);
 for(const x of a.endpoints)close(x[2],.255);
});
const ns=Array.from({length:12},(_,i)=>{
 const q={...p,seed:p.seed+i},coarse=L.transport(q,320,false,0),fine=L.transport(q,320,true,0);
 return {seed:q.seed,coarse:coarse.map(counts),fine:fine.map(counts),changed:coarse.map((a,j)=>a.endpoints.filter((e,k)=>e[0]!==fine[j].endpoints[k][0]).length)};
});
test('N4 all particles accounted for under two step sizes and 12 seeds',()=>{
 for(let n of ns)for(let a of [...n.coarse,...n.fine])assert.equal(a.reduce((x,y)=>x+y),320);
 assert.deepEqual(ns[0].coarse,[[6,95,185,34],[36,184,99,1]]);
});
const aggregate=key=>[0,1].map(j=>[0,1,2,3].map(i=>ns.reduce((s,x)=>s+x[key][j][i],0)));
const refinement=times.map(d=>{
 const changed=[0,0,0],ok=[0,0,0],exit=[0,0,0];
 for(const c of runs[0].all){
  const r=L.trial({...p,scene:c.scene,seed:c.seed,speed:c.speed},d);
  r.tests.forEach((a,i)=>{changed[i]+=Number(a.status!==c.status[i]);ok[i]+=Number(a.ok);exit[i]+=Number(a.exit!==null)});
 }
 return {stepMs:d*1000,ok,exit,changed,example:summaries(L.trial(p,d))};
});
test('B1 bundled HTML contains the tested code and no external scripts',()=>{
 const html=fs.readFileSync('AgencyLab.html','utf8');
 for(let file of ['core.js','ui.js'])assert(html.includes(fs.readFileSync(file,'utf8')));
 assert(!html.includes('/*__'));assert(!/<script[^>]*src=|<iframe|<form/i.test(html));assert(html.includes("default-src 'none'"));
});
const result={version:L.version,node:process.version,synthetic:true,defaults:p,checks,refinement,
 gridOrder:['default','override 70 mm','trigger 25 mm','trigger 25 mm + override 70 mm'],grid:runs.map(r=>r.stats),
 transport:{counts:['hit','off','out','pending'],arms:['passive','guided'],coarse:aggregate('coarse'),fine:aggregate('fine'),seeds:ns}};
fs.writeFileSync('verification.json',JSON.stringify(result,null,2)+'\n');
const csv=['trigger_mm,override_mm,scenario,speed_m_s,seed,unaided,motion,fusion,unaided_min_mm,motion_min_mm,fusion_min_mm'];
runs.forEach((r,i)=>r.all.forEach(c=>csv.push([i<2?45:25,i%2?70:92,c.scene,c.speed,c.seed,...c.status,...c.min.map(m=>(1000*m).toFixed(6))].join(','))));
fs.writeFileSync('grid.csv',csv.join('\n')+'\n');
console.log(checks.length,'passed',refinement.map(a=>[a.stepMs,a.changed]),aggregate('coarse'),aggregate('fine'));
