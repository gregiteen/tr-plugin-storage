import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {owner} from '../inventory.mjs';
test('nested owner commands use the host-supplied executable instead of PATH',async()=>{
 const root=await mkdtemp(join(tmpdir(),'storage-owner-'));
 const previous=process.env.TOTAL_RECALL_BIN;
 try{
  const bin=join(root,'total-recall.mjs');
  await writeFile(bin,'console.log(JSON.stringify({args:process.argv.slice(2)}));');
  process.env.TOTAL_RECALL_BIN=bin;
  assert.deepEqual(await owner(['system-monitor','sample','--json']),{args:['system-monitor','sample','--json']});
  process.env.TOTAL_RECALL_BIN='relative.mjs';
  await assert.rejects(owner(['status']),/Invalid host CLI path/);
 }finally{if(previous===undefined)delete process.env.TOTAL_RECALL_BIN;else process.env.TOTAL_RECALL_BIN=previous;await rm(root,{recursive:true,force:true});}
});
