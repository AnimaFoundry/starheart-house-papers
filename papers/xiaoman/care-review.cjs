// XM-CARE-03-R1. Uses genuine story button events, the app and the current copy.
// Runs without a real mic, browser speech, network, packages, or private input.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const base=path.resolve(process.argv[2]||__dirname);
const read=f=>fs.readFileSync(path.join(base,f),'utf8');
const html=read('index.html');
const scripts=['language.js','voice.js','modes.js','app.js','letter.js'];
const source=scripts.map(read);
const results=[];
function test(locale,name,fn){
 try{fn();results.push([locale,name,true]);console.log('PASS',locale,name)}
 catch(e){results.push([locale,name,false]);console.log('FAIL',locale,name,e.message.split('\n')[0])}
}
function make(en,phone=false){
 const elements={},voices=[],handlers={},rec=[];
 function node(id){
  return elements[id]||={id,hidden:false,dataset:{},attrs:{},on:{},querySelectorAll(){return []},focus(){},scrollIntoView(){},
   setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this.on[k]=f},showModal(){this.open=true},close(){this.open=false}};
 }
 node('frame').hidden=true;
 const tabs=['care','peer','ai'].map(m=>{const b=node('tab-'+m);b.dataset.do='select-'+m;return b});
 node('modes').querySelectorAll=()=>tabs;
 const document={body:node('body'),hidden:false,documentElement:{},querySelector(){return {lastChild:{}}},querySelectorAll(){return []},
  getElementById:node,addEventListener(k,f){handlers[k]=f}};
 class Mic{constructor(){rec.push(this)}start(){this.onstart()}abort(){this.stopped=true;this.onend()}}
 class Say{constructor(t){this.text=t}}
 const window={scrollTo(){},SpeechRecognition:Mic,isSecureContext:true,addEventListener(){},SpeechSynthesisUtterance:Say,
  speechSynthesis:{getVoices(){return []},cancel(){},speak(x){voices.push(x.text);x.onend()}}};
 const location={search:'?lang='+(en?'en':'zh')+(phone?'&phone=1':''),pathname:'/lab/xiaoman/'};
 const context=vm.createContext({window,location,document,URLSearchParams,history:{replaceState(){}},SpeechSynthesisUtterance:Say,
  clearTimeout(){},setTimeout(){},setInterval(){}});
 const run=s=>vm.runInContext(s,context);
 source.forEach(run);
 function story(cmd){
  if(cmd==='return'){node('back-letter').on.click();return}
  assert(!node('letters').hidden);
  const target={dataset:{try:cmd},focus(){},scrollIntoView(){}};
  node('letters').on.click({target:{closest:()=>target}});
 }
 function tap(...actions){
  for(const a of actions){
   if(!['face','select-peer','select-ai','select-care'].includes(a))assert(node('actions').innerHTML.includes('data-do="'+a+'"'),'missing button '+a);
   handlers.click({target:{closest:()=>({dataset:{do:a}})}});
  }
 }
 function scoped(audible=true){
  const label=node('peer-scope'),pat=en?/refresh.*close.*new invitation/i:/刷新.*关闭.*重新邀请/;
  assert(!label.hidden&&pat.test(label.textContent||''),'scope not visible');
  if(audible)assert(pat.test(voices.at(-1)||''),'missing spoken scope');
 }
 function privacy(){
  assert.equal(rec.length,0,'mic requested');
  assert(run('!mic&&!ready&&!reader'));
  if(en)for(const v of voices)assert(!/[一-鿿]/.test(v),'English speech contains Chinese');
 }
 return {node,run,story,tap,scoped,privacy,rec,voices};
}
for(const en of [false,true]){
 const locale=en?'en':'zh';
 const check=(name,fn)=>test(locale,name,fn);
 const letter=html.split('<article class="letter" lang="'+(en?'en':'zh-CN')+'">')[1].split('</article>')[0];
 check('letter, mutual consent and session limit',()=>{
  assert(letter.includes(en?'I hope that one day':'我盼着有一天'));
  assert(letter.includes(en?'Both people must agree':'双方都愿意'));
  assert(letter.includes(en?'Refreshing or closing':'刷新或关闭'));
  assert(letter.includes(en?'No contact details are saved':'不保存联系方式'));
 });
 check('founding wish, dignity and spring',()=>{for(const t of en?['Decades from now','fundamental human right','Because it feels like spring.']:['几十年后','基本人权','因为那是春天的感觉。'])assert(letter.includes(t),t)});
 for(const from of ['initial','math','garden']){
  check('care entry from '+from,()=>{
   const a=make(en);
   if(from!=='initial'){a.story(from);assert.equal(a.run('page'),from);a.tap('hang');a.story('return')}
   const n=a.voices.length;
   a.story('phone');
   assert.equal(a.run('mode'),'peer','selected '+a.run('mode'));
   assert(a.run("state==='home'&&!connected&&!playing&&!mic"));
   assert(!a.node('modes').hidden&&a.node('tab-peer').attrs['aria-pressed']==='true');
   assert.equal(a.node('face').attrs['aria-label'],en?'Call Ms Chen':'打给陈阿姨');
   assert.equal(a.voices.length,n,'unexpected audio');
   a.privacy();a.tap('face');assert(a.run("peer()&&state==='call'&&connected"));a.privacy();
  });
 }
 check('phone only, no automatic call or mic',()=>{const a=make(en,true);assert(a.node('letters').hidden&&!a.node('frame').hidden);assert(a.run("peer()&&state==='home'&&!connected&&!playing"));a.privacy()});
 check('invite and read before acceptance',()=>{
  const a=make(en);a.story('peer');a.tap('add');a.scoped();a.tap('yes');a.scoped();a.tap('face');a.scoped();assert(a.run("state==='inbox'&&!friend.some(Boolean)"));a.privacy();
 });
 check('accepted callback, visible and spoken scope through hang-up',()=>{
  const a=make(en);a.story('peer');a.tap('add','yes','answer');a.scoped();assert(a.run("state==='call'&&person===0&&friend.every(Boolean)"));
  a.tap('add');a.scoped();a.tap('hang');a.scoped();assert(!/下次还能找到|You can call this peer again\./.test(a.node('line').textContent));a.privacy();
 });
 check('same document redial, fresh document reset',()=>{
  const a=make(en);a.story('peer');a.tap('add','yes','answer','hang','call');assert(a.run("state==='call'&&friend[person]"));
  const b=make(en);b.story('peer');assert(b.run("state==='call'&&!friend.some(Boolean)"));assert(b.node('actions').innerHTML.includes(en?'Invite peer':'加为聊友'));a.privacy();b.privacy();
 });
 check('home, voice sample and same-page return keep scope',()=>{
  const a=make(en);a.story('peer');a.tap('add','yes','answer','hang','home');a.scoped(false);a.tap('face');a.scoped();
  a.run("dispatch('natural')");a.scoped(false);a.tap('hang');a.story('return');a.story('phone');a.scoped(false);a.privacy();
 });
 for(const where of ['call','end']){
  for(const decision of ['cancel','decline']){
   check(where+' '+decision+' keeps both unpaired',()=>{
    const a=make(en);a.story('peer');if(where==='end')a.tap('hang');a.tap('add');if(decision==='decline')a.tap('yes');
    a.tap('back');assert(a.run("!friend.some(Boolean)&&person===0"));assert.equal(a.run('state'),where);assert(a.node('actions').innerHTML.includes(en?'Invite peer':'加为聊友'));a.privacy();
   });
  }
 }
 check('decline distinguished from sender cancellation',()=>{
  const a=make(en);a.story('peer');a.tap('add','back');const first=a.node('line').textContent;
  a.tap('add','yes','back');assert.notEqual(first,a.node('line').textContent);assert(a.node('line').textContent.includes(en?'declined':'先不加'));a.privacy();
 });
 check('ordinary incoming call does not create a peer',()=>{const a=make(en,true);a.run("dispatch('incoming')");a.tap('answer');assert(a.run("connected&&!friend.some(Boolean)"));a.privacy()});
 check('explicit quiet stops mock mic and speech',()=>{const a=make(en);a.story('garden');a.run("dispatch('enable')");assert(a.run('mic&&ready'));let n=a.voices.length;a.tap('silence');assert(a.run("page==='quiet'&&!mic&&!playing"));assert(a.rec[0].stopped);assert.equal(a.voices.length,n)});
}
test('both','no app storage or direct audio/network upload API',()=>{
 assert(!/localStorage|sessionStorage|indexedDB|document\.cookie|navigator\.sendBeacon|\bfetch\s*\(|XMLHttpRequest|WebSocket|MediaRecorder|\.getUserMedia\(/.test(source.join('\n')));
});
const failed=results.filter(x=>!x[2]).length;
console.log('XM-CARE-03-R1',results.length-failed,'passed,',failed,'failed,',results.length,'total. Synthetic DOM and speech mocks only.');
if(failed)process.exitCode=1;
