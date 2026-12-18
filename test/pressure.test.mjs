import test from 'node:test';
import assert from 'node:assert/strict';
import {pressureReport,parseTarget} from '../pressure.mjs';
const now=Date.parse('2026-12-16T10:51:00Z'),at=new Date(now).toISOString();
const sample={timestamp:at,disk:{total:245e9,free:27e9}};
const history={rows:[{at,diskTotal:245e9,diskFree:13e9,swapUsed:12e9},{at:'2000-01-01',diskTotal:245e9,diskFree:0,swapUsed:99e9}]};
const cleanup={state:'observed',effect:'preview-only',actualReclaimedBytes:0,estimatedReclaimableBytes:2e9};
const mounts={mounts:[{path:'/',capacityPoolId:'internal'},{path:'/Volumes/AI Models',kind:'filesystem',protection:'unclassified',capacityPoolId:'external'},{path:'/Volumes/Logic',kind:'filesystem',protection:'music-only',capacityPoolId:'external'},{path:'/Volumes/My Passport',kind:'filesystem',protection:'backup-protected',capacityPoolId:'external'}],pools:[{id:'internal',availableBytes:27e9},{id:'external',availableBytes:3600e9}]};
test('pressure computes target deficit and safe preview without summing shared volumes',()=>{
 const r=pressureReport({sample,history,cleanup,mounts,now,pressureTargetVolume:'/Volumes/AI Models'});
 assert.equal(r.state,'pressure');assert.equal(r.shortfallBytes,13e9);assert.equal(r.estimatedRemainingShortfallBytes,11e9);
 assert.equal(r.history.lowestFreeBytes,13e9);assert.equal(r.history.peakSwapBytes,12e9);
 assert.equal(r.externalCandidates.length,1);assert.equal(r.externalCandidates[0].sharedAvailableBytes,3600e9);
 assert.equal(r.applySupported,false);assert.equal(r.actualReclaimedBytes,0);
});
test('stale samples and invalid estimates stay unknown',()=>{
 const r=pressureReport({sample,history,cleanup:{...cleanup,actualReclaimedBytes:1},mounts,now:now+121000});
 assert.equal(r.state,'unread');assert.equal(r.freeBytes,null);assert.equal(r.cacheEstimateBytes,null);
});
test('blocked cache preview remains an unknown estimate and explains the safety refusal',()=>{
 const r=pressureReport({sample,history,cleanup:{...cleanup,state:'blocked',reason:'process-ownership-unavailable'},mounts,now});
 assert.equal(r.cachePreviewState,'blocked');assert.equal(r.cachePreviewReason,'process-ownership-unavailable');
 assert.equal(r.cacheEstimateBytes,null);assert.equal(r.estimatedRemainingShortfallBytes,null);assert.equal(r.actualReclaimedBytes,0);
});
test('same-pool destination is excluded and critical pressure explicit',()=>{
 const r=pressureReport({sample:{...sample,disk:{...sample.disk,free:9e9}},mounts:{...mounts,mounts:mounts.mounts.map(m=>({...m,capacityPoolId:'internal'}))},now,pressureTargetVolume:'/Volumes/AI Models'});
 assert.equal(r.state,'critical');assert.equal(r.externalCandidates.length,0);
});

test('exact decimal and binary targets preserve byte deficits',()=>{
 const decimal=pressureReport({sample,history,cleanup,mounts,now,targetBytes:parseTarget('40GB')});
 const binary=pressureReport({sample,history,cleanup,mounts,now,targetBytes:parseTarget('40GiB')});
 assert.equal(decimal.targetBytes,40000000000);
 assert.equal(binary.targetBytes,42949672960);
 assert.equal(binary.shortfallBytes,15949672960);
 for(const invalid of ['0GB','40','-1GiB','1.2GB','9999999999GiB'])assert.throws(()=>parseTarget(invalid));
});
test('history age is explicit; mismatched disks do not contribute swap peaks',()=>{
 const r=pressureReport({sample,history:{rows:[{at:new Date(now-22*3600000).toISOString(),diskFree:13e9,diskTotal:245e9,swapUsed:12e9},{at,diskFree:1,diskTotal:2,swapUsed:99e9}]},cleanup,mounts,now});
 assert.equal(r.history.coverage,'stale');assert.equal(r.history.ageMs,22*3600000);assert.equal(r.history.peakSwapBytes,12e9);
});

test('missing System Monitor falls back to fresh native root capacity, not owner history',()=>{
 const native={...mounts,observedAt:at,mounts:[{...mounts.mounts[0],kind:'filesystem',totalBytes:245e9,availableBytes:27e9},...mounts.mounts.slice(1)]};
 const r=pressureReport({sample:null,history,cleanup:null,mounts:native,now});
 assert.equal(r.source,'native-root-filesystem');assert.equal(r.freeBytes,27e9);assert.equal(r.history.coverage,'unavailable');assert.equal(r.cacheEstimateBytes,null);assert.equal(r.sampleAt,at);
 const stale=pressureReport({sample:null,history,cleanup:null,mounts:native,now:now+121000});assert.equal(stale.state,'unread');assert.equal(stale.source,'unavailable');
 const preferred=pressureReport({sample,history,cleanup,mounts:native,now});assert.equal(preferred.source,'system-monitor');
});
