const decode=require('./voice.js');
const assert=require('node:assert/strict');
const groups={
'call':['小满打电话','小满，给陈阿姨打个电话','小满，打给周老师'],
'answer':['小满接听','小满同意并回拨'],
'hang':['小满，挂断电话','小满，挂了吧'],
'add':['小满加好友','小满加为聊友'],
'yes':['小满确认发送'],
'off':['小满，休息吧','小满，关闭麦克风'],
'back':['小满，先不加','小满不接'],
'stop':['小满停一下','小满别唱了'],
'weather':['小满，播个天气','小满，上海冷不冷'],
'news':['小满，读个新闻'],
'song':['小满，唱个曲儿'],
'topic':['小满，帮我找个话题'],
'':['我想挂电话','你听新闻了吗','我认识小满','我要休息','加好友','今天天气真好','你给小满打电话','挂断','同意并回拨','确认发送','加个朋友','我不想加好友']};
let n=0;for(const [action,list]of Object.entries(groups))for(const text of list){assert.equal(decode(text),action,text);n++}
for(const t of ['小满给家人打电话','小满，呼叫急救','小满不要挂电话','小满我不想加好友','小满，别挂电话','小满，先别打电话','小满别同意','小满不要接听','小满别回拨','小满不加了','小满别发送','小满不要给陈阿姨打电话']){assert(!['add','hang','answer','yes','call'].includes(decode(t)),t);n++}
assert.equal(decode('停一下',false,true),'stop');assert.equal(decode('接听',true),'answer');console.log(n+2,'cases passed')
const vm=require('node:vm'),fs=require('node:fs');
const en=vm.runInNewContext(fs.readFileSync('language.js','utf8')+'\n englishCommand');
const positive={
 care:['小满，找客服','小满，找人工客服'],peer:['小满，找同龄人','小满，找聊友'],ai:['小满，找人工智能','小满，找智能体','小满，找AI'],natural:['小满，用我的原声','小满，我想用自己的真实声音'],male:['小满，年轻男声'],female:['小满，年轻女声'],young:['小满，用年轻声'],tree:['小满，树洞'],practice:['小满，求助演练'],garden:['小满，去芳草之地'],silence:['小满，静静陪我','小满，只听我说'],faith:['小满，信仰祝福'],bless:['小满，听句祝福'],future:['小满，畅想未来'],math:['小满，学数学','小满，我想学数学'],example:['小满，换个例子'],quiz:['小满，考考我','小满，出两道题'],n3:['小满，三只'],n2:['小满，两块'],hint:['小满，我不会'],finish:['小满，下课'],urgent:['我呼吸困难','小满，叫120','我喘不过气了'],identity:['小满，你是谁']};
const enGood={care:'call a listener',peer:'call a peer',ai:'call the AI',math:'teach me math',tree:'just listen',garden:'the meadow',quiz:'quiz me',n3:'three',hang:'hang up',natural:'use my original voice',off:'mic off',silence:'sit quietly',urgent:'call an ambulance',hint:'hint',finish:'finish',identity:'who are you'};
let z=0,e=0;
for(const [id,items] of Object.entries(positive))for(const t of items){assert.equal(decode(t),id,t);z++}
for(const [id,t] of Object.entries(enGood)){assert.equal(en('Helper, '+t),id,t);e++}
for(const t of ['小满，不要用我的原声','小满，别换成真实声音','小满，我不想去芳草之地','小满，不要来个信仰祝福','我昨天去找客服','小满，别打给聊友','小满，别帮我叫120','小满，不用考我','原声','用我的原声','小满，先别切换到原声','小满，别挂断','小满，不想加好友','我没有呼吸困难','假如我呼吸困难该怎么办']){assert(['unknown','stop',''].includes(decode(t)),t);z++}
for(const t of ['Helper, do not call the AI','Helper, do not use my original voice','Helper, don’t hang up','Use my original voice','Do not call an ambulance','Helper, do not call a listener','Sit quietly','Quiz me']){assert(['unknown',''].includes(en(t)),t);e++}
console.log('Mandarin cases:',n+2+z,'English cases:',e,'Total:',n+2+z+e);
