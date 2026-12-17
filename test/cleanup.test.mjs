import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanupPlan} from '../cleanup.mjs';
const home='/fixture';
const preview=()=>({dry_run:true,host_caches_only:true,reclaimed_bytes:0,estimated_reclaimable_bytes:123,free_before:1000,free_after:1123,steps:[{kind:'cache',path:home+'/Library/Caches/pnpm',bytes:123,removed:false}],node_modules:[],temp_directories:[],errors:[]});
test('cleanup is owner-scoped preview only',async()=>{
 const result=await cleanupPlan(async args=>{assert.deepEqual(args,['system-monitor','cleanup','--dry-run','--host-caches-only','--json']);return preview();},{home});
 assert.equal(result.state,'observed');assert.equal(result.estimatedReclaimableBytes,123);assert.equal(result.actualReclaimedBytes,0);assert.equal(result.applySupported,false);
});
test('unsafe owner results rejected',async()=>{
 for(const change of [{dry_run:false},{reclaimed_bytes:1},{node_modules:['repo']},{steps:[{kind:'cache',path:'/Volumes/Logic',bytes:123,removed:false}]},{estimated_reclaimable_bytes:999}]){
  const result=await cleanupPlan(async()=>({...preview(),...change}),{home});
  assert.equal(result.state,'invalid-owner-preview');assert.deepEqual(result.candidates,[]);
 }
});
test('owner outage explicit',async()=>assert.equal((await cleanupPlan(async()=>{throw Error();},{home})).state,'unread'));
