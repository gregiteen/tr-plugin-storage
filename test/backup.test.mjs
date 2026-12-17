import test from 'node:test';
import assert from 'node:assert/strict';
import {backupHealth,restoreDrill} from '../backup.mjs';
test('backup health preserves failed outcome, no restore claim or raw receipt',async()=>{
 const job={id:'job',source:'plugin-tasks',name:'nightly backup',last_run:{state:'failed',exit_code:1,at:'2026-12-16',secret:'private'}};
 const result=await backupHealth(async()=>({complete:true,nodes:[{records:[job,job,{id:'x',source:'plugin-tasks',name:'unrelated'}]}]}));
 assert.equal(result.jobs.length,1);
 assert.equal(result.jobs[0].lastRun.exitCode,1);
 assert.equal(result.jobs[0].restoreVerified,false);
 assert.ok(!JSON.stringify(result).includes('private'));
 assert.equal((await backupHealth(async()=>{throw Error()})).coverage,'unread');
});
test('encrypted two-version Restic restore drill',async()=>{
 const result=await restoreDrill();
 assert.equal(result.repositoryVerified,true);
 assert.equal(result.productionRestoreVerified,false);
 assert.equal(result.versions.length,2);
 assert.notEqual(result.versions[0].sha256,result.versions[1].sha256);
});
