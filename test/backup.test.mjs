import test from 'node:test';
import assert from 'node:assert/strict';
import {backupHealth,restoreDrill} from '../backup.mjs';
const response=(records,extra={})=>({schema_version:1,complete:true,nodes:[{self:true,node_id:'local',automations:records.map(r=>({node_id:'local',...r}))}],...extra});
test('backup health preserves failed outcome, no restore claim or raw receipt',async()=>{
 const job={id:'job',source:'plugin-tasks',name:'nightly backup',last_run:{state:'failed',exit_code:1,at:'2026-12-16',secret:'private'}};
 const result=await backupHealth(async()=>response([job,job,{id:'x',source:'plugin-tasks',name:'unrelated'}]));
 assert.equal(result.jobs.length,1);
 assert.equal(result.jobs[0].lastRun.exitCode,1);
 assert.equal(result.jobs[0].restoreVerified,false);
 assert.ok(!JSON.stringify(result).includes('private'));
 assert.equal((await backupHealth(async()=>{throw Error()})).coverage,'unread');
});
test('only authoritative local v1 automation rows are backup evidence',async()=>{
 const fake={id:'fake',node_id:'local',source:'plugin-tasks',name:'backup injected',last_run:{state:'success',exit_code:0,at:'2026-01-01'}};
 const real={id:'real',source:'plugin-tasks',name:'backup job',actions:[fake]};
 const report=await backupHealth(async()=>response([real,{...fake,node_id:'foreign'}],{diagnostics:fake}));
 assert.deepEqual(report.jobs.map(j=>j.id),['real']);
 assert.equal(report.sourceComplete,false);
 for(const invalid of [{complete:true,records:[fake]},response([],{schema_version:2}),response([],{nodes:[]}),response([],{nodes:[{self:false,node_id:'foreign',automations:[fake]}]}),response([],{nodes:[{self:true,node_id:'local'}]})]){
  const rejected=await backupHealth(async()=>invalid);
  assert.equal(rejected.coverage,'unread');assert.deepEqual(rejected.jobs,[]);
 }
});
test('encrypted two-version Restic restore drill',async()=>{
 const result=await restoreDrill();
 assert.equal(result.repositoryVerified,true);
 assert.equal(result.productionRestoreVerified,false);
 assert.equal(result.versions.length,2);
 assert.notEqual(result.versions[0].sha256,result.versions[1].sha256);
});

test('backup outcome counts distinguish schedule success from verified recovery and invalid evidence',async()=>{
 const old='2026-01-01T00:00:00Z';
 const job=(id,last_run)=>({id,source:'plugin-tasks',name:'backup '+id,last_run});
 const records=[job('failed',{state:'success',exit_code:1,at:old}),job('success',{state:'completed',exit_code:0,at:old}),job('unknown'),job('future',{state:'success',exit_code:0,at:'2999-01-01T00:00:00Z'}),job('ambiguous',{state:'completed',at:old})];
 const r=await backupHealth(async()=>response(records));
 assert.deepEqual(r.summary,{failed:1,reportedSuccess:1,unobserved:1,unverifiedOutcome:2,conflicting:0,restoreVerified:0});
 assert.ok(r.jobs.every(j=>j.restoreVerified===false));
 assert.equal(r.jobs.find(j=>j.id==='future').lastRunAgeMs,null);
 assert.ok(r.jobs.find(j=>j.id==='success').lastRunAgeMs>=0);
});
test('conflicting duplicates are quarantined instead of choosing the first reported success',async()=>{
 const job={id:'same',source:'plugin-tasks',name:'backup'};
 const r=await backupHealth(async()=>response([{...job,last_run:{state:'success',exit_code:0,at:'2026-01-01'}},{...job,last_run:{state:'failed',exit_code:1,at:'2026-01-02'}}]));
 assert.equal(r.sourceComplete,false);assert.equal(r.summary.conflicting,1);
 assert.equal(r.jobs[0].lastRun,null);assert.equal(r.jobs[0].outcome,'conflicting-evidence');
 assert.equal((await backupHealth(async()=>null)).coverage,'unread');
});
