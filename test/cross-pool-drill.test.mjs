import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,realpath,mkdir,symlink,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {verifyDrillPools,crossPoolDrill} from '../cross-pool-drill.mjs';
const now=Date.parse('2026-12-17T10:30:00Z');
const source={path:'/',source:'/dev/a'};
const destination={path:'/Volumes/Fixture',source:'/dev/b'};
const fixture=()=>({observedAt:new Date(now).toISOString(),skipped:0,mounts:[{...source,kind:'filesystem',protection:'system-protected',capacityPoolId:'a',availableBytes:1e9},{...destination,kind:'filesystem',protection:'unclassified',capacityPoolId:'b',availableBytes:1e9}],pools:[{id:'a',availableBytes:1e9,totalBytes:2e9},{id:'b',availableBytes:1e9,totalBytes:2e9}]});
test('cross-pool verification requires separate observed capacity pools and sufficient space',()=>{
 assert.deepEqual(verifyDrillPools(fixture(),source,destination,now),{sourcePoolId:'a',destinationPoolId:'b'});
 for(const mutate of [x=>x.mounts[1].capacityPoolId='a',x=>x.mounts[1].protection='backup-protected',x=>x.mounts[1].availableBytes=1,x=>x.pools.push({...x.pools[1]}),x=>x.mounts.push({...x.mounts[1]}),x=>x.skipped=1,x=>x.observedAt='2000-01-01',x=>x.mounts[1].source='/dev/changed']){
  const f=fixture();mutate(f);assert.throws(()=>verifyDrillPools(f,source,destination,now));
 }
 const f=fixture();f.mounts[1].path='/private/tmp/test/mount';assert.throws(()=>verifyDrillPools(f,source,{...destination,path:f.mounts[1].path},now),/protected/);
});
test('cross-pool drill rejects invalid or temporary destination before writes',async()=>{
 for(const p of ['relative','/','/tmp/test','/private/var/folders/test','/Volumes/../tmp/test'])await assert.rejects(crossPoolDrill(p),/destination directory/);
});
test('cross-pool drill rejects same-device parent and alias without fixture writes',async()=>{
 const root=await realpath(await mkdtemp(join(tmpdir(),'cross-pool-test-')));
 try{
  const dest=join(root,'dest');await mkdir(dest);await symlink(dest,join(root,'alias'));
  // This temporary tree is rejected before filesystem writes. A same-device
  // mount-independent policy check is also exercised by verifyDrillPools.
  await assert.rejects(crossPoolDrill(dest,{sourceParent:root}));
  await assert.rejects(crossPoolDrill(join(root,'alias'),{sourceParent:root}));
  assert.deepEqual(await readdir(dest),[]);
 }finally{await rm(root,{recursive:true,force:true});}
});

test('fixture verification refuses replacement, symlink and changed bytes before cleanup',async()=>{
 const {writeFile,lstat,rename}=await import('node:fs/promises');
 const {createHash}=await import('node:crypto');
 const {verifyOwnedFixture}=await import('../cross-pool-drill.mjs');
 const root=await realpath(await mkdtemp(join(tmpdir(),'cross-pool-identity-')));
 try{
  const p=join(root,'owned'),old=join(root,'old'),bytes=Buffer.alloc(65536,7),expected=createHash('sha256').update(bytes).digest('hex');
  await writeFile(p,bytes,{flag:'wx'});const identity=await lstat(p,{bigint:true});await verifyOwnedFixture(p,identity,expected);
  await rename(p,old);await writeFile(p,bytes,{flag:'wx'});await assert.rejects(verifyOwnedFixture(p,identity,expected),/changed/);
  const alias=join(root,'alias');await symlink(old,alias);await assert.rejects(verifyOwnedFixture(alias,identity,expected));
  const replacement=await lstat(p,{bigint:true});await writeFile(p,Buffer.alloc(65536,8));await assert.rejects(verifyOwnedFixture(p,replacement,expected),/changed/);
  assert.deepEqual((await readdir(root)).sort(),['alias','old','owned']);
 }finally{await rm(root,{recursive:true,force:true});}
});
