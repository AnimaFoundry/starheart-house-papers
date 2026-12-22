/* Shared state machine and separate prompts for the English reviewer experience. */
'use strict';
const english=typeof location!=='undefined'&&new URLSearchParams(location.search).get('lang')==='en';
const glossary={
 '聊友关系仅限本页。刷新或关闭后，要重新邀请。':'This is a demo. If you refresh or close this page, you will need a new invitation.',
 '对方选择了先不加。':'They declined the invitation.',
 '双方同意，已模拟回拨。':'Both agreed. This is a simulated callback.',
 '人工智能 · 麦克风已关':'AI · Mic off',
 '本页模拟聊友':'Demo peer on this page','模拟接通。年轻声示范。':'Simulated call. Youthful voice sample. ','的模拟来电。想接请说接听，不想接就说不接。':' is calling in the demo. You can accept or decline.',
 '小满电话':'Xiaoman','怎么用':'Help','选择通话对象':'Choose a call partner','客服':'Listener','同龄聊友':'Peer','AI 小满':'AI Tutor',
 '小满电话 · 0.3.1':'Xiaoman · 0.3.1','陪伴电话体验':'Try a call','模拟通话体验':'Call demo','模拟通话 · ':'Demo call · ',
 '陈阿姨':'Ms Chen','周老师':'Mr Zhou','客服小林':'Lin','演示版 · 不会拨给真人':'Demo only · No live calls',
 '同龄聊友 · 模拟人物':'Simulated peer','客服演示 · 无真人接听':'Simulated listener','人工智能 · 预设对话':'AI · Scripted responses',
 '模拟通话已结束':'Demo call ended','模拟邀请 · 不会发给真人':'Practice invitation · No message sent','对方视角 · 模拟来信':'Simulated invitation received','模拟来电':'Simulated call',
 '点一下照片，就能打电话':'Tap the photo to try a call.','点一下头像，试试通话':'Tap the portrait to try a call.',
 '开启语音':'Enable voice','语音已开 · 关闭':'Mic on · Turn off','关闭麦克风':'Turn off mic','取消开麦':'Cancel microphone',
 '语音已开':'Mic on','正在开启语音':'Starting mic','试着说“小满，打电话”':'Say “Helper, make a call.”',
 '点“选音色”试听不同声音':'Choose a voice to hear a sample.','说“小满，用我的原声”':'Say “Helper, use my original voice.”',
 '你们已是模拟聊友，可以在这页再拨。':'You can call this demo peer again here.','想试着邀请对方做聊友吗？':'Would you like to try sending an invitation?',
 '“愿意和我做聊友吗？”':'“Would you like to be my chat partner?”','您愿意做聊友吗？可以同意，也可以拒绝。':'Would you like to be peers? You can accept or decline.',
 '想和您聊一会儿':'Would you like to talk?','想再打一次吗？':'Would you like to call again?','想学点什么？可以从分数开始。':'Shall we start with fractions?',
 '您想聊聊，还是只想有人听？':'Would you like someone to listen?',
 '麦克风已关。请勿透露隐私。':'Mic off. Please keep private matters private.',
 '停止播放':'Stop','打开小满服务':'Open the assistant','听来信':'Play message','听邀请':'Hear invitation',
 '再打一次':'Call again','叫小满':'Assistant','挂断':'Hang up','加为聊友':'Invite peer','回到首页':'Home',
 '发送邀请':'Send invite','算了':'Cancel','同意并回拨':'Accept and call back','先不加':'Decline','接听':'Answer','先不接':'Decline',
 '已取消邀请':'Invitation cancelled.','已拒接。':'Call declined.','你们已是本页的模拟聊友。':'You are demo peers on this page.',
 '麦克风已关闭':'Mic off','麦克风已关闭。':'Mic off.','我在，请说。':'Go ahead.','我在，请说':'Go ahead.',
 '没听明白。请再说一次，或说“小满，帮助”。':'Please try again, or say “Helper, help.”',
 '听一遍用法':'Hear instructions','换个人':'Switch peer','试接电话':'Try incoming call','想做什么？':'How can I help?',
 '声音和照片':'Voice and photo','了解演示版':'About the demo','恢复正常语速':'Normal pace','说慢一点':'Speak slowly',
 '恢复正常音量':'Normal volume','声音轻一点':'Softer voice','我的音色':'My voice','恢复原照':'Original photo','照片柔光':'Soft light',
 '找话题':'A topic','听新闻':'News','听天气':'Weather','听小曲':'Melody','选音色':'Voices','已是聊友':'Demo peers',
 '语音没能开启，请直接点照片或按钮。':'Voice unavailable. Use the buttons.',
 '这台设备不能朗读，请看文字。':'Speech unavailable. Text shown below.',
 '未能朗读，请检查中文语音。':'Read-aloud unavailable on this device.',
 '小满轻哼《窗前的风》':'A tune called “Breeze at the Window”','此浏览器不能播放小曲。':'Audio unavailable in this browser.',
 '电话已挂断，麦克风已关闭。':'Call ended. The microphone is off.',
 '再哼一遍。':'Here it is again.','这一小段叫窗前的风。':'This tune is called Breeze at the Window.',
 '好，我慢慢说。':'I will speak more slowly.','已恢复正常语速。':'Back to normal speed.',
 '好，我轻一点。':'I will speak more softly.','已恢复正常音量。':'Back to normal volume.',
 '已打开照片柔光。':'Soft lighting on.','已恢复原照。':'Original photo restored.',
 '返回':'Back','回到通话':'Back to call','下课':'Finish','树洞':'Just listen','芳草之地':'The Meadow','畅想未来':'Imagine','听句祝福':'Kind words',
 '静静陪我':'Sit quietly','信仰祝福':'Faith blessing','只听我说':'Just listen','听句安慰':'Comfort','学数学':'Learn math','考考我':'Quiz me',
 '换个例子':'New example','再学一遍':'More examples','提示':'Hint','聊一聊':'A topic','结束安静陪伴':'Leave quiet mode','安静陪伴':'Quiet time',
 '不用说话。想坐多久都可以。':'No need to talk. Stay as long as you like.',
 '这里是预设对话。想学分数，做两道题，还是听句祝福？':'This is a scripted demo. Try a lesson, a short quiz or a quiet moment.',
 '客服演示，没有真人接听。可以试试树洞，或去芳草之地。':'This is a simulation. Try a listening break or visit the Meadow.',
 '客服演示 · 麦克风已关':'Simulated listener · Mic off',
 '这是树洞演示，没有真人。已关麦，请别说出隐私。您想静静地说，还是听句安慰？':'No one is listening. The mic is off. Please avoid private details. Take a quiet moment or hear a few kind words.',
 '那些一直没能说出口的话，今天可以慢慢说。也可以先歇一会儿。':'The words can come slowly. You can rest a while, too.',
 '这里是芳草之地。春天到了，草又绿了。我们在这儿坐一会儿吧。':'Welcome to the Meadow. Spring is here. The grass is green again. Let’s sit here a while.',
 '明年春天，想和谁一起坐在这儿？慢慢想，今天不用回答。':'Who would you like to sit with here next spring? Take your time. You do not have to answer today.',
 '愿你睡醒时，窗边有一小片阳光。愿你想说话的时候，有人肯慢慢听。':'May you wake to sunlight by the window. When you feel like talking, may someone take time to listen.',
 '愿那流奶与蜜之地的盼望，给你此刻的平安。愿你心里有安息。':'May the hope of a land of milk and honey bring you peace. May your heart find rest.',
 '一张饼，分成一样大的两块。拿走一块，就是拿走了这张饼的二分之一。':'Cut a pancake into two equal pieces. One piece is half the pancake.',
 '一壶茶正好倒满四杯。喝掉两杯，还剩两杯。这两杯就是整壶茶的一半。':'A teapot fills four cups. Drink two, and half the tea remains.',
 '六朵花平均插进两个花瓶，每瓶三朵。三朵就是六朵的一半。':'Share six flowers equally between two vases. Each gets three. Three is half of six.',
 '一盘有六只橘子，分一半给朋友。朋友能拿几只？':'You share half of six oranges. How many does your friend get?',
 '四块一样大的糕，吃了一半。还剩几块？':'You eat half of four equal pieces of cake. How many are left?',
 '两人轮流拿，一人一只。六只正好分三轮。':'Take one orange each per round. Six oranges last three rounds.',
 '四块糕分成两排，每排两块。吃完一排，还剩一排。':'Make two rows of two pieces. Eat one row. One row remains.',
 '对，三只。再试一道。':'Yes, three. One more. ',' 可以再试一次。':' Try again when ready.',
 '对，还剩两块。今天两道题都做完了。您想继续还是下课？':'Yes, two. Both questions are done. Keep going or finish here?',
 '用我的原声':'Use original voice','年轻男声':'Young male','年轻女声':'Young female','原声模式':'Original setting','年轻声':'Youthful',
 '仅试听合成音，不传送您的声音。每次接通默认使用年轻声。':'Samples use synthesized speech. The youthful setting resets on every call.',
 '也可以说“小满，用我的原声”。':'You can say “Helper, use my original voice.”',
 '只影响演示照片和合成声音。不会打开摄像头。':'Changes only the demo photo and synthesized voice. The camera stays off.',
 '求助演练 · 不拨号':'Help drill · No dialing','求助演练 · 未拨号':'Drill · No call placed','请直接求助':'Get help directly',
 '结束演练':'End drill','下一步':'Next','求助提示':'Get help','退出提示':'Close','再听一遍':'Repeat',
 '语音已关 · 未拨号':'Mic off · No call placed','演示版 · 无急救服务':'Demo · No emergency service',
 '没有呼叫救护车。如有紧急情况，在中国大陆请立即自行或请身边人拨打 120。':'No ambulance was called. In an emergency, call local emergency services now or ask someone nearby. In mainland China, dial 120.',
 '演练一。来电者说呼吸困难。接线员应立即协助联系当地急救，不能等待系统判断。':'Drill 1. The caller reports difficulty breathing. Help contact local emergency services immediately.',
 '演练二。向急救调度员说明具体位置、症状和回拨电话，按调度员指示配合。':'Drill 2. Give the dispatcher the location, symptoms and callback number. Follow their instructions.',
 '演练三。接线员核实急救是否接通。未接通就明确告知，并请身边人帮助。此处没有拨出电话。':'Drill 3. Verify contact. If it failed, say so and seek help nearby. No call was placed here.',
 '如果带老朋友去吃一顿早饭，您会带他去哪家店？':'Where would you take an old friend for breakfast?',
 '小时候，您家窗外常听见什么声音？':'What could you hear outside your window as a child?',
 '有没有一首歌，一响起来您就知道是谁唱的？':'Whose singing voice would you recognize from the first note?',
 '这两天，有什么小事情让您开心了？':'What small thing made you smile recently?',
 '要是一起养一盆花，您想养什么？':'What flower would you like to grow together?',
 '天气示例。2026 年 12 月 22 日傍晚，上海阴，气温 8 摄氏度。':'Weather sample. Shanghai, evening of December 22, 2026. Cloudy, 8 degrees Celsius.',
 '新闻回放。2026 年 12 月 16 日，上海宝山推荐两条冬游路线。顾村公园一千多株蜡梅，春节前后正值花期。':'News archive, December 16, 2026. Shanghai recommended a winter visit to Gucun Park, with over a thousand wintersweet shrubs.',
 '你好，我是周老师。想跟你聊聊老上海。':'Hello, this is Mr Zhou. Shall we talk about old Shanghai?',
 '你好呀，我是陈阿姨。咱们聊聊吧。':'Hello, this is Ms Chen. Welcome.',
 '又见面啦，今天想聊点什么？':'Good to see you again. What would you like to talk about?',
 '这是同龄聊友的功能。':'That option is for peer calls.',
 '请先挂断，再选通话对象。':'End this call before selecting another person.',
 '这里是小满的预设对话演示。':'This is a scripted demonstration.',
 '您听到的是同龄聊友的合成示范音。':'This is the simulated voice of a peer.',
 '这里是客服演示，没有真人接听。':'This is a simulated listener. There is no live operator.',
 '愿意和我做聊友吗？':'Would you like to be my chat partner?'
};
function tr(s){
 if(!english||!s)return s;
 if(glossary[s])return glossary[s];
 const parts={'模拟通话 · ':'Demo call · ','同龄聊友 · ':'Peer · ','试听':' sample','打给':'Call ','模拟接通。年轻声示范。':'Simulated call. Youthful voice sample. ','示范。今天阳光真好，一起出去走走吧。':' sample. What a lovely day for a walk.','人工智能 · ':'AI · ','模拟来电。':'Incoming demo call. ','想和您做聊友。请说同意并回拨，或先不加。':' would like to chat again. Tap accept or decline.','现在模拟收信人。':'Now playing the recipient. ','发一封聊友邀请吗？请说确认发送，或者取消。':' an invitation? Choose send or cancel.','给':'Send ','的模拟来电。想接请说接听，不想接就说不接。':' is calling in the demo. You can accept or decline.','现在是':'Selected ',' 选 ':' Choose ','、':', ','。':'.'};
 if(!/[\u3400-\u9fff]/.test(s))return s;
 for(const k of Object.keys(glossary).sort((a,b)=>b.length-a.length))if(k.length>1&&!['模拟来电','同龄聊友','客服','提示','听邀请','再打一次','接听','先不加','同意并回拨','挂断','确认发送','加为聊友'].includes(k))s=s.split(k).join(glossary[k]);
 for(const [key,value] of Object.entries(parts))s=s.split(key).join(value);
 return s
}
function englishCommand(input,armed,playing){
 const s=input.toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/ +/g,' ').trim();
 const q=s.replace(/^(?:hey )?helper\b/,'').trim().replace(/^please /,'');
 if(/^(i cant breathe|i cannot breathe|call an ambulance|help me breathe|emergency|call 120)$/.test(q))return 'urgent';
 if(!armed&&s===q&&!(playing&&q==='stop'))return '';
 const map={
  '':'wake','help':'help','who are you':'identity','call':'call','make a call':'call','call again':'call','call a listener':'care','listener':'care','call a peer':'peer','peer':'peer','call ai':'ai','call the ai':'ai','ai':'ai','tutor':'ai','hang up':'hang','end the call':'hang','next person':'next','switch peer':'next',
  'turn off the mic':'off','turn off voice':'off','mic off':'off','stop listening':'off','stop':'stop','pause':'stop','cancel':'back','go back':'back','decline':'back','answer':'answer','call back':'answer','accept':'answer','send':'yes','send invite':'yes','invite peer':'add','invite':'add','read message':'read','incoming call':'incoming',
  'young male':'male','young female':'female','use my original voice':'natural','original voice':'natural','young voice':'young','news':'news','weather':'weather','sing':'song','play a tune':'song','play music':'song','topic':'topic','a topic':'topic','speak slowly':'slow','speak softly':'quiet','repeat':'repeat',
  'teach me math':'math','learn math':'math','fractions':'math','another example':'example','new example':'example','quiz me':'quiz','hint':'hint','finish':'finish','stop the lesson':'finish','one':'n1','two':'n2','three':'n3','four':'n4','1':'n1','2':'n2','3':'n3','4':'n4',
  'the meadow':'garden','meadow':'garden','imagine':'future','kind words':'bless','faith blessing':'faith','sit quietly':'silence','quiet time':'silence','just listen':'tree','comfort':'comfort','help drill':'practice'
 };
 return Object.hasOwn(map,q)?map[q]:'unknown'
}
