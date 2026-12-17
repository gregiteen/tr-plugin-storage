import test from 'node:test';
import assert from 'node:assert/strict';
import {diskObservation,collectInventory} from '../inventory.mjs';
const node={id:'1',hostname:'local',self:true,online:true};
const sample={timestamp:new Date().toISOString(),disk:{path:'/',total:100,free:30}};
test('capacity valid and current',()=>assert.equal(diskObservation(node,sample).usedBytes,70));
test('invalid and stale observations never appear current',()=>{
  assert.equal(diskObservation(node,{...sample,disk:{...sample.disk,free:101}}).state,'unread');
  assert.equal(diskObservation(node,{...sample,timestamp:'2000-01-01T00:00:00Z'}).state,'stale');
});
test('offline and roster-only nodes not probed; credentials excluded',async()=>{
  const calls=[];
  const result=await collectInventory(async args=>{
    calls.push(args);
    if(args[0]==='mesh')return {nodes:[node,{id:'2',hostname:'offline',online:false},{id:null,hostname:'duplicate',vault_only:true}]};
    if(args[0]==='google-accounts' && args[1]==='status')return {accounts:[{email:'example@example.com',scopes:['https://www.googleapis.com/auth/drive'],secret:'never-return'}]};
    if(args[1]==='drive-quota')return {ok:true,account:'example@example.com',observedAt:sample.timestamp,scope:'account-or-organization',limitBytes:'1000',usageBytes:'200',driveBytes:'120',trashBytes:'5',availableBytes:'800',unlimited:false};
    return sample;
  });
  assert.deepEqual(result.disks.map(d=>d.state),['observed','offline','roster-only']);
  assert.equal(calls.length,4);
  assert.equal(result.providers[0].quotaBytes,'1000');
  assert.equal(result.providers[0].driveBytes,'120');
  assert.equal(result.providers[0].state,'quota-observed');
  assert.ok(!JSON.stringify(result).includes('never-return'));
});
test('remote failure and unavailable roster remain explicit',async()=>{
  const result=await collectInventory(async args=>{
    if(args[1]==='nodes')return {nodes:[{id:'2',hostname:'remote',online:true,access_state:'configured'}]};
    throw Error('private details');
  });
  assert.equal(result.disks[0].state,'unread');
  assert.ok(!JSON.stringify(result).includes('private details'));
  const failed=await collectInventory(async()=>{throw Error()});
  assert.equal(failed.meshRosterRead,false);
  assert.equal(failed.coverage,'partial');
});
