import test from 'node:test';
import assert from 'node:assert/strict';
import {parseMounts,normalizeAPFS,collectMounts,sourceMountAllowed} from '../mounts.mjs';
const df='Filesystem 1024-blocks Used Available Capacity Mounted on\n/dev/disk5s1 100 20 70 20% /Volumes/Logic\n/dev/disk5s3 100 10 70 10% /Volumes/My Passport\noverlay 100 20 70 20% /containers/x\ntmpfs 10 1 9 10% /run\n';
test('Data firmlink exception is limited to canonical user paths and system classification',()=>{
 const mount={path:'/System/Volumes/Data',kind:'filesystem',protection:'system-protected'};
 assert.equal(sourceMountAllowed(mount,'/Users/example/file'),true);
 for(const p of ['/System/Volumes/Data/Users/example/file','/UsersOther/file','/private/tmp/file'])assert.equal(sourceMountAllowed(mount,p),false);
 assert.equal(sourceMountAllowed({...mount,protection:'backup-protected'},'/Users/example/file'),false);
 assert.equal(sourceMountAllowed({...mount,kind:'alias'},'/Users/example/file'),false);
});
test('mount paths with spaces and protected mounts',()=>{
  const volumeProtection={'/Volumes/Logic':'music-only','/Volumes/My Passport':'backup-protected','/Volumes/Backup Archives':'backup-protected'};
  const {mounts,skipped}=parseMounts(df,{volumeProtection});
  assert.equal(skipped,0);
  assert.equal(mounts[1].path,'/Volumes/My Passport');
  assert.deepEqual(mounts.map(m=>m.protection),['music-only','backup-protected','unclassified','unclassified']);
  assert.deepEqual(mounts.map(m=>m.kind),['filesystem','filesystem','alias','transient']);
  assert.ok(mounts.every(m=>!m.additive));
});
test('APFS volumes point to one shared capacity pool',()=>{
  const volumeProtection={'/Volumes/Logic':'music-only','/Volumes/My Passport':'backup-protected'};
  const {mounts}=parseMounts(df,{volumeProtection});
  const pools=normalizeAPFS({Containers:[{APFSContainerUUID:'pool',CapacityCeiling:102400,CapacityFree:71680,Volumes:[{DeviceIdentifier:'disk5s1',APFSVolumeUUID:'logic'},{DeviceIdentifier:'disk5s3',APFSVolumeUUID:'backup',Roles:['Backup']}]}]},mounts);
  assert.equal(pools.length,1);
  assert.equal(pools[0].availableBytes,71680);
  assert.equal(mounts[0].capacityPoolId,mounts[1].capacityPoolId);
});
test('failed remote reads are not empty successful inventories',async()=>{
  const result=await collectMounts(async args=>args[1]==='nodes'?{nodes:[{id:'2',hostname:'remote',online:true,access_state:'configured'}]}:{success:false});
  assert.equal(result.nodes[0].state,'unread');
});

test('real disk mounted below a temporary root is protected',()=>{
 const {mounts}=parseMounts('Filesystem 1024-blocks Used Available Capacity Mounted on\n/dev/disk9 100 10 90 10% /private/tmp/test/mount\n/dev/disk8 100 10 90 10% /tmp-data\n');
 assert.equal(mounts[0].protection,'temporary-protected');assert.equal(mounts[1].protection,'unclassified');
});

test('remote mounts apply the operator volume protection configuration',async()=>{
 const result=await collectMounts(async args=>args[1]==='nodes'?{nodes:[{id:'2',hostname:'remote',online:true,access_state:'configured'}]}:{success:true,exitCode:0,stdout:df});
 assert.equal(result.nodes[0].mounts[0].protection,'music-only');
 assert.equal(result.nodes[0].mounts[1].protection,'backup-protected');
});
