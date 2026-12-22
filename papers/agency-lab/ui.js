'use strict';
const $=id=>document.getElementById(id);
let en=new URLSearchParams(location.search).get("lang")==="en",tab=1,p={...Lab.defaults},trial,particles,batch=null,playing=false,raf,started,clock=2000;
const T=(a,b)=>en?b:a;

const names=()=>T(['无助力','仅动作','动作＋意图'],['Unaided','Motion','Motion + cue']);
const statuses=()=>T({ok:'达标',exit:'越界',miss:'未回稳'},{ok:'Met',exit:'Exit',miss:'Unsettled'});
const sceneNames=()=>T(['俯身取杯','临时反悔','外力扰动'],['Reach','Cancel','Push']);
const colors=['#b2c8c8','#ffb17b','#74f0cd'],light='#d1e4da',caution='#ffab95';
const opts={
 speed:['初始前向速度','Initial speed',9,29,1,100,' m/s',2],
 delay:['助力延迟','Assist delay',0,220,5,1,' ms',0],
 guard:['恢复助力门限','Override |ξ|',35,100,1,1000,' mm',0],
 trigger:['动作触发门限','Motion threshold',15,85,1,1000,' mm',0],
 lag:['意图信号延迟','Cue delay',0,400,5,1,' ms',0],
 gain:['助力增益','Assist gain',0,200,5,100,'',2],
 noise:['信号噪声 σ','Readout noise σ',0,120,1,100,'',2],
 artifact:['扰动时的伪迹','Artifact on push',0,150,5,100,'',2],
 threshold:['开启阈值','Gate threshold',20,95,5,100,'',2],
 seed:['随机种子','Seed',1,999,1,1,'',0],
 D:['扩散系数 D','Diffusivity D',0,30,1,1000,'',3],
 steer:['导向强度','Steering',0,120,5,100,'',2],
 flow:['横向流速','Flow speed',10,100,5,100,'',2],
 bias:['定位偏差 Δy','Vertical bias',-40,40,2,100,'',2]
};

function valueOf(key){
  const a=opts[key];return (p[key]*(a[6]===' mm'?1000:1)).toFixed(a[7])+a[6]
}
function range(k){
  const [zh,eng,min,max,step,scale]=opts[k];
  return '<label class="range"><span>'+T(zh,eng)+'<output id="v'+k+'">'+valueOf(k)+'</output></span><input id="i'+k+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+Math.round(p[k]*scale)+'" data-key="'+k+'"></label>'
}
function legend(items,cs){
  $('legend').innerHTML=items.map((s,i)=>'<span><i style="border-color:'+cs[i]+'"></i>'+s+'</span>').join('');
}
function build(){
  stop();document.documentElement.lang=en?'en':'zh-Hans';document.title=T('自主行动实验室','Agency Lab')+' · AnimaFoundry';
  $('lang').textContent=T('English','中文');
  $('paper').textContent=T('中英简报','Two-page brief');
  $('code').textContent=T('GitHub 源码','Source on GitHub');
  $('source').textContent=T('联合实验','Paired experiments'); $('source').href='https://animafoundry.ai/'+(en?'en/':'')+'#choice';
  $('package').textContent=T('下载复现包','Reproduction kit');
  $('labLink').textContent=T('实验室','All experiments');
  $('afHome').href=$('labLink').href='https://animafoundry.ai/'+(en?'en/':'')+'lab/';
  $('tabs').innerHTML=T(['脑机意图','外骨骼平衡','微纳输运'],['Intent','Balance','Transport']).map((s,i)=>'<button aria-pressed="'+(tab===i)+'" data-index="'+i+'"><b>0'+(i+1)+'</b>'+s+'</button>').join('');
  $('kick').textContent=T('自主行动实验室　/　合成仿真','Agency Lab   /   Synthetic simulation');
  $('heading').textContent=T(['已经反悔，信号停了吗？','俯身取杯，还是失去平衡？','到得更多，也会送错更多吗？'],['How long does an old intention linger?','A reach or a loss of balance?','More arrivals. More wrong turns?'])[tab];
  $('sub').textContent=T([
    '意图是一条可能过时的线索。改变延迟和噪声，观察真实意图改变后，辅助系统还会放行多久。切换到外骨骼页，沿用同一条信号。',
    '一开始，主动俯身和意外前倾可以看起来完全一样。让三种策略面对同一段起始运动，检查它们能否兼顾平衡与自主选择。',
    '让两组虚拟粒子从同样的位置出发，经历相同的随机扰动。一组随流漂移，一组朝目标转向。每个粒子只记录第一次接触。'
  ],[
    'A movement cue can go stale. Change its delay or noise, then take this same synthetic readout into the balance experiment.',
    'Reaching and losing balance can start with the same motion. Compare three policies on the same initial state. Can they preserve both balance and choice?',
    'Two sets of virtual particles start at paired locations with matching random increments. One drifts, the other steers. Only the first contact counts.'
  ])[tab];
  $('settings').textContent=T('实验条件','Conditions');$('reset').textContent=T('恢复默认','Reset all');
  $('chartTitle').textContent=T(['模拟意图与放行窗口','质心前向位移','被动漂移　 /　 主动导向'],['Intent and release window','Forward displacement','Passive   /   Guided'])[tab];
  $('unit').textContent=['SCORE  /  ms','mm  /  s',T('无量纲','UNITLESS')][tab];
  if(tab===0)legend(T(['合成读数','平滑信号','实际意图','放行'],['Readout','Filtered','Intent','Release']),[colors[0],colors[1],colors[2],'#efdb95']);
  if(tab===1)legend([...names(),T('目标带','Goal band')],[...colors,'#94b6a1']);
  if(tab===2)legend(T(['目标区','非目标区','漂移轨迹','导向轨迹'],['Target','Off-target','Passive','Guided']),[colors[2],caution,colors[0],colors[1]]);
  $('picker').innerHTML='<div class="group">'+(tab===2?T(['默认流场','弱扩散','位置偏移'],['Default','Low noise','Biased']):sceneNames()).map((s,i)=>'<button data-scene="'+i+'">'+s+'</button>').join('')+'</div>';
  const main=[['lag','noise','threshold','artifact'],['speed','delay','lag','guard'],['steer','D','bias','flow']][tab];
  const extra=[['seed'],['trigger','gain','noise','artifact','threshold','seed'],['seed']][tab];
  $('params').innerHTML=main.map(range).join('');$('extra').innerHTML=extra.map(range).join('');
  $('moreTitle').textContent=T('更多参数与种子','More controls & seed');
  $('run').textContent=tab===2?T('扫描 12 个种子','Run 12 seeds'):T('扫描 396 个案例','Run 396 cases');
  $('save').textContent=T('导出 JSON','Export JSON');
  $('boundary').textContent=T('所有结果均来自合成模型。未接入患者、设备或真实组织，不能用于诊疗或设备设置。','Synthetic results only. No patients, hardware or tissue. Do not use for care or device settings.');
  $('foot').textContent=T('离线运行 · 不发送数据 · 未经临床验证','Offline · No data sent · No clinical validation');
  $('clock').min=tab===0?-500:0;$('clock').setAttribute('aria-label',T('回放时间','Replay time'));
  $('case').hidden=tab===2;
  $('caseTitle').textContent=T('当总分掩盖了越界','When a better score hides more exits');
  $('caseText').textContent=T('点选下列预设即可重置全部参数并扫描。先比 A 与 B，再看 C。两个数字依次是动作触发和恢复助力门限，单位为 mm。','Each preset resets all controls and runs a sweep. Compare A and B, then C. The numbers are motion and override thresholds in mm.');
  $('presets').innerHTML=T(['A　25 / 92　早触发','B　45 / 92　默认','C　45 / 70　早恢复'],['A · 25 / 92 · Early trigger','B · 45 / 92 · Default','C · 45 / 70 · Early override']).map((s,i)=>'<button class="second" data-preset="'+i+'">'+s+'</button>').join('');
  $('methodTitle').textContent=T('原理、判定规则与证据边界','Model, scoring and limits');methods();update();
}
let which=0;
function update(){
  stop();batch=null;$('batch').hidden=true;
  document.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.scene)===(tab===2?which:Lab.scenes.indexOf(p.scene))));
  $('sceneInfo').textContent=tab===2?T('每组 320 粒子，画出前 80 条路径。y 轴向下为正。','320 particles per arm. First 80 paths shown. Positive y points down.'):T({
    reach:'在 −240 ms 出现意图，持续俯身，目标位移 52 mm。',
    cancel:'在 −240 ms 打算伸手，运动开始后 100 ms 反悔，目标回到 0 mm。',
    push:'无主动意图，运动来自外力。可加入像意图的假信号。'
  },{
    reach:'Intent starts at −240 ms and persists. Aim for a 52 mm lean.',
    cancel:'Intent starts at −240 ms, then reverses 100 ms after motion begins. Return to 0 mm.',
    push:'An outside push with no intent. Inject a spurious cue to test false release.'
  })[p.scene];
  $('advice').textContent=tab===2?T('试着加大导向。比较绿色区域的命中数与橙红区域的误达数，两项都要看。','Increase steering. Compare both target and off-target counts.'):tab===0?T('选择「临时反悔」，拖动信号延迟。下方浅黄条越过意图结束处的部分，就是过时的放行。','Select Cancel. The yellow bar past the end of intent shows stale release.'):T('试把恢复助力门限从 92 降到 70 mm，然后扫描全部案例。门限越小，动作证据越早能覆盖意图放行。','Move the override from 92 to 70 mm and run the sweep. Smaller values let motion override the cue earlier.');
  if(tab===2)particles=Lab.transport(p);else trial=Lab.trial(p);
  renderData();draw(2000);
}
const fmt=x=>Number(x).toFixed(1);
function table(headers,rows){
  return '<div class="box"><table><thead><tr>'+headers.map(a=>'<th scope="col">'+a+'</th>').join('')+'</tr></thead><tbody>'+rows.map(a=>'<tr>'+a.map(b=>'<td>'+b+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
const note=s=>'<p class="note">'+s+'</p>';
const take=s=>'<p class="take">'+s+'</p>';
function renderData(){
 let html='';
 if(tab===0){
   const a=trial.cue;
   html=table(T(['意图内首次响应','漏放时长','误放时长','开启次数'],['First response','Missed','False release','Openings']),[[(a.detectionMs===null?'—':a.detectionMs+' ms'),a.missMs+' ms',a.falseMs+' ms',a.gates]]);
   if(a.afterMs!==null)html+=take(T('反悔后，系统累计仍放行 '+a.afterMs+' ms。','After cancellation, release remained active for a total of '+a.afterMs+' ms.'));
   html+=note(T('统计全段 2.5 秒。首次响应从真实意图出现起算，横线表示未在意图期检测到。放行表示暂缓额外助力，平衡保护门限仍可覆盖。','Full 2.5 s record. Response time starts at intent onset. A dash means no detection within intent. Release can withhold assistance unless the override takes priority.'));
 }else if(tab===1){
   const a=trial.tests, f=a[2], r=a[1];
   html=table(T(['策略','最低余量','末位移','结果'],['Policy','Min margin','End x','Outcome']),a.map((t,i)=>[names()[i],fmt(1000*t.min)+' mm',fmt(t.rows.at(-1).x*1000)+' mm','<span class="'+t.status+'">'+statuses()[t.status]+'</span>']));
   if(f.ok!==r.ok)html+=take(f.ok?T('这一次，加入意图后达标，单靠动作未达标。','Only the cue-assisted policy of the two met the goal.'):T('这一次，只看动作达标，加入意图反而未达标。','Here motion alone met the goal. Adding the cue lost it.'));
   else html+=take(f.ok?T('两种助力策略都达标。再比较它们离边界有多远。','Both assisted policies met the goal. Compare their minimum margins.'):T('两种助力策略都未达标。先区分越界和未回稳。','Neither assisted policy met the goal. Check for exits versus slow settling.'));
   if(f.exit===null){
     const last=f.rows.filter(a=>a.t>=1.9-1e-8);
     const q=fmt(1000*Math.max(...last.map(a=>Math.abs(a.v))));
     const e=fmt(1000*Math.max(...last.map(a=>Math.abs(a.x-f.goal))));
     html+=note(T('融合策略最后 100 ms 内的最大位置误差为 '+e+' mm，峰值速率为 '+q+' mm/s。','Over the final 100 ms, fusion had a maximum position error of '+e+' mm and peak speed of '+q+' mm/s.'));
   }
   html+=note(T('全程结果。最低余量考虑位置和速度，≤ 0 时终止该曲线，不能解读为发生跌倒。达标要求最后 100 ms 始终在目标 ±12 mm 内，且速率 ≤25 mm/s。','Full-run outcomes. Margin uses position and velocity. A nonpositive margin ends a trace, not evidence of a fall. Success requires ±12 mm and speed ≤25 mm/s throughout the last 100 ms.'));
 }else{
   const a=particles,b=a[0],g=a[1],delta=x=>(x>0?'+':'')+x;
   html=table(T(['路径','命中','误达','离场','未决'],['Arm','Hit','Off','Exit','Open']),a.map((t,i)=>[T(['被动','导向'],['Passive','Guided'])[i],t.hit,t.off,t.out,t.pending]));
   html+=take(T('导向组相对被动组，命中 '+delta(g.hit-b.hit)+'，误达 '+delta(g.off-b.off)+'。','Guided minus passive gives '+delta(g.hit-b.hit)+' target, '+delta(g.off-b.off)+' off-target.'));
   html+=note(T('统计每组全部粒子到 t = 2 的结局。圆盘接触只说明几何相遇，无法推出递送、组织作用或疗效。','Counts cover every particle through t = 2. Geometric contact cannot establish delivery, tissue effects or efficacy.'));
 }
 $('data').innerHTML=html;
}
const round=x=>Math.round(x*100)/100;
const line=(x,y,u,v,c,w=1,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
const label=(x,y,txt,sz=13,c=light,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+sz+'" text-anchor="'+anchor+'">'+txt+'</text>';
const point=(x,y,r,c,fill=c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+c+'" stroke-width="1.4" fill="'+fill+'"/>';
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
const path=(points,c,w,opacity=1,dash='')=>points.length?'<polyline points="'+points.join(' ')+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity="'+opacity+'" stroke-dasharray="'+dash+'"/>':'';
function plot(ms,W){
 const cue=tab===0,H=W<490?268:306,L=cue?39:36,R=W-19,A=18,B=H-(cue?95:38),F=W<490?11:13;
 const X=t=>L+(t+(cue?500:0))/(cue?2500:2000)*(R-L);
 let ymin=-20,ymax=100;
 if(cue){
   const vals=trial.cue.rows.map(a=>a.raw);ymin=Math.min(-.5,Math.floor(Math.min(...vals)*2)/2);ymax=Math.max(1.5,Math.ceil(Math.max(...vals)*2)/2);
 }else{
   const vals=trial.tests.flatMap(t=>t.rows.map(a=>a.x*1000));ymin=Math.min(-20,Math.floor(Math.min(...vals)/20)*20);ymax=Math.max(100,Math.ceil(Math.max(...vals)/20)*20);
 }
 const Y=x=>A+(ymax-x)*(B-A)/(ymax-ymin);
 let z='';
 if(!cue){
   const g=trial.tests[0].goal*1000;
   z+=rect(L,Y(g+12),R-L,Y(g-12)-Y(g+12),'#94b6a129');
   z+=line(L,Y(g),R,Y(g),'#94b6a1',1,'3 4');
 }else{
   z+=line(L,Y(p.threshold),R,Y(p.threshold),'#ffd9a8',1,'5 5');
   z+=line(L,Y(p.threshold-.15),R,Y(p.threshold-.15),'#ffd9a8aa',1,'2 6');
 }
 const dy=cue?(ymax-ymin>6?2:ymax-ymin>3?1:.5):(ymax-ymin>140?40:20);
 for(let v=Math.ceil(ymin/dy)*dy;v<=ymax;v+=dy)z+=line(L,Y(v),R,Y(v),'#c6e8d326')+label(L-8,Y(v)+4,v,F,light,'end');
 for(let v=cue?-500:0;v<=2000;v+=500){
    z+=line(X(v),A,X(v),B,'#c6e8d321')+label(X(v),B+21,cue?v:(v/1000).toFixed(1),F);
 }
 if(cue){
   const rows=trial.cue.rows;
   for(let k=0;k<2;k++){
     const col=k?'#efdb95':colors[2],key=k?'gate':'actual',y=B+35+k*23;
     z+=rect(L,y,R-L,11,'#c6e8d315')+label(L-5,y+10,T(k?'放行':'意图',k?'Gate':'True'),11,col,'end');
     let st=null;
     for(let a of rows){
       if(st===null&&a[key])st=a.ms;
       if(st!==null&&(!a[key]||a.ms===2000)){z+=rect(X(st),y,X(a.ms)-X(st),11,col);st=null}
     }
   }
   for(let k of ['raw','s'])z+=path(rows.filter(a=>a.ms<=ms).map(a=>round(X(a.ms))+','+round(Y(a[k]))),k==='raw'?colors[0]:colors[1],k==='raw'?1:2.5,k==='raw'?.5:1);
   if(p.scene==='cancel')z+=line(X(100),A,X(100),H-20,caution,1.5,'4 4')+label(X(100)+5,A-4,T('反悔','Cancel'),F,caution,'start');
 }else{
   let marks='';
   trial.tests.forEach((t,i)=>{
     const rows=t.rows.filter(a=>a.t*1000<=ms+1e-7),a=rows.at(-1),x=X(a.t*1000),y=Y(a.x*1000);
     z+=path(rows.map(a=>round(X(a.t*1000))+','+round(Y(a.x*1000))),colors[i],[3.6,3,2.3][i],1,['5 5','',''][i]);
     if(t.exit!==null&&ms>=1000*t.exit-1e-7){
       marks+=line(x-4,y-4,x+4,y+4,caution,2)+line(x-4,y+4,x+4,y-4,caution,2);
     }else marks+=point(x,y,5-i,colors[i],'#103b37');
   });z+=marks;
 }
 if(ms<2000)z+=line(X(ms),A,X(ms),cue?H-20:B,'#ffffffe0',1,'2 4');
 return {z,H};
}
function flowPlot(ms,W){
  const gap=12,size=Math.min((W-gap-6)/2,325),H=size+44,offset=(W-size*2-gap)/2;let z='';
  particles.forEach((set,k)=>{
    const left=offset+k*(size+gap),top=27,X=x=>left+x*size,Y=y=>top+y*size,C=colors[k];
    z+=label(X(.5),16,T(k?'导向':'被动',k?'Guided':'Passive'),13,C);
    z+=rect(left,top,size,size,'#092e2a');
    for(let i=0;i<=5;i++)z+=line(X(i/5),top,X(i/5),Y(1),'#c6e8d31d')+line(left,Y(i/5),X(1),Y(i/5),'#c6e8d31d');
    Lab.disks.forEach((o,i)=>{let c=i?caution:colors[2];z+=point(X(o.x),Y(o.y),o.r*size,c,c+'3d')});
    let dots='';
    set.paths.forEach(a=>{
      const pts=a.trace.filter(t=>t[0]*1000<=ms+.0001),[t,x,y]=pts.at(-1);
      z+=path(pts.map(b=>round(X(b[1]))+','+round(Y(b[2]))),C,.85,.235);
      const col=t===a.time&&a.status==='hit'?colors[2]:t===a.time&&a.status==='off'?caution:C;
      dots+=point(X(x),Y(y),1.2,col);
    });z+=dots;
  });return {z,H};
}
function draw(ms){
  clock=Math.min(2000,Math.max(tab===0?-500:0,Math.round(ms/5)*5));$('clock').value=clock;
  $('time').textContent=tab===0?clock+' ms':(clock/1000).toFixed(2)+(tab===1?' s':' τ');
  const W=Math.max(298,$('chart').clientWidth);
  let {z,H}=tab===2?flowPlot(clock,W):plot(clock,W);
  $('chart').innerHTML='<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+$('chartTitle').textContent+'" viewBox="0 0 '+W+' '+H+'" font-family="system-ui,sans-serif">'+z+'</svg>';
}
function stop(){
  playing=false;cancelAnimationFrame(raf);$('play').textContent=T('▶ 回放','▶ Play');
}
function animate(now){
  if(!playing)return;
  draw((now-started)/2.5);
  if(clock>=2000)stop();else raf=requestAnimationFrame(animate)
}
$('play').onclick=()=>{
  if(playing){stop();return}
  if(clock>=2000)clock=tab===0?-500:0;
  playing=true;started=performance.now()-clock*2.5;
  $('play').textContent=T('Ⅱ 暂停','Ⅱ Pause');raf=requestAnimationFrame(animate)
};
$('clock').oninput=e=>{stop();draw(+e.target.value)};
$('lang').onclick=()=>{en=!en;build()};
$('reset').onclick=()=>{p={...Lab.defaults};which=0;build()};
$('tabs').onclick=e=>{const b=e.target.closest('[data-index]');if(b){tab=Number(b.dataset.index);$('more').open=false;build()}};
$('picker').onclick=e=>{
 const b=e.target.closest('[data-scene]'); if(!b)return;
 const k=Number(b.dataset.scene);
 if(tab===2){which=k;Object.assign(p,{steer:.35,flow:.56,D:k===1?.002:.008,bias:k===2?-.24:0});build()}
 else{p.scene=Lab.scenes[k];update()}
};
document.querySelector('aside').oninput=e=>{
 const k=e.target.dataset.key;if(!k||!Object.hasOwn(opts,k))return;
 p[k]=Number(e.target.value)/opts[k][5];$('v'+k).textContent=valueOf(k);
 if(tab===2&&k!=='seed')which=-1;
 update();
};
$('presets').onclick=e=>{
 const b=e.target.closest('[data-preset]');if(!b)return;
 const k=Number(b.dataset.preset);
 p={...Lab.defaults,trigger:k===0?.025:.045,guard:k===2?.07:.092};which=0;tab=1;build();scan();
};
function scan(){
  const el=$('batch');let html='';
  if(tab===2){
    const seeds=Array.from({length:12},(_,i)=>p.seed+i);
    const results=seeds.map(seed=>Lab.transport({...p,seed},320,false,0).map(a=>({hit:a.hit,off:a.off,out:a.out,pending:a.pending})));
    batch={seeds,results};const sum=(k,key)=>results.reduce((a,b)=>a+b[k][key],0);
    html='<h2>'+T('12 个种子下的几何接触','Contacts over 12 seeds')+'</h2>';
    html+=table(T(['每组 3,840','命中','误达','离场','未决'],['3,840 per arm','Hit','Off','Exit','Open']),[0,1].map(k=>[T(k?'导向':'被动',k?'Guided':'Passive'),...['hit','off','out','pending'].map(a=>sum(k,a))]));
    html+=note(T('命中和误达同时增加的种子数为 ','Seeds with more hits and more off-target contacts · ')+results.filter(r=>r[1].hit>r[0].hit&&r[1].off>r[0].off).length+' / 12');
  }else{
    batch=Lab.sweep(p);const a=batch.stats[2];
    html='<h2>'+T('同一组 396 个合成案例','396 paired synthetic cases')+'</h2>';
    html+=note(T('3 种情形 × 11 档速度（0.09 至 0.29 m/s）× 12 个连续种子。每种情形有 132 次运行。仅意图信号含随机项，重复种子不会改变纯动作策略。','3 scenarios × 11 speeds (0.09 to 0.29 m/s) × 12 consecutive seeds. Each scenario has 132 runs. Only cue noise varies by seed. Motion-only results repeat.'));
    html+=table(T(['策略','取杯达标','反悔达标','扰动达标','总达标','越界'],['Policy','Reach met','Cancel met','Push met','All met','Exits']),batch.stats.map((t,i)=>[names()[i],t.reach,t.cancel,t.push,t.ok,t.exit]));
    html+=take(T('相对仅动作策略，加入意图后有 '+a.gains+' 次由失败转为达标，'+a.losses+' 次由达标转为失败，另统计到 '+a.newExits+' 次新增越界。','Adding the cue rescued '+a.gains+' cases and lost '+a.losses+' compared with motion alone. There were '+a.newExits+' new exits.'));
    html+=note(T('新增越界与达标损失可能重叠。这里的权重由网格决定，与人群发生率无关。调整条件后可重新扫描。','New exits can overlap with lost successes. Grid frequencies are not population rates. Adjust settings to run again.'));
  }
  if(tab!==2)html=note(T('本轮参数　动作触发 ','This sweep · motion ')+valueOf('trigger')+T('　恢复助力 ',' · override ')+valueOf('guard'))+html;
  el.innerHTML=html;el.hidden=false;el.scrollIntoView({block:'nearest'});
}
$('run').onclick=()=>{
  $('run').disabled=true;const old=$('run').textContent;$('run').textContent=T('计算中…','Running…');
  setTimeout(()=>{try{scan()}finally{$('run').disabled=false;$('run').textContent=old}},20);
};
$('save').onclick=()=>{
  const data={version:Lab.version,synthetic:true,scope:tab===2?'transport':'coupled',parameters:p,units:tab===2?'dimensionless; endpoints = [status,time,x,y]':'ms in cue; state rows in SI; p.lag and p.delay in ms',result:tab===2?particles:trial,sweep:batch};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  a.download='AgencyLab-'+data.scope+'-'+p.seed+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
};
window.addEventListener('resize',()=>draw(clock));
function methods(){
 const cue=T(
 '<h3>01　意图只是一条可能出错的线索</h3><p>从 −500 到 2,000 ms，每 5 ms 采样一次。<code>r(t) = I(t−L) + a(t−L) + σZ</code>。I 为脚本意图，L 为信号延迟，Z 为标准正态噪声。只在扰动情形中加入伪迹，源时间为 [−150, 300) ms。对 r 做时间常数 45 ms 的指数平滑，到达开启阈值时放行，低于该阈值减 0.15 时关闭。信号可以超出 0 到 1，它不是概率。所有参数均为人为设定。</p><p>本实验从假想的解码器输出开始，不生成脑电。动作传感器并不会读到真实意图。动作页中的放行只抑制辅助项，不直接驱动运动。无独立的意图信息时，两种相反行动若有完全相同的观测历史，确定性控制器只能作出相同选择。</p>',
 '<h3>01　A cue can be wrong</h3><p>Sample every 5 ms from −500 to 2,000 ms. <code>r(t) = I(t−L) + a(t−L) + σZ</code>. I is scripted intent, L is cue delay, Z is standard normal noise. A push can inject an artifact in source time [−150, 300) ms. A 45 ms exponential filter opens release at the threshold and closes it below threshold minus 0.15. Scores are unbounded, not probabilities. All parameters are illustrative.</p><p>The input is a hypothetical decoder output, not EEG. Motion sensing cannot read ground truth. Release only suppresses additional assistance. Identical observation histories require identical decisions from a deterministic policy with the same initial state.</p>');
 const body=T(
 '<h3>02　固定支撑下的前后平衡</h3><p>用一维线性倒立摆近似质心。<code>ω = √(g/h)</code>，<code>x″ = ω²(x−q)</code>，<code>ξ = x + x′/ω</code>。设 g = 9.81 m/s²，h = 1 m，q 为等效压力中心，限于 ±100 mm。固定足底下的模型余量是 <code>100 mm − |ξ|</code>，越界即停止该条轨迹。图画的是位置，余量同时包含速度，所以曲线可能在 100 mm 之前终止。</p><p>三种情形从相同的 x = 0 和前向初速度开始。人体项前 120 ms 为零，此后用简化反馈追踪目标，限于 ±73 mm。反悔与扰动的目标都为 0，取杯为 52 mm。无助力时三者前 120 ms 完全相同。动作策略根据延迟后的 |ξ| 超出触发门限的距离施加辅助。融合策略在意图放行且 |ξ| 低于恢复助力门限时暂停该项。若恢复门限低于触发门限，两种助力策略等价。两个通道均受助力延迟影响。</p><p>未越界且最后 100 ms 内位置与速率均达标才算成功。此处固定足、不迈步、不换支撑，忽略关节、伤害、个体差异、疲劳和电机极限。未模拟行走或跌倒死亡。不能将结果作为设备控制参数。全部阈值均为演示假设。</p>',
 '<h3>02　Fixed-support sagittal balance</h3><p>Use a linear inverted pendulum. <code>ω = √(g/h)</code>, <code>x″ = ω²(x−q)</code>, <code>ξ = x + x′/ω</code>. Set g = 9.81 m/s², h = 1 m and limit the effective center of pressure q to ±100 mm. Stop when the proxy margin <code>100 mm − |ξ|</code> reaches zero or below. The plot shows position, whereas margin includes velocity, so a trace can end before 100 mm.</p><p>All three scenarios share x = 0 and initial velocity. The human term is zero for 120 ms, then tracks the scripted goal with feedback bounded at ±73 mm. The goal is 0 for cancel and push, 52 mm for reach. Unaided motion is identical for the first 120 ms. Motion assistance responds to delayed |ξ| above a threshold. Fusion suppresses this term during release below an override threshold. Setting the override below the trigger makes both assisted policies identical. The assist delay applies to both inputs.</p><p>Success requires no exit and position and speed tolerances throughout the last 100 ms. No steps, support changes, joints, injuries, person-specific properties, fatigue or motor limits. Walking, falls and mortality are not modeled. All thresholds are illustrative, never device settings.</p>');
 const nano=T(
 '<h3>03　微纳机器人设想的第一关</h3><p>只问虚拟粒子能否到达。独立的二维无量纲方域中，<code>Δr = (流速 + 导向速度) Δt + √(2D Δt) Z</code>，Z 是两个独立标准正态数。每步 0.01，导向朝向估计目标，定位偏差仅改变瞄准点。每段路径检测最早相交的目标圆、非目标圆或外边界。到 t = 2 仍未接触的计作未决。两组初值与随机增量逐粒子配对。</p><p>这里没有模拟实际机器人、血流、细胞、药物、免疫或材料，也没有组织作用或修复模型。输运与平衡仅共用评测思路。命中与误达既不能等同于疗效与毒性，也不能拿来选择治疗方案。</p>',
 '<h3>03　A first question for micro and nanorobotics</h3><p>Can an abstract particle reach a region? In a separate dimensionless square, <code>Δr = (flow + steering) Δt + √(2D Δt) Z</code> with independent standard normals and step 0.01. Steering points at a potentially biased estimate of the target. Each segment is tested for the first disk or boundary contact. No contact by t = 2 counts as open. Arms use paired initial locations and increments.</p><p>No actual robots, blood flow, cells, drugs, immunity, materials or tissue repair. Transport and balance share only an evaluation approach. Hits and off-target contacts do not establish efficacy or toxicity and cannot guide treatment.</p>');
 const refs=[['https://www.nature.com/articles/s41586-023-06094-5','Lorach et al. · Nature (2023)'],['https://doi.org/10.1038/srep46721','Monaco et al. · Scientific Reports (2017)'],['https://pmc.ncbi.nlm.nih.gov/articles/PMC10842449/','Margin of stability'],['https://doi.org/10.1038/s41565-023-01577-y','Nature Nanotechnology (2024)'],['https://www.fda.gov/regulatory-information/search-fda-guidance-documents/assessing-credibility-computational-modeling-and-simulation-medical-device-submissions','FDA · Model credibility (2023)']];
 $('methods').innerHTML=(tab===2?nano:cue+body)+T('<h3>证据与用途</h3><p>本页用于找出策略反例和检查计算。下列文献仅作背景，不是校准数据。通过算例不代表真实世界有效。点击文献将访问外部网站。</p>','<h3>Evidence and use</h3><p>For finding policy counterexamples and checking computation only. These sources provide context, not calibration. Simulation does not establish effectiveness. Links open external sites.</p>')+'<p>'+refs.map(a=>'<a href="'+a[0]+'" target="_blank" rel="noopener noreferrer">'+a[1]+'</a>').join('　 ·　 ')+'</p>';
}
build();
