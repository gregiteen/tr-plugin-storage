import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanupPlan} from '../cleanup.mjs';
const home='/fixture';
const preview=()=>({dry_run:true,host_caches_only:true,reclaimed_bytes:0,estimated_reclaimable_bytes:123,free_before:1000,free_after:1123,steps:[{kind:'cache',path:home+'/Library/Caches/pnpm',bytes:123,removed:false}],node_modules:[],temp_directories:[],errors:[]});
test('cleanup is owner-scoped preview only',async()=>{
 const result=await cleanupPlan(async args=>{assert.deepEqual(args,['system-monitor','cleanup','--dry-run','--host-caches-only','--json']);return preview();},{home});
 assert.equal(result.state,'observed');assert.equal(result.estimatedReclaimableBytes,123);assert.equal(result.actualReclaimedBytes,0);assert.equal(result.applySupported,false);
});
test('accepts the current System Monitor Codex bundle cache without widening the allowlist',async()=>{
 const result=await cleanupPlan(async()=>({...preview(),steps:[{kind:'cache',path:home+'/Library/Caches/com.openai.codex',bytes:123,removed:false}]}),{home});
 assert.equal(result.state,'observed');assert.equal(result.estimatedReclaimableBytes,123);
});
test('accepts the full System Monitor darwin cache list including node-gyp and total-recall',async()=>{
 const steps=[
  {kind:'cache',path:home+'/Library/Caches/node-gyp',bytes:40,removed:false},
  {kind:'cache',path:home+'/Library/Caches/total-recall',bytes:0,removed:false},
  {kind:'cache',path:home+'/Library/Caches/Google',bytes:83,removed:false},
 ];
 const result=await cleanupPlan(async()=>({...preview(),steps,estimated_reclaimable_bytes:123}),{home});
 assert.equal(result.state,'observed');assert.equal(result.estimatedReclaimableBytes,123);
 assert.equal(result.candidates.length,3);
});
test('unsafe owner results rejected',async()=>{
 for(const change of [{dry_run:false},{reclaimed_bytes:1},{node_modules:['repo']},{steps:[{kind:'cache',path:'/Volumes/Logic',bytes:123,removed:false}]},{estimated_reclaimable_bytes:999}]){
  const result=await cleanupPlan(async()=>({...preview(),...change}),{home});
  assert.equal(result.state,'invalid-owner-preview');assert.deepEqual(result.candidates,[]);
 }
});
test('owner outage explicit',async()=>assert.equal((await cleanupPlan(async()=>{throw Error();},{home})).state,'unread'));
test('nonzero owner exit preserves verified safety refusal but never a reclaim estimate',async()=>{
 const blocked={...preview(),at:new Date().toISOString(),free_after:1000,steps:[],estimated_reclaimable_bytes:0,skipped:'process ownership inventory unavailable; cleanup skipped',errors:['process ownership inventory failed; no cleanup performed']};
 const call=data=>async()=>{throw Object.assign(Error('owner exited'),{code:1,stdout:JSON.stringify(data)});};
 const r=await cleanupPlan(call(blocked),{home});
 assert.equal(r.state,'blocked');assert.equal(r.reason,'process-ownership-unavailable');assert.equal(r.estimatedReclaimableBytes,null);assert.equal(r.actualReclaimedBytes,0);assert.deepEqual(r.candidates,[]);
 for(const data of [{...blocked,reclaimed_bytes:1},{...blocked,free_after:1001},{...blocked,steps:preview().steps},{...blocked,at:'2000-01-01'},{...blocked,skipped:'other error'},preview()]){
  const result=await cleanupPlan(call(data),{home});assert.equal(result.state,'unread');assert.equal(result.estimatedReclaimableBytes,null);
 }
});
