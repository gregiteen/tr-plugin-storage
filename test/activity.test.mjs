import test from 'node:test';
import assert from 'node:assert/strict';
import {observeSourceActivity} from '../activity.mjs';
const path='/fixture/source',now=Date.parse('2026-12-17T00:00:00Z');
const receipt={schemaVersion:1,path,scope:'local-positive-protection-evidence',observedAt:new Date(now).toISOString(),state:'protected-reference-observed',processCoverage:'partial',checkoutCoverage:'partial',ownershipCoverage:'not-probed',inactivityVerified:false,mutationAuthorized:false,reasons:['registered-checkout-overlap']};
test('Storage consumes a fresh scoped System Monitor receipt without leaking owner metadata',async()=>{
 const r=await observeSourceActivity(path,async(args,timeout)=>{assert.deepEqual(args,['system-monitor','path-activity','--path',path,'--json']);assert.equal(timeout,20000);return {...receipt,private:'not returned'};},()=>now);
 assert.equal(r.state,'protected-reference-observed');assert.equal(r.inactivityVerified,false);assert.equal(r.mutationAuthorized,false);assert.equal(r.private,undefined);
});
test('stale, wrong-scope, inconsistent, authorizing and missing evidence stays unknown',async()=>{
 for(const changes of [{path:'/another'},{observedAt:new Date(now-121000).toISOString()},{state:'idle'},{inactivityVerified:true},{mutationAuthorized:true},{reasons:[]},{state:'unverified'},{ownershipCoverage:'complete'}]){
  const r=await observeSourceActivity(path,async()=>({...receipt,...changes}),()=>now);
  assert.equal(r.state,'unverified');assert.equal(r.observedAt,null);assert.equal(r.mutationAuthorized,false);
 }
 assert.equal((await observeSourceActivity(path,async()=>{throw Error('offline');})).state,'unverified');
});

test('direct-workspace protection is accepted only with partial scoped evidence',async()=>{
 const direct={...receipt,reasons:['recent-preflight-workspace'],directCoverage:'partial'};
 const r=await observeSourceActivity(path,async()=>direct,()=>now);
 assert.equal(r.state,'protected-reference-observed');assert.equal(r.directCoverage,'partial');assert.equal(r.inactivityVerified,false);assert.equal(r.mutationAuthorized,false);
 for(const coverage of ['unread','complete',undefined])assert.equal((await observeSourceActivity(path,async()=>({...direct,directCoverage:coverage}),()=>now)).observedAt,null);
 const missing=await observeSourceActivity(path,async()=>({...receipt,state:'unverified',directCoverage:'unread',reasons:['direct-evidence-unavailable']}),()=>now);
 assert.equal(missing.state,'unverified');assert.equal(missing.directCoverage,'unread');assert.equal(missing.mutationAuthorized,false);
});

test('contradictory activity reasons and coverage fail closed',async()=>{
 const invalid=[
  {reasons:['possible-process-reference'],processCoverage:'unread'},
  {checkoutCoverage:'unread'},
  {state:'unread'},
  {reasons:['registered-checkout-overlap','checkout-evidence-unavailable']},
  {reasons:['registered-checkout-overlap','process-evidence-unavailable']},
  {reasons:['registered-checkout-overlap','direct-evidence-unavailable'],directCoverage:'partial'},
  {reasons:['registered-checkout-overlap','path-changed']},
  {state:'unverified',reasons:['path-unavailable']},
 ];
 for(const changes of invalid){
  const r=await observeSourceActivity(path,async()=>({...receipt,...changes}),()=>now);
  assert.equal(r.observedAt,null,JSON.stringify(changes));
  assert.equal(r.inactivityVerified,false);assert.equal(r.mutationAuthorized,false);
 }
 const changed=await observeSourceActivity(path,async()=>({...receipt,state:'unread',reasons:['path-changed']}),()=>now);
 assert.equal(changed.state,'unread');assert.equal(changed.observedAt,receipt.observedAt);
 const partial=await observeSourceActivity(path,async()=>({...receipt,processCoverage:'unread',reasons:['registered-checkout-overlap','process-evidence-unavailable']}),()=>now);
 assert.equal(partial.state,'protected-reference-observed');assert.equal(partial.observedAt,receipt.observedAt);
});
