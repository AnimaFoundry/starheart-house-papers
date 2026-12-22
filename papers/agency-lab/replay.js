// Recreate the three linked experiments from any preset with no web dependency.
const fs=require('node:fs'), Lab=require('./core');
const presets={A:{trigger:.025,guard:.092},B:{trigger:.045,guard:.092},C:{trigger:.045,guard:.07}};
const key=process.argv[2]||'B';if(!Object.hasOwn(presets,key))throw Error('Choose A, B or C');
const p={...Lab.defaults,...presets[key]},caseData=Lab.trial(p);
const file='example-'+key+'.json';
fs.writeFileSync(file,JSON.stringify({version:Lab.version,synthetic:true,parameters:p,result:caseData,sweep:Lab.sweep(p),
  transport:Lab.transport(p),units:'cue ms, state SI, transport unitless; endpoints [status,time,x,y]'}));
console.log(file,caseData.tests.map(a=>a.status));
