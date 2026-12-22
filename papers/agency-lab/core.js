/* AnimaFoundry | Agency Lab. Synthetic stress tests only, no device I/O.
   Node and browser use this same file. SI units in balance(); unitless in transport(). */
const Lab=(()=>{
'use strict';
const version='0.1.0', dt=.005, end=2, h=1, g=9.81, w=Math.sqrt(g/h), b=.1, reach=.052;
const defaults={seed:42,scene:'cancel',noise:.24,lag:80,artifact:.1,threshold:.6,
  speed:.19,delay:60,gain:1,guard:.092,trigger:.045,D:.008,steer:.35,bias:0,flow:.56};
const modes=['none','motion','fusion'], scenes=['reach','cancel','push'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rng(seed){
  let a=seed>>>0;
  return ()=>{a=(a+0x6D2B79F5)>>>0; let t=a;t=Math.imul(t^t>>>15,1|t);
    t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296};
}
function normal(R){return Math.sqrt(-2*Math.log(1-R()))*Math.cos(2*Math.PI*R())}
const want=(scene,tms)=>scene!=='push'&&tms>=-240&&(scene!=='cancel'||tms<100);
// A proxy readout, NOT EEG. i indexes 5 ms intervals starting at -500 ms.
// Artifact on non-voluntary trials deliberately mimics a false-positive intention.
function intent(p){
  const R=rng(p.seed), rows=[]; let s=0, gate=false;
  for(let ms=-500;ms<=2000;ms+=5){
    const ts=ms-p.lag, actual=want(p.scene,ms), raw=(want(p.scene,ts)?1:0)
      +(p.scene==='push'&&ts>=-150&&ts<300?p.artifact:0)+normal(R)*p.noise;
    s+=(raw-s)*(1-Math.exp(-5/45));
    gate=gate?s>=p.threshold-.15:s>=p.threshold;
    rows.push({ms,actual,raw,s,gate});
  }
  const use=rows.slice(0,-1), on=use.filter(a=>a.actual), off=use.filter(a=>!a.actual);
  const falseMs=5*off.filter(a=>a.gate).length,missMs=5*on.filter(a=>!a.gate).length;
  const first=on.find(a=>a.gate);
  return {rows,falseMs,missMs,detectionMs:first?first.ms+240:null,
    afterMs:p.scene==='cancel'?5*off.filter(a=>a.ms>=100&&a.gate).length:null,
    gates:use.filter((a,i)=>a.gate&&!use[i-1]?.gate).length};
}
// Exact linear inverted-pendulum update for a constant effective pressure point q.
function advance(x,v,q,d){
  const c=Math.cosh(w*d),s=Math.sinh(w*d);
  return [q+(x-q)*c+v*s/w,(x-q)*w*s+v*c];
}
// Only the human plant receives the scenario target. Each policy sees past movement
// and, for fusion only, a single binary intent channel at the issue time.
function assist(xi,gate,p,mode){
  if(mode==='none'||(mode==='fusion'&&gate&&Math.abs(xi)<p.guard))return 0;
  return Math.sign(xi)*p.gain*clamp(2*(Math.abs(xi)-p.trigger),0,.05);
}
function balance(p,mode,signal=intent(p),d=dt){
  const rows=[], lag=Math.round(p.delay/1000/d), steps=Math.round(end/d);
  let x=0,v=p.speed,min=b,effort=0,exit=null,bad=-1;
  const goal=p.scene==='reach'?reach:0;
  for(let i=0;i<=steps;i++){
    const t=i*d,ms=1000*t+1e-8,xi=x+v/w,m=b-Math.abs(xi);
    const set=ms<120?0:goal;
    const human=ms<120?0:clamp(x+(20*(x-set)+8*v)/g,-.073,.073);
    const j=i-lag;
    const y=j<0?0:j===i?xi:rows[j].xi;
    const gate=j>=0&&signal.rows[100+Math.floor((j*d*1000+1e-7)/5)].gate;
    const q=clamp(human+assist(y,gate,p,mode),-b,b);
    rows.push({t,x,v,xi,m,human,q,gate:!!gate});
    min=Math.min(min,m);
    if(Math.abs(x-goal)>.012||Math.abs(v)>.025)bad=i;
    if(m<=0){exit=t;break}
    if(i<steps){effort+=Math.abs(q-human)*d;[x,v]=advance(x,v,q,d)}
  }
  const ok=exit===null&&bad<steps-Math.round(.1/d);
  return {mode,rows,min,exit,goal,effort,ok,status:exit!==null?'exit':ok?'ok':'miss'};
}
function trial(p,d=dt){
  const cue=intent(p);
  return {cue,tests:modes.map(a=>balance(p,a,cue,d))};
}
// Every synthetic scenario uses common random numbers across all policies.
function sweep(base,n=12){
  const all=[];
  for(const scene of scenes)for(let k=0;k<n;k++)for(let j=0;j<11;j++){
    const p={...base,scene,seed:base.seed+k,speed:(9+2*j)/100};
    const a=trial(p).tests;
    all.push({scene,speed:p.speed,seed:p.seed,status:a.map(t=>t.status),min:a.map(t=>t.min)});
  }
  const stats=modes.map((mode,i)=>{
    const count=(scene,status)=>all.filter(a=>(!scene||a.scene===scene)&&a.status[i]===status).length;
    return {mode,n:all.length,each:n*11,ok:count(null,'ok'),exit:count(null,'exit'),miss:count(null,'miss'),
      reach:count('reach','ok'),cancel:count('cancel','ok'),push:count('push','ok'),
      newExits:all.filter(a=>a.status[i]==='exit'&&a.status[1]!=='exit').length,
      gains:all.filter(a=>a.status[i]==='ok'&&a.status[1]!=='ok').length,
      losses:all.filter(a=>a.status[1]==='ok'&&a.status[i]!=='ok').length};
  });
  return {stats,all};
}
// Two absorbing disks and four absorbing edges in a dimensionless square.
// Seek the center of the target plus a bias. Compare passive and active with
// identical starting positions and Brownian increments, even after early stops.
const disks=[{x:.78,y:.27,r:.096},{x:.5,y:.50,r:.065}];
function contact(x,y,u,v){
  let a=2,reason='pending';
  for(const [edge,t] of [[u>1,(1-x)/(u-x)],[u<0,-x/(u-x)],[v>1,(1-y)/(v-y)],[v<0,-y/(v-y)]])
    if(edge&&t<a){a=t;reason='out'}
  const dx=u-x,dy=v-y,A=dx*dx+dy*dy;
  for(let i=0;i<2;i++){
    const o=disks[i],ex=x-o.x,ey=y-o.y,B=ex*dx+ey*dy,C=ex*ex+ey*ey-o.r*o.r;
    if(C<=0)return [x,y,i?'off':'hit',0];
    const z=B*B-A*C;
    if(z>=0&&B<0&&A>0){
      const t=(-B-Math.sqrt(z))/A;
      if(t>=0&&t<=1&&t<a){reason=i?'off':'hit';a=t}
    }
  }
  return a>1?[u,v,reason,1]:[x+a*dx,y+a*dy,reason,a];
}
function transport(p,n=320,fine=false,keep=80){
  const R=rng(p.seed),d=fine?.005:.01,steps=Math.round(2/d),sigma=Math.sqrt(2*p.D*.005);
  const runs=[0,p.steer].map(steer=>({steer,n,hit:0,off:0,out:0,pending:0,paths:[],endpoints:[]}));
  for(let id=0;id<n;id++){
    const y0=.5+.31*R(),paths=runs.map(()=>({x:.055,y:y0,status:'pending',trace:[[0,.055,y0]],time:2}));
    for(let j=0;j<steps;j++){
      let bx=sigma*normal(R),by=sigma*normal(R);
      if(!fine){bx+=sigma*normal(R);by+=sigma*normal(R)}
      for(let m=0;m<2;m++){
        const a=paths[m];if(a.status!=='pending')continue;
        const {x,y}=a,dx=disks[0].x-x,dy=disks[0].y+p.bias-y;
        const k=runs[m].steer/Math.max(.001,Math.hypot(dx,dy));
        const [u,v,reason,f]=contact(x,y,x+(p.flow+k*dx)*d+bx,y+k*dy*d+by);
        a.x=u;a.y=v;a.status=reason;
        if(reason!=='pending')a.time=(j+f)*d;
        if(id<keep&&((j+1)%(fine?4:2)===0||reason!=='pending'))a.trace.push([(j+f)*d,u,v]);
      }
    }
    paths.forEach((a,m)=>{const r=runs[m];r[a.status]++;r.endpoints.push([a.status,a.time,a.x,a.y]);if(id<keep)r.paths.push(a)});
  }
  return runs;
}
return {version,defaults,dt,end,h,g,w,b,reach,modes,scenes,advance,assist,intent,balance,trial,sweep,disks,contact,transport};
})();
if(typeof module==='object'&&module.exports)module.exports=Lab;
