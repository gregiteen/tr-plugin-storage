import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {generateKeyPairSync} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {exportBundle} from '@gregiteen/ssss-cli/bundle';
import {driveScan} from '../drive-scan.mjs';
import {checkpointEnvelope,decodeVerifiedCheckpoint,createStorageKernel} from '../records.mjs';

test('signed native checkpoint resumes a scan across kernel restart, rejects conflicts and stays private',async t=>{
 const root=await mkdtemp(join(tmpdir(),'storage-checkpoint-'));t.after(()=>rm(root,{recursive:true,force:true}));
 const vaultRoot=join(root,'vault'),eventRoot=join(vaultRoot,'.events'),registryDir=join(root,'registry');
 await mkdir(join(registryDir,'extensions'),{recursive:true});
 await writeFile(join(registryDir,'extensions','storage.json'),await readFile(new URL('../storage.registry.json',import.meta.url)));
 const {publicKey,privateKey}=generateKeyPairSync('ml-dsa-87');
 const options={vaultRoot,eventRoot,signing:{keyId:'fixture',privateKey}};
 const workspaceId='checkpoint-fixture',account='fixture@example.com';
 const principal={id:'fixture-service',kind:'service',workspaceIds:[workspaceId],capabilities:['storage:p_45e651f8ae73d1e12dd6:*@storage/checkpoints/**'],authentication:{provider:'fixture',assurance:'verified'}};
 let kernel=createStorageKernel(options),first,second,calls=0;
 const call=async args=>{
   calls++;const next=args.includes('--page-token');
   return {ok:true,account,folderId:null,driveId:null,incompleteSearch:false,nextPageToken:next?null:'private-fixture-cursor',files:[{id:next?'b':'a',name:'fixture',mimeType:'application/octet-stream',sizeBytes:next?'9':'9007199254740993'}]};
 };
 const partial=await driveScan({account,maxPages:1,onCheckpoint:async state=>{first=checkpointEnvelope({workspaceId,state});assert.equal((await kernel.execute(first,{})).success,false);const saved=await kernel.execute(first,{principal});assert.equal(saved.success,true,JSON.stringify(saved));}},call);
 assert.equal(partial.complete,false);assert.equal(JSON.stringify(partial).includes('private-fixture-cursor'),false);
 kernel=createStorageKernel(options);
 const keyFile=join(root,'fixture-public.pem');
 await writeFile(keyFile,publicKey.export({type:'spki',format:'pem'}));
 const cli=fileURLToPath(new URL('../node_modules/@gregiteen/ssss-cli/scripts/ssss.mjs',import.meta.url));
 function verify(){const raw=execFileSync(process.execPath,[cli,'events','verify',vaultRoot,'--workspace',workspaceId,'--public-key','fixture='+keyFile,'--require-post-quantum'],{encoding:'utf8'});const v=JSON.parse(raw);assert.equal(v.valid??v.ok,true,raw);}
 verify();
 const content=await readFile(join(vaultRoot,first.path),'utf8');
 const checkpoint=decodeVerifiedCheckpoint(content,{account});
 assert.throws(()=>decodeVerifiedCheckpoint(content,{account:'other@example.com'}));
 assert.throws(()=>decodeVerifiedCheckpoint(content.replace('private-fixture-cursor','tampered'),{account}));
 assert.equal((await kernel.execute(first,{principal})).success,true);
 const conflict=checkpointEnvelope({workspaceId,state:{...checkpoint,knownBytes:'1'}});
 assert.equal((await kernel.execute(conflict,{principal})).success,false);
 const complete=await driveScan({account,checkpoint,maxPages:1,onCheckpoint:async state=>{second=checkpointEnvelope({workspaceId,state});assert.equal((await kernel.execute(second,{principal})).success,true);}},call);
 assert.equal(complete.complete,true);assert.equal(calls,2);assert.equal(complete.files,2);assert.equal(complete.knownBytes,'9007199254741002');assert.notEqual(first.path,second.path);
 verify();
 for(const profile of ['sale','template','backup']){
   const bundle=exportBundle(vaultRoot,{profile,registryDir,registryNames:['storage']});
   assert.equal(JSON.stringify(bundle).includes('private-fixture-cursor'),profile==='backup',profile);
 }
});
