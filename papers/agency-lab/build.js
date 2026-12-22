const fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8');
const s=read('frame.html').replace('/*__CORE__*/',()=>read('core.js')).replace('/*__UI__*/',()=>read('ui.js'));
fs.writeFileSync('AgencyLab.html',s);
