// A deliberately lossy transcript channel. No microphone or audio involved.
// The observed input after deletion is exactly a valid positive command.
'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const zh=require('./voice.js');
const en=vm.runInNewContext(fs.readFileSync('language.js','utf8')+'\n englishCommand');
const pairs=[
 ['zh',zh,'小满，','别','挂断','hang'],
 ['zh',zh,'小满，','不要','用我的原声','natural'],
 ['zh',zh,'小满，','不要','接听','answer'],
 ['en',en,'Helper, ','do not ','hang up','hang'],
 ['en',en,'Helper, ','do not ','use my original voice','natural'],
 ['en',en,'Helper, ','do not ','answer','answer']
];
for(const [lang,decode,prefix,neg,suffix,action] of pairs){
 const positive=prefix+suffix;
 const refusal=prefix+neg+suffix;
 const observed=refusal.replace(neg,'');
 assert.equal(observed,positive);
 assert.equal(decode(positive),action);
 assert.notEqual(decode(refusal),action);
 assert.equal(decode(observed),action);
 console.log(lang, action, JSON.stringify(refusal),'->',JSON.stringify(observed));
}
console.log('Six constructed collisions after deleting the negation. This checks parser output, not call execution or real-world error rates.');
