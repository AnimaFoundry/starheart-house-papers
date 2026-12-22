'use strict';
const $=id=>document.getElementById(id), S=window.speechSynthesis, R=window.SpeechRecognition||window.webkitSpeechRecognition;
if(english){
 document.documentElement.lang='en';document.title='Xiaoman · AnimaFoundry';
 document.querySelector('.brand').lastChild.nodeValue='Xiaoman';
 $('help').textContent='Help';
 $('modes').setAttribute('aria-label','Choose a call partner');
 for(const b of document.querySelectorAll('#modes button,footer button'))b.textContent=tr(b.textContent);
}
const icon=kind=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+({
 phone:'<path fill="currentColor" stroke="none" d="M5 2h3q1 0 1.3 1l1 4Q11 8 10 9l-1.7 1.7q1.5 3.1 5.2 5.1L15 14q1-1 2-.6l4 1Q22 15 22 16v3q0 3-3 3Q4 20 2 5q0-3 3-3Z"/>',
 hang:'<path fill="currentColor" stroke="none" d="M1 13c3-8 19-8 22 0q1 2-1 3l-4 .8q-1 .2-1.5-1l-.6-3q-4-1.2-8 0l-.5 3q-.4 1.2-1.5 1L2 16q-2-1-1-3Z"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M9 22h6"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
 mail:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',
 plus:'<path d="M5 12h14M12 5v14"/>'
}[kind]||'')+'</svg>';
const btn=(action,label,cls='soft',symbol='')=>'<button data-do="'+action+'" class="'+cls+'">'+(symbol?icon(symbol):'')+tr(label)+'</button>';
const pair=(a,b)=>'<div class="split">'+a+b+'</div>';
const contacts=['陈阿姨','周老师'], friend=[false,false], dialog=$('dialog');
let person=0,state='home',panel='',started=0,mic=false,ready=false,reader=null,retry=0,restarts=[],intro=false;
let caption='',playing=false,last='',armed=0,lastHeard=0,slow=false,quiet=false,bright=false,youth=false,topic=-1;
let sound=null,notes=[],serial=0,timer,utterance,prior='home',previousPerson=0,connected=false;
if(S)S.getVoices();
// Invitation state lives only in this document. Keep its limit visible even during a topic or voice preview.
const peerScope='聊友关系仅限本页。刷新或关闭后，要重新邀请。';
const withScope=t=>tr(t)+(english?' ':'')+tr(peerScope);
const name=whoLabel, elapsed=()=>Math.floor((Date.now()-started)/1000);
const two=n=>String(n).padStart(2,'0');
const clock=()=>{if(state==='call'&&page!=='urgent')$('status').textContent=tr('模拟通话 · ')+two(Math.floor(elapsed()/60))+':'+two(elapsed()%60)};
setInterval(clock,1000);
function notice(t=''){$('notice').textContent=tr(t)}
function render(){
 document.body.dataset.state=state;
 document.body.dataset.mode=mode;document.body.dataset.page=page;
 $('modes').hidden=state!=='home';
 for(const b of $('modes').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.do==='select-'+mode?'true':'false');
 $('identity').textContent=describe();
 const calling=state==='call', invitation=state==='inbox', adding=state==='request', end=state==='end';
 const who=name(),saved=peer()&&friend[person];
 const scope=$('peer-scope');
 scope.hidden=!(peer()&&page!=='urgent'&&(adding||invitation||(saved&&['home','call','end'].includes(state))));
 scope.textContent=scope.hidden?'':tr(peerScope);
 $('name').textContent=page==='urgent'?'请直接求助':['garden','future','faith','bless'].includes(page)?'芳草之地':page==='quiet'?'安静陪伴':who;
 $('face').hidden=page==='urgent'||page==='quiet';
 $('face').className='face '+mode+(peer()&&person?' man':'')+(playing?' talking':'')+(bright?' beauty':'');
 $('face').setAttribute('aria-label',tr(playing?'停止播放':calling?'打开小满服务':invitation?'听来信':adding?'听邀请':end?'再打一次':'打给'+who));
 $('emblem').innerHTML=playing?icon('stop'):calling?'<span class="wave"><i></i><i></i><i></i><i></i><i></i></span>':icon(invitation||adding?'mail':'phone');
 const label=mic?(ready?'语音已开':'正在开启语音'):'开启语音';
 const listening=mic&&ready;
 $('status').textContent=({home:saved?'本页模拟聊友':'陪伴电话体验',end:'模拟通话已结束',request:'模拟邀请 · 不会发给真人',inbox:'对方视角 · 模拟来信',incoming:'模拟来电'})[state]||'模拟通话';
 clock();
 const text={home:listening?'试着说“小满，打电话”':'点一下照片，就能打电话',call:listening?'说“小满，来个话题”':'想听点什么？点一下照片',end:saved?'你们已是模拟聊友，可以在这页再拨。':'想试着邀请对方做聊友吗？',request:'“愿意和我做聊友吗？”',inbox:'您愿意做聊友吗？可以同意，也可以拒绝。',incoming:'想和您聊一会儿'};
 if(!peer()){
  text.home=listening?'试着说“小满，打电话”':'点一下头像，试试通话';
  text.end='想再打一次吗？';
  text.call=bot()?'想学点什么？可以从分数开始。':'您想聊聊，还是只想有人听？';
 }
 if(connected&&page==='base'&&peer())text.call=listening?'说“小满，用我的原声”':'点“选音色”试听不同声音';
 if(!caption&&page==='quiz')text.call=quizzes[quizIndex].prompt;
 if(!caption&&page==='tree')text.call='麦克风已关。请勿透露隐私。';
 if(!caption&&page==='practice')text.call=drills[stage];
 $('line').textContent=caption||text[state];
 const voice=btn(mic?'off':'consent',mic?(ready?'语音已开 · 关闭':'取消开麦'):label,mic?'outline':'primary','mic');
 const service=btn(playing?'stop':'menu',playing?'停止播放':'叫小满','soft',playing?'stop':'');
 const hang=btn('hang','挂断','danger','hang');
 let actions='';
 if(state==='home')actions=voice;
 if(calling){
   const actionsBottom=pair(service,hang);
   actions=extra()+actionsBottom+voice;
   if(page==='quiet')actions=extra()+hang;
   if(page==='tree'||page==='comfort'||page==='practice')actions=extra()+pair(btn('finish','返回'),hang);
   if(page==='urgent'){actions=btn('repeat','再听一遍')+btn('home','退出提示','primary');$('status').textContent='演示版 · 无急救服务'}
   if(page==='result')actions=extra()+hang+voice;
   if(page==='math'||page==='quiz')actions=extra()+pair(playing?btn('stop','停止播放'):btn('finish','下课'),hang)+voice;
 }
 if(playing&&state==='home'&&caption)actions=btn('stop','停止播放','soft','stop')+voice;
 if(end)actions=(!peer()||saved?btn('call','再打一次','primary','phone'):btn('add','加为聊友','primary','plus'))+btn('home','回到首页','soft');
 if(adding)actions=btn('yes','发送邀请','primary','mail')+btn('back','算了','soft');
 if(invitation)actions=btn('answer','同意并回拨','primary','phone')+btn('back','先不加','soft');
 if(state==='incoming')actions=btn('answer','接听','primary','phone')+btn('back','先不接','outline');
 if(!calling&&state!=='home'&&mic)actions+=btn('off',label+' · 关闭','text');
 if(english)for(const id of ['name','identity','status','line'])$(id).textContent=tr($(id).textContent);
 if($('actions').innerHTML!==actions)$('actions').innerHTML=actions;
}
function sheet(type,title,content,close='返回'){
 panel=type;$('title').textContent=tr(title);$('body').innerHTML=content;$('close').textContent=tr(close);
 if(english)for(const p of $('body').querySelectorAll('p'))if(!p.children.length)p.textContent=tr(p.textContent);
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function hide(){panel='';if(dialog.open)dialog.close()}
function enableAudio(){
 try{if(!sound)sound=new(window.AudioContext||window.webkitAudioContext)();if(sound.state==='suspended')sound.resume().catch(()=>{})}catch{}
}
function tone(f,at,duration,gain=.065,hum=false){
 if(!sound)return;
 const start=sound.currentTime+at;
 const osc=sound.createOscillator(),amp=sound.createGain();
 osc.type=hum?'triangle':'sine';osc.frequency.value=f;
 amp.gain.setValueAtTime(0,start);amp.gain.linearRampToValueAtTime(gain*(quiet?.45:1),start+.035);
 amp.gain.exponentialRampToValueAtTime(.0001,start+duration);
 osc.connect(amp);amp.connect(sound.destination);osc.start(start);osc.stop(start+duration+.02);
 notes.push(osc);osc.onended=()=>{notes=notes.filter(x=>x!==osc);amp.disconnect();osc.disconnect()};
}
function cue(up=true){tone(up?523:659,0,.19);tone(up?659:440,.14,.26)}
function cancel(){
 serial++;clearTimeout(timer);playing=false;
 if(S)S.cancel();utterance=null;
 for(const osc of notes){try{osc.stop()}catch{}}notes=[];
}
function speak(t,remember=true,finish=null){
 cancel();if(remember)last=t;const token=serial;
 const original=t;
 t=tr(t);if(bot())t=(english?'I am an AI. ':'我是人工智能。')+t;
 playing=true;render();
 const done=()=>{if(serial!==token||!playing)return;clearTimeout(timer);playing=false;utterance=null;render();if(finish)finish()};
 if(!S||!window.SpeechSynthesisUtterance){notice('这台设备不能朗读，请看文字。');done();return}
 const u=utterance=new SpeechSynthesisUtterance(t);
 u.lang=english?'en-US':'zh-CN';u.rate=slow?.69:.9;u.volume=quiet?.42:1;u.pitch=youth?1.16:1;
 const demoTone=peer()&&state==='call'&&page==='base'&&(original.startsWith('模拟接通')||original.includes('示范。'));
 if(demoTone){
  const male=toneChoice==='male'||(toneChoice==='auto'&&person===1);
  u.pitch=toneChoice==='natural'?1:male?.91:1.18;
  if(toneChoice!=='natural')u.rate*=1.05;
 }
 const voices=S.getVoices().filter(v=>english?/^en/i.test(v.lang):/^zh[-_]CN/i.test(v.lang));const v=voices.find(v=>v.localService)||voices[0];if(v)u.voice=v;
 if(demoTone&&toneChoice!=='natural'){
  const which=toneChoice==='male'||(toneChoice==='auto'&&person===1)?/david|daniel|alex$|guy|james|tom$|yunxi|yunjian|kangkang|yunyang|yunze|yunfeng|li-mu|li mu/i:/samantha|karen|zira|ava|jenny|xiaoxiao|xiaoyi|huihui|tingting|ting-ting|yaoyao/i;
  const match=voices.find(x=>which.test(x.name));if(match)u.voice=match;
 }
 u.onend=done;u.onerror=()=>{if(token!==serial)return;notice('未能朗读，请检查中文语音。');done()};
 timer=setTimeout(done,Math.max(7000,t.length*620));S.speak(u)
}
function playSong(){
 cancel();enableAudio();last='♪';caption='小满轻哼《窗前的风》';playing=true;render();
 if(!sound||sound.state==='closed'){notice('此浏览器不能播放小曲。');playing=false;render();return}
 const tune=[[0,2],[4,1],[7,1],[9,3],[7,1],[4,2],[2,2],[0,3],[-3,1],[0,2],[2,1],[4,1],[7,3],[4,1],[2,2],[-3,2],[0,4]];
 let at=.04;
 for(const [semitone,beats] of tune){
  const f=220*2**(semitone/12),len=beats*.355;
  for(const [harmonic,g]of [[1,.14],[2,.065],[3,.023],[4,.01]]){
   const o=sound.createOscillator(),env=sound.createGain(),time=sound.currentTime+at;
   o.frequency.value=f*harmonic;
   for(let k=0;k<len*20;k++)o.detune.linearRampToValueAtTime(11*Math.sin(k*1.5),time+k*.05);
   env.gain.setValueAtTime(.0001,time);env.gain.linearRampToValueAtTime(g*(quiet?.42:1),time+.09);env.gain.linearRampToValueAtTime(.75*g*(quiet?.42:1),time+len-.1);env.gain.exponentialRampToValueAtTime(.0001,time+len);
   o.connect(env);env.connect(sound.destination);o.start(time);o.stop(time+len);notes.push(o);
  }at+=len;
 }
 timer=setTimeout(()=>{playing=false;caption='';notes=[];render()},at*1000+50)
}
function disable(){
 mic=ready=intro=false;clearTimeout(retry);armed=0;
 const r=reader;reader=null;if(r){try{r.abort()}catch{}}
}
function failed(){
 disable();cancel();hide();caption='语音没能开启，请直接点照片或按钮。';render();speak(caption,false);
}
function listen(){
 if(!mic||document.hidden||reader)return;
 restarts=restarts.filter(t=>Date.now()-t<15000);
 if(restarts.length>=5){failed();return}restarts.push(Date.now());
 try{
  const r=reader=new R();r.lang=english?'en-US':'zh-CN';r.interimResults=false;r.continuous=true;r.maxAlternatives=1;
  r.onstart=()=>{
   if(reader!==r)return;
   ready=true;render();
   if(intro){intro=false;caption='';guide()}else if(!playing){cue()}
  };
  r.onresult=e=>{
   if(!mic||reader!==r||document.hidden)return;
   for(let i=e.resultIndex;i<e.results.length;i++){
    if(!e.results[i].isFinal)continue;
    const text=e.results[i][0].transcript;
    const a=(english?englishCommand:decode)(text,Date.now()<armed,playing);
    if(!a)continue;
    if(a==='call'){
     const recipient=text.match(/陈阿姨|周老师/);
     if(recipient&&['home','end'].includes(state)){mode='peer';person=contacts.indexOf(recipient[0])}
    }
    if(playing&&a==='unknown')continue;
    if(playing&&a==='wake')continue;
    if(playing&&utterance&&utterance.text.replace(/[，。！？、,.!?\s～~：:]/g,'').includes(text.replace(/[，。！？、,.!?\s～~：:]/g,''))&&!['off','stop','hang'].includes(a))continue;
    if(Date.now()-lastHeard<500&&!['off','stop','hang','urgent'].includes(a))continue;
    lastHeard=Date.now();armed=0;dispatch(a,true);break
   }
  };
  r.onerror=e=>{if(reader===r&&e.error!=='no-speech')failed()};
  r.onend=()=>{if(reader!==r)return;reader=null;ready=false;render();if(mic&&!document.hidden)retry=setTimeout(listen,500)};
  r.start()
 }catch{failed()}
}
const topics=['如果带老朋友去吃一顿早饭，您会带他去哪家店？','小时候，您家窗外常听见什么声音？','有没有一首歌，一响起来您就知道是谁唱的？','这两天，有什么小事情让您开心了？','要是一起养一盆花，您想养什么？'];
function guide(){
 if(english){
  const prompt=state==='home'?'This is a demo. Say Helper, then call a peer, call a listener, or call the AI.':bot()?'Try saying Helper, teach me math. Say Helper, hang up to end the call.':peer()?'Say Helper, then invite peer, weather, or hang up.':'Say Helper, then the Meadow, or hang up.';
  speak(prompt,false,()=>{if(ready)cue()});return
 }
 const hints={home:'这是模拟电话。先叫小满，再说找客服、找同龄人、找人工智能，或者打电话。',call:'通话演示中。喊一声小满，接着说，来个话题，播新闻，报天气，唱个曲儿，或者挂断。',request:'喊一声小满，再说确认发送，或者取消。',inbox:'现在换到收信人的一边。喊一声小满，再说听来信，同意并回拨，或先不加。',end:'已经挂断。',incoming:'模拟来电。喊一声小满，再说接听，或不接。'};
 if(bot())hints.call='您可以叫小满，再说学数学、考考我、芳草之地，或挂断。';
 if(mode==='care')hints.call='这是模拟客服。叫小满，再说树洞、芳草之地或挂断。';
 speak(hints[state],false,()=>{if(ready)cue()})
}
function offerMic(){
 const ok=!!R&&window.isSecureContext;
 if(english){
  sheet('consent','Voice control',ok?'<p>While voice is on, your browser may send nearby speech to a cloud service. Ask others first. Say “Helper, mic off” to stop. Leaving this page turns it off.</p>'+btn('enable','Agree and enable','primary','mic'):'<p>This browser cannot recognize speech here. You can still use all the buttons.</p>','Back');
  speak(ok?'The browser may send nearby speech to a cloud service. Choose agree and enable to continue.':'Please use the buttons on this device.',false);return
 }
 sheet('consent',ok?'用声音操作':'这台设备请用点按',ok?
 '<p>开启后，网页会持续听语音指令。浏览器可能把听到的声音发往云端识别。请先征得身边人的同意。</p><p>说“小满，休息吧”就能关麦。挂断或离开页面也会关麦。</p>'+btn('enable','同意，开启语音','primary','mic'):
 '<p>当前浏览器无法识别语音。点照片试拨，通话中点“叫小满”选择服务。</p>'+btn(state==='call'?'menu':'call',state==='call'?'叫小满':'试拨电话','primary'), '暂不开启');
 speak(ok?'开启后，浏览器可能把周围声音交给云端识别。请先征得身边人的同意。愿意的话，请点同意开启语音。':'这里暂时不支持语音识别，请用按钮。',false);
}
function endCall(){
 disable();cancel();hide();notice();caption='';state='end';resetMode();connected=false;render();cue(false);
 const goodbye='电话已挂断，麦克风已关闭。';
 speak(peer()&&friend[person]?withScope(goodbye):goodbye,false)
}
function begin(callback=false){
 resetMode();state='call';started=Date.now();connected=true;caption='';render();cue();
 if(bot()){sayLine('这里是预设对话。想学分数，做两道题，还是听句祝福？',true,()=>{if(ready)cue()});return}
 if(!peer()){sayLine('客服演示，没有真人接听。可以试试树洞，或去芳草之地。',true,()=>{if(ready)cue()});return}
 const line=friend[person]?'又见面啦，今天想聊点什么？':person?'你好，我是周老师。想跟你聊聊老上海。':'你好呀，我是陈阿姨。咱们聊聊吧。';
 const greeting='模拟接通。年轻声示范。'+line;
 const message=callback?withScope('双方同意，已模拟回拨。'):friend[person]?withScope(greeting):greeting;
 speak(message+(ready?(english?' Say Helper, then news, sing, or hang up.':'喊小满，可以听新闻、听曲儿，或者挂断。'):''),true,()=>{if(ready)cue()})
}
function goHome(){
 hide();cancel();state='home';resetMode();connected=false;caption='';notice();render();
}
function dispatch(a,spoken=false){
 if(!spoken){enableAudio();armed=0}
 if(actionMode(a))return;
 if(a==='face')a=playing?'stop':state==='call'?'menu':state==='inbox'||state==='request'?'read':state==='incoming'?'answer':'call';
 if(a==='back'&&panel){hide();cancel();render();return}
 if(a==='consent'){cancel();offerMic();return}
 if(a==='enable'){
  hide();cancel();notice();caption='';mic=true;intro=true;restarts=[];render();listen();return
 }
 if(a==='off'){hide();cancel();disable();notice();caption='麦克风已关闭';render();cue(false);return}
 if(a==='stop'){cancel();hide();if(page==='base')caption='';render();return}
 if(a==='hang'&&(connected||state==='incoming'||state==='inbox'||state==='request')){
  if(state==='inbox')person=previousPerson;
  endCall();return
 }
 if(a==='wake'){hide();caption='我在，请说。';speak(caption,false,()=>{if(mic){armed=Date.now()+10000;cue()}});return}
 if(a==='help'&&spoken){hide();guide();return}
 if(a==='help'){
  cancel();render();
  sheet('help','想做什么？',btn('guide','听一遍用法','primary')+btn('menu','叫小满')+
  (peer()&&state==='home'?pair(btn('next','换个人'),btn('incoming','试接电话')):'')+
  (peer()&&(state==='call'||state==='end')&&!friend[person]?btn('add','加为聊友'):'')+
  btn(mic?'off':'consent',mic?'关闭麦克风':'开启语音')+btn('settings','声音和照片')+btn('about','了解演示版','text'));return
 }
 if(a==='guide'){
  hide();caption='';if(english&&!mic){speak('Select a partner. Tap the portrait to try a call. You can use the buttons without a microphone.',false);return}if(mic)guide();else speak(state==='home'?'这是模拟电话。点照片打电话。想用声音操作，点下方的开启语音，并按提示同意。':'这是模拟电话。点绿色按钮继续，点返回可以取消。通话时点挂断就能结束。',false);return
 }
 if(a==='settings'){
  sheet('settings','声音和照片',btn('speed',slow?'恢复正常语速':'说慢一点')+btn('vol',quiet?'恢复正常音量':'声音轻一点')+(peer()&&state==='call'?btn('sound','我的音色'):'')+btn('light',bright?'恢复原照':'照片柔光')+'<p>只影响演示照片和合成声音。不会打开摄像头。</p>');return
 }
 if(a==='about'&&english){
  sheet('about','About Xiaoman · 0.3.1','<p>Every call and invitation runs on one device. Refreshing or closing this page clears demo peers. No contact details are saved. All portraits are synthetic. The AI has scripted responses. No counselor, live peer or emergency service is connected.</p><p>Voice recognition may send audio to your browser’s provider. Please avoid private information. Quiet mode turns off the microphone.</p><details><summary>Voice examples</summary><p>Say “Helper” and a command such as “call a listener”, “call a peer”, “call the AI”, “teach me math”, “quiz me”, “the Meadow”, “sit quietly”, “stop”, “hang up” or “mic off”.</p></details><details><summary>Sample media</summary><p>Archived Shanghai weather from December 22, 2026, an original synthesized tune and a <a href="https://www.shanghai.gov.cn/nw17239/20261216/e62694e872bc4dcba8d92ad42ab65f18.html">December 16 news item</a>.</p></details><a href="/en/?sample=voice#choice">What if a word is dropped?</a><a href="xiaoman-source.zip" download>Download the code</a><a href="https://github.com/AnimaFoundry/starheart-house-papers/tree/main/papers/xiaoman">Source and tests on GitHub</a><a href="?lang=zh">中文</a><a href="/en/lab/">AnimaFoundry Lab</a>');return
 }
 if(a==='about'){
  sheet('about','小满电话 · 0.3.1','<p>人物为合成头像，全部通话均为单机模拟。聊友关系仅在本页有效，刷新或关闭后清除。这里不保存联系方式。客服和聊友无人接听，AI 使用预设内容。不会拨打急救电话。</p><p>语音可能交给浏览器的云端服务处理。树洞入口会关麦。请勿在演示中讲述隐私。没有保密或救援承诺。</p><p>开启语音后，请保持页面在前台。可说“小满，休息吧”关闭麦克风。它不能联系家人、求助或代替照护。</p><details><summary>可用的语音指令</summary><p>没有按钮焦点时，可按空格键试拨、接听或挂断。语音模式下先叫“小满”，再说找客服、找同龄人、找人工智能、学数学、考考我、换个例子、芳草之地、听句祝福、静静陪我、用我的原声、打电话、换个人、模拟来电、接听、拒绝、加好友、确认发送、听来信、同意并回拨、取消、挂断、帮助、说慢点、轻点、报天气、播新闻、唱个曲儿、来个话题、再说一遍、停一下、休息吧。语音识别可能出错，随时可以手动停止。</p></details><details><summary>内容来源与志愿试用</summary><p>新闻来自<a href="https://www.shanghai.gov.cn/nw17239/20261216/e62694e872bc4dcba8d92ad42ab65f18.html" target="_blank" rel="noopener noreferrer">上海市政府网站 2026 年 12 月 16 日的宝山文旅报道</a>。天气取自 2026 年 12 月 22 日上海天气快照。小曲为原创合成音。</p><p>试用时请先介绍模拟性质。让体验者自己选择开始、暂停和结束，不记录谈话内容。目前没有真人匹配或报名服务。</p></details><a href="/?sample=voice#choice">试试漏掉一个「别」字</a><a href="xiaoman-source.zip" download>下载原型源码包</a><a href="https://github.com/AnimaFoundry/starheart-house-papers/tree/main/papers/xiaoman">GitHub · 公开源码与测试</a><a href="/lab/">返回 AnimaFoundry 实验室</a><a href="?lang=en">English</a>');return
 }
 if(a==='menu'){
  cancel();render();
  sheet('menu','叫小满',pair(btn('topic','找话题'),btn('news','听新闻'))+pair(btn('weather','听天气'),btn('song','听小曲'))+
   (peer()&&state==='call'&&!friend[person]?btn('add','加为聊友'):'')+btn(mic?'off':'consent',mic?'关闭麦克风':'开启语音','outline','mic'));return
 }
 hide();cancel();notice();caption='';
 if(a==='home'){goHome();return}
 if(a==='back'){
  if(state==='end'){goHome();return}
  if(state==='request'||state==='inbox'){
   const declined=state==='inbox';
   if(declined)person=previousPerson;
   state=prior;caption=declined?'对方选择了先不加。':'已取消邀请';render();speak(caption,false);return
  }
  if(state==='incoming'){goHome();speak('已拒接。',false);return}
  render();return
 }
 if(a==='call'&&['home','end'].includes(state)){begin();return}
 if(a==='incoming'&&state==='home'){state='incoming';render();speak(name()+'的模拟来电。想接请说接听，不想接就说不接。',false,()=>{if(ready){armed=Date.now()+15000;cue()}});return}
 if(a==='next'&&['home','end'].includes(state)){person=1-person;state='home';render();speak('现在是'+name()+'。',false);return}
 if(a==='add'&&['home','call','end'].includes(state)&&!friend[person]){
  prior=state;previousPerson=person;state='request';render();speak(withScope('给'+name()+'发一封聊友邀请吗？请说确认发送，或者取消。'),false,()=>{if(ready){armed=Date.now()+15000;cue()}});return
 }
 if(a==='yes'&&state==='request'){
  person=1-previousPerson;state='inbox';render();speak(withScope('现在模拟收信人。'+name()+'想和您做聊友。请说同意并回拨，或先不加。'),false,()=>{if(ready){armed=Date.now()+15000;cue()}});return
 }
 if(a==='read'&&['inbox','request'].includes(state)){caption='“愿意和我做聊友吗？”';speak(withScope('愿意和我做聊友吗？'));return}
 if(a==='answer'&&['inbox','incoming'].includes(state)){
  const accepted=state==='inbox';
  if(accepted){friend[previousPerson]=true;friend[person]=true;person=previousPerson}
  begin(accepted);return
 }
 if(a==='repeat'&&last){if(last==='♪'){if(bot())sayLine('再哼一遍。',false,playSong);else playSong();return}caption=last;speak(last);return}
 if(a==='song'){if(bot()){sayLine('这一小段叫窗前的风。',false,playSong)}else playSong();return}
 if(a==='topic'){topic=(topic+1)%topics.length;caption=topics[topic]}
 else if(a==='weather')caption='天气示例。2026 年 12 月 22 日傍晚，上海阴，气温 8 摄氏度。';
 else if(a==='news')caption='新闻回放。2026 年 12 月 16 日，上海宝山推荐两条冬游路线。顾村公园一千多株蜡梅，春节前后正值花期。';
 else if(['slow','normal','speed'].includes(a)){slow=a==='speed'?!slow:a==='slow';caption=slow?'好，我慢慢说。':'已恢复正常语速。'}
 else if(['quiet','loud','vol'].includes(a)){quiet=a==='vol'?!quiet:a==='quiet';caption=quiet?'好，我轻一点。':'已恢复正常音量。'}
 else if(a==='pitch'){youth=!youth;caption=youth?'这是轻快的声音。':'这是原来的声音。'}
 else if(a==='light'){bright=!bright;caption=bright?'已打开照片柔光。':'已恢复原照。'}
 else if(a==='hang'){disable();caption='麦克风已关闭。'}
 else if(a==='add'&&friend[person]){caption='你们已是本页的模拟聊友。';speak(withScope(caption));return}
 else caption='没听明白。请再说一次，或说“小满，帮助”。';
 speak(caption,!['unknown','light','pitch','vol','speed','off','hang'].includes(a));
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-do]');if(b)dispatch(b.dataset.do)});
dialog.addEventListener('cancel',e=>{e.preventDefault();dispatch('back')});
function leave(){disable();cancel();hide();caption='';state='home';resetMode();connected=false;notice();render()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});
window.addEventListener('pagehide',leave);
render();
// A large external switch mapped to Space can start or end a simulated call.
document.addEventListener('keydown',event=>{
 if($('frame').hidden||event.code!=='Space'||dialog.open||event.altKey||event.ctrlKey||event.metaKey||event.target.closest('button,a,input,summary'))return;
 event.preventDefault();if(event.repeat)return;
 const keyAction={home:'call',call:'hang',incoming:'answer',end:'call'}[state];
 if(keyAction)dispatch(keyAction);
});
