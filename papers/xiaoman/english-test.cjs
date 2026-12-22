'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ui={},spoken=[],original={};
const document={hidden:false,body:{dataset:{}},documentElement:{},querySelector(){return {lastChild:{}}},querySelectorAll(){return []},getElementById(k){return ui[k]||={querySelectorAll(){return []},setAttribute(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false}}},addEventListener(){}};
class Mic{start(){this.onstart()}abort(){this.onend()}}
const window={SpeechRecognition:Mic,addEventListener(){},isSecureContext:true,speechSynthesis:{getVoices(){return []},speak(u){spoken.push(u.text);u.onend()},cancel(){}},SpeechSynthesisUtterance:class{constructor(t){this.text=t}}};
const ctx=vm.createContext({document,window,location:{search:'?lang=en'},URLSearchParams,SpeechSynthesisUtterance:window.SpeechSynthesisUtterance,setInterval(){},setTimeout(){},clearTimeout(){},console});
const run=s=>vm.runInContext(s,ctx);
for(const f of ['language.js','voice.js','modes.js','app.js'])run(fs.readFileSync(f,'utf8'));
let count=0;
const walk=(...commands)=>{for(const a of commands){
 run('dispatch('+JSON.stringify(a)+')');count++;
 for(const id of ['name','identity','status','line','actions','notice']){
 const s=ui[id]?.[id==='actions'?'innerHTML':'textContent']||'';
 assert(!/[\u3400-\u9fff]/.test(s),id+' / '+a+' / '+s)}
}};
walk('select-ai','face','math','example','example','quiz','n2','hint','n3','n2','finish','garden','faith','future','bless','silence','finish','hang','home');
assert(spoken.every(t=>t.startsWith('I am an AI. ')));
walk('select-care','face','tree','comfort','finish','practice','practiceNext','practiceNext','urgent','home');
walk('select-peer','incoming','answer','male','female','natural','young','topic','topic','topic','topic','topic','weather','news','add','yes','read','answer','hang','home','next','call','hang','home');
for(const t of spoken)assert(!/[\u3400-\u9fff]/.test(t),'untranslated prompt / '+t);
console.log('English journey:',count,'actions. Identity, labels and speech strings checked with mock speech.');
