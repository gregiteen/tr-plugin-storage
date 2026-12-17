import test from 'node:test';
import assert from 'node:assert/strict';
import {placementPlan,collectPlacement} from '../placement.mjs';
const now=Date.parse('2026-12-16T23:53:00Z'),observedAt=new Date(now).toISOString();
const volume=(path,capacityPoolId,availableBytes,protection='unclassified',kind='filesystem')=>({path,capacityPoolId,availableBytes,protection,kind});
const pool=(id,availableBytes)=>({id,availableBytes,totalBytes:availableBytes+100e9});
const mounts={observedAt,mounts:[volume('/','a',30e9),volume('/same','a',30e9),volume('/large','b',90e9),volume('/alias','b',80e9),volume('/smaller','c',65e9),volume('/protected','d',100e9,'backup-protected'),volume('/unknown','e',null),volume('/tiny','f',12e9),volume('/transient','g',100e9,'unclassified','transient')],pools:[pool('a',30e9),pool('b',85e9),pool('c',65e9),pool('d',100e9),pool('e',100e9),pool('f',12e9),pool('g',100e9)]};
test('rank only distinct pools with verified capacity, retaining reserve and no transfer authority',()=>{
 const r=placementPlan({mounts,sizeBytes:10e9,reserveBytes:5e9,now});
 assert.deepEqual(r.candidates.map(c=>[c.path,c.availableBytes,c.headroomAfterReserveBytes]),[['/large',85e9,70e9],['/smaller',65e9,50e9]]);
 assert.equal(r.transferAuthorized,false);assert.equal(r.actualReclaimedBytes,0);assert.equal(r.sourceActivity,'unverified');
 assert.ok(r.candidates.every(c=>!c.eligible));
 assert.deepEqual(Object.fromEntries(r.excluded.map(c=>[c.path,c.reason])),{'/same':'same-capacity-pool','/alias':'alternate-mount-same-pool','/protected':'protected-or-unknown-policy','/unknown':'destination-capacity-unverified','/tiny':'insufficient-capacity-with-reserve','/transient':'not-filesystem'});
});
test('stale, duplicate or missing pool evidence fails closed',()=>{
 assert.equal(placementPlan({mounts,sizeBytes:1,now:now+121000}).state,'unread');
 const ambiguous=placementPlan({mounts:{...mounts,pools:[...mounts.pools,pool('a',30e9)]},sizeBytes:1,now});
 assert.equal(ambiguous.state,'source-pool-unverified');assert.equal(ambiguous.candidates.length,0);
 const dup=placementPlan({mounts:{...mounts,mounts:[...mounts.mounts,volume('/large','b',90e9)]},sizeBytes:1,now});
 assert.ok(dup.excluded.some(x=>x.path==='/large'&&x.reason==='ambiguous-mount'));
});
test('exact byte reserve boundary and invalid arithmetic',()=>{
 const r=placementPlan({mounts,sizeBytes:10e9,reserveBytes:2e9,now});
 assert.ok(r.candidates.some(c=>c.path==='/tiny'&&c.headroomAfterReserveBytes===0));
 assert.throws(()=>placementPlan({mounts,sizeBytes:Number.MAX_SAFE_INTEGER,reserveBytes:1,now}));
 assert.throws(()=>placementPlan({mounts,sizeBytes:0,now}));
});
test('native inventory failure produces unread preview, not fabricated eligibility',async()=>{
 const r=await collectPlacement({sizeBytes:1},async()=>{throw Error('fixture failure');});
 assert.equal(r.state,'unread');assert.equal(r.transferAuthorized,false);
});

test('temporary mounted filesystems never qualify even with a distinct large pool',()=>{
 const temporary=volume('/private/tmp/fixture/mount','tmp',100e9);
 const r=placementPlan({mounts:{...mounts,mounts:[...mounts.mounts,temporary],pools:[...mounts.pools,pool('tmp',100e9)]},sizeBytes:1,now});
 assert.ok(!r.candidates.some(c=>c.path===temporary.path));assert.ok(r.excluded.some(c=>c.path===temporary.path&&c.reason==='protected-or-unknown-policy'));
});
