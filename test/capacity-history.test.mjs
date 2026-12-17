import test from 'node:test';
import assert from 'node:assert/strict';
import {inventoryCapacityEnvelopes} from '../capacity-history.mjs';
const observedAt='2026-12-16T10:00:00.000Z',now=Date.parse(observedAt);
const disk={nodeId:'node-1',path:'/',state:'observed',observedAt,totalBytes:100,availableBytes:30,usedBytes:70};
const google={provider:'google-drive',state:'quota-observed',account:'private@example.com',scope:'account-or-organization',unlimited:false,observedAt,quotaBytes:'9007199254740999',usedBytes:'6',availableBytes:'9007199254740993',driveBytes:'4',trashBytes:'1'};
const icloud={provider:'icloud-drive',state:'local-root-observed',quotaState:'remaining-observed',observedAt,availableBytes:'123'};
const inventory=(disks=[],providers=[])=>({schemaVersion:1,disks,providers});
const options={workspaceId:'fixture',localHostId:'local-1',now};
test('normalize fresh exact observations and stable source identities without exposing raw accounts',()=>{
 const input=inventory([disk],[google,icloud]);
 const a=inventoryCapacityEnvelopes(input,options),b=inventoryCapacityEnvelopes(input,options);
 assert.deepEqual(a,b);assert.equal(a.envelopes.length,3);
 assert.ok(JSON.stringify(a).includes('9007199254740993'));
 assert.ok(!JSON.stringify(a).includes('private@example.com'));
 assert.ok(a.envelopes.every(e=>e.expected_before_hash===null&&e.content.includes('tenant_private')));
});
test('exclude stale, offline, invalid, unlimited and unknown observations',()=>{
 const a=inventoryCapacityEnvelopes(inventory([{...disk,observedAt:'2000-01-01T00:00:00Z'},{...disk,state:'offline'},{...disk,availableBytes:99}], [{...google,unlimited:true,quotaBytes:null,availableBytes:null},{...google,availableBytes:'7'},{...google,trashBytes:'5'},{...google,observedAt:'2000-01-01T00:00:00Z'},icloud,{provider:'s3-compatible',state:'not-inventoried'}]),{...options,localHostId:null});
 assert.equal(a.envelopes.length,0);
 assert.deepEqual(a.skipped,{unavailable:3,stale:2,invalid:4,duplicate:0,conflict:0});
});
test('identical duplicate collapses; conflicting duplicate quarantines all samples for same source and time',()=>{
 const same=inventoryCapacityEnvelopes(inventory([disk,disk]),options);
 assert.equal(same.envelopes.length,1);assert.equal(same.skipped.duplicate,1);
 const different=inventoryCapacityEnvelopes(inventory([disk,{...disk,availableBytes:20,usedBytes:80},disk]),options);
 assert.equal(different.envelopes.length,0);assert.equal(different.skipped.conflict,2);
});
test('over-quota capacity is zero and future timestamps rejected',()=>{
 const a=inventoryCapacityEnvelopes(inventory([],[{...google,quotaBytes:'1',availableBytes:'0'},{...google,observedAt:new Date(now+11000).toISOString()}]),options);
 assert.equal(a.envelopes.length,1);assert.equal(a.skipped.stale,1);
});
