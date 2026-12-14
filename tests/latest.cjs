const assert=require('node:assert/strict');require('../components/latest.js');
const {format,compare,waitInstall}=globalThis.PWALatest;
assert.equal(compare('4.8.19','4.8.9'),1);assert.equal(compare('15','16'),-1);
const d={type:'PWA_RELEASE_NOTES',version:'1.0.4',notes:'D',history:[['1.0.1','A'],['1.0.2','B'],['1.0.3','C'],['1.0.4','D']]};
assert.match(format(d,'1.0.1'),/B.*C.*D/);assert.doesNotMatch(format(d,'1.0.2'),/v1\.0\.2 · B/);assert.match(format(d,'0.9.0'),/incompleto/);
(async()=>{await waitInstall({state:'installed',addEventListener(){},removeEventListener(){}});await assert.rejects(waitInstall({state:'redundant',addEventListener(){},removeEventListener(){}}));console.log('Historial y estados de descarga correctos.')})().catch(e=>{console.error(e);process.exitCode=1});
