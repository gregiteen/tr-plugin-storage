import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,realpath,writeFile,truncate,symlink,link,mkdir,rm,lstat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {directoryPlan} from '../directory-plan.mjs';
const fixture=async fn=>{
 const dir=await realpath(await mkdtemp(join(tmpdir(),'storage-dir-test-')));
 try{await fn(dir);}finally{await rm(dir,{recursive:true,force:true});}
};
const deps=(extra=[],protection='unclassified')=>({run:async()=> 'Filesystem 1024-blocks Used Available Capacity Mounted on\n/dev/source 100000 1000 99000 1% /\n',inventory:async()=>({observedAt:new Date().toISOString(),skipped:0,mounts:[{path:'/',source:'/dev/source',kind:'filesystem',capacityPoolId:'a',availableBytes:99000*1024,protection},{path:'/target',source:'/dev/target',kind:'filesystem',capacityPoolId:'b',availableBytes:1e9,protection:'unclassified'},...extra],pools:[{id:'a',totalBytes:100000*1024,availableBytes:99000*1024},{id:'b',totalBytes:2e9,availableBytes:1e9}]})});
test('directory metadata deduplicates hardlinks but reserves independent copy bytes',()=>fixture(async dir=>{
 const file=join(dir,'data');await writeFile(file,'hello');await truncate(file,1048576);await mkdir(join(dir,'sub'));await link(file,join(dir,'sub','alias'));
 const r=await directoryPlan({directory:dir},deps());
 assert.equal(r.state,'metadata-observed');assert.equal(r.source.files,2);assert.equal(r.source.uniqueFiles,1);assert.equal(r.source.logicalBytes,'1048576');assert.equal(r.source.pathLogicalBytes,'2097152');assert.equal(r.source.hardlinkedFiles,1);assert.equal(r.source.externalLinkPossible,false);assert.equal(r.placement.sizeBytes,2097152);assert.equal(r.exclusiveReclaimableBytes,null);assert.equal(r.transferAuthorized,false);
}));
test('budget, symlink and nested mount keep a partial scan from authorizing a copy size',()=>fixture(async dir=>{
 await writeFile(join(dir,'file'),'x');await symlink(join(dir,'file'),join(dir,'link'));await mkdir(join(dir,'nested'));await writeFile(join(dir,'nested','hidden'),'excluded');
 const r=await directoryPlan({directory:dir},deps([{path:join(dir,'nested'),source:'/dev/nested'}]));
 assert.equal(r.state,'partial');assert.ok(r.partialReasons.includes('symlink-not-followed'));assert.ok(r.partialReasons.includes('nested-mount'));assert.equal(r.source.files,1);assert.equal(r.placement,null);
 const limited=await directoryPlan({directory:dir,maxEntries:1},deps());assert.ok(limited.partialReasons.includes('entry-budget'));assert.equal(limited.placement,null);
}));
test('protected source, malformed request and symlink root are rejected',()=>fixture(async dir=>{
 const r=await directoryPlan({directory:dir},deps([],'backup-protected'));assert.equal(r.reason,'protected-source');
 await symlink(dir,join(dir,'alias'));assert.equal((await directoryPlan({directory:join(dir,'alias')},deps())).reason,'alias-or-symlink');
 await assert.rejects(directoryPlan({directory:dir,maxEntries:10001},deps()),/Invalid directory request/);
}));
test('changed file evidence is partial and external hardlinks cannot establish reclamation',()=>fixture(async dir=>{
 await mkdir(join(dir,'child'));const file=join(dir,'child','file');await writeFile(file,'x');await link(file,join(dir,'outside'));
 const observed=await directoryPlan({directory:join(dir,'child')},deps());assert.equal(observed.source.externalLinkPossible,true);assert.equal(observed.source.exclusiveReclaimableBytes,null);
 let reads=0;
 const changed=await directoryPlan({directory:join(dir,'child')},{...deps(),stat:async(p,o)=>{if(p===file&&++reads===2)await truncate(file,2);return lstat(p,o);}});
 assert.ok(changed.partialReasons.includes('source-changed'));assert.equal(changed.placement,null);
}));

test('mixed sparse and allocation-heavy files reserve per-path maxima instead of aggregate maxima',()=>fixture(async dir=>{
 const sparse=join(dir,'sparse'),dense=join(dir,'dense');
 await writeFile(sparse,'a');await writeFile(dense,'b');
 const r=await directoryPlan({directory:dir},{...deps(),stat:async(p,o)=>{
  const s=await lstat(p,o);
  if(p===sparse){s.size=1048576n;s.blocks=8n;}
  if(p===dense){s.size=1n;s.blocks=2048n;}
  return s;
 }});
 assert.equal(r.state,'metadata-observed');
 assert.equal(r.source.pathLogicalBytes,'1048577');
 assert.equal(r.source.pathAllocatedBytes,'1052672');
 assert.equal(r.source.regularFileCopyEstimateBytes,'2097152');
 assert.equal(r.placement.sizeBytes,2097152);
 assert.equal(r.source.copyEstimateScope,'sum-per-path-max-logical-allocated-excludes-overhead');
 assert.equal(r.transferAuthorized,false);
}));
test('revalidates every hardlink name even if only a non-first alias changes',()=>fixture(async dir=>{
 const a=join(dir,'first'),b=join(dir,'second');
 await writeFile(a,'content');await link(a,b);
 let alias;const visited=new Set();
 const r=await directoryPlan({directory:dir},{...deps(),
  stat:async(p,o)=>{
   const s=await lstat(p,o);
   if(p===a||p===b){
    if(!visited.has(p)){visited.add(p);if(visited.size===2)alias=p;}
    else if(p===alias)s.ino+=1n;
   }
   return s;
  }
 });
 assert.equal(r.state,'partial');assert.ok(r.partialReasons.includes('source-changed'));
 assert.equal(r.placement,null);assert.equal(r.source.externalLinkPossible,null);
}));
test('activity observation is followed by full metadata revalidation and partial link uncertainty',()=>fixture(async dir=>{
 const p=join(dir,'file');await writeFile(p,'a');
 const r=await directoryPlan({directory:dir},{...deps(),activity:async()=>{await truncate(p,1024);return {state:'unverified'};}});
 assert.equal(r.state,'partial');assert.ok(r.partialReasons.includes('source-changed'));assert.equal(r.source.externalLinkPossible,null);assert.equal(r.placement,null);
}));
