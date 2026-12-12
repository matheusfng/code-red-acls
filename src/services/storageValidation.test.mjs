import assert from 'node:assert/strict';
import { parseSessionBackup } from './storageValidation.ts';
const settings={soundProfile:'normal',protocol:'AHA_2025',userRole:'medico',cycleLength:120,epinephrineInterval:180,pulseCheckDuration:10,enableHaptics:true,enableNotifications:true,darkMode:false,language:'pt'};
const base={version:'1.0',exportDate:'2026-12-11T23:00:00Z',sessions:[],settings,currentSession:null};
assert.deepEqual(parseSessionBackup(JSON.stringify(base)),base);
for (const value of [{...base,version:'2.0'},{...base,extra:true},{...base,settings:{...settings,cycleLength:-1}},{...base,settings:{...settings,admin:true}},{...base,sessions:[{id:'x'}]},{...base,exportDate:'invalid'},{...base,currentSession:[]},null]) assert.throws(()=>parseSessionBackup(JSON.stringify(value)));
assert.throws(()=>parseSessionBackup('x'.repeat(5*1024*1024+1)));
assert.throws(()=>parseSessionBackup('{"version":'));
console.log('ok - strict backup schema rejects malformed and oversized input');
