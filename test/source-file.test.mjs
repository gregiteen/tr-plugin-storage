import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,realpath,writeFile,truncate,symlink,link,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {sourceFilePlan} from '../source-file.mjs';
import {copyDrill} from '../copy-drill.mjs';
const withFixture=async fn=>{
 const root=await realpath(await mkdtemp(join(tmpdir(),'storage-source-test-')));
 try{const file=join(root,'file.bin');await writeFile(file,'fixture');await fn(root,file);}
 finally{await rm(root,{recursive:true,force:true});}
};
const nativeFixture=()=>({run:async()=> 'Filesystem 1024-blocks Used Available Capacity Mounted on\n/dev/source 100000 1000 99000 1% /\n',inventory:async()=>({observedAt:new Date().toISOString(),mounts:[{path:'/',source:'/dev/source',kind:'filesystem',capacityPoolId:'a',availableBytes:99000*1024,protection:'unclassified'},{path:'/target',source:'/dev/target',kind:'filesystem',capacityPoolId:'b',availableBytes:1e9,protection:'unclassified'}],pools:[{id:'a',totalBytes:100000*1024,availableBytes:99000*1024},{id:'b',totalBytes:2e9,availableBytes:1e9}]})});
test('source metadata distinguishes logical and allocated size and does not infer usage or exclusive reclamation',()=>withFixture(async(root,file)=>{
 await truncate(file,8*1024*1024);
 const r=await sourceFilePlan({file},nativeFixture());
 assert.equal(r.state,'metadata-observed');assert.equal(r.source.logicalBytes,8*1024*1024);assert.ok(Number.isSafeInteger(r.source.allocatedBytes));assert.equal(r.source.exclusiveReclaimableBytes,null);assert.equal(r.source.usage,'unknown');
 assert.equal(r.placement.sizeBytes,Math.max(r.source.logicalBytes,r.source.allocatedBytes));assert.equal(r.transferAuthorized,false);
}));
test('aliases and directories are rejected, hardlinks never establish exclusive reclaimable bytes',()=>withFixture(async(root,file)=>{
 const alias=join(root,'alias');await symlink(file,alias);
 assert.equal((await sourceFilePlan({file:alias},nativeFixture())).reason,'alias-or-symlink');
 assert.equal((await sourceFilePlan({file:root},nativeFixture())).reason,'not-regular-file');
 await link(file,join(root,'hardlink'));
 const r=await sourceFilePlan({file},nativeFixture());assert.equal(r.source.hardlinkWarning,true);assert.equal(r.source.linkCount,2);assert.equal(r.source.exclusiveReclaimableBytes,null);
}));
test('changing file and mismatched mount evidence fail closed',()=>withFixture(async(root,file)=>{
 const deps=nativeFixture(),original=deps.run;
 const changed=await sourceFilePlan({file},{...deps,run:async()=>{await truncate(file,32);return original();}});
 assert.equal(changed.reason,'source-changed');
 const mismatched=await sourceFilePlan({file},{...deps,inventory:async()=>({mounts:[],pools:[]})});
 assert.equal(mismatched.reason,'source-mount-unverified');
}));
test('exclusive copy drill restores exact content, preserves source and rejects overwrites',async()=>{
 const r=await copyDrill();assert.equal(r.bytes,65536);assert.equal(r.copyVerified,true);assert.equal(r.restoreVerified,true);assert.equal(r.sourcePreserved,true);assert.equal(r.overwriteRejected,true);assert.equal(r.productionTransferVerified,false);assert.equal(r.actualReclaimedBytes,0);
});
