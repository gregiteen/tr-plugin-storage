import test from 'node:test';
import assert from 'node:assert/strict';
import {probeICloud} from '../icloud.mjs';
const stat=async()=>({isDirectory:()=>true,isSymbolicLink:()=>false});
const entry=(name,kind)=>({name,isDirectory:()=>kind==='dir',isSymbolicLink:()=>kind==='link',isFile:()=>kind==='file'});
test('iCloud metadata probe is bounded and closes directory, never reports quota',async()=>{
  const entries=[entry('a.icloud','file'),entry('b','link'),entry('c','dir')];
  let closed=false;
  const result=await probeICloud({platform:'darwin',home:'/fixture',stat,maxEntries:2,open:async()=>({read:async()=>entries.shift()??null,close:async()=>{closed=true;}})});
  assert.equal(result.state,'local-root-observed');
  assert.equal(result.topLevel.scanned,2);
  assert.equal(result.topLevel.placeholderNames,1);
  assert.equal(result.topLevel.truncated,true);
  assert.equal(result.cloudConnection,'unverified');
  assert.equal(result.quotaBytes,null);
  assert.ok(closed);
});
test('absent, denied, symlink and unsupported roots remain explicit',async()=>{
  for(const [code,state] of [['ENOENT','root-absent'],['EPERM','access-denied']]){
    const result=await probeICloud({platform:'darwin',stat:async()=>{throw Object.assign(Error(),{code});}});
    assert.equal(result.state,state);
  }
  assert.equal((await probeICloud({platform:'linux'})).state,'unsupported-local-platform');
  assert.equal((await probeICloud({platform:'darwin',stat:async()=>({isDirectory:()=>false,isSymbolicLink:()=>true})})).state,'unexpected-root');
});

test('iCloud remaining quota is separate from unknown total and usage',async()=>{
 const {parseICloudQuota}=await import('../icloud.mjs');
 assert.equal(parseICloudQuota('121944788866 bytes of quota remaining in personal account\n'),'121944788866');
 assert.equal(parseICloudQuota('error'),null);
 const result=await probeICloud({platform:'darwin',stat,open:async()=>({read:async()=>null,close:async()=>{}}),quotaProbe:async()=> '123'});
 assert.equal(result.availableBytes,'123');
 assert.equal(result.quotaBytes,null);
 assert.equal(result.usedBytes,null);
});
