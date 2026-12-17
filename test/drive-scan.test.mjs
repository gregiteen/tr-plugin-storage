import test from 'node:test';
import assert from 'node:assert/strict';
import {driveScan} from '../drive-scan.mjs';
const account='test@example.com';
const file=(id,sizeBytes,mimeType='application/octet-stream')=>({id,name:id,mimeType,sizeBytes});
const folder=id=>file(id,null,'application/vnd.google-apps.folder');
function adapter(handler){return async args=>{
  const arg=k=>args.includes(k)?args[args.indexOf(k)+1]:null;
  const folderId=arg('--folder-id'),pageToken=arg('--page-token');
  return {ok:true,account,folderId,driveId:null,nextPageToken:null,incompleteSearch:false,...handler(folderId,pageToken)};
};}
test('recursive traversal follows pages and folders, exact bytes, skips shortcuts',async()=>{
  const r=await driveScan({account},adapter((folderId,token)=>{
    if(folderId==='child')return {files:[file('b','9007199254740993'),file('unknown',null)]};
    if(token)return {files:[file('a','10')]};
    return {files:[folder('child'),file('link',null,'application/vnd.google-apps.shortcut')],nextPageToken:'next'};
  }));
  assert.equal(r.complete,true);assert.equal(r.pages,3);assert.equal(r.files,3);
  assert.equal(r.unknownSizes,1);assert.equal(r.shortcuts,1);assert.equal(r.knownBytes,'9007199254741003');
  assert.equal(r.largest[0].id,'b');assert.equal(r.snapshotConsistent,false);
});
test('page budget and inaccessible scope stay partial',async()=>{
  const call=adapter(folderId=>{if(folderId)throw Error('private error');return {files:[folder('child')]}});
  const a=await driveScan({account,maxPages:1},call);
  assert.deepEqual(a.partialReasons,['page-budget']);assert.equal(a.pendingScopes,1);
  const b=await driveScan({account},call);
  assert.deepEqual(b.partialReasons,['owner-error']);assert.equal(b.complete,false);
});
test('repeated IDs, continuation cycles, incomplete search are not complete',async()=>{
  const r=await driveScan({account},adapter((_,token)=>({files:[file('a','1')],nextPageToken:token==='b'?'a':token==='a'?'b':'a',incompleteSearch:true})));
  assert.equal(r.complete,false);assert.equal(r.knownBytes,'1');
  assert.ok(r.partialReasons.includes('duplicate-or-cycle'));assert.ok(r.partialReasons.includes('continuation-cycle'));
});
test('invalid scope or budget rejected before owner call',async()=>{
  for(const opts of [{account:'bad'},{account,maxPages:0},{account,folderId:'../bad'}])await assert.rejects(driveScan(opts,async()=>assert.fail()));
});
