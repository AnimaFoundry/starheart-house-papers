'use strict';
let mode='peer',page='base',toneChoice='auto',exampleIndex=0,quizIndex=0,stage=0;
const peer=()=>mode==='peer',bot=()=>mode==='ai';
const whoLabel=()=>peer()?contacts[person]:bot()?'AI 小满':'客服小林';
const voicesLabel=()=>({auto:'年轻声',male:'年轻男声',female:'年轻女声',natural:'原声模式'})[toneChoice];
const examples=[
 '一张饼，分成一样大的两块。拿走一块，就是拿走了这张饼的二分之一。',
 '一壶茶正好倒满四杯。喝掉两杯，还剩两杯。这两杯就是整壶茶的一半。',
 '六朵花平均插进两个花瓶，每瓶三朵。三朵就是六朵的一半。'
];
const quizzes=[
 {prompt:'一盘有六只橘子，分一半给朋友。朋友能拿几只？',options:[2,3,4],answer:3,hint:'两人轮流拿，一人一只。六只正好分三轮。'},
 {prompt:'四块一样大的糕，吃了一半。还剩几块？',options:[1,2,3],answer:2,hint:'四块糕分成两排，每排两块。吃完一排，还剩一排。'}
];
const aid='没有呼叫救护车。如有紧急情况，在中国大陆请立即自行或请身边人拨打 120。';
const drills=['演练一。来电者说呼吸困难。接线员应立即协助联系当地急救，不能等待系统判断。','演练二。向急救调度员说明具体位置、症状和回拨电话，按调度员指示配合。','演练三。接线员核实急救是否接通。未接通就明确告知，并请身边人帮助。此处没有拨出电话。'];
function describe(){
 if(page==='urgent')return (bot()?'人工智能 · ':'')+'语音已关 · 未拨号';
 if(page==='practice')return '求助演练 · 未拨号';
 if(bot())return page==='quiet'?'人工智能 · 麦克风已关':'人工智能 · 预设对话';
 if(!peer())return page==='quiet'?'客服演示 · 麦克风已关':'客服演示 · 无真人接听';
 return state==='call'?'同龄聊友 · '+voicesLabel()+'试听':state==='home'?'同龄聊友 · 模拟人物':'';
}
function extra(){
 const choice=(a,l)=>btn(a,l,'choice');
 const duo=(a,b,c,d)=>pair(choice(a,b),choice(c,d));
 const back=()=>choice('finish','回到通话');
 if(page==='practice')return pair(choice(stage===2?'finish':'practiceNext',stage===2?'结束演练':'下一步'),choice('urgent','求助提示'));
 if(page==='quiet')return choice('finish','结束安静陪伴');
 if(page==='tree')return duo('silence','只听我说','comfort','听句安慰');
 if(page==='comfort')return duo('silence','静静陪我','finish','回到通话');
 if(page==='garden')return duo('future','畅想未来','bless','听句祝福')+duo('silence','静静陪我','faith','信仰祝福');
 if(['future','bless','faith'].includes(page))return duo('garden','芳草之地','silence','静静陪我');
 if(page==='math')return duo('example','换个例子','quiz','考考我');
 if(page==='quiz')return '<div class="chips">'+quizzes[quizIndex].options.map(n=>choice('n'+n,''+n)).join('')+choice('hint','提示')+'</div>';
 if(page==='result')return duo('example','再学一遍','finish','下课');
 if(mode==='care')return duo('tree','树洞','garden','芳草之地')+btn('practice','求助演练 · 不拨号','emergency');
 if(bot())return duo('math','学数学','quiz','考考我')+duo('topic','聊一聊','garden','芳草之地');
 return duo('sound','选音色','add',friend[person]?'已是聊友':'加为聊友')
}
function sayLine(line,save=true,then=null){caption=line;speak(line,save,then)}
function resetMode(){page='base';last='';caption='';stage=quizIndex=exampleIndex=0;toneChoice='auto';armed=0}
function askQuiz(prefix=''){
 const q=quizzes[quizIndex];
 sayLine(prefix+q.prompt+' 选 '+q.options.join('、')+'。',true,()=>{if(ready){armed=Date.now()+25000;cue()}})
}
function actionMode(a){
 if(a==='urgent'){
  cancel();hide();disable();notice();page='urgent';state='call';connected=false;last='';sayLine(aid,false);return true
 }
 if(page==='urgent'){
  if(['home','back','hang','finish'].includes(a)){resetMode();goHome()}
  else if(a==='stop'||(a==='face'&&playing)){cancel();render()}else speak(aid,false);
  return true;
 }
 if(a.startsWith('select-')||['peer','care','ai'].includes(a)){
  if(!['home','end'].includes(state)){hide();sayLine('请先挂断，再选通话对象。',false);return true}
  hide();cancel();resetMode();notice();mode=a.replace('select-','');state='home';
  if(a.startsWith('select-'))render();else begin();
  return true
 }
 if(!peer()&&['add','incoming','next','read','yes','answer'].includes(a)){
  hide();sayLine('这是同龄聊友的功能。',false);return true
 }
 if(a==='identity'){
  hide();sayLine(bot()?'这里是小满的预设对话演示。':peer()?'您听到的是同龄聊友的合成示范音。':'这里是客服演示，没有真人接听。',false);return true
 }
 const route={tree:'care',practice:'care',comfort:'care',math:'ai',quiz:'ai',example:'ai',garden:'care',bless:'care',future:'care',faith:'care'};
 if(route[a]&&['home','end'].includes(state)){
  hide();cancel();resetMode();mode=route[a];state='call';connected=true;started=Date.now();cue();
 }
 if(state!=='call')return false;
 if(page==='quiet'){
  if(['hang','about'].includes(a))return false;
  if(a==='help'){sheet('quiet',english?'Quiet time':'安静陪伴',english?'<p>The microphone is off. Choose Leave quiet mode to return to the demo.</p>':'<p>此时麦克风已关闭。点“结束安静陪伴”就能回到模拟通话。</p>');return true}
  if(a==='stop'||(a==='face'&&playing)){cancel();render();return true}
  if(a==='back'&&panel)return false;
  if(a==='finish'||a==='back'){hide();cancel();page='base';caption='';notice();render();return true}
  render();return true
 }
 if(a==='back'&&!panel&&page!=='base')a='finish';
 if(['stop','off','hang','help','menu','consent','enable','guide','back','wake','about','settings','repeat','face'].includes(a))return false;
 if(a==='finish'){hide();cancel();page='base';caption='';armed=0;notice();render();return true}
 if(a==='sound'&&peer()){
  cancel();render();sheet('sound','我的音色', '<p>仅试听合成音，不传送您的声音。每次接通默认使用年轻声。</p>'+pair(btn('male','年轻男声'),btn('female','年轻女声'))+btn('natural','用我的原声','outline')+'<p>也可以说“小满，用我的原声”。</p>');return true
 }
 if(['young','natural','male','female'].includes(a)&&peer()){
  hide();cancel();notice();toneChoice=a==='young'?'auto':a;
  sayLine(voicesLabel()+'示范。今天阳光真好，一起出去走走吧。',false);return true
 }
 if(a==='practice'&&mode==='care'){hide();cancel();disable();page='practice';stage=0;sayLine(drills[stage],false);return true}
 if(a==='practiceNext'&&page==='practice'){stage=Math.min(2,stage+1);sayLine(drills[stage],false);return true}
 if(a==='tree'&&mode==='care'){
  hide();disable();page='tree';sayLine('这是树洞演示，没有真人。已关麦，请别说出隐私。您想静静地说，还是听句安慰？',false);return true
 }
 if(a==='comfort'&&mode==='care'){
  hide();disable();page='comfort';sayLine('那些一直没能说出口的话，今天可以慢慢说。也可以先歇一会儿。',false);return true
 }
 if(a==='silence'){
  hide();cancel();disable();last='';notice();page='quiet';caption='不用说话。想坐多久都可以。';render();return true
 }
 if(['garden','bless','future','faith'].includes(a)&&!peer()){
  hide();page=a;
  const lines={garden:'这里是芳草之地。春天到了，草又绿了。我们在这儿坐一会儿吧。',future:'明年春天，想和谁一起坐在这儿？慢慢想，今天不用回答。',bless:'愿你睡醒时，窗边有一小片阳光。愿你想说话的时候，有人肯慢慢听。',faith:'愿那流奶与蜜之地的盼望，给你此刻的平安。愿你心里有安息。'};
  sayLine(lines[a]);return true
 }
 if(bot()&&['math','example'].includes(a)){
  hide();page='math';exampleIndex=a==='math'?0:(exampleIndex+1)%examples.length;
  sayLine(examples[exampleIndex]);return true
 }
 if(bot()&&a==='quiz'){hide();page='quiz';quizIndex=0;askQuiz();return true}
 if(bot()&&page==='quiz'&&(a==='hint'||/^n[1-6]$/.test(a))){
  const q=quizzes[quizIndex];hide();
  if(a==='hint'||Number(a[1])!==q.answer){
   sayLine(q.hint+' 可以再试一次。',true,()=>{if(ready){armed=Date.now()+25000;cue()}});return true
  }
  if(quizIndex===0){quizIndex=1;askQuiz('对，三只。再试一道。')}
  else{page='result';sayLine('对，还剩两块。今天两道题都做完了。您想继续还是下课？')}
  return true
 }
 if(['topic','weather','news','song','add'].includes(a))page='base';
 return false
}
